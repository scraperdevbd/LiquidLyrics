import type { OrbSettings, OverlayStyle, Settings, Theme } from "./types";

export const DEFAULT_ORB_SETTINGS: OrbSettings = {
  enabled: true,
  count: 2,
  color1: "#6366f1",
  color2: "#ec4899",
  speed: 1.0,
  radius: 280.0,
  blur: 60.0,
  musicReactive: true,
};

const settings: Settings = {
  schemaVersion: 1,
  themeId: "midnight-amoled",
  overlay: {
    visible: false,
    autoShow: true,
    alwaysOnTop: true,
    clickThrough: false,
    lockPosition: false,
    monitor: "primary",
    x: null,
    y: null,
    width: 900,
    height: 260,
    scale: 1,
    hideFromTaskbar: true,
    hideWhenPaused: false,
    hideWhenStopped: true,
  },
  style: {
    typography: {
      fontFamily: "Inter Variable",
      fontSize: 38,
      fontWeight: 650,
      letterSpacing: -0.2,
      lineHeight: 1.28,
      align: "center",
      textColor: "#F4F6FF",
      activeColor: "#FFFFFF",
      inactiveColor: "#9AA1B2",
      inactiveOpacity: 0.42,
      gradientText: false,
      gradientFrom: "#8E9CFF",
      gradientTo: "#63E2D0",
      textOpacity: 1,
      textShadow: true,
      shadowColor: "rgba(0,0,0,0.55)",
      shadowBlur: 24,
      textOutline: false,
      outlineColor: "rgba(0,0,0,0.6)",
      outlineWidth: 1.5,
    },
    layout: {
      visibleLines: 5,
      lineGap: 22,
      activePosition: 0.5,
      showArtwork: false,
      showTitle: true,
      showArtist: true,
      showAlbum: false,
      showProgress: true,
      maxWidth: 84,
      blurInactive: false,
    },
    background: {
      mode: "glass",
      color: "#08080D",
      gradientFrom: "#12142A",
      gradientTo: "#07070B",
      gradientAngle: 145,
      image: null,
      artworkTint: 0.55,
      opacity: 0.72,
      blur: 22,
      border: true,
      borderColor: "rgba(255,255,255,0.10)",
      borderWidth: 1,
      radius: 26,
      padding: 26,
      vignette: true,
      effect: "none",
    },
    animation: {
      preset: "apple",
      durationMs: 640,
      easing: "cubic-bezier(0.16, 1, 0.3, 1)",
      direction: "up",
      fadeIntensity: 0.7,
      blurIntensity: 6,
      scaleIntensity: 0.06,
      wordHighlight: true,
      scrollBehavior: "smooth",
      enabled: true,
    },
  },
  behavior: {
    startWithWindows: false,
    startMinimized: false,
    closeToTray: true,
    autoHideMainOnStart: false,
    showTrayNotifications: true,
    reduceMotion: false,
    confirmExit: false,
  },
  lyrics: {
    autoFetch: true,
    offsetMs: 0,
    providers: ["lrclib"],
    saveHistory: true,
    cacheDays: 90,
    searchOnStart: true,
  },
  notifications: {
    enabled: true,
    songChanged: true,
    lyricsFound: false,
    lyricsMissing: false,
    playerDisconnected: true,
    syncIssue: false,
    quietWhenFullscreen: true,
  },
  shortcuts: {
    toggleOverlay: "Ctrl+Shift+L",
    hideOverlay: "Ctrl+Shift+H",
    showOverlay: "Ctrl+Shift+A",
    fontIncrease: "Ctrl+Shift+Up",
    fontDecrease: "Ctrl+Shift+Down",
    previousLyric: "Ctrl+Shift+Left",
    nextLyric: "Ctrl+Shift+Right",
    openApp: "Ctrl+Shift+O",
  },
  ui: {
    sidebarCollapsed: false,
    homeGreeting: "Welcome back",
    accent: "#8E9CFF",
  },
  orbs: DEFAULT_ORB_SETTINGS,
};

export const DEFAULT_SETTINGS: Settings = settings;

export default settings;

function t(
  id: string,
  name: string,
  patch: {
    typography?: Partial<Settings["style"]["typography"]>;
    layout?: Partial<Settings["style"]["layout"]>;
    background?: Partial<Settings["style"]["background"]>;
    animation?: Partial<Settings["style"]["animation"]>;
  },
): Theme {
  return {
    id,
    name,
    builtin: true,
    createdAt: 0,
    updatedAt: 0,
    style: {
      typography: { ...settings.style.typography, ...(patch.typography || {}) },
      layout: { ...settings.style.layout, ...(patch.layout || {}) },
      background: { ...settings.style.background, ...(patch.background || {}) },
      animation: { ...settings.style.animation, ...(patch.animation || {}) },
    },
  };
}

export const BUILTIN_THEMES: Theme[] = [
  // 1-10
  t("midnight-amoled", "Midnight AMOLED", {
    background: { mode: "glass", color: "#08080D", opacity: 0.72 },
    typography: { fontSize: 38 },
  }),
  t("arctic-glass", "Arctic Glass", {
    background: { mode: "glass", color: "#0C1420", opacity: 0.55, gradientFrom: "#1F3550", gradientTo: "#0A111C", borderColor: "rgba(160,220,255,0.22)" },
    typography: { activeColor: "#EAF7FF", inactiveColor: "#8FAFC8", gradientText: true, gradientFrom: "#BFE9FF", gradientTo: "#7FC8FF" },
  }),
  t("obsidian", "Obsidian", {
    background: { mode: "solid", color: "#0A0A0C", opacity: 0.86, borderColor: "rgba(255,255,255,0.08)" },
    typography: { fontWeight: 700, letterSpacing: -0.4 },
    animation: { preset: "fade" },
  }),
  t("minimal-white", "Minimal White", {
    background: { mode: "solid", color: "#F4F4F6", opacity: 0.94, borderColor: "rgba(0,0,0,0.08)" },
    typography: { activeColor: "#101014", inactiveColor: "#7A7A85", textColor: "#101014", shadowColor: "rgba(255,255,255,0.8)", gradientText: false },
  }),
  t("macos-liquid-glass", "macOS Liquid Glass", {
    background: { mode: "glass", opacity: 0.38, blur: 34, radius: 30, borderColor: "rgba(255,255,255,0.28)" },
    typography: { fontFamily: "Inter Variable", fontWeight: 600, gradientText: true, gradientFrom: "#FFFFFF", gradientTo: "#D6E4FF" },
    animation: { preset: "apple" },
  }),
  t("aurora", "Aurora", {
    background: { mode: "gradient", image: "svg-aurora-borealis", gradientFrom: "#0B3B3C", gradientTo: "#24103F", opacity: 0.8, blur: 26, borderColor: "rgba(120,255,214,0.24)" },
    typography: { gradientText: true, gradientFrom: "#7DFFE0", gradientTo: "#B79CFF", inactiveColor: "#8FC6C2" },
    animation: { preset: "float" },
  }),
  t("cyberpunk", "Cyberpunk", {
    background: { mode: "gradient", image: "svg-neon-grid", gradientFrom: "#160021", gradientTo: "#001B24", opacity: 0.88, borderColor: "rgba(255,0,200,0.32)" },
    typography: { fontWeight: 800, gradientText: true, gradientFrom: "#FF2BD6", gradientTo: "#26E8FF", inactiveColor: "#7A5C8F" },
    animation: { preset: "scale", durationMs: 420 },
  }),
  t("sunset", "Sunset", {
    background: { mode: "gradient", gradientFrom: "#3A1220", gradientTo: "#1A0A12", gradientAngle: 160, opacity: 0.82, borderColor: "rgba(255,170,120,0.24)" },
    typography: { gradientText: true, gradientFrom: "#FFC48A", gradientTo: "#FF7A9C", inactiveColor: "#A8787E" },
  }),
  t("spotify", "Spotify Inspired", {
    background: { mode: "solid", color: "#0B0F0C", opacity: 0.9, borderColor: "rgba(30,215,96,0.22)" },
    typography: { activeColor: "#1ED760", inactiveColor: "#6E7B72", fontWeight: 750 },
    animation: { preset: "karaoke" },
  }),
  t("pure-transparent", "Pure Transparent", {
    background: { mode: "transparent", opacity: 0.0, border: false, vignette: false },
    typography: { textShadow: true, shadowBlur: 30, shadowColor: "rgba(0,0,0,0.85)" },
    layout: { showProgress: false },
  }),

  // 11-20
  t("paper-ink", "Paper Ink", {
    background: { mode: "solid", color: "#EFE9DC", opacity: 0.95, borderColor: "rgba(60,46,30,0.14)", radius: 18 },
    typography: { fontFamily: "Cormorant Garamond Variable", fontSize: 42, fontWeight: 600, activeColor: "#1C1710", inactiveColor: "#8B7E6B", textColor: "#1C1710", gradientText: false },
    animation: { preset: "cinematic-fade" },
  }),
  t("nocturne", "Nocturne", {
    background: { mode: "glass", color: "#0A0E1A", opacity: 0.7, blur: 28, borderColor: "rgba(180,196,255,0.16)" },
    typography: { fontFamily: "Playfair Display Variable", fontSize: 39, fontWeight: 620, gradientText: true, gradientFrom: "#F5F0E6", gradientTo: "#A7B6E8", inactiveColor: "#66708F" },
    animation: { preset: "cinematic-focus" },
  }),
  t("terminal", "Terminal", {
    background: { mode: "solid", image: "svg-green-terminal-crt", color: "#050A06", opacity: 0.96, borderColor: "rgba(80,255,140,0.25)", radius: 8 },
    typography: { fontFamily: "JetBrains Mono Variable", fontSize: 28, fontWeight: 500, letterSpacing: 0.2, activeColor: "#78FFA8", inactiveColor: "#2E6B45", textColor: "#78FFA8", gradientText: false, textShadow: true, shadowColor: "rgba(70,255,140,0.35)" },
    animation: { preset: "word" },
  }),
  t("sakura", "Sakura", {
    background: { mode: "gradient", gradientFrom: "#2A1220", gradientTo: "#120A14", gradientAngle: 145, opacity: 0.84, borderColor: "rgba(255,170,200,0.22)" },
    typography: { fontFamily: "Sora Variable", gradientText: true, gradientFrom: "#FFD9E4", gradientTo: "#FF8FB5", inactiveColor: "#9A7183" },
    animation: { preset: "liquid-motion" },
  }),
  t("ocean-depth", "Ocean Depth", {
    background: { mode: "gradient", image: "svg-ocean-abyss", gradientFrom: "#021C2E", gradientTo: "#010912", gradientAngle: 180, opacity: 0.9, borderColor: "rgba(80,190,255,0.2)" },
    typography: { fontFamily: "Outfit Variable", gradientText: true, gradientFrom: "#B9F0FF", gradientTo: "#3FA9F5", inactiveColor: "#4A7188" },
    animation: { preset: "smooth-vertical" },
  }),
  t("ember", "Ember", {
    background: { mode: "gradient", gradientFrom: "#24100B", gradientTo: "#0D0706", gradientAngle: 120, opacity: 0.88, borderColor: "rgba(255,140,80,0.24)" },
    typography: { fontFamily: "Manrope Variable", fontWeight: 700, gradientText: true, gradientFrom: "#FFD6A0", gradientTo: "#FF6B3D", inactiveColor: "#8A5A48" },
    animation: { preset: "dynamic-scale" },
  }),
  t("vaporwave", "Vaporwave", {
    background: { mode: "gradient", gradientFrom: "#221046", gradientTo: "#061A2B", gradientAngle: 200, opacity: 0.86, borderColor: "rgba(255,110,240,0.3)" },
    typography: { fontFamily: "Space Grotesk Variable", fontWeight: 650, gradientText: true, gradientFrom: "#FF8AF5", gradientTo: "#6EF3FF", inactiveColor: "#7A6CA8" },
    animation: { preset: "wave-highlight" },
  }),
  t("mono-brutal", "Mono Brutal", {
    background: { mode: "solid", color: "#050505", opacity: 1, radius: 0, border: true, borderWidth: 2, borderColor: "#F5F5F5", vignette: false },
    typography: { fontFamily: "Bebas Neue", fontSize: 46, fontWeight: 400, letterSpacing: 1.2, activeColor: "#FFFFFF", inactiveColor: "#555555", textColor: "#FFFFFF", gradientText: false },
    animation: { preset: "minimal-fade-slide" },
  }),
  t("frosted-mint", "Frosted Mint", {
    background: { mode: "glass", color: "#09201C", opacity: 0.48, blur: 30, borderColor: "rgba(140,255,225,0.3)", radius: 26 },
    typography: { fontFamily: "Nunito Variable", fontWeight: 650, activeColor: "#D9FFF5", inactiveColor: "#6E9E94", textColor: "#D9FFF5" },
    animation: { preset: "apple" },
  }),
  t("neon-tokyo", "Neon Tokyo", {
    background: { mode: "solid", image: "svg-tokyo-night", color: "#08060F", opacity: 0.92, borderColor: "rgba(255,60,180,0.35)" },
    typography: { fontFamily: "Space Grotesk Variable", fontWeight: 700, gradientText: true, gradientFrom: "#FF4FD8", gradientTo: "#57F5FF", inactiveColor: "#5E4C72", textShadow: true, shadowColor: "rgba(255,70,220,0.4)" },
    animation: { preset: "elastic" },
  }),

  // 21-30
  t("porcelain", "Porcelain", {
    background: { mode: "glass", color: "#FFFFFF", opacity: 0.8, blur: 24, borderColor: "rgba(20,20,30,0.1)", radius: 22 },
    typography: { fontFamily: "DM Serif Display", fontSize: 40, fontWeight: 400, activeColor: "#17171C", inactiveColor: "#9A9AA3", textColor: "#17171C", shadowColor: "rgba(255,255,255,0.8)", gradientText: false },
    animation: { preset: "cinematic-fade" },
  }),
  t("midnight-jazz", "Midnight Jazz", {
    background: { mode: "glass", color: "#120E1C", opacity: 0.78, borderColor: "rgba(230,190,110,0.24)" },
    typography: { fontFamily: "Playfair Display Variable", fontSize: 40, fontWeight: 560, gradientText: true, gradientFrom: "#F6E6BE", gradientTo: "#C99A4B", inactiveColor: "#786A56" },
    animation: { preset: "floating-typography" },
  }),
  t("studio", "Studio", {
    background: { mode: "solid", color: "#18191D", opacity: 0.94, radius: 14, borderColor: "rgba(255,255,255,0.08)" },
    typography: { fontFamily: "Manrope Variable", fontSize: 36, fontWeight: 600, letterSpacing: -0.3, activeColor: "#F2F3F5", inactiveColor: "#646873", textColor: "#F2F3F5", gradientText: false },
    animation: { preset: "smooth-vertical" },
  }),
  t("lavender-haze", "Lavender Haze", {
    background: { mode: "gradient", gradientFrom: "#2A2140", gradientTo: "#120E20", gradientAngle: 155, opacity: 0.8, blur: 28, borderColor: "rgba(200,180,255,0.22)" },
    typography: { fontFamily: "Outfit Variable", gradientText: true, gradientFrom: "#E8DFFF", gradientTo: "#A78BFA", inactiveColor: "#736890" },
    animation: { preset: "blur-reveal" },
  }),
  t("no-background", "No Background", {
    background: { mode: "transparent", opacity: 0.0, border: false, vignette: false, radius: 0, padding: 10 },
    typography: { fontFamily: "Outfit Variable", fontSize: 42, fontWeight: 660, gradientText: true, gradientFrom: "#FFFFFF", gradientTo: "#9BE7DA", inactiveColor: "#B8BECF", textShadow: true, shadowBlur: 34, shadowColor: "rgba(0,0,0,0.9)" },
    layout: { showArtwork: false, showTitle: false, showArtist: false, showProgress: false },
    animation: { preset: "glow-rise" },
  }),
  t("no-background-ink", "No Background Ink", {
    background: { mode: "transparent", opacity: 0.0, border: false, vignette: false, radius: 0, padding: 10 },
    typography: { fontFamily: "DM Sans Variable", fontSize: 40, fontWeight: 700, activeColor: "#151821", inactiveColor: "#343A4D", textColor: "#151821", textShadow: true, shadowBlur: 26, shadowColor: "rgba(255,255,255,0.92)" },
    layout: { showTitle: false, showArtist: false, showProgress: false },
    animation: { preset: "soft-zoom" },
  }),
  t("emerald-night", "Emerald Night", {
    background: { mode: "gradient", gradientFrom: "#05231D", gradientTo: "#020C0A", gradientAngle: 150, opacity: 0.86, borderColor: "rgba(110,255,205,0.2)" },
    typography: { fontFamily: "Onest Variable", fontWeight: 640, gradientText: true, gradientFrom: "#D7FFF3", gradientTo: "#45C9A5", inactiveColor: "#547A6E" },
    animation: { preset: "liquid-glow" },
  }),
  t("rose-quartz", "Rose Quartz", {
    background: { mode: "glass", color: "#2A1722", opacity: 0.56, blur: 30, borderColor: "rgba(255,190,215,0.24)" },
    typography: { fontFamily: "Plus Jakarta Sans Variable", fontWeight: 630, gradientText: true, gradientFrom: "#FFE7F0", gradientTo: "#FF9EC2", inactiveColor: "#A57A8C" },
    animation: { preset: "shimmer-sweep" },
  }),
  t("deep-space", "Deep Space", {
    background: { mode: "glass", image: "svg-deep-nebula", color: "#060C1C", opacity: 0.74, blur: 32, borderColor: "rgba(140,190,255,0.2)" },
    typography: { fontFamily: "Space Grotesk Variable", fontWeight: 620, gradientText: true, gradientFrom: "#E8F1FF", gradientTo: "#6FA8FF", inactiveColor: "#56688F" },
    animation: { preset: "drift-focus" },
  }),
  t("golden-hour", "Golden Hour", {
    background: { mode: "gradient", gradientFrom: "#2C1B08", gradientTo: "#100A05", gradientAngle: 135, opacity: 0.9, borderColor: "rgba(255,200,110,0.24)" },
    typography: { fontFamily: "Fraunces Variable", fontSize: 41, fontWeight: 580, gradientText: true, gradientFrom: "#FFE8B8", gradientTo: "#E09B3D", inactiveColor: "#8A6A40" },
    animation: { preset: "glow-rise" },
  }),

  // 31-40
  t("ice-blue", "Ice Blue", {
    background: { mode: "glass", color: "#0A1A26", opacity: 0.5, blur: 28, borderColor: "rgba(185,235,255,0.26)" },
    typography: { fontFamily: "Public Sans Variable", fontWeight: 620, activeColor: "#F0FAFF", inactiveColor: "#7F9FB2", textColor: "#F0FAFF" },
    animation: { preset: "soft-zoom" },
  }),
  t("velvet-noir", "Velvet Noir", {
    background: { mode: "gradient", gradientFrom: "#210811", gradientTo: "#080305", gradientAngle: 165, opacity: 0.92, borderColor: "rgba(255,120,145,0.2)" },
    typography: { fontFamily: "Lora Variable", fontSize: 40, fontWeight: 540, gradientText: true, gradientFrom: "#FFE9EC", gradientTo: "#D45770", inactiveColor: "#7D4C58" },
    animation: { preset: "flip-reveal" },
  }),
  t("shinjuku-neon", "Shinjuku Neon", {
    background: { mode: "gradient", image: "svg-shibuya-rain", artworkTint: 0.85, gradientFrom: "#0F061E", gradientTo: "#030108", gradientAngle: 145, opacity: 0.88, borderColor: "rgba(0,240,255,0.3)" },
    typography: { fontFamily: "Space Grotesk Variable", activeColor: "#00F0FF", inactiveColor: "#6D4C82" },
    animation: { preset: "neon-pulse" },
  }),
  t("aurora-borealis", "Aurora Borealis", {
    background: { mode: "glass", image: "svg-aurora-borealis", artworkTint: 0.8, gradientFrom: "#06241E", gradientTo: "#020907", opacity: 0.65, blur: 26, borderColor: "rgba(45,212,191,0.25)" },
    typography: { fontFamily: "Outfit Variable", activeColor: "#E6FFFA", inactiveColor: "#5A9488" },
    animation: { preset: "liquid-motion" },
  }),
  t("stellar-nebula", "Stellar Nebula", {
    background: { mode: "glass", image: "svg-deep-nebula", artworkTint: 0.85, gradientFrom: "#14062E", gradientTo: "#04010A", opacity: 0.7, blur: 28, borderColor: "rgba(192,132,252,0.28)" },
    typography: { fontFamily: "Sora Variable", activeColor: "#F3E8FF", inactiveColor: "#7E5B9B" },
    animation: { preset: "orbit-drift" },
  }),
  t("bauhaus-geometry", "Bauhaus Modern", {
    background: { mode: "solid", image: "svg-bauhaus-minimal", artworkTint: 0.9, color: "#0C0D12", opacity: 0.94, borderColor: "rgba(245,158,11,0.3)" },
    typography: { fontFamily: "Space Grotesk Variable", activeColor: "#F59E0B", inactiveColor: "#6B7280" },
    animation: { preset: "kinetic-pop" },
  }),
  t("ocean-swell", "Ocean Swell", {
    background: { mode: "glass", image: "svg-ocean-abyss", artworkTint: 0.85, gradientFrom: "#041B29", gradientTo: "#02080D", opacity: 0.62, blur: 24, borderColor: "rgba(56,189,248,0.25)" },
    typography: { fontFamily: "Plus Jakarta Sans Variable", activeColor: "#E0F2FE", inactiveColor: "#587C99" },
    animation: { preset: "ribbon-flow" },
  }),
  t("vinyl-grooves", "Vinyl Grooves", {
    background: { mode: "solid", image: "svg-vinyl-grooves", artworkTint: 0.9, color: "#08080A", opacity: 0.95, borderColor: "rgba(255,255,255,0.1)" },
    typography: { fontFamily: "DM Serif Display", activeColor: "#F3F4F6", inactiveColor: "#6B7280" },
    animation: { preset: "typewriter" },
  }),
  t("amber-crt", "Amber CRT", {
    background: { mode: "solid", image: "svg-crt-scanline", artworkTint: 0.92, color: "#0B0803", opacity: 0.96, borderColor: "rgba(245,158,11,0.35)" },
    typography: { fontFamily: "VT323", fontSize: 46, activeColor: "#FBBF24", inactiveColor: "#785312" },
    animation: { preset: "glow-rise" },
  }),
  t("synthwave-sun", "Synthwave Sun", {
    background: { mode: "gradient", image: "svg-synth-sunset", artworkTint: 0.88, gradientFrom: "#2B0938", gradientTo: "#090212", opacity: 0.9, borderColor: "rgba(255,0,127,0.35)" },
    typography: { fontFamily: "Orbitron", activeColor: "#FF007F", inactiveColor: "#8A4F7D" },
    animation: { preset: "neon-pulse" },
  }),

  // 41-50
  t("crystal-frost", "Crystal Frost Pill", {
    background: { mode: "crystal", opacity: 0.35, blur: 30, radius: 28, border: true, borderColor: "rgba(255,255,255,0.22)", borderWidth: 1 },
    typography: { fontFamily: "Inter Variable", fontWeight: 650, gradientText: true, gradientFrom: "#FFFFFF", gradientTo: "#D6E4FF", activeColor: "#FFFFFF", inactiveColor: "#CBD5E1", textShadow: true, shadowBlur: 18 },
    animation: { preset: "liquid-glow" },
  }),
  t("matrix-stream", "Matrix Stream", {
    background: { mode: "solid", image: "svg-circuit-matrix", artworkTint: 0.9, color: "#020D05", opacity: 0.95, borderColor: "rgba(34,197,94,0.35)" },
    typography: { fontFamily: "Fira Code", activeColor: "#4ADE80", inactiveColor: "#166534" },
    animation: { preset: "typewriter" },
  }),
  t("tokyo-expressway", "Tokyo Expressway", {
    background: { mode: "gradient", image: "svg-laser-pulse", artworkTint: 0.85, gradientFrom: "#100520", gradientTo: "#030108", opacity: 0.88, borderColor: "rgba(236,72,153,0.3)" },
    typography: { fontFamily: "Rajdhani", activeColor: "#F472B6", inactiveColor: "#7C3A65" },
    animation: { preset: "slide" },
  }),
  t("andromeda-core", "Andromeda Core", {
    background: { mode: "glass", image: "svg-starlight-galaxy", artworkTint: 0.85, gradientFrom: "#070B1E", gradientTo: "#010206", opacity: 0.68, blur: 26, borderColor: "rgba(147,197,253,0.25)" },
    typography: { fontFamily: "Outfit Variable", activeColor: "#DBEAFE", inactiveColor: "#5B7298" },
    animation: { preset: "orbit-drift" },
  }),
  t("solar-corona", "Solar Corona", {
    background: { mode: "gradient", image: "svg-solar-eclipse", artworkTint: 0.88, gradientFrom: "#280C02", gradientTo: "#080201", opacity: 0.9, borderColor: "rgba(249,115,22,0.35)" },
    typography: { fontFamily: "Sora Variable", activeColor: "#FDBA74", inactiveColor: "#9A4A1C" },
    animation: { preset: "glow-rise" },
  }),
  t("crimson-aurora", "Crimson Aurora", {
    background: { mode: "glass", image: "svg-geomagnetic-storm", artworkTint: 0.85, gradientFrom: "#1E040C", gradientTo: "#050103", opacity: 0.72, blur: 26, borderColor: "rgba(244,63,94,0.3)" },
    typography: { fontFamily: "Playfair Display Variable", activeColor: "#FFE4E6", inactiveColor: "#883447" },
    animation: { preset: "soft-breathe" },
  }),
  t("subarctic-twilight", "Subarctic Twilight", {
    background: { mode: "glass", image: "svg-glacial-mist", artworkTint: 0.85, gradientFrom: "#07122A", gradientTo: "#02040B", opacity: 0.65, blur: 24, borderColor: "rgba(56,189,248,0.22)" },
    typography: { fontFamily: "Manrope Variable", activeColor: "#F0F9FF", inactiveColor: "#62829D" },
    animation: { preset: "soft-zoom" },
  }),
  t("plasma-wave", "Plasma Wave", {
    background: { mode: "glass", image: "svg-solar-wind", artworkTint: 0.85, gradientFrom: "#051A17", gradientTo: "#010605", opacity: 0.68, blur: 26, borderColor: "rgba(45,212,191,0.26)" },
    typography: { fontFamily: "Plus Jakarta Sans Variable", activeColor: "#CCFBF1", inactiveColor: "#4D8579" },
    animation: { preset: "wave-highlight" },
  }),
  t("prismatic-angles", "Prismatic Angles", {
    background: { mode: "glass", image: "svg-cyber-prism", artworkTint: 0.88, gradientFrom: "#0E071A", gradientTo: "#030108", opacity: 0.74, blur: 25, borderColor: "rgba(168,85,247,0.25)" },
    typography: { fontFamily: "Syne Variable", activeColor: "#E9D5FF", inactiveColor: "#745293" },
    animation: { preset: "kinetic-pop" },
  }),
  t("zen-enso", "Zen Enso", {
    background: { mode: "solid", image: "svg-golden-spiral", artworkTint: 0.9, color: "#08080A", opacity: 0.94, borderColor: "rgba(228,228,231,0.18)" },
    typography: { fontFamily: "Cormorant Garamond Variable", activeColor: "#FAFAFA", inactiveColor: "#71717A" },
    animation: { preset: "blur-reveal" },
  }),

  // 51-64
  t("amethyst-tide", "Amethyst Tide", {
    background: { mode: "glass", image: "svg-electric-lavender", artworkTint: 0.85, gradientFrom: "#160624", gradientTo: "#05010C", opacity: 0.7, blur: 28, borderColor: "rgba(192,132,252,0.28)" },
    typography: { fontFamily: "Fraunces Variable", activeColor: "#F5D0FE", inactiveColor: "#874D95" },
    animation: { preset: "liquid-motion" },
  }),
  t("molten-gold", "Molten Gold", {
    background: { mode: "glass", image: "svg-molten-gold", artworkTint: 0.88, gradientFrom: "#201404", gradientTo: "#070401", opacity: 0.76, blur: 25, borderColor: "rgba(251,191,36,0.3)" },
    typography: { fontFamily: "Playfair Display Variable", activeColor: "#FEF08A", inactiveColor: "#8A681E" },
    animation: { preset: "shimmer-sweep" },
  }),
  t("bioluminescent-abyss", "Bioluminescent Abyss", {
    background: { mode: "glass", image: "svg-bioluminescent-wake", artworkTint: 0.85, gradientFrom: "#031720", gradientTo: "#01050A", opacity: 0.65, blur: 26, borderColor: "rgba(6,182,212,0.28)" },
    typography: { fontFamily: "Outfit Variable", activeColor: "#CFFAFE", inactiveColor: "#4D7F8C" },
    animation: { preset: "liquid-glow" },
  }),
  t("stealth-carbon", "Stealth Carbon", {
    background: { mode: "solid", image: "svg-carbon-mesh", artworkTint: 0.95, color: "#060608", opacity: 0.96, borderColor: "rgba(82,82,91,0.25)" },
    typography: { fontFamily: "Inter Variable", activeColor: "#E4E4E7", inactiveColor: "#52525B" },
    animation: { preset: "minimal-fade-slide" },
  }),
  t("titanium-contour", "Titanium Contour", {
    background: { mode: "solid", image: "svg-titanium-grain", artworkTint: 0.92, color: "#09090C", opacity: 0.95, borderColor: "rgba(161,161,170,0.22)" },
    typography: { fontFamily: "Space Grotesk Variable", activeColor: "#F4F4F5", inactiveColor: "#71717A" },
    animation: { preset: "perspective-tilt" },
  }),
  t("pure-obsidian-edge", "Pure Obsidian Edge", {
    background: { mode: "solid", image: "svg-obsidian-radar", artworkTint: 0.95, color: "#000000", opacity: 0.98, borderColor: "rgba(255,255,255,0.08)" },
    typography: { fontFamily: "JetBrains Mono Variable", activeColor: "#FFFFFF", inactiveColor: "#52525B" },
    animation: { preset: "cinematic-focus" },
  }),
  t("retro-8bit", "Retro 8-Bit Arcade", {
    background: { mode: "solid", image: "svg-arcade-glitch", artworkTint: 0.9, color: "#050508", opacity: 0.95, borderColor: "rgba(56,189,248,0.35)" },
    typography: { fontFamily: "Press Start 2P", fontSize: 28, activeColor: "#38BDF8", inactiveColor: "#0E7490" },
    animation: { preset: "kinetic-pop" },
  }),
  t("vintage-screenplay", "Vintage Screenplay", {
    background: { mode: "solid", image: "svg-cassette-tape", artworkTint: 0.92, color: "#14110F", opacity: 0.95, borderColor: "rgba(217,119,6,0.3)" },
    typography: { fontFamily: "Courier Prime", activeColor: "#FDE68A", inactiveColor: "#92400E" },
    animation: { preset: "typewriter" },
  }),
  t("dancing-script-glow", "Dancing Script Glow", {
    background: { mode: "glass", image: "svg-peach-dusk", artworkTint: 0.85, gradientFrom: "#180620", gradientTo: "#05010A", opacity: 0.7, blur: 24, borderColor: "rgba(244,114,182,0.25)" },
    typography: { fontFamily: "Dancing Script", fontSize: 46, activeColor: "#FDF2F8", inactiveColor: "#8A4668" },
    animation: { preset: "soft-breathe" },
  }),
  t("california-surf", "California Surf", {
    background: { mode: "gradient", image: "svg-deep-tsunami", artworkTint: 0.88, gradientFrom: "#042028", gradientTo: "#010A0E", opacity: 0.85, borderColor: "rgba(20,184,166,0.3)" },
    typography: { fontFamily: "Pacifico", fontSize: 42, activeColor: "#99F6E4", inactiveColor: "#115E59" },
    animation: { preset: "ribbon-flow" },
  }),
  t("royal-calligraphy", "Royal Calligraphy", {
    background: { mode: "glass", image: "svg-solar-flame-mesh", artworkTint: 0.85, gradientFrom: "#1C0F03", gradientTo: "#060300", opacity: 0.75, blur: 28, borderColor: "rgba(245,158,11,0.25)" },
    typography: { fontFamily: "Great Vibes", fontSize: 48, activeColor: "#FEF3C7", inactiveColor: "#92400E" },
    animation: { preset: "cinematic-rise" },
  }),
  t("casual-handwriting", "Casual Handwriting", {
    background: { mode: "glass", image: "svg-liquid-glass", artworkTint: 0.85, gradientFrom: "#0B0E1B", gradientTo: "#020306", opacity: 0.65, blur: 24, borderColor: "rgba(165,180,252,0.22)" },
    typography: { fontFamily: "Caveat Variable", fontSize: 48, activeColor: "#EEF2FF", inactiveColor: "#6366F1" },
    animation: { preset: "floating-typography" },
  }),
  t("bodoni-high-fashion", "Bodoni High Fashion", {
    background: { mode: "glass", image: "svg-penrose-tiling", artworkTint: 0.85, gradientFrom: "#0D0D12", gradientTo: "#030305", opacity: 0.75, blur: 30, borderColor: "rgba(255,255,255,0.18)" },
    typography: { fontFamily: "Bodoni Moda", fontSize: 42, activeColor: "#FFFFFF", inactiveColor: "#71717A" },
    animation: { preset: "cinematic-focus" },
  }),
  t("ultra-hud-transparent", "Ultra HUD Transparent", {
    background: { mode: "transparent", opacity: 0.0, blur: 0, radius: 24, border: false },
    typography: { fontFamily: "Inter Variable", fontSize: 42, fontWeight: 700, activeColor: "#FFFFFF", inactiveColor: "#94A3B8", textShadow: true, shadowBlur: 32, shadowColor: "rgba(0,0,0,0.95)" },
    animation: { preset: "cinematic-focus" },
  }),
];

export const DEFAULT_MEDIA = {
  title: "",
  artist: "",
  album: "",
  durationMs: 0,
  positionMs: 0,
  playing: false,
  status: "none",
  sourceApp: "",
  sourceLabel: "",
  artwork: null,
  trackKey: "",
  timelineUpdatedAtMs: 0,
  updatedAtMs: 0,
};

export const DEFAULT_SYNC = {
  positionMs: 0,
  durationMs: 0,
  playing: false,
  lineIndex: -1,
  lineProgress: 0,
  wordIndex: -1,
  trackKey: "",
  atMs: 0,
};
