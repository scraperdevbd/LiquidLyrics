use std::sync::atomic::Ordering;
use std::sync::Arc;
use std::time::{Duration, Instant};
use tauri::{AppHandle, Emitter, Manager};

use crate::state::{AppState, SyncTick, EVT_SYNC_LINE, EVT_SYNC_TICK};

pub fn start(app: AppHandle) {
    std::thread::spawn(move || {
        let mut last_tick = Instant::now() - Duration::from_secs(1);
        let mut last_line: i64 = -2;
        loop {
            let state = app.state::<Arc<AppState>>().inner().clone();
            let settings = state.settings();
            let clock = state.clock.read().clone();
            let playing = clock.playing;
            let position = clock.position_now();
            let duration = clock.duration_ms;
            let lyrics_opt = state.lyrics.read().clone();
            let track_key = state.media.read().track_key.clone();

            let offset = settings.lyrics.offset_ms;
            let mut line_index: i64 = -1;
            let mut line_progress: f32 = 0.0;
            let mut word_index: i64 = -1;

            if let Some(doc) = &lyrics_opt {
                if doc.synced {
                    if let Some(index) = doc.line_at(position, offset) {
                        line_index = index as i64;
                        let line = &doc.lines[index];
                        let effective = position - offset as i64;
                        let span = (line.end_ms - line.start_ms).max(1) as f32;
                        line_progress =
                            (((effective - line.start_ms) as f32) / span).clamp(0.0, 1.0);
                        if let Some(words) = &line.words {
                            for (word_pos, word) in words.iter().enumerate() {
                                if effective >= word.start_ms {
                                    word_index = word_pos as i64;
                                } else {
                                    break;
                                }
                            }
                        }
                    } else if !doc.lines.is_empty() && position > 0 {
                        line_index = -1;
                    }
                }
            }

            if line_index != last_line {
                state.line_index.store(line_index, Ordering::SeqCst);
                let _ = app.emit(
                    EVT_SYNC_LINE,
                    serde_json::json!({
                        "lineIndex": line_index,
                        "trackKey": track_key,
                    }),
                );
                last_line = line_index;
            }

            let should_tick = playing || last_tick.elapsed() > Duration::from_millis(900);
            if (should_tick || lyrics_opt.is_some())
                && last_tick.elapsed() >= Duration::from_millis(32)
            {
                let payload = SyncTick {
                    position_ms: position,
                    duration_ms: duration,
                    playing,
                    line_index,
                    line_progress,
                    word_index,
                    track_key: track_key.clone(),
                    at_ms: crate::db::now_ms() as u64,
                };
                let _ = app.emit(EVT_SYNC_TICK, &payload);
                last_tick = Instant::now();
            }

            let sleep_for = if playing && lyrics_opt.is_some() {
                Duration::from_millis(45)
            } else if playing {
                Duration::from_millis(120)
            } else {
                Duration::from_millis(220)
            };
            std::thread::sleep(sleep_for);
        }
    });
}
