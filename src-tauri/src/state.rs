use anyhow::Result;
use parking_lot::{Mutex, RwLock};
use serde::Serialize;
use std::sync::atomic::{AtomicI64, AtomicU64, Ordering};
use std::sync::Arc;
use std::time::Instant;
use tauri::{AppHandle, Emitter, Manager};

use crate::db::{now_ms, Database};
use crate::lyrics::{self, LyricsQuery};
use crate::models::{
    HistoryEntry, LyricsDoc, LyricsStatus, MediaSnapshot, OverlayRuntimeState, ShortcutConflict,
};
use crate::settings::Settings;

pub const EVT_MEDIA: &str = "media:state";
pub const EVT_LYRICS: &str = "lyrics:loaded";
pub const EVT_LYRICS_STATUS: &str = "lyrics:status";
pub const EVT_SETTINGS: &str = "settings:changed";
pub const EVT_SYNC_TICK: &str = "sync:tick";
pub const EVT_SYNC_LINE: &str = "sync:line";
pub const EVT_OVERLAY: &str = "overlay:state";
pub const EVT_HISTORY: &str = "history:changed";
pub const EVT_SHORTCUTS: &str = "shortcuts:changed";

#[derive(Clone, Debug, Default)]
pub struct PlaybackClock {
    pub position_ms: i64,
    pub duration_ms: i64,
    pub playing: bool,
    pub updated: Option<Instant>,
}

impl PlaybackClock {
    pub fn position_now(&self) -> i64 {
        let base = self.position_ms.max(0);
        if !self.playing {
            return base;
        }
        let elapsed = self
            .updated
            .map(|instant| instant.elapsed().as_millis() as i64)
            .unwrap_or(0);
        let mut value = base + elapsed;
        if self.duration_ms > 0 {
            value = value.min(self.duration_ms);
        }
        value
    }
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SyncTick {
    pub position_ms: i64,
    pub duration_ms: i64,
    pub playing: bool,
    pub line_index: i64,
    pub line_progress: f32,
    pub word_index: i64,
    pub track_key: String,
    pub at_ms: u64,
}

fn snapshot_position_at_now(previous: &MediaSnapshot, snapshot: &MediaSnapshot) -> i64 {
    let raw = snapshot.position_ms.max(0);
    if !snapshot.playing {
        return raw;
    }

    let wall_ms = snapshot
        .updated_at_ms
        .saturating_sub(previous.updated_at_ms)
        .min(5_000) as i64;
    let advanced = raw - previous.position_ms;
    let position_is_live = previous.playing
        && wall_ms > 0
        && advanced > wall_ms * 55 / 100
        && advanced < wall_ms * 2 + 2_000;

    if position_is_live || snapshot.timeline_updated_at_ms == 0 {
        return raw;
    }

    let age_ms = snapshot
        .updated_at_ms
        .saturating_sub(snapshot.timeline_updated_at_ms)
        .min(12_000) as i64;
    let computed = raw + age_ms;
    if snapshot.duration_ms > 0 {
        computed.min(snapshot.duration_ms)
    } else {
        computed
    }
}

pub struct AppState {
    pub db: Arc<Database>,
    pub settings: RwLock<Settings>,
    pub media: RwLock<MediaSnapshot>,
    pub clock: RwLock<PlaybackClock>,
    pub lyrics: RwLock<Option<LyricsDoc>>,
    pub lyrics_status: RwLock<LyricsStatus>,
    pub overlay: RwLock<OverlayRuntimeState>,
    pub http: reqwest::Client,
    pub shortcuts: Mutex<Vec<(String, String)>>,
    pub conflicts: RwLock<Vec<ShortcutConflict>>,
    pub line_index: AtomicI64,
    pub lyrics_generation: AtomicU64,
    pub overlay_acrylic: Mutex<bool>,
    pub tray_now_playing: Mutex<Option<tauri::menu::MenuItem<tauri::Wry>>>,
    pub tray_icon: Mutex<Option<tauri::tray::TrayIcon<tauri::Wry>>>,
    pub data_dir: std::path::PathBuf,
}

impl AppState {
    pub fn new(db: Database, settings: Settings, data_dir: std::path::PathBuf) -> Self {
        let http = reqwest::Client::builder()
            .connect_timeout(std::time::Duration::from_secs(8))
            .timeout(std::time::Duration::from_secs(18))
            .build()
            .unwrap_or_default();
        Self {
            db: Arc::new(db),
            settings: RwLock::new(settings),
            media: RwLock::new(MediaSnapshot::default()),
            clock: RwLock::new(PlaybackClock::default()),
            lyrics: RwLock::new(None),
            lyrics_status: RwLock::new(LyricsStatus {
                state: "idle".into(),
                message: "Waiting for a media player".into(),
                track_key: String::new(),
            }),
            overlay: RwLock::new(OverlayRuntimeState::default()),
            http,
            shortcuts: Mutex::new(Vec::new()),
            conflicts: RwLock::new(Vec::new()),
            line_index: AtomicI64::new(-1),
            lyrics_generation: AtomicU64::new(0),
            overlay_acrylic: Mutex::new(false),
            tray_now_playing: Mutex::new(None),
            tray_icon: Mutex::new(None),
            data_dir,
        }
    }

    pub fn settings(&self) -> Settings {
        self.settings.read().clone()
    }

    pub fn position_now(&self) -> i64 {
        self.clock.read().position_now()
    }

    pub fn ingest_media(&self, app: &AppHandle, snapshot: MediaSnapshot) {
        let previous = self.media.read().clone();
        let changed_track = previous.track_key != snapshot.track_key
            || previous.title != snapshot.title
            || previous.artist != snapshot.artist;
        let changed_state =
            previous.playing != snapshot.playing || previous.status != snapshot.status;
        let changed_details = previous.album != snapshot.album
            || previous.duration_ms != snapshot.duration_ms
            || previous.artwork != snapshot.artwork
            || previous.source_app != snapshot.source_app
            || previous.source_label != snapshot.source_label;
        let was_empty = previous.title.is_empty();
        let had_track = !previous.title.is_empty();
        let now = Instant::now();

        {
            let mut media = self.media.write();
            *media = snapshot.clone();
        }
        {
            let mut clock = self.clock.write();
            let local = clock.position_now();
            let target = snapshot_position_at_now(&previous, &snapshot);
            let drift = target - local;
            let raw_backward = previous.position_ms - snapshot.position_ms;
            let raw_forward = snapshot.position_ms - previous.position_ms;
            let timeline_refreshed = snapshot.timeline_updated_at_ms
                > previous.timeline_updated_at_ms.saturating_add(50);
            let confirmed_seek = ((raw_forward > 250 || raw_backward > 250) && timeline_refreshed)
                || (snapshot.timeline_updated_at_ms == 0 && raw_backward > 600)
                || raw_backward > 2_500
                || raw_forward > 2_500;

            clock.duration_ms = snapshot.duration_ms;
            clock.playing = snapshot.playing;

            let should_anchor = changed_track
                || changed_state
                || clock.updated.is_none()
                || !snapshot.playing
                || confirmed_seek
                || drift.abs() > 120;

            if should_anchor {
                clock.position_ms = target;
                clock.updated = Some(now);
            }
        }

        if changed_track && !snapshot.title.is_empty() {
            self.on_track_changed(app, &snapshot, was_empty);
        } else if changed_state || !had_track {
            self.on_playback_state_changed(app, &snapshot);
        }

        if changed_track
            || changed_state
            || changed_details
            || was_empty != snapshot.title.is_empty()
        {
            let _ = app.emit(EVT_MEDIA, &snapshot);
            crate::tray::update_song(self, &snapshot);
        }
    }

    fn on_track_changed(&self, app: &AppHandle, snapshot: &MediaSnapshot, was_empty: bool) {
        self.lyrics_generation.fetch_add(1, Ordering::SeqCst);
        self.line_index.store(-1, Ordering::SeqCst);
        {
            let mut lyrics = self.lyrics.write();
            *lyrics = None;
        }
        {
            let mut status = self.lyrics_status.write();
            *status = LyricsStatus {
                state: "idle".into(),
                message: "Preparing lyrics...".into(),
                track_key: snapshot.track_key.clone(),
            };
        }
        let _ = app.emit(EVT_LYRICS, Option::<LyricsDoc>::None);
        let status = self.lyrics_status.read().clone();
        let _ = app.emit(EVT_LYRICS_STATUS, &status);

        let settings = self.settings();
        if settings.lyrics.save_history {
            let entry = HistoryEntry {
                track_key: snapshot.track_key.clone(),
                title: snapshot.title.clone(),
                artist: snapshot.artist.clone(),
                album: snapshot.album.clone(),
                artwork: snapshot.artwork.clone(),
                played_at: now_ms(),
            };
            if let Err(error) = self.db.add_history(&entry) {
                crate::logging::warn(format!("failed to save history: {error}"));
            }
            if let Ok(history) = self.db.list_history(12) {
                let _ = app.emit(EVT_HISTORY, &history);
            }
        }

        if !was_empty && settings.behavior.show_tray_notifications {
            crate::notifications::song_changed(app, snapshot, &settings);
        }

        if settings.lyrics.auto_fetch && !snapshot.title.is_empty() {
            self.spawn_lyrics_fetch(app.clone(), false);
        } else {
            self.set_status(
                app,
                "idle",
                "Automatic lyric lookup is disabled",
                &snapshot.track_key,
            );
        }

        if snapshot.playing && settings.overlay.auto_show && !self.overlay_visible(app) {
            let _ = crate::overlay::show(app, self);
        }
    }

    fn on_playback_state_changed(&self, app: &AppHandle, snapshot: &MediaSnapshot) {
        let settings = self.settings();
        let no_active_track = snapshot.title.trim().is_empty()
            || snapshot.status == "none"
            || snapshot.status == "closed";

        if no_active_track && settings.overlay.hide_when_stopped {
            if self.overlay_visible(app) {
                let _ = crate::overlay::hide(app, self);
            }
            return;
        }
        if settings.overlay.hide_when_paused
            && !snapshot.playing
            && snapshot.status == "paused"
            && self.overlay_visible(app)
        {
            let _ = crate::overlay::hide(app, self);
        }
        if settings.overlay.hide_when_stopped
            && snapshot.status == "stopped"
            && self.overlay_visible(app)
        {
            let _ = crate::overlay::hide(app, self);
        }
        if snapshot.playing
            && !snapshot.title.trim().is_empty()
            && settings.overlay.auto_show
            && !self.overlay_visible(app)
        {
            let _ = crate::overlay::show(app, self);
        }
    }

    fn overlay_visible(&self, app: &AppHandle) -> bool {
        app.get_webview_window("overlay")
            .map(|window| window.is_visible().unwrap_or(false))
            .unwrap_or(false)
    }

    pub fn set_status(&self, app: &AppHandle, state: &str, message: &str, track_key: &str) {
        let status = LyricsStatus {
            state: state.into(),
            message: message.into(),
            track_key: track_key.into(),
        };
        *self.lyrics_status.write() = status.clone();
        let _ = app.emit(EVT_LYRICS_STATUS, &status);
    }

    pub fn spawn_lyrics_fetch(&self, app: AppHandle, force: bool) {
        let generation = self.lyrics_generation.fetch_add(1, Ordering::SeqCst) + 1;
        let media = self.media.read().clone();
        if media.title.trim().is_empty() {
            return;
        }
        let state = app.state::<Arc<AppState>>().inner().clone();
        let query = LyricsQuery::new(&media.title, &media.artist, &media.album, media.duration_ms);
        if !force {
            self.set_status(
                &app,
                "searching",
                "Searching for synchronized lyrics…",
                &media.track_key,
            );
        } else {
            self.set_status(&app, "searching", "Refreshing lyrics…", &media.track_key);
        }
        tauri::async_runtime::spawn(async move {
            let settings = state.settings();
            let result =
                lyrics::resolve(&state.db, &state.http, &settings.lyrics, &query, force).await;
            if state.lyrics_generation.load(Ordering::SeqCst) != generation {
                return;
            }
            let current = state.media.read().clone();
            if current.track_key != query.track_key {
                return;
            }
            match result {
                Ok(doc) => state.apply_lyrics(&app, doc),
                Err(error) => {
                    let message = error.to_string();
                    crate::logging::warn(format!(
                        "lyrics lookup failed for {}: {message}",
                        query.title
                    ));
                    state.set_status(
                        &app,
                        "not_found",
                        &friendly_lookup_error(&message),
                        &query.track_key,
                    );
                    let settings = state.settings();
                    if let Ok(Some(cached)) = state.db.get_cached_lyrics(&query.track_key, 0) {
                        if let Some(doc) = lyrics::doc_from_cached(&cached) {
                            state.apply_lyrics(&app, doc);
                            return;
                        }
                    }
                    crate::notifications::lyrics_missing(&app, &current, &settings);
                }
            }
        });
    }

    pub fn apply_lyrics(&self, app: &AppHandle, doc: LyricsDoc) {
        let track_key = doc.track_key.clone();
        let source = doc.source_label.clone();
        let synced = doc.synced;
        {
            let mut lyrics = self.lyrics.write();
            *lyrics = Some(doc.clone());
        }
        self.line_index.store(-1, Ordering::SeqCst);
        let status = if doc.instrumental {
            LyricsStatus {
                state: "instrumental".into(),
                message: "This track is instrumental".into(),
                track_key: track_key.clone(),
            }
        } else if synced {
            LyricsStatus {
                state: "synced".into(),
                message: format!("Synchronized lyrics · {source}"),
                track_key: track_key.clone(),
            }
        } else {
            LyricsStatus {
                state: "unsynced".into(),
                message: format!("Plain lyrics only · {source} · timing unavailable"),
                track_key: track_key.clone(),
            }
        };
        *self.lyrics_status.write() = status.clone();
        let _ = app.emit(EVT_LYRICS, &doc);
        let _ = app.emit(EVT_LYRICS_STATUS, &status);
        let settings = self.settings();
        if !doc.instrumental {
            crate::notifications::lyrics_found(app, &doc, &settings);
        }
    }

    pub fn apply_settings(&self, app: &AppHandle, settings: Settings) -> Result<()> {
        let previous = self.settings();
        self.db.save_settings(&settings)?;
        {
            let mut current = self.settings.write();
            *current = settings.clone();
        }
        let _ = app.emit(EVT_SETTINGS, &settings);
        crate::overlay::apply_settings(app, self, &settings);
        if previous.shortcuts != settings.shortcuts {
            crate::shortcuts::register_all(app, self);
        }
        if previous.behavior.start_with_windows != settings.behavior.start_with_windows {
            crate::autostart::apply(app, settings.behavior.start_with_windows);
        }
        Ok(())
    }
}

fn friendly_lookup_error(message: &str) -> String {
    if message.contains("no lyrics found") {
        "No lyrics found for this track yet".into()
    } else if message.contains("metadata") {
        "The player did not expose enough track information".into()
    } else if message.contains("decoding")
        || message.contains("connect")
        || message.contains("request")
    {
        "Lyrics service is unreachable — check your connection".into()
    } else {
        message.to_string()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn clock_interpolates_while_playing() {
        let clock = PlaybackClock {
            position_ms: 10_000,
            duration_ms: 200_000,
            playing: true,
            updated: Some(Instant::now() - std::time::Duration::from_millis(500)),
        };
        let position = clock.position_now();
        assert!(position >= 10_400 && position <= 10_700);
    }

    #[test]
    fn clock_freezes_when_paused() {
        let clock = PlaybackClock {
            position_ms: 10_000,
            duration_ms: 200_000,
            playing: false,
            updated: Some(Instant::now()),
        };
        assert_eq!(clock.position_now(), 10_000);
    }

    #[test]
    fn clock_clamps_to_duration() {
        let clock = PlaybackClock {
            position_ms: 199_900,
            duration_ms: 200_000,
            playing: true,
            updated: Some(Instant::now() - std::time::Duration::from_secs(5)),
        };
        assert_eq!(clock.position_now(), 200_000);
    }

    #[test]
    fn stale_timeline_position_is_extrapolated() {
        let previous = MediaSnapshot {
            position_ms: 10_000,
            playing: true,
            updated_at_ms: 1_000,
            ..MediaSnapshot::default()
        };
        let snapshot = MediaSnapshot {
            position_ms: 10_000,
            playing: true,
            timeline_updated_at_ms: 1_000,
            updated_at_ms: 2_000,
            ..MediaSnapshot::default()
        };
        assert_eq!(snapshot_position_at_now(&previous, &snapshot), 11_000);
    }

    #[test]
    fn live_timeline_position_is_not_double_counted() {
        let previous = MediaSnapshot {
            position_ms: 10_000,
            playing: true,
            updated_at_ms: 1_000,
            ..MediaSnapshot::default()
        };
        let snapshot = MediaSnapshot {
            position_ms: 10_900,
            playing: true,
            timeline_updated_at_ms: 2_000,
            updated_at_ms: 2_000,
            ..MediaSnapshot::default()
        };
        assert_eq!(snapshot_position_at_now(&previous, &snapshot), 10_900);
    }

    #[test]
    fn paused_timeline_position_is_exact() {
        let previous = MediaSnapshot::default();
        let snapshot = MediaSnapshot {
            position_ms: 42_000,
            timeline_updated_at_ms: 1_000,
            updated_at_ms: 20_000,
            ..MediaSnapshot::default()
        };
        assert_eq!(snapshot_position_at_now(&previous, &snapshot), 42_000);
    }

    #[test]
    fn stale_timeline_position_clamps_to_duration() {
        let previous = MediaSnapshot {
            position_ms: 99_000,
            playing: true,
            updated_at_ms: 1_000,
            ..MediaSnapshot::default()
        };
        let snapshot = MediaSnapshot {
            position_ms: 99_000,
            duration_ms: 100_000,
            playing: true,
            timeline_updated_at_ms: 1_000,
            updated_at_ms: 5_000,
            ..MediaSnapshot::default()
        };
        // 99_000 + 4_000 age would be 103_000, but should be clamped to duration 100_000
        assert_eq!(snapshot_position_at_now(&previous, &snapshot), 100_000);
    }
}
