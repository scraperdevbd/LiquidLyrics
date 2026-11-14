use parking_lot::Mutex;
use std::sync::mpsc::{self, Sender};
use std::sync::OnceLock;

#[derive(Clone, Debug)]
pub enum MediaCommand {
    PlayPause,
    Next,
    Previous,
    Seek(i64),
}

static COMMANDS: OnceLock<Mutex<Option<Sender<MediaCommand>>>> = OnceLock::new();

fn command_slot() -> &'static Mutex<Option<Sender<MediaCommand>>> {
    COMMANDS.get_or_init(|| Mutex::new(None))
}

pub fn send(command: MediaCommand) -> bool {
    if let Some(sender) = command_slot().lock().as_ref() {
        sender.send(command).is_ok()
    } else {
        false
    }
}

pub fn seek_lyric(app: &tauri::AppHandle, state: &crate::state::AppState, direction: i32) {
    use tauri::Emitter;
    let settings = state.settings();
    let position = state.position_now();
    let lyrics = state.lyrics.read().clone();
    let Some(doc) = lyrics else {
        let _ = app.emit(
            "media:control",
            serde_json::json!({ "action": "seekLyric", "ok": false, "message": "No lyrics loaded yet" }),
        );
        return;
    };
    if !doc.synced || doc.lines.is_empty() {
        let _ = app.emit(
            "media:control",
            serde_json::json!({ "action": "seekLyric", "ok": false, "message": "This track has no synchronized lyrics" }),
        );
        return;
    }
    let current = doc
        .line_at(position, settings.lyrics.offset_ms)
        .map(|index| index as i32)
        .unwrap_or(-1);
    let target = (current + direction).clamp(0, doc.lines.len() as i32 - 1) as usize;
    let target_ms = (doc.lines[target].start_ms + settings.lyrics.offset_ms as i64).max(0);
    if send(MediaCommand::Seek(target_ms)) {
        let _ = app.emit(
            "media:control",
            serde_json::json!({ "action": "seekLyric", "ok": true, "message": "Seeking to the requested lyric" }),
        );
    } else {
        let _ = app.emit(
            "media:control",
            serde_json::json!({ "action": "seekLyric", "ok": false, "message": "No controllable media session is available" }),
        );
    }
}

#[cfg(not(windows))]
pub fn start(_app: tauri::AppHandle) {}

#[cfg(windows)]
pub fn start(app: tauri::AppHandle) {
    let (sender, receiver) = mpsc::channel();
    *command_slot().lock() = Some(sender);
    std::thread::spawn(move || {
        unsafe {
            let _ = windows::Win32::System::WinRT::RoInitialize(
                windows::Win32::System::WinRT::RO_INIT_MULTITHREADED,
            );
        }
        smtc::run_loop(app, receiver);
    });
}

#[cfg(windows)]
pub mod smtc {
    use super::MediaCommand;
    use parking_lot::Mutex;
    use std::sync::mpsc::Receiver;
    use std::sync::Arc;
    use std::time::Duration;
    use tauri::{AppHandle, Emitter, Manager};
    use windows::Media::Control::{
        GlobalSystemMediaTransportControlsSession,
        GlobalSystemMediaTransportControlsSessionManager,
        GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status,
    };
    use windows::Storage::Streams::{DataReader, IRandomAccessStreamReference};

    use crate::models::MediaSnapshot;
    use crate::state::AppState;

    struct SessionHolder {
        manager: Option<GlobalSystemMediaTransportControlsSessionManager>,
    }

    impl SessionHolder {
        fn ensure(&mut self) -> bool {
            if self.manager.is_some() {
                return true;
            }
            let result = GlobalSystemMediaTransportControlsSessionManager::RequestAsync()
                .ok()
                .and_then(|operation| pollster::block_on(async { operation.await.ok() }));
            self.manager = result;
            self.manager.is_some()
        }

        fn pick(&mut self) -> Option<GlobalSystemMediaTransportControlsSession> {
            if !self.ensure() {
                return None;
            }
            let manager = self.manager.as_ref()?;
            let sessions_result = manager.GetSessions();
            let current_result = manager.GetCurrentSession();

            // Self-healing: if both fail with COM/RPC error, clear manager so next pass re-initializes
            if sessions_result.is_err() && current_result.is_err() {
                self.manager = None;
                return None;
            }

            if let Ok(sessions) = sessions_result {
                if let Ok(count) = sessions.Size() {
                    let mut playing_music: Option<GlobalSystemMediaTransportControlsSession> = None;
                    let mut playing_any: Option<GlobalSystemMediaTransportControlsSession> = None;
                    let mut paused_music: Option<GlobalSystemMediaTransportControlsSession> = None;
                    let mut paused_any: Option<GlobalSystemMediaTransportControlsSession> = None;

                    for index in 0..count {
                        if let Ok(session) = sessions.GetAt(index) {
                            let app_id = session
                                .SourceAppUserModelId()
                                .map(|value| value.to_string().to_lowercase())
                                .unwrap_or_default();
                            let status = session
                                .GetPlaybackInfo()
                                .ok()
                                .and_then(|info| info.PlaybackStatus().ok())
                                .unwrap_or(Status::Closed);

                            let is_music_player = app_id.contains("spotify")
                                || app_id.contains("apple")
                                || app_id.contains("tidal")
                                || app_id.contains("foobar")
                                || app_id.contains("musicbee")
                                || app_id.contains("aimp")
                                || app_id.contains("vlc")
                                || app_id.contains("zunemusic")
                                || app_id.contains("zune");

                            match status {
                                Status::Playing => {
                                    if is_music_player && playing_music.is_none() {
                                        playing_music = Some(session.clone());
                                    } else if playing_any.is_none() {
                                        playing_any = Some(session.clone());
                                    }
                                }
                                Status::Paused | Status::Opened | Status::Changing => {
                                    if is_music_player && paused_music.is_none() {
                                        paused_music = Some(session.clone());
                                    } else if paused_any.is_none() {
                                        paused_any = Some(session.clone());
                                    }
                                }
                                _ => {}
                            }
                        }
                    }

                    // Priority order:
                    // 1. Actively playing music player
                    // 2. Actively playing any player (e.g. browser)
                    // 3. Paused music player
                    // 4. Paused any player
                    if let Some(session) = playing_music {
                        return Some(session);
                    }
                    if let Some(session) = playing_any {
                        return Some(session);
                    }
                    if let Some(session) = paused_music {
                        return Some(session);
                    }
                    if let Some(session) = paused_any {
                        return Some(session);
                    }
                }
            }

            current_result.ok()
        }
    }

    fn app_label(app_id: &str) -> String {
        let lower = app_id.to_lowercase();
        if lower.contains("spotify") {
            "Spotify".into()
        } else if lower.contains("zunemusic") || lower.contains("zune") {
            "Groove Music".into()
        } else if lower.contains("chrome") {
            "Chrome Media".into()
        } else if lower.contains("msedge") {
            "Edge Media".into()
        } else if lower.contains("firefox") {
            "Firefox Media".into()
        } else if lower.contains("foobar") {
            "foobar2000".into()
        } else if lower.contains("vlc") {
            "VLC".into()
        } else if lower.contains("musicbee") {
            "MusicBee".into()
        } else if lower.contains("aimp") {
            "AIMP".into()
        } else if lower.is_empty() {
            "Desktop media".into()
        } else {
            app_id
                .split(['.', '!'])
                .filter(|part| !part.is_empty() && *part != "exe" && *part != "app")
                .next_back()
                .map(|part| {
                    let mut chars = part.chars();
                    match chars.next() {
                        Some(first) => first.to_uppercase().collect::<String>() + chars.as_str(),
                        None => "Desktop media".into(),
                    }
                })
                .unwrap_or_else(|| "Desktop media".into())
        }
    }

    fn read_thumbnail(reference: &IRandomAccessStreamReference) -> Option<String> {
        use base64::{engine::general_purpose::STANDARD, Engine};
        use std::io::Cursor;
        let stream = reference
            .OpenReadAsync()
            .ok()
            .and_then(|operation| pollster::block_on(async { operation.await.ok() }))?;
        let size = stream.Size().ok()?;
        if size == 0 || size > 24 * 1024 * 1024 {
            return None;
        }
        let reader = DataReader::CreateDataReader(&stream).ok()?;
        let load = reader.LoadAsync(size as u32).ok()?;
        pollster::block_on(async {
            let _ = load.await;
        });
        let consumed = reader.UnconsumedBufferLength().unwrap_or(0) as usize;
        if consumed == 0 {
            return None;
        }
        let mut bytes = vec![0u8; consumed];
        reader.ReadBytes(&mut bytes).ok()?;
        let image = image::load_from_memory(&bytes).ok()?;
        let thumb = image.thumbnail(512, 512);
        let mut output: Vec<u8> = Vec::new();
        let mut cursor = Cursor::new(&mut output);
        if thumb
            .write_to(&mut cursor, image::ImageFormat::Jpeg)
            .is_err()
        {
            return None;
        }
        Some(format!(
            "data:image/jpeg;base64,{}",
            STANDARD.encode(&output)
        ))
    }

    pub fn run_loop(app: AppHandle, receiver: Receiver<MediaCommand>) {
        let mut holder = SessionHolder { manager: None };
        let mut artwork_key = String::new();
        let mut artwork: Option<String> = None;
        let mut previous_empty = false;
        let mut consecutive_errors = 0u32;
        let disconnected_notified = Arc::new(Mutex::new(true));

        loop {
            let state = app.state::<Arc<AppState>>().inner().clone();
            let interval: u64 = 900;
            let mut force = false;

            let mut pending_commands = Vec::new();
            while let Ok(command) = receiver.try_recv() {
                pending_commands.push(command);
            }

            if !pending_commands.is_empty() {
                force = true;
                let session = holder.pick();

                // Coalesce rapid scrubbing: if multiple Seeks were queued in this burst, keep only the latest Seek
                let mut last_seek: Option<i64> = None;
                let mut non_seek_commands = Vec::new();
                for cmd in pending_commands {
                    match cmd {
                        MediaCommand::Seek(pos) => last_seek = Some(pos),
                        other => non_seek_commands.push(other),
                    }
                }

                let mut to_execute = non_seek_commands;
                if let Some(pos) = last_seek {
                    to_execute.push(MediaCommand::Seek(pos));
                }

                for command in to_execute {
                    let result: Result<bool, String> = match (&session, &command) {
                        (Some(session), MediaCommand::PlayPause) => {
                            let playing = session
                                .GetPlaybackInfo()
                                .map(|info| {
                                    info.PlaybackStatus().unwrap_or(Status::Closed) == Status::Playing
                                })
                                .unwrap_or(false);
                            let operation = if playing {
                                session.TryPauseAsync()
                            } else {
                                session.TryPlayAsync()
                            };
                            operation
                                .map_err(|error| error.to_string())
                                .map(|operation| {
                                    pollster::block_on(async { operation.await.unwrap_or(false) })
                                })
                        }
                        (Some(session), MediaCommand::Next) => session
                            .TrySkipNextAsync()
                            .map_err(|error| error.to_string())
                            .map(|operation| {
                                pollster::block_on(async { operation.await.unwrap_or(false) })
                            }),
                        (Some(session), MediaCommand::Previous) => session
                            .TrySkipPreviousAsync()
                            .map_err(|error| error.to_string())
                            .map(|operation| {
                                pollster::block_on(async { operation.await.unwrap_or(false) })
                            }),
                        (Some(session), MediaCommand::Seek(position)) => {
                            let clamped_pos = (*position).max(0);
                            session
                                .TryChangePlaybackPositionAsync(clamped_pos.saturating_mul(10_000))
                                .map_err(|error| error.to_string())
                                .map(|operation| {
                                    pollster::block_on(async { operation.await.unwrap_or(false) })
                                })
                        }
                        (None, _) => Err("No controllable media session".into()),
                    };
                    match result {
                        Ok(ok) => {
                            let _ = app.emit(
                                "media:control",
                                serde_json::json!({ "action": format!("{:?}", &command), "ok": ok, "message": if ok { "Sent to the media player" } else { "The media player declined the request" } }),
                            );
                        }
                        Err(message) => {
                            let _ = app.emit(
                                "media:control",
                                serde_json::json!({ "action": format!("{:?}", &command), "ok": false, "message": message }),
                            );
                        }
                    }
                }
            }

            let session = holder.pick();
            let Some(session) = session else {
                consecutive_errors += 1;
                if consecutive_errors >= 4 && !previous_empty {
                    previous_empty = true;
                    state.ingest_media(&app, MediaSnapshot::default());
                    let settings = state.settings();
                    if !*disconnected_notified.lock() {
                        crate::notifications::player_disconnected(&app, &settings.notifications);
                        *disconnected_notified.lock() = true;
                    }
                }
                std::thread::sleep(Duration::from_millis(if force { 150 } else { 1_000 }));
                continue;
            };

            let playback = session.GetPlaybackInfo().ok();
            let status_value = playback
                .as_ref()
                .and_then(|info| info.PlaybackStatus().ok())
                .unwrap_or(Status::Closed);
            let playing = status_value == Status::Playing;
            let status = match status_value {
                Status::Playing => "playing",
                Status::Paused => "paused",
                Status::Stopped => "stopped",
                Status::Opened | Status::Changing => "buffering",
                _ => "none",
            };

            let properties = session
                .TryGetMediaPropertiesAsync()
                .ok()
                .and_then(|operation| pollster::block_on(async { operation.await.ok() }));

            let Some(properties) = properties else {
                consecutive_errors += 1;
                std::thread::sleep(Duration::from_millis(1_000));
                continue;
            };

            let title = properties
                .Title()
                .map(|v| v.to_string())
                .unwrap_or_default();
            let artist = properties
                .Artist()
                .map(|v| v.to_string())
                .unwrap_or_default();
            let album = properties
                .AlbumTitle()
                .map(|v| v.to_string())
                .unwrap_or_default();
            let source_app = session
                .SourceAppUserModelId()
                .map(|value| value.to_string())
                .unwrap_or_default();

            let (position_ms, duration_ms, timeline_updated_at_ms) =
                match session.GetTimelineProperties() {
                    Ok(timeline) => {
                        let start = timeline
                            .StartTime()
                            .map(|value| value.Duration / 10_000)
                            .unwrap_or(0);
                        let end = timeline
                            .EndTime()
                            .map(|value| value.Duration / 10_000)
                            .unwrap_or(0);
                        let current = timeline
                            .Position()
                            .map(|value| value.Duration / 10_000)
                            .unwrap_or(0);
                        let updated = timeline
                            .LastUpdatedTime()
                            .ok()
                            .map(|value| {
                                (value.UniversalTime / 10_000 - 11_644_473_600_000).max(0) as u64
                            })
                            .unwrap_or(0);
                        (current, (end - start).max(0), updated)
                    }
                    Err(_) => (0, 0, 0),
                };

            let track_key = crate::lyrics::track_key(&title, &artist);
            if track_key != artwork_key {
                artwork_key = track_key.clone();
                artwork = properties
                    .Thumbnail()
                    .ok()
                    .and_then(|reference| read_thumbnail(&reference));
            }

            let snapshot = MediaSnapshot {
                title: title.clone(),
                artist: artist.clone(),
                album: album.clone(),
                duration_ms,
                position_ms,
                playing,
                status: status.into(),
                source_app: source_app.clone(),
                source_label: app_label(&source_app),
                artwork: artwork.clone(),
                track_key,
                timeline_updated_at_ms,
                updated_at_ms: crate::db::now_ms() as u64,
            };

            if !title.is_empty() {
                consecutive_errors = 0;
                previous_empty = false;
                *disconnected_notified.lock() = false;
                state.ingest_media(&app, snapshot);
            } else {
                consecutive_errors += 1;
                if consecutive_errors >= 3 && !previous_empty {
                    previous_empty = true;
                    state.ingest_media(&app, MediaSnapshot::default());
                }
            }

            let base = if force { 150 } else { interval };
            std::thread::sleep(Duration::from_millis(base));
        }
    }
}
