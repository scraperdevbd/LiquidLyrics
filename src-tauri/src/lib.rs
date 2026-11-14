#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod autostart;
mod commands;
mod db;
mod display;
mod logging;
mod lrc;
mod lyrics;
mod media;
mod models;
mod notifications;
mod overlay;
mod settings;
mod shortcuts;
mod state;
mod sync;
mod tray;

use std::sync::Arc;
use tauri::{Manager, WindowEvent};

use db::Database;
use state::AppState;

fn initialize(app: &tauri::App) -> anyhow::Result<()> {
    let data_dir = app
        .path()
        .app_data_dir()
        .unwrap_or_else(|_| std::path::PathBuf::from("."));
    std::fs::create_dir_all(&data_dir)?;
    logging::init(&data_dir);
    logging::info(format!("LiquidLyrics {} starting", app.package_info().version));
    logging::info(format!("data directory: {}", data_dir.display()));

    let ll_db = data_dir.join("liquidlyrics.db");
    let legacy_db = data_dir.join("vlunar.db");
    if !ll_db.exists() && legacy_db.exists() {
        let _ = std::fs::copy(&legacy_db, &ll_db);
    }
    let database = Database::open(&ll_db).or_else(|error| {
        logging::error(format!("primary database unavailable: {error}"));
        Database::open(&std::env::temp_dir().join("liquidlyrics-fallback.db"))
    })?;
    let mut settings = database.load_settings()?.unwrap_or_default();
    if settings.schema_version < settings::SCHEMA_VERSION {
        settings.schema_version = settings::SCHEMA_VERSION;
    }
    database.save_settings(&settings)?;

    let state = Arc::new(AppState::new(database, settings.clone(), data_dir));
    app.manage(state.clone());

    tray::create(app.handle(), &state)?;
    shortcuts::register_all(app.handle(), &state);
    autostart::apply(app.handle(), settings.behavior.start_with_windows);

    if let Err(error) = overlay::ensure_window(app.handle(), &state, &settings) {
        logging::error(format!("could not prepare overlay: {error}"));
    }
    overlay::apply_settings(app.handle(), &state, &settings);

    sync::start(app.handle().clone());
    media::start(app.handle().clone());
    display_watch(app.handle().clone());

    let handle = app.handle().clone();
    let start_minimized =
        settings.behavior.start_minimized || settings.behavior.auto_hide_main_on_start;
    std::thread::spawn(move || {
        std::thread::sleep(std::time::Duration::from_millis(1700));
        let inner = handle.clone();
        let _ = handle.run_on_main_thread(move || {
            if let Some(splash) = inner.get_webview_window("splash") {
                let _ = splash.close();
            }
            if !start_minimized {
                tray::show_main(&inner);
            }
        });
    });

    Ok(())
}

fn display_watch(app: tauri::AppHandle) {
    std::thread::spawn(move || {
        let mut fingerprint = String::new();
        loop {
            std::thread::sleep(std::time::Duration::from_secs(5));
            let monitors = display::list_monitors(&app);
            let next = monitors
                .iter()
                .map(|monitor| {
                    format!(
                        "{}:{}:{}:{}:{}",
                        monitor.name, monitor.x, monitor.y, monitor.width, monitor.height
                    )
                })
                .collect::<Vec<_>>()
                .join("|");
            if fingerprint.is_empty() {
                fingerprint = next;
                continue;
            }
            if next != fingerprint {
                fingerprint = next;
                logging::info("display configuration changed; revalidating overlay bounds");
                if let Some(managed) = app.try_state::<Arc<AppState>>() {
                    let state = managed.inner().clone();
                    let settings = state.settings();
                    overlay::apply_settings(&app, &state, &settings);
                    display::emit_changed(&app);
                }
            }
        }
    });
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _argv, _cwd| {
            tray::show_main(app);
        }))
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, shortcut, event| {
                    shortcuts::handle_event(app, shortcut, &event.state);
                })
                .build(),
        )
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec!["--minimized"]),
        ))
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            if let Err(error) = initialize(app) {
                logging::error(format!("startup failed: {error}"));
                return Err(Box::<dyn std::error::Error>::from(error));
            }
            Ok(())
        })
        .on_window_event(|window, event| match event {
            WindowEvent::CloseRequested { api, .. } => {
                let app = window.app_handle();
                if window.label() == "overlay" {
                    api.prevent_close();
                    if let Some(managed) = app.try_state::<Arc<AppState>>() {
                        let state = managed.inner().clone();
                        let _ = overlay::hide(app, &state);
                    }
                } else if window.label() == "main" {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
            WindowEvent::Moved(_) | WindowEvent::Resized(_) if window.label() == "overlay" => {
                let app = window.app_handle();
                if let Some(managed) = app.try_state::<Arc<AppState>>() {
                    let state = managed.inner().clone();
                    overlay::persist_bounds(app, &state);
                }
            }
            _ => {}
        })
        .invoke_handler(tauri::generate_handler![
            commands::bootstrap,
            commands::get_settings,
            commands::update_settings,
            commands::reset_settings,
            commands::set_lyrics_offset,
            commands::export_settings,
            commands::import_settings,
            commands::get_media,
            commands::refresh_media,
            commands::playback_play_pause,
            commands::playback_next,
            commands::playback_previous,
            commands::playback_seek,
            commands::get_current_lyrics,
            commands::get_lyrics_status,
            commands::search_lyrics,
            commands::fetch_search_result,
            commands::apply_search_result,
            commands::save_custom_lyrics,
            commands::import_lyrics_file,
            commands::delete_custom_lyrics,
            commands::export_lrc,
            commands::list_themes,
            commands::get_themes,
            commands::save_theme,
            commands::delete_theme,
            commands::apply_theme,
            commands::duplicate_theme,
            commands::export_theme,
            commands::import_theme,
            commands::list_monitors,
            commands::overlay_state,
            commands::overlay_show,
            commands::overlay_hide,
            commands::overlay_toggle,
            commands::overlay_set_click_through,
            commands::overlay_set_locked,
            commands::overlay_set_always_on_top,
            commands::overlay_set_monitor,
            commands::overlay_recenter,
            commands::overlay_set_bounds,
            commands::get_shortcuts,
            commands::update_shortcut,
            commands::reset_shortcuts,
            commands::validate_shortcut,
            commands::test_notification,
            commands::clear_cache,
            commands::clear_history,
            commands::open_data_dir,
            commands::open_logs,
            commands::diagnostics,
            commands::quit,
            commands::show_main,
            commands::hide_main,
            commands::minimize_main,
            commands::toggle_maximize_main,
            commands::close_main,
            commands::notify_settings_changed,
        ])
        .run(tauri::generate_context!())
        .expect("error while running LiquidLyrics");
}
