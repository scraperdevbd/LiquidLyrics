use anyhow::{Context, Result};
use parking_lot::Mutex;
use rusqlite::{params, Connection, OptionalExtension};
use std::path::Path;
use std::time::{SystemTime, UNIX_EPOCH};

use crate::models::HistoryEntry;
use crate::settings::{Settings, Theme};

pub fn now_ms() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|value| value.as_millis() as i64)
        .unwrap_or(0)
}

#[derive(Clone, Debug, Default)]
pub struct CachedLyrics {
    pub track_key: String,
    pub title: String,
    pub artist: String,
    pub album: String,
    pub duration_ms: i64,
    pub synced: bool,
    pub source: String,
    pub lrc: Option<String>,
    pub plain: Option<String>,
    pub fetched_at: i64,
    pub imported: bool,
    pub instrumental: bool,
}

pub struct Database {
    connection: Mutex<Connection>,
}

impl Database {
    pub fn open(path: &Path) -> Result<Self> {
        if let Some(parent) = path.parent() {
            std::fs::create_dir_all(parent).ok();
        }
        let connection = Connection::open(path)
            .with_context(|| format!("failed to open database at {}", path.display()))?;
        connection.execute_batch(
            "PRAGMA journal_mode=WAL;
             PRAGMA synchronous=NORMAL;
             PRAGMA foreign_keys=ON;
             CREATE TABLE IF NOT EXISTS app_meta (
                 key TEXT PRIMARY KEY,
                 value TEXT NOT NULL
             );
             CREATE TABLE IF NOT EXISTS themes (
                 id TEXT PRIMARY KEY,
                 name TEXT NOT NULL,
                 builtin INTEGER NOT NULL DEFAULT 0,
                 style TEXT NOT NULL,
                 created_at INTEGER NOT NULL,
                 updated_at INTEGER NOT NULL
             );
             CREATE TABLE IF NOT EXISTS lyrics_cache (
                 track_key TEXT PRIMARY KEY,
                 title TEXT NOT NULL,
                 artist TEXT NOT NULL,
                 album TEXT NOT NULL,
                 duration_ms INTEGER NOT NULL,
                 synced INTEGER NOT NULL,
                 source TEXT NOT NULL,
                 lrc TEXT,
                 plain TEXT,
                 instrumental INTEGER NOT NULL DEFAULT 0,
                 fetched_at INTEGER NOT NULL
             );
             CREATE TABLE IF NOT EXISTS custom_lyrics (
                 track_key TEXT PRIMARY KEY,
                 title TEXT NOT NULL,
                 artist TEXT NOT NULL,
                 album TEXT NOT NULL,
                 lrc TEXT NOT NULL,
                 updated_at INTEGER NOT NULL
             );
             CREATE TABLE IF NOT EXISTS history (
                 track_key TEXT PRIMARY KEY,
                 title TEXT NOT NULL,
                 artist TEXT NOT NULL,
                 album TEXT NOT NULL,
                 artwork TEXT,
                 played_at INTEGER NOT NULL
             );",
        )?;
        Ok(Self {
            connection: Mutex::new(connection),
        })
    }

    pub fn load_settings(&self) -> Result<Option<Settings>> {
        let conn = self.connection.lock();
        let raw: Option<String> = conn
            .query_row(
                "SELECT value FROM app_meta WHERE key = 'settings'",
                [],
                |row| row.get(0),
            )
            .optional()?;
        match raw {
            Some(raw) => {
                let settings: Settings = serde_json::from_str(&raw)
                    .context("stored settings are corrupted; falling back to defaults")?;
                Ok(Some(settings))
            }
            None => Ok(None),
        }
    }

    pub fn save_settings(&self, settings: &Settings) -> Result<()> {
        let raw = serde_json::to_string(settings)?;
        let conn = self.connection.lock();
        conn.execute(
            "INSERT INTO app_meta (key, value) VALUES ('settings', ?1)
             ON CONFLICT(key) DO UPDATE SET value = excluded.value",
            params![raw],
        )?;
        Ok(())
    }

    pub fn list_themes(&self) -> Result<Vec<Theme>> {
        let conn = self.connection.lock();
        let mut statement = conn.prepare(
            "SELECT id, name, builtin, style, created_at, updated_at FROM themes ORDER BY updated_at DESC",
        )?;
        let rows = statement.query_map([], |row| {
            let style_json: String = row.get(3)?;
            let style = serde_json::from_str(&style_json).unwrap_or_default();
            Ok(Theme {
                id: row.get(0)?,
                name: row.get(1)?,
                builtin: row.get::<_, i64>(2)? != 0,
                style,
                created_at: row.get(4)?,
                updated_at: row.get(5)?,
            })
        })?;
        let mut themes = Vec::new();
        for row in rows {
            themes.push(row?);
        }
        Ok(themes)
    }

    pub fn save_theme(&self, theme: &Theme) -> Result<()> {
        let style = serde_json::to_string(&theme.style)?;
        let timestamp = now_ms();
        let conn = self.connection.lock();
        conn.execute(
            "INSERT INTO themes (id, name, builtin, style, created_at, updated_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6)
             ON CONFLICT(id) DO UPDATE SET name = excluded.name, style = excluded.style, updated_at = excluded.updated_at",
            params![
                theme.id,
                theme.name,
                if theme.builtin { 1 } else { 0 },
                style,
                if theme.created_at == 0 { timestamp } else { theme.created_at },
                timestamp
            ],
        )?;
        Ok(())
    }

    pub fn delete_theme(&self, id: &str) -> Result<()> {
        let conn = self.connection.lock();
        conn.execute(
            "DELETE FROM themes WHERE id = ?1 AND builtin = 0",
            params![id],
        )?;
        Ok(())
    }

    pub fn get_cached_lyrics(
        &self,
        track_key: &str,
        cache_days: u32,
    ) -> Result<Option<CachedLyrics>> {
        let conn = self.connection.lock();
        let cutoff = if cache_days == 0 {
            0
        } else {
            now_ms() - (cache_days as i64) * 86_400_000
        };
        let cached = conn
            .query_row(
                "SELECT track_key, title, artist, album, duration_ms, synced, source, lrc, plain, fetched_at, instrumental
                 FROM lyrics_cache WHERE track_key = ?1 AND fetched_at >= ?2",
                params![track_key, cutoff],
                |row| {
                    Ok(CachedLyrics {
                        track_key: row.get(0)?,
                        title: row.get(1)?,
                        artist: row.get(2)?,
                        album: row.get(3)?,
                        duration_ms: row.get(4)?,
                        synced: row.get::<_, i64>(5)? != 0,
                        source: row.get(6)?,
                        lrc: row.get(7)?,
                        plain: row.get(8)?,
                        fetched_at: row.get(9)?,
                        instrumental: row.get::<_, i64>(10)? != 0,
                        imported: false,
                    })
                },
            )
            .optional()?;
        Ok(cached)
    }

    pub fn save_cached_lyrics(&self, cached: &CachedLyrics) -> Result<()> {
        let conn = self.connection.lock();
        conn.execute(
            "INSERT INTO lyrics_cache
                (track_key, title, artist, album, duration_ms, synced, source, lrc, plain, instrumental, fetched_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)
             ON CONFLICT(track_key) DO UPDATE SET
                title = excluded.title, artist = excluded.artist, album = excluded.album,
                duration_ms = excluded.duration_ms, synced = excluded.synced, source = excluded.source,
                lrc = excluded.lrc, plain = excluded.plain, instrumental = excluded.instrumental,
                fetched_at = excluded.fetched_at",
            params![
                cached.track_key,
                cached.title,
                cached.artist,
                cached.album,
                cached.duration_ms,
                if cached.synced { 1 } else { 0 },
                cached.source,
                cached.lrc,
                cached.plain,
                if cached.instrumental { 1 } else { 0 },
                if cached.fetched_at == 0 { now_ms() } else { cached.fetched_at }
            ],
        )?;
        Ok(())
    }

    pub fn get_custom_lyrics(&self, track_key: &str) -> Result<Option<CachedLyrics>> {
        let conn = self.connection.lock();
        let custom = conn
            .query_row(
                "SELECT track_key, title, artist, album, lrc, updated_at FROM custom_lyrics WHERE track_key = ?1",
                params![track_key],
                |row| {
                    Ok(CachedLyrics {
                        track_key: row.get(0)?,
                        title: row.get(1)?,
                        artist: row.get(2)?,
                        album: row.get(3)?,
                        lrc: Some(row.get(4)?),
                        fetched_at: row.get(5)?,
                        imported: true,
                        synced: true,
                        source: "local".into(),
                        ..Default::default()
                    })
                },
            )
            .optional()?;
        Ok(custom)
    }

    pub fn save_custom_lyrics(
        &self,
        track_key: &str,
        title: &str,
        artist: &str,
        album: &str,
        lrc: &str,
    ) -> Result<()> {
        let conn = self.connection.lock();
        conn.execute(
            "INSERT INTO custom_lyrics (track_key, title, artist, album, lrc, updated_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6)
             ON CONFLICT(track_key) DO UPDATE SET lrc = excluded.lrc, updated_at = excluded.updated_at",
            params![track_key, title, artist, album, lrc, now_ms()],
        )?;
        Ok(())
    }

    pub fn delete_custom_lyrics(&self, track_key: &str) -> Result<()> {
        let conn = self.connection.lock();
        conn.execute(
            "DELETE FROM custom_lyrics WHERE track_key = ?1",
            params![track_key],
        )?;
        Ok(())
    }

    pub fn add_history(&self, entry: &HistoryEntry) -> Result<()> {
        let conn = self.connection.lock();
        conn.execute(
            "INSERT INTO history (track_key, title, artist, album, artwork, played_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6)
             ON CONFLICT(track_key) DO UPDATE SET
                title = excluded.title,
                artist = excluded.artist,
                album = excluded.album,
                artwork = excluded.artwork,
                played_at = excluded.played_at",
            params![
                entry.track_key,
                entry.title,
                entry.artist,
                entry.album,
                entry.artwork,
                if entry.played_at == 0 {
                    now_ms()
                } else {
                    entry.played_at
                }
            ],
        )?;
        conn.execute(
            "DELETE FROM history WHERE track_key NOT IN (SELECT track_key FROM history ORDER BY played_at DESC LIMIT 30)",
            [],
        )?;
        Ok(())
    }

    pub fn list_history(&self, limit: i64) -> Result<Vec<HistoryEntry>> {
        let conn = self.connection.lock();
        let mut statement = conn.prepare(
            "SELECT track_key, title, artist, album, artwork, played_at FROM history ORDER BY played_at DESC LIMIT ?1",
        )?;
        let rows = statement.query_map(params![limit], |row| {
            Ok(HistoryEntry {
                track_key: row.get(0)?,
                title: row.get(1)?,
                artist: row.get(2)?,
                album: row.get(3)?,
                artwork: row.get(4)?,
                played_at: row.get(5)?,
            })
        })?;
        let mut entries = Vec::new();
        for row in rows {
            entries.push(row?);
        }
        Ok(entries)
    }

    pub fn clear_history(&self) -> Result<()> {
        let conn = self.connection.lock();
        conn.execute("DELETE FROM history", [])?;
        Ok(())
    }

    pub fn clear_cache(&self) -> Result<()> {
        let conn = self.connection.lock();
        conn.execute("DELETE FROM lyrics_cache", [])?;
        Ok(())
    }

    pub fn cache_count(&self) -> Result<i64> {
        let conn = self.connection.lock();
        let count: i64 =
            conn.query_row("SELECT COUNT(*) FROM lyrics_cache", [], |row| row.get(0))?;
        Ok(count)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn temp_db() -> Database {
        let dir = std::env::temp_dir().join(format!("liquidlyrics-test-{}", uuid::Uuid::new_v4()));
        std::fs::create_dir_all(&dir).unwrap();
        Database::open(&dir.join("test.db")).unwrap()
    }

    #[test]
    fn settings_roundtrip() {
        let db = temp_db();
        assert!(db.load_settings().unwrap().is_none());
        let mut settings = Settings::default();
        settings.lyrics.offset_ms = 250;
        db.save_settings(&settings).unwrap();
        let loaded = db.load_settings().unwrap().unwrap();
        assert_eq!(loaded.lyrics.offset_ms, 250);
    }

    #[test]
    fn theme_roundtrip_and_delete() {
        let db = temp_db();
        let mut theme = crate::settings::builtin_themes().remove(0);
        theme.id = "custom-test".into();
        theme.builtin = false;
        db.save_theme(&theme).unwrap();
        assert_eq!(db.list_themes().unwrap().len(), 1);
        db.delete_theme("custom-test").unwrap();
        assert_eq!(db.list_themes().unwrap().len(), 0);
    }

    #[test]
    fn cache_roundtrip() {
        let db = temp_db();
        let cached = CachedLyrics {
            track_key: "abc".into(),
            title: "Song".into(),
            artist: "Artist".into(),
            synced: true,
            source: "lrclib".into(),
            lrc: Some("[00:01.00]Hello".into()),
            ..Default::default()
        };
        db.save_cached_lyrics(&cached).unwrap();
        let found = db.get_cached_lyrics("abc", 90).unwrap().unwrap();
        assert_eq!(found.lrc.unwrap(), "[00:01.00]Hello");
        assert_eq!(db.cache_count().unwrap(), 1);
    }

    #[test]
    fn history_dedupes() {
        let db = temp_db();
        for index in 0..3 {
            db.add_history(&HistoryEntry {
                track_key: "same".into(),
                title: format!("Song {index}"),
                artist: "A".into(),
                played_at: index,
                ..Default::default()
            })
            .unwrap();
        }
        let history = db.list_history(10).unwrap();
        assert_eq!(history.len(), 1);
        assert_eq!(history[0].title, "Song 2");
    }
}
