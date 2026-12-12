use serde::{Deserialize, Serialize};
use std::collections::HashMap;

pub const SCHEMA_VERSION: u32 = 1;

fn d_font_family() -> String {
    "Inter Variable".into()
}
fn d_font_size() -> f32 {
    38.0
}
fn d_font_weight() -> u32 {
    650
}
fn d_line_height() -> f32 {
    1.28
}
fn d_active_color() -> String {
    "#FFFFFF".into()
}
fn d_inactive_color() -> String {
    "#9AA1B2".into()
}
fn d_align() -> String {
    "center".into()
}
fn d_visible_lines() -> u32 {
    5
}
fn d_line_gap() -> f32 {
    22.0
}
fn d_active_pos() -> f32 {
    0.5
}
fn d_radius() -> f32 {
    26.0
}
fn d_border_color() -> String {
    "rgba(255,255,255,0.10)".into()
}
fn d_theme_id() -> String {
    "midnight-amoled".into()
}
fn d_bg_color() -> String {
    "#08080D".into()
}
fn d_grad_from() -> String {
    "#8E9CFF".into()
}
fn d_grad_to() -> String {
    "#63E2D0".into()
}
fn d_anim_duration() -> u32 {
    640
}
fn d_easing() -> String {
    "cubic-bezier(0.16, 1, 0.3, 1)".into()
}
fn d_preset() -> String {
    "apple".into()
}
fn d_offset() -> i32 {
    0
}
fn d_provider() -> Vec<String> {
    vec!["lrclib".into()]
}
fn d_scale() -> f32 {
    1.0
}
fn d_width() -> u32 {
    900
}
fn d_height() -> u32 {
    260
}
fn d_font_shadow_blur() -> f32 {
    24.0
}
fn d_outline_width() -> f32 {
    1.5
}
fn d_max_width() -> f32 {
    84.0
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Typography {
    pub font_family: String,
    pub font_size: f32,
    pub font_weight: u32,
    pub letter_spacing: f32,
    pub line_height: f32,
    pub align: String,
    pub text_color: String,
    pub active_color: String,
    pub inactive_color: String,
    pub inactive_opacity: f32,
    pub gradient_text: bool,
    pub gradient_from: String,
    pub gradient_to: String,
    pub text_opacity: f32,
    pub text_shadow: bool,
    pub shadow_color: String,
    pub shadow_blur: f32,
    pub text_outline: bool,
    pub outline_color: String,
    pub outline_width: f32,
}

impl Default for Typography {
    fn default() -> Self {
        Self {
            font_family: d_font_family(),
            font_size: d_font_size(),
            font_weight: d_font_weight(),
            letter_spacing: -0.2,
            line_height: d_line_height(),
            align: d_align(),
            text_color: "#F4F6FF".into(),
            active_color: d_active_color(),
            inactive_color: d_inactive_color(),
            inactive_opacity: 0.42,
            gradient_text: false,
            gradient_from: d_grad_from(),
            gradient_to: d_grad_to(),
            text_opacity: 1.0,
            text_shadow: true,
            shadow_color: "rgba(0,0,0,0.55)".into(),
            shadow_blur: d_font_shadow_blur(),
            text_outline: false,
            outline_color: "rgba(0,0,0,0.6)".into(),
            outline_width: d_outline_width(),
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct LyricLayout {
    pub visible_lines: u32,
    pub line_gap: f32,
    pub active_position: f32,
    pub show_artwork: bool,
    pub show_title: bool,
    pub show_artist: bool,
    pub show_album: bool,
    pub show_progress: bool,
    pub max_width: f32,
    pub blur_inactive: bool,
}

impl Default for LyricLayout {
    fn default() -> Self {
        Self {
            visible_lines: d_visible_lines(),
            line_gap: d_line_gap(),
            active_position: d_active_pos(),
            show_artwork: false,
            show_title: true,
            show_artist: true,
            show_album: false,
            show_progress: true,
            max_width: d_max_width(),
            blur_inactive: false,
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct BackgroundStyle {
    pub mode: String,
    pub color: String,
    pub gradient_from: String,
    pub gradient_to: String,
    pub gradient_angle: f32,
    pub image: Option<String>,
    pub artwork_tint: f32,
    pub opacity: f32,
    pub blur: f32,
    pub border: bool,
    pub border_color: String,
    pub border_width: f32,
    pub radius: f32,
    pub padding: f32,
    pub vignette: bool,
    pub effect: String,
}

impl Default for BackgroundStyle {
    fn default() -> Self {
        Self {
            mode: "glass".into(),
            color: d_bg_color(),
            gradient_from: "#12142A".into(),
            gradient_to: "#07070B".into(),
            gradient_angle: 145.0,
            image: None,
            artwork_tint: 0.55,
            opacity: 0.72,
            blur: 22.0,
            border: true,
            border_color: d_border_color(),
            border_width: 1.0,
            radius: d_radius(),
            padding: 26.0,
            vignette: true,
            effect: "none".into(),
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct AnimationStyle {
    pub preset: String,
    pub duration_ms: u32,
    pub easing: String,
    pub direction: String,
    pub fade_intensity: f32,
    pub blur_intensity: f32,
    pub scale_intensity: f32,
    pub word_highlight: bool,
    pub scroll_behavior: String,
    pub enabled: bool,
}

impl Default for AnimationStyle {
    fn default() -> Self {
        Self {
            preset: d_preset(),
            duration_ms: d_anim_duration(),
            easing: d_easing(),
            direction: "up".into(),
            fade_intensity: 0.7,
            blur_intensity: 6.0,
            scale_intensity: 0.06,
            word_highlight: true,
            scroll_behavior: "smooth".into(),
            enabled: true,
        }
    }
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct OverlayStyle {
    pub typography: Typography,
    pub layout: LyricLayout,
    pub background: BackgroundStyle,
    pub animation: AnimationStyle,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct OverlaySettings {
    pub visible: bool,
    pub auto_show: bool,
    pub always_on_top: bool,
    pub click_through: bool,
    pub lock_position: bool,
    pub monitor: String,
    pub x: Option<i32>,
    pub y: Option<i32>,
    pub width: u32,
    pub height: u32,
    pub scale: f32,
    pub hide_from_taskbar: bool,
    pub hide_when_paused: bool,
    pub hide_when_stopped: bool,
}

impl Default for OverlaySettings {
    fn default() -> Self {
        Self {
            visible: false,
            auto_show: true,
            always_on_top: true,
            click_through: false,
            lock_position: false,
            monitor: "primary".into(),
            x: None,
            y: None,
            width: d_width(),
            height: d_height(),
            scale: d_scale(),
            hide_from_taskbar: true,
            hide_when_paused: false,
            hide_when_stopped: true,
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct BehaviorSettings {
    pub start_with_windows: bool,
    pub start_minimized: bool,
    pub close_to_tray: bool,
    pub auto_hide_main_on_start: bool,
    pub show_tray_notifications: bool,
    pub reduce_motion: bool,
    pub confirm_exit: bool,
}

impl Default for BehaviorSettings {
    fn default() -> Self {
        Self {
            start_with_windows: false,
            start_minimized: false,
            close_to_tray: true,
            auto_hide_main_on_start: false,
            show_tray_notifications: true,
            reduce_motion: false,
            confirm_exit: false,
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct LyricsSettings {
    pub auto_fetch: bool,
    pub offset_ms: i32,
    pub providers: Vec<String>,
    pub save_history: bool,
    pub cache_days: u32,
    pub search_on_start: bool,
}

impl Default for LyricsSettings {
    fn default() -> Self {
        Self {
            auto_fetch: true,
            offset_ms: d_offset(),
            providers: d_provider(),
            save_history: true,
            cache_days: 90,
            search_on_start: true,
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct NotificationSettings {
    pub enabled: bool,
    pub song_changed: bool,
    pub lyrics_found: bool,
    pub lyrics_missing: bool,
    pub player_disconnected: bool,
    pub sync_issue: bool,
    pub quiet_when_fullscreen: bool,
}

impl Default for NotificationSettings {
    fn default() -> Self {
        Self {
            enabled: true,
            song_changed: true,
            lyrics_found: false,
            lyrics_missing: false,
            player_disconnected: true,
            sync_issue: false,
            quiet_when_fullscreen: true,
        }
    }
}

pub fn default_shortcuts() -> HashMap<String, String> {
    HashMap::from([
        ("toggleOverlay".into(), "Ctrl+Shift+L".into()),
        ("hideOverlay".into(), "Ctrl+Shift+H".into()),
        ("showOverlay".into(), "Ctrl+Shift+A".into()),
        ("fontIncrease".into(), "Ctrl+Shift+Up".into()),
        ("fontDecrease".into(), "Ctrl+Shift+Down".into()),
        ("previousLyric".into(), "Ctrl+Shift+Left".into()),
        ("nextLyric".into(), "Ctrl+Shift+Right".into()),
        ("openApp".into(), "Ctrl+Shift+O".into()),
    ])
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct OrbSettings {
    pub enabled: bool,
    pub count: u8,          // 1 or 2
    pub color1: String,     // e.g. "#6366f1"
    pub color2: String,     // e.g. "#ec4899"
    pub speed: f32,         // 0.2 to 3.0 (default 1.0)
    pub radius: f32,        // 100.0 to 600.0 (default 280.0)
    pub blur: f32,          // 20.0 to 120.0 (default 60.0)
    #[serde(alias = "music_reactive")]
    pub music_reactive: bool,
}

impl Default for OrbSettings {
    fn default() -> Self {
        Self {
            enabled: true,
            count: 2,
            color1: "#6366f1".into(),
            color2: "#ec4899".into(),
            speed: 1.0,
            radius: 280.0,
            blur: 60.0,
            music_reactive: true,
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Settings {
    pub schema_version: u32,
    pub theme_id: String,
    pub overlay: OverlaySettings,
    pub style: OverlayStyle,
    pub behavior: BehaviorSettings,
    pub lyrics: LyricsSettings,
    pub notifications: NotificationSettings,
    pub shortcuts: HashMap<String, String>,
    pub ui: UiSettings,
    pub orbs: OrbSettings,
}

#[allow(dead_code)]
pub type AppSettings = Settings;

impl Default for Settings {
    fn default() -> Self {
        Self {
            schema_version: SCHEMA_VERSION,
            theme_id: d_theme_id(),
            overlay: OverlaySettings::default(),
            style: OverlayStyle::default(),
            behavior: BehaviorSettings::default(),
            lyrics: LyricsSettings::default(),
            notifications: NotificationSettings::default(),
            shortcuts: default_shortcuts(),
            ui: UiSettings::default(),
            orbs: OrbSettings::default(),
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct UiSettings {
    pub sidebar_collapsed: bool,
    pub home_greeting: String,
    pub accent: String,
}

impl Default for UiSettings {
    fn default() -> Self {
        Self {
            sidebar_collapsed: false,
            home_greeting: "Welcome back".into(),
            accent: "#8E9CFF".into(),
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct Theme {
    pub id: String,
    pub name: String,
    pub builtin: bool,
    pub created_at: i64,
    pub updated_at: i64,
    pub style: OverlayStyle,
}

fn theme(id: &str, name: &str, style: OverlayStyle) -> Theme {
    Theme {
        id: id.into(),
        name: name.into(),
        builtin: true,
        created_at: 0,
        updated_at: 0,
        style,
    }
}

pub fn builtin_themes() -> Vec<Theme> {
    let mut list = Vec::new();

    // 1. Midnight AMOLED
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.color = "#08080D".into();
    s.background.opacity = 0.72;
    s.typography.font_size = 38.0;
    list.push(theme("midnight-amoled", "Midnight AMOLED", s));

    // 2. Arctic Glass
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.color = "#0C1420".into();
    s.background.opacity = 0.55;
    s.background.gradient_from = "#1F3550".into();
    s.background.gradient_to = "#0A111C".into();
    s.background.border_color = "rgba(160,220,255,0.22)".into();
    s.typography.active_color = "#EAF7FF".into();
    s.typography.inactive_color = "#8FAFC8".into();
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#BFE9FF".into();
    s.typography.gradient_to = "#7FC8FF".into();
    list.push(theme("arctic-glass", "Arctic Glass", s));

    // 3. Obsidian
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.color = "#0A0A0C".into();
    s.background.opacity = 0.86;
    s.background.border_color = "rgba(255,255,255,0.08)".into();
    s.typography.font_weight = 700;
    s.typography.letter_spacing = -0.4;
    s.animation.preset = "fade".into();
    list.push(theme("obsidian", "Obsidian", s));

    // 4. Minimal White
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.color = "#F4F4F6".into();
    s.background.opacity = 0.94;
    s.background.border_color = "rgba(0,0,0,0.08)".into();
    s.typography.active_color = "#101014".into();
    s.typography.inactive_color = "#7A7A85".into();
    s.typography.text_color = "#101014".into();
    s.typography.shadow_color = "rgba(255,255,255,0.8)".into();
    s.typography.gradient_text = false;
    list.push(theme("minimal-white", "Minimal White", s));

    // 5. macOS Liquid Glass
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.opacity = 0.38;
    s.background.blur = 34.0;
    s.background.radius = 30.0;
    s.background.border_color = "rgba(255,255,255,0.28)".into();
    s.typography.font_family = "Inter Variable".into();
    s.typography.font_weight = 600;
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#FFFFFF".into();
    s.typography.gradient_to = "#D6E4FF".into();
    s.animation.preset = "apple".into();
    list.push(theme("macos-liquid-glass", "macOS Liquid Glass", s));

    // 6. Aurora
    let mut s = OverlayStyle::default();
    s.background.mode = "gradient".into();
    s.background.gradient_from = "#0B3B3C".into();
    s.background.gradient_to = "#24103F".into();
    s.background.opacity = 0.8;
    s.background.blur = 26.0;
    s.background.border_color = "rgba(120,255,214,0.24)".into();
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#7DFFE0".into();
    s.typography.gradient_to = "#B79CFF".into();
    s.typography.inactive_color = "#8FC6C2".into();
    s.animation.preset = "float".into();
    list.push(theme("aurora", "Aurora", s));

    // 7. Cyberpunk
    let mut s = OverlayStyle::default();
    s.background.mode = "gradient".into();
    s.background.gradient_from = "#160021".into();
    s.background.gradient_to = "#001B24".into();
    s.background.opacity = 0.88;
    s.background.border_color = "rgba(255,0,200,0.32)".into();
    s.typography.font_weight = 800;
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#FF2BD6".into();
    s.typography.gradient_to = "#26E8FF".into();
    s.typography.inactive_color = "#7A5C8F".into();
    s.animation.preset = "scale".into();
    s.animation.duration_ms = 420;
    list.push(theme("cyberpunk", "Cyberpunk", s));

    // 8. Sunset
    let mut s = OverlayStyle::default();
    s.background.mode = "gradient".into();
    s.background.gradient_from = "#3A1220".into();
    s.background.gradient_to = "#1A0A12".into();
    s.background.gradient_angle = 160.0;
    s.background.opacity = 0.82;
    s.background.border_color = "rgba(255,170,120,0.24)".into();
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#FFC48A".into();
    s.typography.gradient_to = "#FF7A9C".into();
    s.typography.inactive_color = "#A8787E".into();
    list.push(theme("sunset", "Sunset", s));

    // 9. Spotify inspired
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.color = "#0B0F0C".into();
    s.background.opacity = 0.9;
    s.background.border_color = "rgba(30,215,96,0.22)".into();
    s.typography.active_color = "#1ED760".into();
    s.typography.inactive_color = "#6E7B72".into();
    s.typography.font_weight = 750;
    s.animation.preset = "karaoke".into();
    list.push(theme("spotify", "Spotify Inspired", s));

    // 10. Pure Transparent
    let mut s = OverlayStyle::default();
    s.background.mode = "transparent".into();
    s.background.opacity = 0.0;
    s.background.border = false;
    s.background.vignette = false;
    s.typography.text_shadow = true;
    s.typography.shadow_blur = 30.0;
    s.typography.shadow_color = "rgba(0,0,0,0.85)".into();
    s.layout.show_progress = false;
    list.push(theme("pure-transparent", "Pure Transparent", s));

    // 11. Paper Ink
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.color = "#EFE9DC".into();
    s.background.opacity = 0.95;
    s.background.border_color = "rgba(60,46,30,0.14)".into();
    s.background.radius = 18.0;
    s.typography.font_family = "Cormorant Garamond Variable".into();
    s.typography.font_size = 42.0;
    s.typography.font_weight = 600;
    s.typography.active_color = "#1C1710".into();
    s.typography.inactive_color = "#8B7E6B".into();
    s.typography.text_color = "#1C1710".into();
    s.typography.gradient_text = false;
    s.animation.preset = "cinematic-fade".into();
    list.push(theme("paper-ink", "Paper Ink", s));

    // 12. Nocturne
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.color = "#0A0E1A".into();
    s.background.opacity = 0.7;
    s.background.blur = 28.0;
    s.background.border_color = "rgba(180,196,255,0.16)".into();
    s.typography.font_family = "Playfair Display Variable".into();
    s.typography.font_size = 39.0;
    s.typography.font_weight = 620;
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#F5F0E6".into();
    s.typography.gradient_to = "#A7B6E8".into();
    s.typography.inactive_color = "#66708F".into();
    s.animation.preset = "cinematic-focus".into();
    list.push(theme("nocturne", "Nocturne", s));

    // 13. Terminal
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.color = "#050A06".into();
    s.background.opacity = 0.96;
    s.background.border_color = "rgba(80,255,140,0.25)".into();
    s.background.radius = 8.0;
    s.typography.font_family = "JetBrains Mono Variable".into();
    s.typography.font_size = 28.0;
    s.typography.font_weight = 500;
    s.typography.letter_spacing = 0.2;
    s.typography.active_color = "#78FFA8".into();
    s.typography.inactive_color = "#2E6B45".into();
    s.typography.text_color = "#78FFA8".into();
    s.typography.gradient_text = false;
    s.typography.text_shadow = true;
    s.typography.shadow_color = "rgba(70,255,140,0.35)".into();
    s.animation.preset = "word".into();
    list.push(theme("terminal", "Terminal", s));

    // 14. Sakura
    let mut s = OverlayStyle::default();
    s.background.mode = "gradient".into();
    s.background.gradient_from = "#2A1220".into();
    s.background.gradient_to = "#120A14".into();
    s.background.gradient_angle = 145.0;
    s.background.opacity = 0.84;
    s.background.border_color = "rgba(255,170,200,0.22)".into();
    s.typography.font_family = "Sora Variable".into();
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#FFD9E4".into();
    s.typography.gradient_to = "#FF8FB5".into();
    s.typography.inactive_color = "#9A7183".into();
    s.animation.preset = "liquid-motion".into();
    list.push(theme("sakura", "Sakura", s));

    // 15. Ocean Depth
    let mut s = OverlayStyle::default();
    s.background.mode = "gradient".into();
    s.background.gradient_from = "#021C2E".into();
    s.background.gradient_to = "#010912".into();
    s.background.gradient_angle = 180.0;
    s.background.opacity = 0.9;
    s.background.border_color = "rgba(80,190,255,0.2)".into();
    s.typography.font_family = "Outfit Variable".into();
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#B9F0FF".into();
    s.typography.gradient_to = "#3FA9F5".into();
    s.typography.inactive_color = "#4A7188".into();
    s.animation.preset = "smooth-vertical".into();
    list.push(theme("ocean-depth", "Ocean Depth", s));

    // 16. Ember
    let mut s = OverlayStyle::default();
    s.background.mode = "gradient".into();
    s.background.gradient_from = "#24100B".into();
    s.background.gradient_to = "#0D0706".into();
    s.background.gradient_angle = 120.0;
    s.background.opacity = 0.88;
    s.background.border_color = "rgba(255,140,80,0.24)".into();
    s.typography.font_family = "Manrope Variable".into();
    s.typography.font_weight = 700;
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#FFD6A0".into();
    s.typography.gradient_to = "#FF6B3D".into();
    s.typography.inactive_color = "#8A5A48".into();
    s.animation.preset = "dynamic-scale".into();
    list.push(theme("ember", "Ember", s));

    // 17. Vaporwave
    let mut s = OverlayStyle::default();
    s.background.mode = "gradient".into();
    s.background.gradient_from = "#221046".into();
    s.background.gradient_to = "#061A2B".into();
    s.background.gradient_angle = 200.0;
    s.background.opacity = 0.86;
    s.background.border_color = "rgba(255,110,240,0.3)".into();
    s.typography.font_family = "Space Grotesk Variable".into();
    s.typography.font_weight = 650;
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#FF8AF5".into();
    s.typography.gradient_to = "#6EF3FF".into();
    s.typography.inactive_color = "#7A6CA8".into();
    s.animation.preset = "wave-highlight".into();
    list.push(theme("vaporwave", "Vaporwave", s));

    // 18. Mono Brutal
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.color = "#050505".into();
    s.background.opacity = 1.0;
    s.background.radius = 0.0;
    s.background.border = true;
    s.background.border_width = 2.0;
    s.background.border_color = "#F5F5F5".into();
    s.background.vignette = false;
    s.typography.font_family = "Bebas Neue".into();
    s.typography.font_size = 46.0;
    s.typography.font_weight = 400;
    s.typography.letter_spacing = 1.2;
    s.typography.active_color = "#FFFFFF".into();
    s.typography.inactive_color = "#555555".into();
    s.typography.text_color = "#FFFFFF".into();
    s.typography.gradient_text = false;
    s.animation.preset = "minimal-fade-slide".into();
    list.push(theme("mono-brutal", "Mono Brutal", s));

    // 19. Frosted Mint
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.color = "#09201C".into();
    s.background.opacity = 0.48;
    s.background.blur = 30.0;
    s.background.border_color = "rgba(140,255,225,0.3)".into();
    s.background.radius = 26.0;
    s.typography.font_family = "Nunito Variable".into();
    s.typography.font_weight = 650;
    s.typography.active_color = "#D9FFF5".into();
    s.typography.inactive_color = "#6E9E94".into();
    s.typography.text_color = "#D9FFF5".into();
    s.animation.preset = "apple".into();
    list.push(theme("frosted-mint", "Frosted Mint", s));

    // 20. Neon Tokyo
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.color = "#08060F".into();
    s.background.opacity = 0.92;
    s.background.border_color = "rgba(255,60,180,0.35)".into();
    s.typography.font_family = "Space Grotesk Variable".into();
    s.typography.font_weight = 700;
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#FF4FD8".into();
    s.typography.gradient_to = "#57F5FF".into();
    s.typography.inactive_color = "#5E4C72".into();
    s.typography.text_shadow = true;
    s.typography.shadow_color = "rgba(255,70,220,0.4)".into();
    s.animation.preset = "elastic".into();
    list.push(theme("neon-tokyo", "Neon Tokyo", s));

    // 21. Porcelain
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.color = "#FFFFFF".into();
    s.background.opacity = 0.8;
    s.background.blur = 24.0;
    s.background.border_color = "rgba(20,20,30,0.1)".into();
    s.background.radius = 22.0;
    s.typography.font_family = "DM Serif Display".into();
    s.typography.font_size = 40.0;
    s.typography.font_weight = 400;
    s.typography.active_color = "#17171C".into();
    s.typography.inactive_color = "#9A9AA3".into();
    s.typography.text_color = "#17171C".into();
    s.typography.shadow_color = "rgba(255,255,255,0.8)".into();
    s.typography.gradient_text = false;
    s.animation.preset = "cinematic-fade".into();
    list.push(theme("porcelain", "Porcelain", s));

    // 22. Midnight Jazz
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.color = "#120E1C".into();
    s.background.opacity = 0.78;
    s.background.border_color = "rgba(230,190,110,0.24)".into();
    s.typography.font_family = "Playfair Display Variable".into();
    s.typography.font_size = 40.0;
    s.typography.font_weight = 560;
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#F6E6BE".into();
    s.typography.gradient_to = "#C99A4B".into();
    s.typography.inactive_color = "#786A56".into();
    s.animation.preset = "floating-typography".into();
    list.push(theme("midnight-jazz", "Midnight Jazz", s));

    // 23. Studio
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.color = "#18191D".into();
    s.background.opacity = 0.94;
    s.background.radius = 14.0;
    s.background.border_color = "rgba(255,255,255,0.08)".into();
    s.typography.font_family = "Manrope Variable".into();
    s.typography.font_size = 36.0;
    s.typography.font_weight = 600;
    s.typography.letter_spacing = -0.3;
    s.typography.active_color = "#F2F3F5".into();
    s.typography.inactive_color = "#646873".into();
    s.typography.text_color = "#F2F3F5".into();
    s.typography.gradient_text = false;
    s.animation.preset = "smooth-vertical".into();
    list.push(theme("studio", "Studio", s));

    // 24. Lavender Haze
    let mut s = OverlayStyle::default();
    s.background.mode = "gradient".into();
    s.background.gradient_from = "#2A2140".into();
    s.background.gradient_to = "#120E20".into();
    s.background.gradient_angle = 155.0;
    s.background.opacity = 0.8;
    s.background.blur = 28.0;
    s.background.border_color = "rgba(200,180,255,0.22)".into();
    s.typography.font_family = "Outfit Variable".into();
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#E8DFFF".into();
    s.typography.gradient_to = "#A78BFA".into();
    s.typography.inactive_color = "#736890".into();
    s.animation.preset = "blur-reveal".into();
    list.push(theme("lavender-haze", "Lavender Haze", s));

    // 25. No Background
    let mut s = OverlayStyle::default();
    s.background.mode = "transparent".into();
    s.background.opacity = 0.0;
    s.background.border = false;
    s.background.vignette = false;
    s.background.radius = 0.0;
    s.background.padding = 10.0;
    s.typography.font_family = "Outfit Variable".into();
    s.typography.font_size = 42.0;
    s.typography.font_weight = 660;
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#FFFFFF".into();
    s.typography.gradient_to = "#9BE7DA".into();
    s.typography.inactive_color = "#B8BECF".into();
    s.typography.text_shadow = true;
    s.typography.shadow_blur = 34.0;
    s.typography.shadow_color = "rgba(0,0,0,0.9)".into();
    s.layout.show_artwork = false;
    s.layout.show_title = false;
    s.layout.show_artist = false;
    s.layout.show_progress = false;
    s.animation.preset = "glow-rise".into();
    list.push(theme("no-background", "No Background", s));

    // 26. No Background Ink
    let mut s = OverlayStyle::default();
    s.background.mode = "transparent".into();
    s.background.opacity = 0.0;
    s.background.border = false;
    s.background.vignette = false;
    s.background.radius = 0.0;
    s.background.padding = 10.0;
    s.typography.font_family = "DM Sans Variable".into();
    s.typography.font_size = 40.0;
    s.typography.font_weight = 700;
    s.typography.active_color = "#151821".into();
    s.typography.inactive_color = "#343A4D".into();
    s.typography.text_color = "#151821".into();
    s.typography.text_shadow = true;
    s.typography.shadow_blur = 26.0;
    s.typography.shadow_color = "rgba(255,255,255,0.92)".into();
    s.layout.show_title = false;
    s.layout.show_artist = false;
    s.layout.show_progress = false;
    s.animation.preset = "soft-zoom".into();
    list.push(theme("no-background-ink", "No Background Ink", s));

    // 27. Emerald Night
    let mut s = OverlayStyle::default();
    s.background.mode = "gradient".into();
    s.background.gradient_from = "#05231D".into();
    s.background.gradient_to = "#020C0A".into();
    s.background.gradient_angle = 150.0;
    s.background.opacity = 0.86;
    s.background.border_color = "rgba(110,255,205,0.2)".into();
    s.typography.font_family = "Onest Variable".into();
    s.typography.font_weight = 640;
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#D7FFF3".into();
    s.typography.gradient_to = "#45C9A5".into();
    s.typography.inactive_color = "#547A6E".into();
    s.animation.preset = "liquid-glow".into();
    list.push(theme("emerald-night", "Emerald Night", s));

    // 28. Rose Quartz
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.color = "#2A1722".into();
    s.background.opacity = 0.56;
    s.background.blur = 30.0;
    s.background.border_color = "rgba(255,190,215,0.24)".into();
    s.typography.font_family = "Plus Jakarta Sans Variable".into();
    s.typography.font_weight = 630;
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#FFE7F0".into();
    s.typography.gradient_to = "#FF9EC2".into();
    s.typography.inactive_color = "#A57A8C".into();
    s.animation.preset = "shimmer-sweep".into();
    list.push(theme("rose-quartz", "Rose Quartz", s));

    // 29. Deep Space
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.color = "#060C1C".into();
    s.background.opacity = 0.74;
    s.background.blur = 32.0;
    s.background.border_color = "rgba(140,190,255,0.2)".into();
    s.typography.font_family = "Space Grotesk Variable".into();
    s.typography.font_weight = 620;
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#E8F1FF".into();
    s.typography.gradient_to = "#6FA8FF".into();
    s.typography.inactive_color = "#56688F".into();
    s.animation.preset = "drift-focus".into();
    list.push(theme("deep-space", "Deep Space", s));

    // 30. Golden Hour
    let mut s = OverlayStyle::default();
    s.background.mode = "gradient".into();
    s.background.gradient_from = "#2C1B08".into();
    s.background.gradient_to = "#100A05".into();
    s.background.gradient_angle = 135.0;
    s.background.opacity = 0.9;
    s.background.border_color = "rgba(255,200,110,0.24)".into();
    s.typography.font_family = "Fraunces Variable".into();
    s.typography.font_size = 41.0;
    s.typography.font_weight = 580;
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#FFE8B8".into();
    s.typography.gradient_to = "#E09B3D".into();
    s.typography.inactive_color = "#8A6A40".into();
    s.animation.preset = "glow-rise".into();
    list.push(theme("golden-hour", "Golden Hour", s));

    // 31. Ice Blue
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.color = "#0A1A26".into();
    s.background.opacity = 0.5;
    s.background.blur = 28.0;
    s.background.border_color = "rgba(185,235,255,0.26)".into();
    s.typography.font_family = "Public Sans Variable".into();
    s.typography.font_weight = 620;
    s.typography.active_color = "#F0FAFF".into();
    s.typography.inactive_color = "#7F9FB2".into();
    s.typography.text_color = "#F0FAFF".into();
    s.animation.preset = "soft-zoom".into();
    list.push(theme("ice-blue", "Ice Blue", s));

    // 32. Velvet Noir
    let mut s = OverlayStyle::default();
    s.background.mode = "gradient".into();
    s.background.gradient_from = "#210811".into();
    s.background.gradient_to = "#080305".into();
    s.background.gradient_angle = 165.0;
    s.background.opacity = 0.92;
    s.background.border_color = "rgba(255,120,145,0.2)".into();
    s.typography.font_family = "Lora Variable".into();
    s.typography.font_size = 40.0;
    s.typography.font_weight = 540;
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#FFE9EC".into();
    s.typography.gradient_to = "#D45770".into();
    s.typography.inactive_color = "#7D4C58".into();
    s.animation.preset = "flip-reveal".into();
    list.push(theme("velvet-noir", "Velvet Noir", s));

    // 33. Shinjuku Neon
    let mut s = OverlayStyle::default();
    s.background.mode = "gradient".into();
    s.background.image = Some("svg-shibuya-rain".into());
    s.background.artwork_tint = 0.85;
    s.background.gradient_from = "#0F061E".into();
    s.background.gradient_to = "#030108".into();
    s.background.gradient_angle = 145.0;
    s.background.opacity = 0.88;
    s.background.border_color = "rgba(0,240,255,0.3)".into();
    s.typography.font_family = "Space Grotesk Variable".into();
    s.typography.active_color = "#00F0FF".into();
    s.typography.inactive_color = "#6D4C82".into();
    s.animation.preset = "neon-pulse".into();
    list.push(theme("shinjuku-neon", "Shinjuku Neon", s));

    // 34. Aurora Borealis
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.image = Some("svg-aurora-borealis".into());
    s.background.artwork_tint = 0.80;
    s.background.gradient_from = "#06241E".into();
    s.background.gradient_to = "#020907".into();
    s.background.opacity = 0.65;
    s.background.blur = 26.0;
    s.background.border_color = "rgba(45,212,191,0.25)".into();
    s.typography.font_family = "Outfit Variable".into();
    s.typography.active_color = "#E6FFFA".into();
    s.typography.inactive_color = "#5A9488".into();
    s.animation.preset = "liquid-motion".into();
    list.push(theme("aurora-borealis", "Aurora Borealis", s));

    // 35. Stellar Nebula
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.image = Some("svg-deep-nebula".into());
    s.background.artwork_tint = 0.85;
    s.background.gradient_from = "#14062E".into();
    s.background.gradient_to = "#04010A".into();
    s.background.opacity = 0.70;
    s.background.blur = 28.0;
    s.background.border_color = "rgba(192,132,252,0.28)".into();
    s.typography.font_family = "Sora Variable".into();
    s.typography.active_color = "#F3E8FF".into();
    s.typography.inactive_color = "#7E5B9B".into();
    s.animation.preset = "orbit-drift".into();
    list.push(theme("stellar-nebula", "Stellar Nebula", s));

    // 36. Bauhaus Modern
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.image = Some("svg-bauhaus-minimal".into());
    s.background.artwork_tint = 0.90;
    s.background.color = "#0C0D12".into();
    s.background.opacity = 0.94;
    s.background.border_color = "rgba(245,158,11,0.3)".into();
    s.typography.font_family = "Space Grotesk Variable".into();
    s.typography.active_color = "#F59E0B".into();
    s.typography.inactive_color = "#6B7280".into();
    s.animation.preset = "kinetic-pop".into();
    list.push(theme("bauhaus-geometry", "Bauhaus Modern", s));

    // 37. Ocean Swell
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.image = Some("svg-ocean-abyss".into());
    s.background.artwork_tint = 0.85;
    s.background.gradient_from = "#041B29".into();
    s.background.gradient_to = "#02080D".into();
    s.background.opacity = 0.62;
    s.background.blur = 24.0;
    s.background.border_color = "rgba(56,189,248,0.25)".into();
    s.typography.font_family = "Plus Jakarta Sans Variable".into();
    s.typography.active_color = "#E0F2FE".into();
    s.typography.inactive_color = "#587C99".into();
    s.animation.preset = "ribbon-flow".into();
    list.push(theme("ocean-swell", "Ocean Swell", s));

    // 38. Vinyl Grooves
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.image = Some("svg-vinyl-grooves".into());
    s.background.artwork_tint = 0.90;
    s.background.color = "#08080A".into();
    s.background.opacity = 0.95;
    s.background.border_color = "rgba(255,255,255,0.1)".into();
    s.typography.font_family = "DM Serif Display".into();
    s.typography.active_color = "#F3F4F6".into();
    s.typography.inactive_color = "#6B7280".into();
    s.animation.preset = "typewriter".into();
    list.push(theme("vinyl-grooves", "Vinyl Grooves", s));

    // 39. Amber CRT
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.image = Some("svg-crt-scanline".into());
    s.background.artwork_tint = 0.92;
    s.background.color = "#0B0803".into();
    s.background.opacity = 0.96;
    s.background.border_color = "rgba(245,158,11,0.35)".into();
    s.typography.font_family = "VT323".into();
    s.typography.font_size = 46.0;
    s.typography.active_color = "#FBBF24".into();
    s.typography.inactive_color = "#785312".into();
    s.animation.preset = "glow-rise".into();
    list.push(theme("amber-crt", "Amber CRT", s));

    // 40. Synthwave Sun
    let mut s = OverlayStyle::default();
    s.background.mode = "gradient".into();
    s.background.image = Some("svg-synth-sunset".into());
    s.background.artwork_tint = 0.88;
    s.background.gradient_from = "#2B0938".into();
    s.background.gradient_to = "#090212".into();
    s.background.opacity = 0.90;
    s.background.border_color = "rgba(255,0,127,0.35)".into();
    s.typography.font_family = "Orbitron".into();
    s.typography.active_color = "#FF007F".into();
    s.typography.inactive_color = "#8A4F7D".into();
    s.animation.preset = "neon-pulse".into();
    list.push(theme("synthwave-sun", "Synthwave Sun", s));

    // 41. Crystal Frost Pill
    let mut s = OverlayStyle::default();
    s.background.mode = "crystal".into();
    s.background.opacity = 0.35;
    s.background.blur = 30.0;
    s.background.radius = 28.0;
    s.background.border = true;
    s.background.border_color = "rgba(255,255,255,0.22)".into();
    s.background.border_width = 1.0;
    s.typography.font_family = "Inter Variable".into();
    s.typography.font_weight = 650;
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#FFFFFF".into();
    s.typography.gradient_to = "#D6E4FF".into();
    s.typography.active_color = "#FFFFFF".into();
    s.typography.inactive_color = "#CBD5E1".into();
    s.typography.text_shadow = true;
    s.typography.shadow_blur = 18.0;
    s.animation.preset = "liquid-glow".into();
    list.push(theme("crystal-frost", "Crystal Frost Pill", s));

    // 42. Matrix Stream
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.image = Some("svg-circuit-matrix".into());
    s.background.artwork_tint = 0.90;
    s.background.color = "#020D05".into();
    s.background.opacity = 0.95;
    s.background.border_color = "rgba(34,197,94,0.35)".into();
    s.typography.font_family = "Fira Code".into();
    s.typography.active_color = "#4ADE80".into();
    s.typography.inactive_color = "#166534".into();
    s.animation.preset = "typewriter".into();
    list.push(theme("matrix-stream", "Matrix Stream", s));

    // 43. Tokyo Expressway
    let mut s = OverlayStyle::default();
    s.background.mode = "gradient".into();
    s.background.image = Some("svg-laser-pulse".into());
    s.background.artwork_tint = 0.85;
    s.background.gradient_from = "#100520".into();
    s.background.gradient_to = "#030108".into();
    s.background.opacity = 0.88;
    s.background.border_color = "rgba(236,72,153,0.3)".into();
    s.typography.font_family = "Rajdhani".into();
    s.typography.active_color = "#F472B6".into();
    s.typography.inactive_color = "#7C3A65".into();
    s.animation.preset = "slide".into();
    list.push(theme("tokyo-expressway", "Tokyo Expressway", s));

    // 44. Andromeda Core
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.image = Some("svg-starlight-galaxy".into());
    s.background.artwork_tint = 0.85;
    s.background.gradient_from = "#070B1E".into();
    s.background.gradient_to = "#010206".into();
    s.background.opacity = 0.68;
    s.background.blur = 26.0;
    s.background.border_color = "rgba(147,197,253,0.25)".into();
    s.typography.font_family = "Outfit Variable".into();
    s.typography.active_color = "#DBEAFE".into();
    s.typography.inactive_color = "#5B7298".into();
    s.animation.preset = "orbit-drift".into();
    list.push(theme("andromeda-core", "Andromeda Core", s));

    // 45. Solar Corona
    let mut s = OverlayStyle::default();
    s.background.mode = "gradient".into();
    s.background.image = Some("svg-solar-eclipse".into());
    s.background.artwork_tint = 0.88;
    s.background.gradient_from = "#280C02".into();
    s.background.gradient_to = "#080201".into();
    s.background.opacity = 0.90;
    s.background.border_color = "rgba(249,115,22,0.35)".into();
    s.typography.font_family = "Sora Variable".into();
    s.typography.active_color = "#FDBA74".into();
    s.typography.inactive_color = "#9A4A1C".into();
    s.animation.preset = "glow-rise".into();
    list.push(theme("solar-corona", "Solar Corona", s));

    // 46. Crimson Aurora
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.image = Some("svg-geomagnetic-storm".into());
    s.background.artwork_tint = 0.85;
    s.background.gradient_from = "#1E040C".into();
    s.background.gradient_to = "#050103".into();
    s.background.opacity = 0.72;
    s.background.blur = 26.0;
    s.background.border_color = "rgba(244,63,94,0.3)".into();
    s.typography.font_family = "Playfair Display Variable".into();
    s.typography.active_color = "#FFE4E6".into();
    s.typography.inactive_color = "#883447".into();
    s.animation.preset = "soft-breathe".into();
    list.push(theme("crimson-aurora", "Crimson Aurora", s));

    // 47. Subarctic Twilight
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.image = Some("svg-glacial-mist".into());
    s.background.artwork_tint = 0.85;
    s.background.gradient_from = "#07122A".into();
    s.background.gradient_to = "#02040B".into();
    s.background.opacity = 0.65;
    s.background.blur = 24.0;
    s.background.border_color = "rgba(56,189,248,0.22)".into();
    s.typography.font_family = "Manrope Variable".into();
    s.typography.active_color = "#F0F9FF".into();
    s.typography.inactive_color = "#62829D".into();
    s.animation.preset = "soft-zoom".into();
    list.push(theme("subarctic-twilight", "Subarctic Twilight", s));

    // 48. Plasma Wave
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.image = Some("svg-solar-wind".into());
    s.background.artwork_tint = 0.85;
    s.background.gradient_from = "#051A17".into();
    s.background.gradient_to = "#010605".into();
    s.background.opacity = 0.68;
    s.background.blur = 26.0;
    s.background.border_color = "rgba(45,212,191,0.26)".into();
    s.typography.font_family = "Plus Jakarta Sans Variable".into();
    s.typography.active_color = "#CCFBF1".into();
    s.typography.inactive_color = "#4D8579".into();
    s.animation.preset = "wave-highlight".into();
    list.push(theme("plasma-wave", "Plasma Wave", s));

    // 49. Prismatic Angles
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.image = Some("svg-cyber-prism".into());
    s.background.artwork_tint = 0.88;
    s.background.gradient_from = "#0E071A".into();
    s.background.gradient_to = "#030108".into();
    s.background.opacity = 0.74;
    s.background.blur = 25.0;
    s.background.border_color = "rgba(168,85,247,0.25)".into();
    s.typography.font_family = "Syne Variable".into();
    s.typography.active_color = "#E9D5FF".into();
    s.typography.inactive_color = "#745293".into();
    s.animation.preset = "kinetic-pop".into();
    list.push(theme("prismatic-angles", "Prismatic Angles", s));

    // 50. Zen Enso
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.image = Some("svg-golden-spiral".into());
    s.background.artwork_tint = 0.90;
    s.background.color = "#08080A".into();
    s.background.opacity = 0.94;
    s.background.border_color = "rgba(228,228,231,0.18)".into();
    s.typography.font_family = "Cormorant Garamond Variable".into();
    s.typography.active_color = "#FAFAFA".into();
    s.typography.inactive_color = "#71717A".into();
    s.animation.preset = "blur-reveal".into();
    list.push(theme("zen-enso", "Zen Enso", s));

    // 51. Amethyst Tide
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.image = Some("svg-electric-lavender".into());
    s.background.artwork_tint = 0.85;
    s.background.gradient_from = "#160624".into();
    s.background.gradient_to = "#05010C".into();
    s.background.opacity = 0.70;
    s.background.blur = 28.0;
    s.background.border_color = "rgba(192,132,252,0.28)".into();
    s.typography.font_family = "Fraunces Variable".into();
    s.typography.active_color = "#F5D0FE".into();
    s.typography.inactive_color = "#874D95".into();
    s.animation.preset = "liquid-motion".into();
    list.push(theme("amethyst-tide", "Amethyst Tide", s));

    // 52. Molten Gold
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.image = Some("svg-molten-gold".into());
    s.background.artwork_tint = 0.88;
    s.background.gradient_from = "#201404".into();
    s.background.gradient_to = "#070401".into();
    s.background.opacity = 0.76;
    s.background.blur = 25.0;
    s.background.border_color = "rgba(251,191,36,0.3)".into();
    s.typography.font_family = "Playfair Display Variable".into();
    s.typography.active_color = "#FEF08A".into();
    s.typography.inactive_color = "#8A681E".into();
    s.animation.preset = "shimmer-sweep".into();
    list.push(theme("molten-gold", "Molten Gold", s));

    // 53. Bioluminescent Abyss
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.image = Some("svg-bioluminescent-wake".into());
    s.background.artwork_tint = 0.85;
    s.background.gradient_from = "#031720".into();
    s.background.gradient_to = "#01050A".into();
    s.background.opacity = 0.65;
    s.background.blur = 26.0;
    s.background.border_color = "rgba(6,182,212,0.28)".into();
    s.typography.font_family = "Outfit Variable".into();
    s.typography.active_color = "#CFFAFE".into();
    s.typography.inactive_color = "#4D7F8C".into();
    s.animation.preset = "liquid-glow".into();
    list.push(theme("bioluminescent-abyss", "Bioluminescent Abyss", s));

    // 54. Stealth Carbon
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.image = Some("svg-carbon-mesh".into());
    s.background.artwork_tint = 0.95;
    s.background.color = "#060608".into();
    s.background.opacity = 0.96;
    s.background.border_color = "rgba(82,82,91,0.25)".into();
    s.typography.font_family = "Inter Variable".into();
    s.typography.active_color = "#E4E4E7".into();
    s.typography.inactive_color = "#52525B".into();
    s.animation.preset = "minimal-fade-slide".into();
    list.push(theme("stealth-carbon", "Stealth Carbon", s));

    // 55. Titanium Contour
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.image = Some("svg-titanium-grain".into());
    s.background.artwork_tint = 0.92;
    s.background.color = "#09090C".into();
    s.background.opacity = 0.95;
    s.background.border_color = "rgba(161,161,170,0.22)".into();
    s.typography.font_family = "Space Grotesk Variable".into();
    s.typography.active_color = "#F4F4F5".into();
    s.typography.inactive_color = "#71717A".into();
    s.animation.preset = "perspective-tilt".into();
    list.push(theme("titanium-contour", "Titanium Contour", s));

    // 56. Pure Obsidian Edge
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.image = Some("svg-obsidian-radar".into());
    s.background.artwork_tint = 0.95;
    s.background.color = "#000000".into();
    s.background.opacity = 0.98;
    s.background.border_color = "rgba(255,255,255,0.08)".into();
    s.typography.font_family = "JetBrains Mono Variable".into();
    s.typography.active_color = "#FFFFFF".into();
    s.typography.inactive_color = "#52525B".into();
    s.animation.preset = "cinematic-focus".into();
    list.push(theme("pure-obsidian-edge", "Pure Obsidian Edge", s));

    // 57. Retro 8-Bit Arcade
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.image = Some("svg-arcade-glitch".into());
    s.background.artwork_tint = 0.90;
    s.background.color = "#050508".into();
    s.background.opacity = 0.95;
    s.background.border_color = "rgba(56,189,248,0.35)".into();
    s.typography.font_family = "Press Start 2P".into();
    s.typography.font_size = 28.0;
    s.typography.active_color = "#38BDF8".into();
    s.typography.inactive_color = "#0E7490".into();
    s.animation.preset = "kinetic-pop".into();
    list.push(theme("retro-8bit", "Retro 8-Bit Arcade", s));

    // 58. Vintage Screenplay
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.image = Some("svg-cassette-tape".into());
    s.background.artwork_tint = 0.92;
    s.background.color = "#14110F".into();
    s.background.opacity = 0.95;
    s.background.border_color = "rgba(217,119,6,0.3)".into();
    s.typography.font_family = "Courier Prime".into();
    s.typography.active_color = "#FDE68A".into();
    s.typography.inactive_color = "#92400E".into();
    s.animation.preset = "typewriter".into();
    list.push(theme("vintage-screenplay", "Vintage Screenplay", s));

    // 59. Dancing Script Glow
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.image = Some("svg-peach-dusk".into());
    s.background.artwork_tint = 0.85;
    s.background.gradient_from = "#180620".into();
    s.background.gradient_to = "#05010A".into();
    s.background.opacity = 0.70;
    s.background.blur = 24.0;
    s.background.border_color = "rgba(244,114,182,0.25)".into();
    s.typography.font_family = "Dancing Script".into();
    s.typography.font_size = 46.0;
    s.typography.active_color = "#FDF2F8".into();
    s.typography.inactive_color = "#8A4668".into();
    s.animation.preset = "soft-breathe".into();
    list.push(theme("dancing-script-glow", "Dancing Script Glow", s));

    // 60. California Surf
    let mut s = OverlayStyle::default();
    s.background.mode = "gradient".into();
    s.background.image = Some("svg-deep-tsunami".into());
    s.background.artwork_tint = 0.88;
    s.background.gradient_from = "#042028".into();
    s.background.gradient_to = "#010A0E".into();
    s.background.opacity = 0.85;
    s.background.border_color = "rgba(20,184,166,0.3)".into();
    s.typography.font_family = "Pacifico".into();
    s.typography.font_size = 42.0;
    s.typography.active_color = "#99F6E4".into();
    s.typography.inactive_color = "#115E59".into();
    s.animation.preset = "ribbon-flow".into();
    list.push(theme("california-surf", "California Surf", s));

    // 61. Royal Calligraphy
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.image = Some("svg-solar-flame-mesh".into());
    s.background.artwork_tint = 0.85;
    s.background.gradient_from = "#1C0F03".into();
    s.background.gradient_to = "#060300".into();
    s.background.opacity = 0.75;
    s.background.blur = 28.0;
    s.background.border_color = "rgba(245,158,11,0.25)".into();
    s.typography.font_family = "Great Vibes".into();
    s.typography.font_size = 48.0;
    s.typography.active_color = "#FEF3C7".into();
    s.typography.inactive_color = "#92400E".into();
    s.animation.preset = "cinematic-rise".into();
    list.push(theme("royal-calligraphy", "Royal Calligraphy", s));

    // 62. Casual Handwriting
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.image = Some("svg-liquid-glass".into());
    s.background.artwork_tint = 0.85;
    s.background.gradient_from = "#0B0E1B".into();
    s.background.gradient_to = "#020306".into();
    s.background.opacity = 0.65;
    s.background.blur = 24.0;
    s.background.border_color = "rgba(165,180,252,0.22)".into();
    s.typography.font_family = "Caveat Variable".into();
    s.typography.font_size = 48.0;
    s.typography.active_color = "#EEF2FF".into();
    s.typography.inactive_color = "#6366F1".into();
    s.animation.preset = "floating-typography".into();
    list.push(theme("casual-handwriting", "Casual Handwriting", s));

    // 63. Bodoni High Fashion
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.image = Some("svg-penrose-tiling".into());
    s.background.artwork_tint = 0.85;
    s.background.gradient_from = "#0D0D12".into();
    s.background.gradient_to = "#030305".into();
    s.background.opacity = 0.75;
    s.background.blur = 30.0;
    s.background.border_color = "rgba(255,255,255,0.18)".into();
    s.typography.font_family = "Bodoni Moda".into();
    s.typography.font_size = 42.0;
    s.typography.active_color = "#FFFFFF".into();
    s.typography.inactive_color = "#71717A".into();
    s.animation.preset = "cinematic-focus".into();
    list.push(theme("bodoni-high-fashion", "Bodoni High Fashion", s));

    // 64. Ultra HUD Transparent
    let mut s = OverlayStyle::default();
    s.background.mode = "transparent".into();
    s.background.opacity = 0.0;
    s.background.blur = 0.0;
    s.background.radius = 24.0;
    s.background.border = false;
    s.typography.font_family = "Inter Variable".into();
    s.typography.font_size = 42.0;
    s.typography.font_weight = 700;
    s.typography.active_color = "#FFFFFF".into();
    s.typography.inactive_color = "#94A3B8".into();
    s.typography.text_shadow = true;
    s.typography.shadow_blur = 32.0;
    s.typography.shadow_color = "rgba(0,0,0,0.95)".into();
    s.animation.preset = "cinematic-focus".into();
    list.push(theme("ultra-hud-transparent", "Ultra HUD Transparent", s));

    // 65. Swiss Editorial
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.color = "#131315".into();
    s.background.opacity = 0.94;
    s.background.radius = 14.0;
    s.background.border_color = "rgba(255,255,255,0.12)".into();
    s.background.effect = "film-grain".into();
    s.typography.font_family = "Instrument Serif".into();
    s.typography.font_size = 44.0;
    s.typography.font_weight = 400;
    s.typography.letter_spacing = 0.2;
    s.typography.active_color = "#F7F5EE".into();
    s.typography.inactive_color = "#86847D".into();
    s.typography.inactive_opacity = 0.45;
    s.animation.preset = "ink-brush".into();
    s.animation.duration_ms = 680;
    list.push(theme("swiss-editorial", "Swiss Editorial", s));

    // 66. Deep Space Nebula
    let mut s = OverlayStyle::default();
    s.background.mode = "gradient".into();
    s.background.gradient_from = "#050714".into();
    s.background.gradient_to = "#0E1028".into();
    s.background.gradient_angle = 135.0;
    s.background.opacity = 0.88;
    s.background.border_color = "rgba(125,211,252,0.18)".into();
    s.background.effect = "starfield".into();
    s.typography.font_family = "Space Grotesk Variable".into();
    s.typography.font_size = 38.0;
    s.typography.font_weight = 600;
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#E0F2FE".into();
    s.typography.gradient_to = "#A5B4FC".into();
    s.typography.inactive_color = "#64748B".into();
    s.animation.preset = "horizon-slide".into();
    s.animation.duration_ms = 620;
    list.push(theme("deep-space-nebula", "Deep Space Nebula", s));

    // 67. Tokyo CRT 1989
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.color = "#060908".into();
    s.background.opacity = 0.92;
    s.background.radius = 10.0;
    s.background.border_color = "rgba(92,255,157,0.28)".into();
    s.background.effect = "scanlines".into();
    s.typography.font_family = "JetBrains Mono Variable".into();
    s.typography.font_size = 32.0;
    s.typography.font_weight = 600;
    s.typography.letter_spacing = 0.4;
    s.typography.active_color = "#5CFF9D".into();
    s.typography.inactive_color = "#326B4B".into();
    s.typography.shadow_color = "rgba(92,255,157,0.35)".into();
    s.typography.shadow_blur = 16.0;
    s.animation.preset = "prism-split".into();
    s.animation.duration_ms = 460;
    list.push(theme("tokyo-crt-1989", "Tokyo CRT 1989", s));

    // 68. Velvet Stage
    let mut s = OverlayStyle::default();
    s.background.mode = "gradient".into();
    s.background.gradient_from = "#160910".into();
    s.background.gradient_to = "#090508".into();
    s.background.opacity = 0.9;
    s.background.border_color = "rgba(245,208,138,0.22)".into();
    s.background.effect = "spotlight".into();
    s.typography.font_family = "Playfair Display Variable".into();
    s.typography.font_size = 40.0;
    s.typography.font_weight = 600;
    s.typography.active_color = "#F7DFAA".into();
    s.typography.inactive_color = "#8C6F6D".into();
    s.animation.preset = "vinyl-groove".into();
    s.animation.duration_ms = 740;
    list.push(theme("velvet-stage", "Velvet Stage", s));

    // 69. Northern Aurora
    let mut s = OverlayStyle::default();
    s.background.mode = "glass".into();
    s.background.color = "#061318".into();
    s.background.opacity = 0.62;
    s.background.blur = 28.0;
    s.background.border_color = "rgba(94,234,212,0.24)".into();
    s.background.effect = "aurora-wave".into();
    s.typography.font_family = "Plus Jakarta Sans Variable".into();
    s.typography.font_size = 38.0;
    s.typography.font_weight = 650;
    s.typography.gradient_text = true;
    s.typography.gradient_from = "#5EEAD4".into();
    s.typography.gradient_to = "#C4B5FD".into();
    s.typography.inactive_color = "#7EA8A6".into();
    s.animation.preset = "liquid-motion".into();
    s.animation.duration_ms = 720;
    list.push(theme("northern-aurora", "Northern Aurora", s));

    // 70. Studio Pulse
    let mut s = OverlayStyle::default();
    s.background.mode = "solid".into();
    s.background.color = "#0B0C10".into();
    s.background.opacity = 0.88;
    s.background.radius = 22.0;
    s.background.border_color = "rgba(255,107,139,0.22)".into();
    s.background.effect = "spectrum".into();
    s.typography.font_family = "Outfit Variable".into();
    s.typography.font_size = 39.0;
    s.typography.font_weight = 700;
    s.typography.active_color = "#FF7A99".into();
    s.typography.inactive_color = "#777B8E".into();
    s.animation.preset = "pulse-beat".into();
    s.animation.duration_ms = 520;
    list.push(theme("studio-pulse", "Studio Pulse", s));

    list
}

pub fn builtin_theme_by_id(id: &str) -> Option<Theme> {
    builtin_themes().into_iter().find(|theme| theme.id == id)
}

pub fn merge_json(target: &mut serde_json::Value, patch: &serde_json::Value) {
    match (target, patch) {
        (serde_json::Value::Object(target_map), serde_json::Value::Object(patch_map)) => {
            for (key, value) in patch_map {
                match target_map.get_mut(key) {
                    Some(existing) if existing.is_object() && value.is_object() => {
                        merge_json(existing, value)
                    }
                    _ => {
                        target_map.insert(key.clone(), value.clone());
                    }
                }
            }
        }
        (target, patch) => {
            *target = patch.clone();
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn defaults_are_valid_json() {
        let settings = Settings::default();
        let value = serde_json::to_value(&settings).unwrap();
        assert_eq!(value["overlay"]["width"], 900);
        assert_eq!(value["shortcuts"]["toggleOverlay"], "Ctrl+Shift+L");
    }

    #[test]
    fn merge_preserves_untouched_fields() {
        let mut settings = serde_json::to_value(Settings::default()).unwrap();
        let patch = serde_json::json!({ "overlay": { "clickThrough": true } });
        merge_json(&mut settings, &patch);
        assert_eq!(settings["overlay"]["clickThrough"], true);
        assert_eq!(settings["overlay"]["width"], 900);
        assert_eq!(settings["style"]["typography"]["fontSize"], 38.0);
    }

    #[test]
    fn all_themes_are_distinct() {
        let themes = builtin_themes();
        assert_eq!(themes.len(), 70);
        let mut names: Vec<_> = themes.iter().map(|t| t.name.clone()).collect();
        names.sort();
        names.dedup();
        assert_eq!(names.len(), 70);
    }

    #[test]
    fn orb_settings_defaults_and_serde_roundtrip() {
        let settings = Settings::default();
        assert!(settings.orbs.enabled);
        assert_eq!(settings.orbs.count, 2);
        assert_eq!(settings.orbs.color1, "#6366f1");
        assert_eq!(settings.orbs.color2, "#ec4899");
        assert_eq!(settings.orbs.speed, 1.0);
        assert_eq!(settings.orbs.radius, 280.0);
        assert_eq!(settings.orbs.blur, 60.0);
        assert!(settings.orbs.music_reactive);

        // Deserializing JSON without orbs key must fall back to default
        let json_without_orbs = r#"{"schemaVersion":1,"themeId":"test"}"#;
        let parsed: Settings = serde_json::from_str(json_without_orbs).unwrap();
        assert_eq!(parsed.orbs.count, 2);
        assert_eq!(parsed.orbs.color1, "#6366f1");

        // Merge patch with orbs
        let mut value = serde_json::to_value(&settings).unwrap();
        let patch = serde_json::json!({
            "orbs": {
                "count": 1,
                "color1": "#38bdf8",
                "speed": 1.5
            }
        });
        merge_json(&mut value, &patch);
        let updated: Settings = serde_json::from_value(value).unwrap();
        assert_eq!(updated.orbs.count, 1);
        assert_eq!(updated.orbs.color1, "#38bdf8");
        assert_eq!(updated.orbs.color2, "#ec4899");
        assert_eq!(updated.orbs.speed, 1.5);
    }
}
