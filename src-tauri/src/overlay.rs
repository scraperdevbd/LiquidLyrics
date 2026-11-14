use anyhow::{Context, Result};
use tauri::{
    AppHandle, Emitter, LogicalPosition, LogicalSize, Manager, WebviewUrl, WebviewWindowBuilder,
};

use crate::models::OverlayRuntimeState;
use crate::settings::Settings;
use crate::state::{AppState, EVT_OVERLAY, EVT_SETTINGS};

const MARGIN: i32 = 8;

fn overlay_label() -> &'static str {
    "overlay"
}

pub fn ensure_window(app: &AppHandle, state: &AppState, settings: &Settings) -> Result<()> {
    if app.get_webview_window(overlay_label()).is_some() {
        return Ok(());
    }
    let window = WebviewWindowBuilder::new(
        app,
        overlay_label(),
        WebviewUrl::App("index.html#/overlay".into()),
    )
    .title("LiquidLyrics Lyrics")
    .inner_size(
        settings.overlay.width as f64,
        settings.overlay.height as f64,
    )
    .decorations(false)
    .transparent(true)
    .resizable(true)
    .shadow(false)
    .skip_taskbar(settings.overlay.hide_from_taskbar)
    .always_on_top(settings.overlay.always_on_top)
    .visible(false)
    .focused(false)
    .build()
    .context("failed to create the lyrics overlay window")?;

    let _ = window.set_always_on_top(settings.overlay.always_on_top);
    let _ = window.set_ignore_cursor_events(settings.overlay.click_through);

    #[cfg(windows)]
    {
        if settings.style.background.mode == "glass" || settings.style.background.mode == "blur" {
            let _ = window_vibrancy::apply_acrylic(&window, Some((8, 9, 16, 160)));
            *state.overlay_acrylic.lock() = true;
        }
    }
    crate::logging::info("overlay window created");
    Ok(())
}

fn target_bounds(app: &AppHandle, settings: &Settings) -> (i32, i32, u32, u32) {
    let width = settings.overlay.width.clamp(280, 3840);
    let height = settings.overlay.height.clamp(120, 2160);
    let monitor = crate::display::find_monitor(app, &settings.overlay.monitor);
    let (mut x, mut y) = (0i32, 0i32);
    if let Some(monitor) = monitor {
        let scale = monitor.scale_factor.max(0.1);
        let logical_x = (monitor.x as f64 / scale).round() as i32;
        let logical_y = (monitor.y as f64 / scale).round() as i32;
        let area_w = (monitor.width as f64 / scale).round() as i32;
        let area_h = (monitor.height as f64 / scale).round() as i32;
        x = logical_x + (area_w - width as i32) / 2;
        y = logical_y + (area_h as f64 * 0.72 - height as f64 / 2.0) as i32;
    }
    if let Some(saved_x) = settings.overlay.x {
        x = saved_x;
    }
    if let Some(saved_y) = settings.overlay.y {
        y = saved_y;
    }
    if let Some(monitor) = crate::display::find_monitor(app, &settings.overlay.monitor) {
        let scale = monitor.scale_factor.max(0.1);
        let logical_x = (monitor.x as f64 / scale).round() as i32;
        let logical_y = (monitor.y as f64 / scale).round() as i32;
        let logical_w = (monitor.width as f64 / scale).round() as i32;
        let logical_h = (monitor.height as f64 / scale).round() as i32;
        x = x.clamp(
            logical_x + MARGIN,
            (logical_x + logical_w - width as i32).max(logical_x + MARGIN),
        );
        y = y.clamp(
            logical_y + MARGIN,
            (logical_y + logical_h - height as i32).max(logical_y + MARGIN),
        );
    }
    (x, y, width, height)
}

pub fn apply_settings(app: &AppHandle, state: &AppState, settings: &Settings) {
    if let Err(error) = ensure_window(app, state, settings) {
        crate::logging::error(format!("{error}"));
        return;
    }
    let Some(window) = app.get_webview_window(overlay_label()) else {
        return;
    };
    let (x, y, width, height) = target_bounds(app, settings);
    let _ = window.set_size(LogicalSize::new(width as f64, height as f64));
    let _ = window.set_position(LogicalPosition::new(x, y));
    let _ = window.set_always_on_top(settings.overlay.always_on_top);
    let _ = window.set_skip_taskbar(settings.overlay.hide_from_taskbar);
    let _ = window.set_ignore_cursor_events(settings.overlay.click_through);
    if settings.overlay.visible {
        let _ = window.show();
    } else {
        let _ = window.hide();
    }

    #[cfg(windows)]
    {
        let wants_acrylic =
            settings.style.background.mode == "glass" || settings.style.background.mode == "blur";
        let mut active = state.overlay_acrylic.lock();
        if wants_acrylic && !*active {
            let _ = window_vibrancy::apply_acrylic(&window, Some((8, 9, 16, 160)));
            *active = true;
        } else if !wants_acrylic && *active {
            let _ = window_vibrancy::clear_acrylic(&window);
            *active = false;
        }
    }

    let runtime = OverlayRuntimeState {
        visible: settings.overlay.visible,
        click_through: settings.overlay.click_through,
        locked: settings.overlay.lock_position,
        always_on_top: settings.overlay.always_on_top,
        monitor: settings.overlay.monitor.clone(),
        x,
        y,
        width,
        height,
    };
    *state.overlay.write() = runtime.clone();
    let _ = app.emit(EVT_OVERLAY, &runtime);
}

pub fn show(app: &AppHandle, state: &AppState) -> Result<()> {
    let mut settings = state.settings();
    ensure_window(app, state, &settings)?;
    let window = app
        .get_webview_window(overlay_label())
        .context("overlay window is unavailable")?;
    let _ = window.set_always_on_top(settings.overlay.always_on_top);
    window.show()?;
    settings.overlay.visible = true;
    {
        let mut current = state.settings.write();
        *current = settings.clone();
    }
    let _ = state.db.save_settings(&settings);
    let _ = app.emit(EVT_SETTINGS, &settings);
    refresh_runtime(app, state);
    Ok(())
}

pub fn hide(app: &AppHandle, state: &AppState) -> Result<()> {
    let mut settings = state.settings();
    if let Some(window) = app.get_webview_window(overlay_label()) {
        window.hide()?;
    }
    settings.overlay.visible = false;
    {
        let mut current = state.settings.write();
        *current = settings.clone();
    }
    let _ = state.db.save_settings(&settings);
    let _ = app.emit(EVT_SETTINGS, &settings);
    refresh_runtime(app, state);
    Ok(())
}

pub fn toggle(app: &AppHandle, state: &AppState) -> Result<()> {
    let visible = app
        .get_webview_window(overlay_label())
        .map(|window| window.is_visible().unwrap_or(false))
        .unwrap_or(false);
    if visible {
        hide(app, state)
    } else {
        show(app, state)
    }
}

pub fn set_click_through(app: &AppHandle, state: &AppState, enabled: bool) -> Result<()> {
    let mut settings = state.settings();
    settings.overlay.click_through = enabled;
    state.apply_settings(app, settings)?;
    Ok(())
}

pub fn set_locked(app: &AppHandle, state: &AppState, locked: bool) -> Result<()> {
    let mut settings = state.settings();
    settings.overlay.lock_position = locked;
    state.apply_settings(app, settings)?;
    Ok(())
}

pub fn set_always_on_top(app: &AppHandle, state: &AppState, enabled: bool) -> Result<()> {
    let mut settings = state.settings();
    settings.overlay.always_on_top = enabled;
    state.apply_settings(app, settings)?;
    Ok(())
}

pub fn set_monitor(app: &AppHandle, state: &AppState, monitor: &str) -> Result<()> {
    let mut settings = state.settings();
    settings.overlay.monitor = monitor.to_string();
    settings.overlay.x = None;
    settings.overlay.y = None;
    state.apply_settings(app, settings)?;
    Ok(())
}

pub fn refresh_runtime(app: &AppHandle, state: &AppState) {
    let settings = state.settings();
    let Some(window) = app.get_webview_window(overlay_label()) else {
        return;
    };
    let position = window.outer_position().unwrap_or_default();
    let size = window.inner_size().unwrap_or_default();
    let scale = window.scale_factor().unwrap_or(1.0).max(0.1);
    let runtime = OverlayRuntimeState {
        visible: window.is_visible().unwrap_or(false),
        click_through: settings.overlay.click_through,
        locked: settings.overlay.lock_position,
        always_on_top: settings.overlay.always_on_top,
        monitor: settings.overlay.monitor.clone(),
        x: (position.x as f64 / scale).round() as i32,
        y: (position.y as f64 / scale).round() as i32,
        width: (size.width as f64 / scale).round() as u32,
        height: (size.height as f64 / scale).round() as u32,
    };
    *state.overlay.write() = runtime.clone();
    let _ = app.emit(EVT_OVERLAY, &runtime);
}

pub fn persist_bounds(app: &AppHandle, state: &AppState) {
    let Some(window) = app.get_webview_window(overlay_label()) else {
        return;
    };
    if window.is_fullscreen().unwrap_or(false) || window.is_maximized().unwrap_or(false) {
        return;
    }
    let position = match window.outer_position() {
        Ok(value) => value,
        Err(_) => return,
    };
    let size = match window.inner_size() {
        Ok(value) => value,
        Err(_) => return,
    };
    let scale = window.scale_factor().unwrap_or(1.0).max(0.1);
    let logical_x = (position.x as f64 / scale).round() as i32;
    let logical_y = (position.y as f64 / scale).round() as i32;
    let logical_w = (size.width as f64 / scale).round() as u32;
    let logical_h = (size.height as f64 / scale).round() as u32;
    {
        let mut settings = state.settings.write();
        if settings.overlay.x == Some(logical_x)
            && settings.overlay.y == Some(logical_y)
            && settings.overlay.width == logical_w
            && settings.overlay.height == logical_h
        {
            return;
        }
        settings.overlay.x = Some(logical_x);
        settings.overlay.y = Some(logical_y);
        settings.overlay.width = logical_w.max(240);
        settings.overlay.height = logical_h.max(120);
        let snapshot = settings.clone();
        drop(settings);
        let _ = state.db.save_settings(&snapshot);
    }
    refresh_runtime(app, state);
}
