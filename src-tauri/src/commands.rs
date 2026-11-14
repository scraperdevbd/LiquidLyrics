use std::sync::Arc;
use tauri::{AppHandle, Emitter, Manager, State};

use crate::db::now_ms;
use crate::lyrics::{self, LyricsQuery};
use crate::models::{
    Bootstrap, HistoryEntry, LyricSearchResult, LyricsDoc, LyricsStatus, MediaSnapshot,
    MonitorInfo, OverlayRuntimeState, ShortcutConflict,
};
use crate::settings::{self, Settings, Theme};
use crate::state::{AppState, EVT_HISTORY, EVT_LYRICS_STATUS, EVT_SETTINGS};

type AppResult<T> = Result<T, String>;
type SharedState<'a> = State<'a, Arc<AppState>>;

fn error_text(error: impl std::fmt::Display) -> String {
    error.to_string()
}

fn combined_themes(state: &AppState) -> Vec<Theme> {
    let mut themes = settings::builtin_themes();
    let user = state.db.list_themes().unwrap_or_default();
    for theme in &user {
        if !themes.iter().any(|existing| existing.id == theme.id) {
            themes.push(theme.clone());
        }
    }
    themes
}

fn current_query(state: &AppState) -> LyricsQuery {
    let media = state.media.read().clone();
    LyricsQuery::new(&media.title, &media.artist, &media.album, media.duration_ms)
}

fn current_media(state: &AppState) -> MediaSnapshot {
    state.media.read().clone()
}

#[tauri::command]
pub fn bootstrap(app: AppHandle, state: SharedState<'_>) -> AppResult<Bootstrap> {
    if let Some(window) = app.get_webview_window("overlay") {
        let overlay = OverlayRuntimeState {
            visible: window.is_visible().unwrap_or(false),
            click_through: state.settings().overlay.click_through,
            locked: state.settings().overlay.lock_position,
            always_on_top: state.settings().overlay.always_on_top,
            monitor: state.settings().overlay.monitor.clone(),
            x: window.outer_position().map(|value| value.x).unwrap_or(0),
            y: window.outer_position().map(|value| value.y).unwrap_or(0),
            width: window.inner_size().map(|value| value.width).unwrap_or(0),
            height: window.inner_size().map(|value| value.height).unwrap_or(0),
        };
        *state.overlay.write() = overlay;
    }
    let package = app.package_info();
    Ok(Bootstrap {
        settings: state.settings(),
        media: current_media(&state),
        lyrics: state.lyrics.read().clone(),
        lyrics_status: state.lyrics_status.read().clone(),
        themes: combined_themes(&state),
        monitors: crate::display::list_monitors(&app),
        overlay: state.overlay.read().clone(),
        history: state.db.list_history(12).unwrap_or_default(),
        version: package.version.to_string(),
        data_dir: state.data_dir.display().to_string(),
        shortcuts: state.settings().shortcuts,
        conflicts: state.conflicts.read().clone(),
    })
}

#[tauri::command]
pub fn get_settings(state: SharedState<'_>) -> Settings {
    state.settings()
}

#[tauri::command]
pub fn update_settings(
    app: AppHandle,
    state: SharedState<'_>,
    patch: serde_json::Value,
) -> AppResult<Settings> {
    let current = state.settings();
    let mut value = serde_json::to_value(&current).map_err(error_text)?;
    settings::merge_json(&mut value, &patch);
    let mut next: Settings = serde_json::from_value(value).map_err(error_text)?;
    next.schema_version = settings::SCHEMA_VERSION;
    next.overlay.width = next.overlay.width.clamp(240, 3840);
    next.overlay.height = next.overlay.height.clamp(110, 2160);
    next.style.typography.font_size = next.style.typography.font_size.clamp(10.0, 120.0);
    next.style.typography.font_weight = next.style.typography.font_weight.clamp(100, 900);
    next.style.layout.visible_lines = next.style.layout.visible_lines.clamp(1, 15);
    next.lyrics.offset_ms = next.lyrics.offset_ms.clamp(-5000, 5000);
    next.orbs.count = next.orbs.count.clamp(1, 2);
    next.orbs.speed = next.orbs.speed.clamp(0.1, 5.0);
    next.orbs.radius = next.orbs.radius.clamp(50.0, 1000.0);
    next.orbs.blur = next.orbs.blur.clamp(10.0, 200.0);
    state
        .apply_settings(&app, next.clone())
        .map_err(error_text)?;
    Ok(next)
}

#[tauri::command]
pub fn reset_settings(app: AppHandle, state: SharedState<'_>) -> AppResult<Settings> {
    let defaults = Settings::default();
    state
        .apply_settings(&app, defaults.clone())
        .map_err(error_text)?;
    let _ = crate::overlay::hide(&app, &state);
    Ok(defaults)
}

#[tauri::command]
pub fn set_lyrics_offset(
    app: AppHandle,
    state: SharedState<'_>,
    offset_ms: i32,
) -> AppResult<Settings> {
    let mut settings = state.settings();
    settings.lyrics.offset_ms = offset_ms.clamp(-5000, 5000);
    state
        .apply_settings(&app, settings.clone())
        .map_err(error_text)?;
    Ok(settings)
}

#[tauri::command]
pub fn export_settings(state: SharedState<'_>, path: String) -> AppResult<()> {
    let payload = serde_json::json!({
        "app": "LiquidLyrics",
        "version": env!("CARGO_PKG_VERSION"),
        "exportedAt": now_ms(),
        "settings": state.settings(),
        "themes": state.db.list_themes().unwrap_or_default(),
    });
    let text = serde_json::to_string_pretty(&payload).map_err(error_text)?;
    std::fs::write(&path, text).map_err(error_text)?;
    Ok(())
}

#[tauri::command]
pub fn import_settings(
    app: AppHandle,
    state: SharedState<'_>,
    path: String,
) -> AppResult<Settings> {
    let text = std::fs::read_to_string(&path).map_err(error_text)?;
    let payload: serde_json::Value = serde_json::from_str(&text).map_err(error_text)?;
    let settings_value = payload
        .get("settings")
        .cloned()
        .ok_or_else(|| "This file does not contain LiquidLyrics settings".to_string())?;
    let next: Settings = serde_json::from_value(settings_value).map_err(error_text)?;
    if let Some(themes) = payload.get("themes").and_then(|value| value.as_array()) {
        for theme_value in themes {
            if let Ok(mut theme) = serde_json::from_value::<Theme>(theme_value.clone()) {
                if theme.builtin {
                    continue;
                }
                if state
                    .db
                    .list_themes()
                    .unwrap_or_default()
                    .iter()
                    .any(|existing| existing.id == theme.id)
                {
                    theme.id = uuid::Uuid::new_v4().to_string();
                    theme.name = format!("{} (imported)", theme.name);
                }
                let _ = state.db.save_theme(&theme);
            }
        }
    }
    state
        .apply_settings(&app, next.clone())
        .map_err(error_text)?;
    Ok(next)
}

#[tauri::command]
pub fn get_media(state: SharedState<'_>) -> MediaSnapshot {
    current_media(&state)
}

#[tauri::command]
pub fn refresh_media(app: AppHandle, state: SharedState<'_>) -> AppResult<()> {
    state.spawn_lyrics_fetch(app, true);
    Ok(())
}

#[tauri::command]
pub fn playback_play_pause() -> bool {
    crate::media::send(crate::media::MediaCommand::PlayPause)
}

#[tauri::command]
pub fn playback_next() -> bool {
    crate::media::send(crate::media::MediaCommand::Next)
}

#[tauri::command]
pub fn playback_previous() -> bool {
    crate::media::send(crate::media::MediaCommand::Previous)
}

#[tauri::command]
pub fn playback_seek(position_ms: i64) -> bool {
    crate::media::send(crate::media::MediaCommand::Seek(position_ms.max(0)))
}

#[tauri::command]
pub fn get_current_lyrics(state: SharedState<'_>) -> Option<LyricsDoc> {
    state.lyrics.read().clone()
}

#[tauri::command]
pub fn get_lyrics_status(state: SharedState<'_>) -> LyricsStatus {
    state.lyrics_status.read().clone()
}

#[tauri::command]
pub async fn search_lyrics(
    state: SharedState<'_>,
    query: String,
) -> AppResult<Vec<LyricSearchResult>> {
    let state = state.inner().clone();
    let trimmed = query.trim().to_string();
    if trimmed.is_empty() {
        return Ok(Vec::new());
    }
    lyrics::lrclib::search_public(&state.http, &trimmed)
        .await
        .map_err(error_text)
}

#[tauri::command]
pub async fn fetch_search_result(state: SharedState<'_>, id: i64) -> AppResult<LyricsDoc> {
    let state = state.inner().clone();
    let query = current_query(&state);
    lyrics::fetch_result_by_id(&state.http, id, &query)
        .await
        .map_err(error_text)
}

#[tauri::command]
pub async fn apply_search_result(
    app: AppHandle,
    state: SharedState<'_>,
    id: i64,
    save_as_custom: bool,
) -> AppResult<()> {
    let state_ref = state.inner().clone();
    let query = current_query(&state_ref);
    let doc = lyrics::fetch_result_by_id(&state_ref.http, id, &query)
        .await
        .map_err(error_text)?;
    if save_as_custom {
        let lrc = lyrics::serialize_lrc(&doc);
        state_ref
            .db
            .save_custom_lyrics(
                &query.track_key,
                &query.title,
                &query.artist,
                &query.album,
                &lrc,
            )
            .map_err(error_text)?;
    } else {
        let cached = crate::db::CachedLyrics {
            track_key: query.track_key.clone(),
            title: query.title.clone(),
            artist: query.artist.clone(),
            album: query.album.clone(),
            duration_ms: query.duration_ms,
            synced: doc.synced,
            source: doc.source.clone(),
            lrc: if doc.synced {
                Some(lyrics::serialize_lrc(&doc))
            } else {
                None
            },
            plain: doc.plain.clone(),
            fetched_at: now_ms(),
            imported: false,
            instrumental: doc.instrumental,
        };
        state_ref
            .db
            .save_cached_lyrics(&cached)
            .map_err(error_text)?;
    }
    state_ref.apply_lyrics(&app, doc);
    Ok(())
}

#[tauri::command]
pub fn save_custom_lyrics(
    app: AppHandle,
    state: SharedState<'_>,
    lrc: String,
) -> AppResult<LyricsDoc> {
    let media = current_media(&state);
    if media.title.is_empty() {
        return Err("Play a track before saving custom lyrics".into());
    }
    let query = current_query(&state);
    state
        .db
        .save_custom_lyrics(
            &query.track_key,
            &query.title,
            &query.artist,
            &query.album,
            &lrc,
        )
        .map_err(error_text)?;
    let doc = build_doc_from_text(&query, &lrc)?;
    state.apply_lyrics(&app, doc.clone());
    Ok(doc)
}

fn build_doc_from_text(query: &LyricsQuery, text: &str) -> AppResult<LyricsDoc> {
    let parsed = crate::lrc::parse_lrc(text);
    if parsed.synced {
        Ok(crate::lrc::doc_from_parsed(
            parsed,
            &query.track_key,
            &query.title,
            &query.artist,
            &query.album,
            "local",
            "Local / imported",
            false,
            true,
        ))
    } else if let Some(plain) = parsed.plain {
        let mut doc = crate::lrc::doc_from_plain(
            &plain,
            &query.track_key,
            &query.title,
            &query.artist,
            &query.album,
            "local",
            "Local / imported",
        );
        doc.imported = true;
        Ok(doc)
    } else {
        Err("No usable lyrics found in this file".into())
    }
}

#[tauri::command]
pub fn import_lyrics_file(
    app: AppHandle,
    state: SharedState<'_>,
    path: String,
) -> AppResult<LyricsDoc> {
    let text = std::fs::read_to_string(&path).map_err(error_text)?;
    let media = current_media(&state);
    if media.title.is_empty() {
        return Err("Play a track before importing lyrics".into());
    }
    let query = current_query(&state);
    state
        .db
        .save_custom_lyrics(
            &query.track_key,
            &query.title,
            &query.artist,
            &query.album,
            &text,
        )
        .map_err(error_text)?;
    let doc = build_doc_from_text(&query, &text)?;
    state.apply_lyrics(&app, doc.clone());
    Ok(doc)
}

#[tauri::command]
pub fn delete_custom_lyrics(app: AppHandle, state: SharedState<'_>) -> AppResult<()> {
    let query = current_query(&state);
    state
        .db
        .delete_custom_lyrics(&query.track_key)
        .map_err(error_text)?;
    state.spawn_lyrics_fetch(app, true);
    Ok(())
}

#[tauri::command]
pub fn export_lrc(path: String, lrc: String) -> AppResult<()> {
    std::fs::write(&path, lrc).map_err(error_text)?;
    Ok(())
}

#[tauri::command]
pub fn list_themes(state: SharedState<'_>) -> Vec<Theme> {
    combined_themes(&state)
}

#[tauri::command]
pub fn save_theme(state: SharedState<'_>, mut theme: Theme) -> AppResult<Vec<Theme>> {
    if theme.id.trim().is_empty() {
        theme.id = uuid::Uuid::new_v4().to_string();
    }
    if state
        .db
        .list_themes()
        .unwrap_or_default()
        .iter()
        .any(|existing| existing.id == theme.id && !existing.builtin)
        || settings::builtin_theme_by_id(&theme.id).is_none()
    {
        theme.builtin = false;
        theme.name = theme.name.trim().to_string();
        if theme.name.is_empty() {
            theme.name = "Untitled theme".into();
        }
        state.db.save_theme(&theme).map_err(error_text)?;
    }
    Ok(combined_themes(&state))
}

#[tauri::command]
pub fn delete_theme(app: AppHandle, state: SharedState<'_>, id: String) -> AppResult<Vec<Theme>> {
    if settings::builtin_theme_by_id(&id).is_some() {
        return Err("Built-in themes cannot be deleted".into());
    }
    state.db.delete_theme(&id).map_err(error_text)?;
    let mut settings = state.settings();
    if settings.theme_id == id {
        settings.theme_id = "midnight-amoled".into();
        let _ = state.apply_settings(&app, settings);
    }
    Ok(combined_themes(&state))
}

#[tauri::command]
pub fn apply_theme(app: AppHandle, state: SharedState<'_>, id: String) -> AppResult<Settings> {
    let theme = combined_themes(&state)
        .into_iter()
        .find(|theme| theme.id == id)
        .ok_or_else(|| "Theme not found".to_string())?;
    let mut settings = state.settings();
    settings.theme_id = theme.id.clone();
    settings.style = theme.style.clone();
    state
        .apply_settings(&app, settings.clone())
        .map_err(error_text)?;
    Ok(settings)
}

#[tauri::command]
pub fn duplicate_theme(state: SharedState<'_>, id: String) -> AppResult<Vec<Theme>> {
    let base = combined_themes(&state)
        .into_iter()
        .find(|theme| theme.id == id)
        .ok_or_else(|| "Theme not found".to_string())?;
    let copy = Theme {
        id: uuid::Uuid::new_v4().to_string(),
        name: format!("{} Copy", base.name),
        builtin: false,
        created_at: now_ms(),
        updated_at: now_ms(),
        style: base.style,
    };
    state.db.save_theme(&copy).map_err(error_text)?;
    Ok(combined_themes(&state))
}

#[tauri::command]
pub fn export_theme(state: SharedState<'_>, id: String, path: String) -> AppResult<()> {
    let theme = combined_themes(&state)
        .into_iter()
        .find(|theme| theme.id == id)
        .ok_or_else(|| "Theme not found".to_string())?;
    let text = serde_json::to_string_pretty(&theme).map_err(error_text)?;
    std::fs::write(&path, text).map_err(error_text)?;
    Ok(())
}

#[tauri::command]
pub fn import_theme(state: SharedState<'_>, path: String) -> AppResult<Vec<Theme>> {
    let text = std::fs::read_to_string(&path).map_err(error_text)?;
    let mut theme: Theme = serde_json::from_str(&text)
        .map_err(|_| "This is not a valid LiquidLyrics theme file".to_string())?;
    theme.id = uuid::Uuid::new_v4().to_string();
    theme.builtin = false;
    if theme.name.trim().is_empty() {
        theme.name = "Imported theme".into();
    }
    let mut payload = theme;
    payload.created_at = now_ms();
    payload.updated_at = now_ms();
    state.db.save_theme(&payload).map_err(error_text)?;
    Ok(combined_themes(&state))
}

#[tauri::command]
pub fn get_themes(state: SharedState<'_>) -> Vec<Theme> {
    combined_themes(&state)
}

#[tauri::command]
pub fn list_monitors(app: AppHandle) -> Vec<MonitorInfo> {
    crate::display::list_monitors(&app)
}

#[tauri::command]
pub fn overlay_state(state: SharedState<'_>) -> OverlayRuntimeState {
    state.overlay.read().clone()
}

#[tauri::command]
pub fn overlay_show(app: AppHandle, state: SharedState<'_>) -> AppResult<()> {
    crate::overlay::show(&app, &state).map_err(error_text)
}

#[tauri::command]
pub fn overlay_hide(app: AppHandle, state: SharedState<'_>) -> AppResult<()> {
    crate::overlay::hide(&app, &state).map_err(error_text)
}

#[tauri::command]
pub fn overlay_toggle(app: AppHandle, state: SharedState<'_>) -> AppResult<()> {
    crate::overlay::toggle(&app, &state).map_err(error_text)
}

#[tauri::command]
pub fn overlay_set_click_through(
    app: AppHandle,
    state: SharedState<'_>,
    enabled: bool,
) -> AppResult<()> {
    crate::overlay::set_click_through(&app, &state, enabled).map_err(error_text)
}

#[tauri::command]
pub fn overlay_set_locked(app: AppHandle, state: SharedState<'_>, locked: bool) -> AppResult<()> {
    crate::overlay::set_locked(&app, &state, locked).map_err(error_text)
}

#[tauri::command]
pub fn overlay_set_always_on_top(
    app: AppHandle,
    state: SharedState<'_>,
    enabled: bool,
) -> AppResult<()> {
    crate::overlay::set_always_on_top(&app, &state, enabled).map_err(error_text)
}

#[tauri::command]
pub fn overlay_set_monitor(
    app: AppHandle,
    state: SharedState<'_>,
    monitor: String,
) -> AppResult<()> {
    crate::overlay::set_monitor(&app, &state, &monitor).map_err(error_text)
}

#[tauri::command]
pub fn overlay_recenter(app: AppHandle, state: SharedState<'_>) -> AppResult<()> {
    let mut settings = state.settings();
    settings.overlay.x = None;
    settings.overlay.y = None;
    state.apply_settings(&app, settings).map_err(error_text)
}

#[tauri::command]
pub fn overlay_set_bounds(
    app: AppHandle,
    state: SharedState<'_>,
    x: i32,
    y: i32,
    width: u32,
    height: u32,
) -> AppResult<()> {
    let mut settings = state.settings();
    settings.overlay.x = Some(x);
    settings.overlay.y = Some(y);
    settings.overlay.width = width.clamp(240, 3840);
    settings.overlay.height = height.clamp(110, 2160);
    state.apply_settings(&app, settings).map_err(error_text)
}

#[tauri::command]
pub fn get_shortcuts(state: SharedState<'_>) -> serde_json::Value {
    serde_json::json!({
        "bindings": state.settings().shortcuts,
        "conflicts": state.conflicts.read().clone(),
    })
}

#[tauri::command]
pub fn update_shortcut(
    app: AppHandle,
    state: SharedState<'_>,
    action: String,
    accelerator: String,
) -> AppResult<Vec<ShortcutConflict>> {
    let trimmed = accelerator.trim().to_string();
    if !trimmed.is_empty() && crate::shortcuts::parse_accelerator(&trimmed).is_none() {
        return Err("Unsupported shortcut combination".into());
    }
    let mut settings = state.settings();
    if trimmed.is_empty() {
        settings.shortcuts.remove(&action);
    } else {
        settings.shortcuts.insert(action, trimmed);
    }
    state.apply_settings(&app, settings).map_err(error_text)?;
    Ok(state.conflicts.read().clone())
}

#[tauri::command]
pub fn reset_shortcuts(app: AppHandle, state: SharedState<'_>) -> AppResult<Vec<ShortcutConflict>> {
    let mut settings = state.settings();
    settings.shortcuts = settings::default_shortcuts();
    state.apply_settings(&app, settings).map_err(error_text)?;
    Ok(state.conflicts.read().clone())
}

#[tauri::command]
pub fn validate_shortcut(accelerator: String) -> bool {
    crate::shortcuts::parse_accelerator(&accelerator).is_some()
}

#[tauri::command]
pub fn test_notification(app: AppHandle, kind: String) -> AppResult<()> {
    match kind.as_str() {
        "song" => {
            let media = current_media(&state_from(&app));
            crate::notifications::song_changed(&app, &media, &state_from(&app).settings());
        }
        "lyrics" => {
            let state = state_from(&app);
            let doc = state.lyrics.read().clone();
            if let Some(doc) = doc {
                crate::notifications::lyrics_found(&app, &doc, &state.settings());
            } else {
                crate::notifications::test(&app);
            }
        }
        "missing" => {
            let state = state_from(&app);
            crate::notifications::lyrics_missing(&app, &current_media(&state), &state.settings());
        }
        _ => crate::notifications::test(&app),
    }
    Ok(())
}

fn state_from(app: &AppHandle) -> Arc<AppState> {
    app.state::<Arc<AppState>>().inner().clone()
}

#[tauri::command]
pub fn clear_cache(app: AppHandle, state: SharedState<'_>) -> AppResult<()> {
    state.db.clear_cache().map_err(error_text)?;
    let _ = app.emit(EVT_LYRICS_STATUS, &state.lyrics_status.read().clone());
    Ok(())
}

#[tauri::command]
pub fn clear_history(app: AppHandle, state: SharedState<'_>) -> AppResult<()> {
    state.db.clear_history().map_err(error_text)?;
    let _ = app.emit(EVT_HISTORY, Vec::<HistoryEntry>::new());
    Ok(())
}

#[tauri::command]
pub fn open_data_dir(state: SharedState<'_>) -> AppResult<()> {
    std::process::Command::new("explorer")
        .arg(state.data_dir.display().to_string())
        .spawn()
        .map_err(error_text)?;
    Ok(())
}

#[tauri::command]
pub fn open_logs(state: SharedState<'_>) -> AppResult<()> {
    let logs = state.data_dir.join("logs");
    if !logs.exists() {
        std::fs::create_dir_all(&logs).map_err(error_text)?;
    }
    std::process::Command::new("explorer")
        .arg(logs.display().to_string())
        .spawn()
        .map_err(error_text)?;
    Ok(())
}

#[tauri::command]
pub fn diagnostics(app: AppHandle, state: SharedState<'_>) -> serde_json::Value {
    let memory = app
        .get_webview_window("main")
        .and_then(|window| window.url().ok())
        .map(|url| url.to_string())
        .unwrap_or_default();
    serde_json::json!({
        "version": app.package_info().version.to_string(),
        "identifier": app.config().identifier,
        "dataDir": state.data_dir.display().to_string(),
        "logFile": crate::logging::log_path().map(|path| path.display().to_string()),
        "cacheEntries": state.db.cache_count().unwrap_or(0),
        "userThemes": state.db.list_themes().unwrap_or_default().len(),
        "monitors": crate::display::list_monitors(&app).len(),
        "overlayVisible": state.overlay.read().visible,
        "webview": memory,
        "platform": std::env::consts::OS,
        "arch": std::env::consts::ARCH,
        "tauri": tauri::VERSION,
    })
}

#[tauri::command]
pub fn quit(app: AppHandle) {
    app.exit(0);
}

#[tauri::command]
pub fn show_main(app: AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.unminimize();
        let _ = window.set_focus();
    }
}

#[tauri::command]
pub fn hide_main(app: AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.hide();
    }
}

#[tauri::command]
pub fn minimize_main(app: AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.minimize();
    }
}

#[tauri::command]
pub fn toggle_maximize_main(app: AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let maximized = window.is_maximized().unwrap_or(false);
        if maximized {
            let _ = window.unmaximize();
        } else {
            let _ = window.maximize();
        }
    }
}

#[tauri::command]
pub fn close_main(app: AppHandle, _state: SharedState<'_>) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.hide();
    }
}

#[tauri::command]
pub fn notify_settings_changed(app: AppHandle, state: SharedState<'_>) {
    let _ = app.emit(EVT_SETTINGS, &state.settings());
}
