use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct MediaSnapshot {
    pub title: String,
    pub artist: String,
    pub album: String,
    pub duration_ms: i64,
    pub position_ms: i64,
    pub playing: bool,
    pub status: String,
    pub source_app: String,
    pub source_label: String,
    pub artwork: Option<String>,
    pub track_key: String,
    pub timeline_updated_at_ms: u64,
    pub updated_at_ms: u64,
}

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct WordTiming {
    pub start_ms: i64,
    pub end_ms: i64,
    pub text: String,
}

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct LyricLine {
    pub start_ms: i64,
    pub end_ms: i64,
    pub text: String,
    pub words: Option<Vec<WordTiming>>,
}

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct LyricsDoc {
    pub track_key: String,
    pub title: String,
    pub artist: String,
    pub album: String,
    pub synced: bool,
    pub source: String,
    pub source_label: String,
    pub lines: Vec<LyricLine>,
    pub plain: Option<String>,
    pub offset_ms: i32,
    pub instrumental: bool,
    pub imported: bool,
}

impl LyricsDoc {
    pub fn line_at(&self, position_ms: i64, offset_ms: i32) -> Option<usize> {
        if self.lines.is_empty() || !self.synced {
            return None;
        }
        let effective = position_ms as i128 - offset_ms as i128;
        let mut found = None;
        for (index, line) in self.lines.iter().enumerate() {
            if effective >= line.start_ms as i128 {
                found = Some(index);
            } else {
                break;
            }
        }
        found
    }
}

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct LyricsStatus {
    pub state: String,
    pub message: String,
    pub track_key: String,
}

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct LyricSearchResult {
    pub id: i64,
    pub title: String,
    pub artist: String,
    pub album: String,
    pub duration_ms: i64,
    pub instrumental: bool,
    pub has_synced: bool,
    pub has_plain: bool,
}

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct HistoryEntry {
    pub track_key: String,
    pub title: String,
    pub artist: String,
    pub album: String,
    pub artwork: Option<String>,
    pub played_at: i64,
}

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct MonitorInfo {
    pub name: String,
    pub label: String,
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
    pub scale_factor: f64,
    pub is_primary: bool,
}

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct OverlayRuntimeState {
    pub visible: bool,
    pub click_through: bool,
    pub locked: bool,
    pub always_on_top: bool,
    pub monitor: String,
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
}

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct ShortcutConflict {
    pub action: String,
    pub accelerator: String,
    pub reason: String,
}

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct Bootstrap {
    pub settings: crate::settings::Settings,
    pub media: MediaSnapshot,
    pub lyrics: Option<LyricsDoc>,
    pub lyrics_status: LyricsStatus,
    pub themes: Vec<crate::settings::Theme>,
    pub monitors: Vec<MonitorInfo>,
    pub overlay: OverlayRuntimeState,
    pub history: Vec<HistoryEntry>,
    pub version: String,
    pub data_dir: String,
    pub shortcuts: std::collections::HashMap<String, String>,
    pub conflicts: Vec<ShortcutConflict>,
}
