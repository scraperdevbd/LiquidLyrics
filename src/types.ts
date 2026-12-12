export type Align = "left" | "center" | "right";
export type AnimationPreset =
  | "apple"
  | "fade"
  | "slide"
  | "float"
  | "karaoke"
  | "word"
  | "scale"
  | "blur"
  | "elastic"
  | "cinematic-fade"
  | "liquid-motion"
  | "smooth-vertical"
  | "floating-typography"
  | "blur-reveal"
  | "dynamic-scale"
  | "minimal-fade-slide"
  | "wave-highlight"
  | "elastic-typography"
  | "cinematic-focus"
  | "kinetic-pop"
  | "neon-pulse"
  | "soft-breathe"
  | "perspective-tilt"
  | "cinematic-rise"
  | "soft-bounce"
  | "typewriter"
  | "ribbon-flow"
  | "spotlight"
  | "orbit-drift"
  | "letter-cascade"
  | "word-cascade"
  | "glow-rise"
  | "shimmer-sweep"
  | "flip-reveal"
  | "clip-wipe"
  | "soft-zoom"
  | "drift-focus"
  | "stagger-rise"
  | "liquid-glow"
  | "prism-split"
  | "ink-brush"
  | "gravity-drop"
  | "vinyl-groove"
  | "horizon-slide"
  | "pulse-beat"
  | "custom";

export type OverlayEffect =
  | "none"
  | "aura"
  | "aurora-wave"
  | "starfield"
  | "spectrum"
  | "film-grain"
  | "scanlines"
  | "spotlight";

export interface Typography {
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  letterSpacing: number;
  lineHeight: number;
  align: Align;
  textColor: string;
  activeColor: string;
  inactiveColor: string;
  inactiveOpacity: number;
  gradientText: boolean;
  gradientFrom: string;
  gradientTo: string;
  textOpacity: number;
  textShadow: boolean;
  shadowColor: string;
  shadowBlur: number;
  textOutline: boolean;
  outlineColor: string;
  outlineWidth: number;
}

export interface LyricLayout {
  visibleLines: number;
  lineGap: number;
  activePosition: number;
  showArtwork: boolean;
  showTitle: boolean;
  showArtist: boolean;
  showAlbum: boolean;
  showProgress: boolean;
  maxWidth: number;
  blurInactive: boolean;
}

export interface BackgroundStyle {
  mode: string;
  color: string;
  gradientFrom: string;
  gradientTo: string;
  gradientAngle: number;
  image: string | null;
  artworkTint: number;
  opacity: number;
  blur: number;
  border: boolean;
  borderColor: string;
  borderWidth: number;
  radius: number;
  padding: number;
  vignette: boolean;
  effect?: OverlayEffect;
}

export interface AnimationStyle {
  preset: AnimationPreset;
  durationMs: number;
  easing: string;
  direction: "up" | "down" | "left" | "right";
  fadeIntensity: number;
  blurIntensity: number;
  scaleIntensity: number;
  wordHighlight: boolean;
  scrollBehavior: string;
  enabled: boolean;
}

export interface OverlayStyle {
  typography: Typography;
  layout: LyricLayout;
  background: BackgroundStyle;
  animation: AnimationStyle;
}

export interface OverlaySettings {
  visible: boolean;
  autoShow: boolean;
  alwaysOnTop: boolean;
  clickThrough: boolean;
  lockPosition: boolean;
  monitor: string;
  x: number | null;
  y: number | null;
  width: number;
  height: number;
  scale: number;
  hideFromTaskbar: boolean;
  hideWhenPaused: boolean;
  hideWhenStopped: boolean;
}

export interface BehaviorSettings {
  startWithWindows: boolean;
  startMinimized: boolean;
  closeToTray: boolean;
  autoHideMainOnStart: boolean;
  showTrayNotifications: boolean;
  reduceMotion: boolean;
  confirmExit: boolean;
}

export interface LyricsSettings {
  autoFetch: boolean;
  offsetMs: number;
  providers: string[];
  saveHistory: boolean;
  cacheDays: number;
  searchOnStart: boolean;
}

export interface NotificationSettings {
  enabled: boolean;
  songChanged: boolean;
  lyricsFound: boolean;
  lyricsMissing: boolean;
  playerDisconnected: boolean;
  syncIssue: boolean;
  quietWhenFullscreen: boolean;
}

export interface UiSettings {
  sidebarCollapsed: boolean;
  homeGreeting: string;
  accent: string;
}

export interface OrbSettings {
  enabled: boolean;
  count: 1 | 2;
  color1: string;
  color2: string;
  speed: number;
  radius: number;
  blur: number;
  musicReactive: boolean;
}

export interface Settings {
  schemaVersion: number;
  themeId: string;
  overlay: OverlaySettings;
  style: OverlayStyle;
  behavior: BehaviorSettings;
  lyrics: LyricsSettings;
  notifications: NotificationSettings;
  shortcuts: Record<string, string>;
  ui: UiSettings;
  orbs: OrbSettings;
}

export type AppSettings = Settings;

export interface Theme {
  id: string;
  name: string;
  builtin: boolean;
  createdAt: number;
  updatedAt: number;
  style: OverlayStyle;
}

export interface MediaSnapshot {
  title: string;
  artist: string;
  album: string;
  durationMs: number;
  positionMs: number;
  playing: boolean;
  status: string;
  sourceApp: string;
  sourceLabel: string;
  artwork: string | null;
  trackKey: string;
  timelineUpdatedAtMs: number;
  updatedAtMs: number;
}

export interface WordTiming {
  startMs: number;
  endMs: number;
  text: string;
}

export interface LyricLine {
  startMs: number;
  endMs: number;
  text: string;
  words: WordTiming[] | null;
}

export interface LyricsDoc {
  trackKey: string;
  title: string;
  artist: string;
  album: string;
  synced: boolean;
  source: string;
  sourceLabel: string;
  lines: LyricLine[];
  plain: string | null;
  offsetMs: number;
  instrumental: boolean;
  imported: boolean;
}

export interface LyricsStatus {
  state: "idle" | "searching" | "synced" | "unsynced" | "not_found" | "instrumental" | string;
  message: string;
  trackKey: string;
}

export interface LyricSearchResult {
  id: number;
  title: string;
  artist: string;
  album: string;
  durationMs: number;
  instrumental: boolean;
  hasSynced: boolean;
  hasPlain: boolean;
}

export interface HistoryEntry {
  trackKey: string;
  title: string;
  artist: string;
  album: string;
  artwork: string | null;
  playedAt: number;
}

export interface MonitorInfo {
  name: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  scaleFactor: number;
  isPrimary: boolean;
}

export interface OverlayRuntimeState {
  visible: boolean;
  clickThrough: boolean;
  locked: boolean;
  alwaysOnTop: boolean;
  monitor: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ShortcutConflict {
  action: string;
  accelerator: string;
  reason: string;
}

export interface Bootstrap {
  settings: Settings;
  media: MediaSnapshot;
  lyrics: LyricsDoc | null;
  lyricsStatus: LyricsStatus;
  themes: Theme[];
  monitors: MonitorInfo[];
  overlay: OverlayRuntimeState;
  history: HistoryEntry[];
  version: string;
  dataDir: string;
  shortcuts: Record<string, string>;
  conflicts: ShortcutConflict[];
}

export interface SyncTick {
  positionMs: number;
  durationMs: number;
  playing: boolean;
  lineIndex: number;
  lineProgress: number;
  wordIndex: number;
  trackKey: string;
  atMs: number;
}

export interface Diagnostics {
  version: string;
  identifier: string;
  dataDir: string;
  logFile: string | null;
  cacheEntries: number;
  userThemes: number;
  monitors: number;
  overlayVisible: boolean;
  webview: string;
  platform: string;
  arch: string;
  [key: string]: unknown;
}

export type PageId =
  | "home"
  | "now-playing"
  | "lyrics-studio"
  | "overlay-editor"
  | "themes"
  | "animation-studio"
  | "audio-sources"
  | "appearance"
  | "shortcuts"
  | "settings"
  | "about";

export interface Toast {
  id: string;
  title: string;
  message?: string;
  tone: "default" | "success" | "error" | "info";
}
