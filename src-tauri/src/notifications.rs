use tauri::AppHandle;

use crate::settings::NotificationSettings;

pub fn song_changed(
    app: &AppHandle,
    media: &crate::models::MediaSnapshot,
    settings: &crate::settings::Settings,
) {
    let config = &settings.notifications;
    if !config.enabled || !config.song_changed || media.title.is_empty() {
        return;
    }
    let body = if media.artist.is_empty() {
        "Now playing".to_string()
    } else {
        format!("by {}", media.artist)
    };
    send(
        app,
        "LiquidLyrics · Now Playing",
        &format!("{} — {}", media.title, body),
    );
}

pub fn lyrics_found(
    app: &AppHandle,
    doc: &crate::models::LyricsDoc,
    settings: &crate::settings::Settings,
) {
    let config = &settings.notifications;
    if !config.enabled || !config.lyrics_found {
        return;
    }
    let kind = if doc.synced {
        "Synchronized lyrics ready"
    } else {
        "Plain lyrics ready"
    };
    send(app, "Lyrics found", &format!("{} · {}", doc.title, kind));
}

pub fn lyrics_missing(
    app: &AppHandle,
    media: &crate::models::MediaSnapshot,
    settings: &crate::settings::Settings,
) {
    let config = &settings.notifications;
    if !config.enabled || !config.lyrics_missing {
        return;
    }
    send(
        app,
        "Lyrics unavailable",
        &format!("No lyrics found for {}", media.title),
    );
}

pub fn player_disconnected(app: &AppHandle, settings: &NotificationSettings) {
    if !settings.enabled || !settings.player_disconnected {
        return;
    }
    send(
        app,
        "Player disconnected",
        "LiquidLyrics lost the media session. It will reconnect automatically.",
    );
}

pub fn test(app: &AppHandle) {
    send(
        app,
        "LiquidLyrics notifications are on",
        "This is how now-playing updates will appear.",
    );
}

fn send(app: &AppHandle, title: &str, body: &str) {
    use tauri_plugin_notification::NotificationExt;
    let _ = app.notification().builder().title(title).body(body).show();
}
