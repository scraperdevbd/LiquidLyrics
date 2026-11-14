use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager};

use crate::models::MediaSnapshot;
use crate::state::AppState;

pub fn show_main(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.unminimize();
        let _ = window.set_focus();
    }
}

pub fn navigate(app: &AppHandle, page: &str) {
    show_main(app);
    let _ = app.emit("nav:goto", page.to_string());
}

pub fn create(app: &AppHandle, state: &AppState) -> tauri::Result<()> {
    let now_playing =
        MenuItem::with_id(app, "now_playing", "No track playing", false, None::<&str>)?;
    let open = MenuItem::with_id(app, "open", "Open LiquidLyrics", true, None::<&str>)?;
    let run_background = MenuItem::with_id(
        app,
        "run_background",
        "Run in background (Minimize to tray)",
        true,
        None::<&str>,
    )?;
    let toggle = MenuItem::with_id(
        app,
        "toggle_overlay",
        "Toggle Lyrics Overlay",
        true,
        None::<&str>,
    )?;
    let show = MenuItem::with_id(app, "show_overlay", "Show Lyrics", true, None::<&str>)?;
    let hide = MenuItem::with_id(app, "hide_overlay", "Hide Lyrics", true, None::<&str>)?;
    let settings = MenuItem::with_id(app, "settings", "Settings", true, None::<&str>)?;
    let about = MenuItem::with_id(app, "about", "About LiquidLyrics", true, None::<&str>)?;
    let exit = MenuItem::with_id(app, "exit", "Exit LiquidLyrics", true, None::<&str>)?;
    let separator = PredefinedMenuItem::separator(app)?;
    let separator2 = PredefinedMenuItem::separator(app)?;
    let menu = Menu::with_items(
        app,
        &[
            &now_playing,
            &separator,
            &open,
            &run_background,
            &toggle,
            &show,
            &hide,
            &separator2,
            &settings,
            &about,
            &exit,
        ],
    )?;

    let icon = app.default_window_icon().cloned();
    let mut builder = TrayIconBuilder::with_id("liquidlyrics-tray")
        .tooltip("LiquidLyrics — Your Music. Your Moments.")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| {
            let state = app
                .try_state::<std::sync::Arc<AppState>>()
                .map(|state| state.inner().clone());
            match event.id().as_ref() {
                "open" => show_main(app),
                "run_background" => {
                    if let Some(window) = app.get_webview_window("main") {
                        let _ = window.hide();
                    }
                }
                "toggle_overlay" => {
                    if let Some(state) = &state {
                        let _ = crate::overlay::toggle(app, state);
                    }
                }
                "show_overlay" => {
                    if let Some(state) = &state {
                        let _ = crate::overlay::show(app, state);
                    }
                }
                "hide_overlay" => {
                    if let Some(state) = &state {
                        let _ = crate::overlay::hide(app, state);
                    }
                }
                "settings" => navigate(app, "settings"),
                "about" => navigate(app, "about"),
                "exit" => app.exit(0),
                _ => {}
            }
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                show_main(tray.app_handle());
            }
        });
    if let Some(icon) = icon {
        builder = builder.icon(icon);
    }
    let tray = builder.build(app)?;
    *state.tray_now_playing.lock() = Some(now_playing);
    *state.tray_icon.lock() = Some(tray);
    Ok(())
}

pub fn update_song(state: &AppState, media: &MediaSnapshot) {
    let label = if media.title.is_empty() {
        "No track playing".to_string()
    } else if media.artist.is_empty() {
        media.title.clone()
    } else {
        format!("{} — {}", media.title, media.artist)
    };
    if let Some(item) = state.tray_now_playing.lock().as_ref() {
        let _ = item.set_text(label.clone());
    }
    if let Some(tray) = state.tray_icon.lock().as_ref() {
        let _ = tray.set_tooltip(Some(format!("LiquidLyrics — {label}")));
    }
}
