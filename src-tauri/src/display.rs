use tauri::{AppHandle, Emitter};

use crate::models::MonitorInfo;

pub fn emit_changed(app: &AppHandle) {
    let monitors = list_monitors(app);
    let _ = app.emit("monitors:changed", &monitors);
}

pub fn list_monitors(app: &AppHandle) -> Vec<MonitorInfo> {
    let primary = app.primary_monitor().ok().flatten();
    let mut monitors = Vec::new();
    let Ok(list) = app.available_monitors() else {
        return monitors;
    };
    for (index, monitor) in list.iter().enumerate() {
        let position = monitor.position();
        let size = monitor.size();
        let scale = monitor.scale_factor();
        let is_primary = primary
            .as_ref()
            .map(|value| value.position() == monitor.position() && value.size() == monitor.size())
            .unwrap_or(index == 0);
        let name = monitor
            .name()
            .cloned()
            .unwrap_or_else(|| format!("Display {}", index + 1));
        let label = if is_primary {
            format!("{name} · Primary")
        } else {
            name.clone()
        };
        monitors.push(MonitorInfo {
            name,
            label,
            x: position.x,
            y: position.y,
            width: size.width,
            height: size.height,
            scale_factor: scale,
            is_primary,
        });
    }
    monitors.sort_by_key(|monitor| (monitor.x, monitor.y));
    monitors
}

pub fn find_monitor(app: &AppHandle, name: &str) -> Option<MonitorInfo> {
    let monitors = list_monitors(app);
    if name == "primary" || name.is_empty() {
        return monitors
            .iter()
            .find(|monitor| monitor.is_primary)
            .cloned()
            .or_else(|| monitors.first().cloned());
    }
    monitors
        .iter()
        .find(|monitor| monitor.name == name)
        .cloned()
        .or_else(|| monitors.iter().find(|monitor| monitor.is_primary).cloned())
        .or_else(|| monitors.first().cloned())
}
