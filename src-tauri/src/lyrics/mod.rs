pub mod lrclib;

use anyhow::{anyhow, Result};
use sha2::{Digest, Sha256};

use crate::db::{CachedLyrics, Database};
use crate::lrc::{doc_from_parsed, doc_from_plain, parse_lrc};
use crate::models::LyricsDoc;
use crate::settings::LyricsSettings;

use lrclib::RawLyrics;

#[derive(Clone, Debug, Default)]
pub struct LyricsQuery {
    pub title: String,
    pub artist: String,
    pub album: String,
    pub duration_ms: i64,
    pub track_key: String,
}

impl LyricsQuery {
    pub fn new(title: &str, artist: &str, album: &str, duration_ms: i64) -> Self {
        Self {
            title: title.to_string(),
            artist: artist.to_string(),
            album: album.to_string(),
            duration_ms,
            track_key: track_key(title, artist),
        }
    }
}

const VERSION_MARKERS: &[&str] = &[
    "feat",
    "ft",
    "with",
    "prod",
    "remaster",
    "live",
    "version",
    "edit",
    "mix",
    "remix",
    "acoustic",
    "instrumental",
    "demo",
    "mono",
    "stereo",
    "deluxe",
    "bonus",
    "explicit",
    "clean",
    "radio",
    "extended",
    "from",
    "soundtrack",
    "ost",
];

fn is_version_marker(value: &str) -> bool {
    let lower = value.to_lowercase();
    VERSION_MARKERS.iter().any(|marker| lower.contains(marker))
}

fn strip_bracketed(value: &str) -> String {
    let mut output = String::with_capacity(value.len());
    let mut depth = 0usize;
    let mut buffer = String::new();
    for ch in value.chars() {
        match ch {
            '(' | '[' => {
                if depth == 0 {
                    buffer.clear();
                }
                depth += 1;
            }
            ')' | ']' => {
                depth = depth.saturating_sub(1);
                if depth == 0 && !is_version_marker(&buffer) {
                    output.push_str(&buffer);
                }
                buffer.clear();
            }
            _ if depth > 0 => buffer.push(ch),
            _ => output.push(ch),
        }
    }
    if depth > 0 && !is_version_marker(&buffer) {
        output.push(' ');
        output.push_str(&buffer);
    }
    output
}

fn strip_version_suffixes(value: &str) -> String {
    if let Some(index) = value.find(" - ") {
        if is_version_marker(&value[index + 3..]) {
            return value[..index].to_string();
        }
    }
    for marker in [" feat.", " ft.", " featuring ", " feat ", " ft "] {
        if let Some(index) = value.find(marker) {
            return value[..index].to_string();
        }
    }
    value.to_string()
}

pub fn normalize(value: &str) -> String {
    let working = strip_version_suffixes(&strip_bracketed(&value.to_lowercase()));
    let working = working.replace('&', " and ");
    let mut cleaned = String::with_capacity(working.len());
    for ch in working.chars() {
        if ch.is_alphanumeric() || ch.is_whitespace() {
            cleaned.push(ch);
        } else if ch == '\'' || ch == '’' {
            continue;
        } else {
            cleaned.push(' ');
        }
    }
    cleaned.split_whitespace().collect::<Vec<_>>().join(" ")
}

#[cfg(test)]
mod normalize_tests {
    use super::normalize;

    #[test]
    fn normalize_strips_streaming_metadata() {
        assert_eq!(normalize("Sunflower (Remastered 2011) [Live]"), "sunflower");
        assert_eq!(normalize("Stay (feat. Justin Bieber) - Radio Edit"), "stay");
        assert_eq!(normalize("Song - From \"The Movie\""), "song");
        assert_eq!(normalize("Rock & Roll"), "rock and roll");
    }
}

pub fn track_key(title: &str, artist: &str) -> String {
    let raw = format!("{}|{}", normalize(title), normalize(artist));
    let mut hasher = Sha256::new();
    hasher.update(raw.as_bytes());
    let digest = hasher.finalize();
    digest
        .iter()
        .take(12)
        .map(|byte| format!("{byte:02x}"))
        .collect()
}

pub fn doc_from_cached(cached: &CachedLyrics) -> Option<LyricsDoc> {
    if let Some(lrc) = &cached.lrc {
        let parsed = parse_lrc(lrc);
        if parsed.synced {
            let mut doc = doc_from_parsed(
                parsed,
                &cached.track_key,
                &cached.title,
                &cached.artist,
                &cached.album,
                &cached.source,
                &source_label(&cached.source),
                cached.instrumental,
                cached.imported,
            );
            doc.offset_ms = 0;
            return Some(doc);
        }
    }
    if let Some(plain) = &cached.plain {
        return Some(doc_from_plain(
            plain,
            &cached.track_key,
            &cached.title,
            &cached.artist,
            &cached.album,
            &cached.source,
            &source_label(&cached.source),
        ));
    }
    if cached.instrumental {
        return Some(LyricsDoc {
            track_key: cached.track_key.clone(),
            title: cached.title.clone(),
            artist: cached.artist.clone(),
            album: cached.album.clone(),
            synced: false,
            source: cached.source.clone(),
            source_label: source_label(&cached.source),
            lines: Vec::new(),
            plain: None,
            offset_ms: 0,
            instrumental: true,
            imported: cached.imported,
        });
    }
    None
}

pub fn source_label(source: &str) -> String {
    match source {
        "lrclib" => "LRCLIB".into(),
        "local" => "Local file".into(),
        "cache" => "Cached".into(),
        other => other.to_string(),
    }
}

fn doc_from_raw(raw: RawLyrics, query: &LyricsQuery) -> Option<LyricsDoc> {
    if let Some(synced) = &raw.synced {
        let parsed = parse_lrc(synced);
        if parsed.synced {
            return Some(doc_from_parsed(
                parsed,
                &query.track_key,
                &query.title,
                &query.artist,
                &query.album,
                &raw.source,
                &raw.source_label,
                raw.instrumental,
                false,
            ));
        }
    }
    if let Some(plain) = &raw.plain {
        if !plain.trim().is_empty() {
            return Some(doc_from_plain(
                plain,
                &query.track_key,
                &query.title,
                &query.artist,
                &query.album,
                &raw.source,
                &raw.source_label,
            ));
        }
    }
    if raw.instrumental {
        return Some(LyricsDoc {
            track_key: query.track_key.clone(),
            title: query.title.clone(),
            artist: query.artist.clone(),
            album: query.album.clone(),
            synced: false,
            source: raw.source,
            source_label: raw.source_label,
            lines: Vec::new(),
            plain: None,
            offset_ms: 0,
            instrumental: true,
            imported: false,
        });
    }
    None
}

fn cache_from_doc(
    db: &Database,
    doc: &LyricsDoc,
    duration_ms: i64,
    lrc: Option<String>,
    plain: Option<String>,
) -> CachedLyrics {
    let fetched_at = crate::db::now_ms();
    let _ = db;
    CachedLyrics {
        track_key: doc.track_key.clone(),
        title: doc.title.clone(),
        artist: doc.artist.clone(),
        album: doc.album.clone(),
        duration_ms,
        synced: doc.synced,
        source: doc.source.clone(),
        lrc: lrc.or_else(|| {
            if doc.synced {
                Some(serialize_lrc(doc))
            } else {
                None
            }
        }),
        plain: plain.or_else(|| if !doc.synced { doc.plain.clone() } else { None }),
        fetched_at,
        imported: doc.imported,
        instrumental: doc.instrumental,
    }
}

pub fn serialize_lrc(doc: &LyricsDoc) -> String {
    let mut output = String::new();
    output.push_str(&format!("[ti:{}]\n", doc.title));
    output.push_str(&format!("[ar:{}]\n", doc.artist));
    if !doc.album.is_empty() {
        output.push_str(&format!("[al:{}]\n", doc.album));
    }
    output.push_str("[by:LiquidLyrics]\n");
    for line in &doc.lines {
        let minutes = line.start_ms / 60_000;
        let seconds = (line.start_ms % 60_000) as f64 / 1000.0;
        output.push_str(&format!("[{minutes:02}:{seconds:05.2}]{}\n", line.text));
    }
    output
}

pub async fn resolve(
    db: &Database,
    client: &reqwest::Client,
    settings: &LyricsSettings,
    query: &LyricsQuery,
    force: bool,
) -> Result<LyricsDoc> {
    if let Some(custom) = db.get_custom_lyrics(&query.track_key)? {
        let parsed = parse_lrc(custom.lrc.as_deref().unwrap_or_default());
        if parsed.synced {
            let mut doc = doc_from_parsed(
                parsed,
                &query.track_key,
                &query.title,
                &query.artist,
                &query.album,
                "local",
                "Local / imported",
                false,
                true,
            );
            doc.offset_ms = 0;
            return Ok(doc);
        }
        if let Some(plain) = parsed.plain {
            let mut doc = doc_from_plain(
                &plain,
                &query.track_key,
                &query.title,
                &query.artist,
                &query.album,
                "local",
                "Local / imported",
            );
            doc.imported = true;
            return Ok(doc);
        }
    }

    if !force {
        if let Some(cached) = db.get_cached_lyrics(&query.track_key, settings.cache_days)? {
            if let Some(doc) = doc_from_cached(&cached) {
                return Ok(doc);
            }
        }
    }

    if query.title.trim().is_empty() {
        return Err(anyhow!("no track metadata available"));
    }

    let raw = lrclib::fetch_best_match(
        client,
        &query.title,
        &query.artist,
        &query.album,
        query.duration_ms,
    )
    .await?;

    let Some(raw) = raw else {
        return Err(anyhow!("no lyrics found for this track"));
    };

    let synced_source = raw.synced.clone();
    let plain_source = raw.plain.clone();
    let Some(doc) = doc_from_raw(raw, query) else {
        return Err(anyhow!("no usable lyrics returned by provider"));
    };
    let cached = cache_from_doc(db, &doc, query.duration_ms, synced_source, plain_source);
    if let Err(error) = db.save_cached_lyrics(&cached) {
        crate::logging::warn(format!("failed to cache lyrics: {error}"));
    }
    Ok(doc)
}

pub async fn fetch_result_by_id(
    client: &reqwest::Client,
    id: i64,
    query: &LyricsQuery,
) -> Result<LyricsDoc> {
    let raw = lrclib::fetch_by_id_public(client, id)
        .await?
        .ok_or_else(|| anyhow!("lyrics result no longer available"))?;
    doc_from_raw(raw, query).ok_or_else(|| anyhow!("no usable lyrics returned by provider"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn normalization_strips_featured_artists() {
        assert_eq!(normalize("Song (feat. Someone)"), "song");
        assert_eq!(normalize("Song - Remastered 2011"), "song");
        assert_eq!(normalize("Hello & World!"), "hello and world");
    }

    #[test]
    fn track_key_is_stable() {
        let a = track_key("Song", "Artist");
        let b = track_key("song", "ARTIST");
        let c = track_key("song", "artist (feat. Guest)");
        assert_eq!(a, b);
        assert_eq!(a, c);
        assert_eq!(a.len(), 24);
    }

    #[test]
    fn serialize_roundtrip() {
        let mut doc = LyricsDoc::default();
        doc.title = "Song".into();
        doc.artist = "Artist".into();
        doc.synced = true;
        doc.lines = vec![crate::models::LyricLine {
            start_ms: 65_500,
            end_ms: 70_000,
            text: "Hello".into(),
            words: None,
        }];
        let lrc = serialize_lrc(&doc);
        assert!(lrc.contains("[01:05.50]Hello"));
        let parsed = crate::lrc::parse_lrc(&lrc);
        assert_eq!(parsed.lines[0].start_ms, 65_500);
    }
}
