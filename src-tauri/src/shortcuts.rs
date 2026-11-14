use std::collections::HashSet;
use tauri::{AppHandle, Emitter, Manager};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

use crate::models::ShortcutConflict;
use crate::state::{AppState, EVT_SHORTCUTS};

pub fn parse_accelerator(value: &str) -> Option<Shortcut> {
    let mut modifiers = Modifiers::empty();
    let mut code: Option<Code> = None;
    for raw_part in value.split('+') {
        let part = raw_part.trim();
        if part.is_empty() {
            continue;
        }
        let lower = part.to_ascii_lowercase();
        match lower.as_str() {
            "ctrl" | "control" => modifiers |= Modifiers::CONTROL,
            "shift" => modifiers |= Modifiers::SHIFT,
            "alt" | "option" => modifiers |= Modifiers::ALT,
            "super" | "meta" | "win" | "cmd" => modifiers |= Modifiers::SUPER,
            "space" => code = Some(Code::Space),
            "enter" | "return" => code = Some(Code::Enter),
            "escape" | "esc" => code = Some(Code::Escape),
            "tab" => code = Some(Code::Tab),
            "backspace" => code = Some(Code::Backspace),
            "delete" | "del" => code = Some(Code::Delete),
            "insert" => code = Some(Code::Insert),
            "home" => code = Some(Code::Home),
            "end" => code = Some(Code::End),
            "pageup" => code = Some(Code::PageUp),
            "pagedown" => code = Some(Code::PageDown),
            "up" | "arrowup" => code = Some(Code::ArrowUp),
            "down" | "arrowdown" => code = Some(Code::ArrowDown),
            "left" | "arrowleft" => code = Some(Code::ArrowLeft),
            "right" | "arrowright" => code = Some(Code::ArrowRight),
            "minus" | "-" => code = Some(Code::Minus),
            "equal" | "=" => code = Some(Code::Equal),
            "comma" | "," => code = Some(Code::Comma),
            "period" | "." => code = Some(Code::Period),
            "slash" | "/" => code = Some(Code::Slash),
            "semicolon" | ";" => code = Some(Code::Semicolon),
            "quote" | "'" => code = Some(Code::Quote),
            "backquote" | "`" => code = Some(Code::Backquote),
            "bracketleft" | "[" => code = Some(Code::BracketLeft),
            "bracketright" | "]" => code = Some(Code::BracketRight),
            "backslash" | "\\" => code = Some(Code::Backslash),
            _ => {
                if let Some(rest) = lower.strip_prefix('f') {
                    if let Ok(number) = rest.parse::<u8>() {
                        code = match number {
                            1 => Some(Code::F1),
                            2 => Some(Code::F2),
                            3 => Some(Code::F3),
                            4 => Some(Code::F4),
                            5 => Some(Code::F5),
                            6 => Some(Code::F6),
                            7 => Some(Code::F7),
                            8 => Some(Code::F8),
                            9 => Some(Code::F9),
                            10 => Some(Code::F10),
                            11 => Some(Code::F11),
                            12 => Some(Code::F12),
                            _ => None,
                        };
                        continue;
                    }
                }
                let chars: Vec<char> = part.chars().collect();
                if chars.len() == 1 {
                    let ch = chars[0].to_ascii_uppercase();
                    if ch.is_ascii_alphabetic() {
                        code = code_for_letter(ch);
                    } else if ch.is_ascii_digit() {
                        code = code_for_digit(ch);
                    } else {
                        return None;
                    }
                } else {
                    return None;
                }
            }
        }
    }
    code.map(|code| Shortcut::new(Some(modifiers), code))
}

fn code_for_letter(ch: char) -> Option<Code> {
    Some(match ch {
        'A' => Code::KeyA,
        'B' => Code::KeyB,
        'C' => Code::KeyC,
        'D' => Code::KeyD,
        'E' => Code::KeyE,
        'F' => Code::KeyF,
        'G' => Code::KeyG,
        'H' => Code::KeyH,
        'I' => Code::KeyI,
        'J' => Code::KeyJ,
        'K' => Code::KeyK,
        'L' => Code::KeyL,
        'M' => Code::KeyM,
        'N' => Code::KeyN,
        'O' => Code::KeyO,
        'P' => Code::KeyP,
        'Q' => Code::KeyQ,
        'R' => Code::KeyR,
        'S' => Code::KeyS,
        'T' => Code::KeyT,
        'U' => Code::KeyU,
        'V' => Code::KeyV,
        'W' => Code::KeyW,
        'X' => Code::KeyX,
        'Y' => Code::KeyY,
        'Z' => Code::KeyZ,
        _ => return None,
    })
}

fn code_for_digit(ch: char) -> Option<Code> {
    Some(match ch {
        '0' => Code::Digit0,
        '1' => Code::Digit1,
        '2' => Code::Digit2,
        '3' => Code::Digit3,
        '4' => Code::Digit4,
        '5' => Code::Digit5,
        '6' => Code::Digit6,
        '7' => Code::Digit7,
        '8' => Code::Digit8,
        '9' => Code::Digit9,
        _ => return None,
    })
}

pub fn register_all(app: &AppHandle, state: &AppState) {
    let _ = app.global_shortcut().unregister_all();
    let settings = state.settings();
    let mut registered: Vec<(String, String)> = Vec::new();
    let mut conflicts: Vec<ShortcutConflict> = Vec::new();
    let mut seen: HashSet<String> = HashSet::new();
    for (action, accelerator) in &settings.shortcuts {
        if accelerator.trim().is_empty() {
            continue;
        }
        let normalized = accelerator.to_ascii_lowercase();
        if !seen.insert(normalized.clone()) {
            conflicts.push(ShortcutConflict {
                action: action.clone(),
                accelerator: accelerator.clone(),
                reason: "This shortcut is already assigned to another LiquidLyrics action".into(),
            });
            continue;
        }
        match parse_accelerator(accelerator) {
            Some(shortcut) => match app.global_shortcut().register(shortcut) {
                Ok(_) => registered.push((accelerator.clone(), action.clone())),
                Err(error) => conflicts.push(ShortcutConflict {
                    action: action.clone(),
                    accelerator: accelerator.clone(),
                    reason: format!(
                        "Windows refused the shortcut (possibly used by another app): {error}"
                    ),
                }),
            },
            None => conflicts.push(ShortcutConflict {
                action: action.clone(),
                accelerator: accelerator.clone(),
                reason: "Unsupported key combination".into(),
            }),
        }
    }
    *state.shortcuts.lock() = registered;
    *state.conflicts.write() = conflicts.clone();
    let payload = serde_json::json!({
        "bindings": settings.shortcuts,
        "conflicts": conflicts,
    });
    let _ = app.emit(EVT_SHORTCUTS, payload);
}

pub fn handle(app: &AppHandle, shortcut: &Shortcut) {
    let Some(state) = app
        .try_state::<std::sync::Arc<AppState>>()
        .map(|state| state.inner().clone())
    else {
        return;
    };
    let action = {
        let registered = state.shortcuts.lock();
        registered
            .iter()
            .find(|(accelerator, _)| {
                parse_accelerator(accelerator)
                    .map(|value| value == *shortcut)
                    .unwrap_or(false)
            })
            .map(|(_, action)| action.clone())
    };
    let Some(action) = action else { return };
    match action.as_str() {
        "toggleOverlay" => {
            let _ = crate::overlay::toggle(app, &state);
        }
        "hideOverlay" => {
            let _ = crate::overlay::hide(app, &state);
        }
        "showOverlay" => {
            let _ = crate::overlay::show(app, &state);
        }
        "fontIncrease" => adjust_font(app, &state, 2.0),
        "fontDecrease" => adjust_font(app, &state, -2.0),
        "previousLyric" => crate::media::seek_lyric(app, &state, -1),
        "nextLyric" => crate::media::seek_lyric(app, &state, 1),
        "openApp" => {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.show();
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }
        _ => {}
    }
}

fn adjust_font(app: &AppHandle, state: &AppState, delta: f32) {
    let mut settings = state.settings();
    let next = (settings.style.typography.font_size + delta).clamp(14.0, 96.0);
    settings.style.typography.font_size = next;
    let _ = state.apply_settings(app, settings);
}

pub fn handle_event(app: &AppHandle, shortcut: &Shortcut, state: &ShortcutState) {
    if *state == ShortcutState::Pressed {
        handle(app, shortcut);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_default_shortcuts() {
        for value in crate::settings::default_shortcuts().values() {
            assert!(
                parse_accelerator(value).is_some(),
                "failed to parse {value}"
            );
        }
    }

    #[test]
    fn rejects_unknown_keys() {
        assert!(parse_accelerator("Ctrl+Shift+NotAKey").is_none());
    }

    #[test]
    fn parses_arrow_keys() {
        assert!(parse_accelerator("Ctrl+Shift+Up").is_some());
        assert!(parse_accelerator("Alt+Left").is_some());
        assert!(parse_accelerator("F11").is_some());
    }
}
