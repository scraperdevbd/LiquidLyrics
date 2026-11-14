import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import type {
  Bootstrap,
  Diagnostics,
  HistoryEntry,
  LyricSearchResult,
  LyricsDoc,
  LyricsStatus,
  MediaSnapshot,
  MonitorInfo,
  OverlayRuntimeState,
  Settings,
  ShortcutConflict,
  Theme,
} from "../types";

export const ipc = {
  bootstrap: () => invoke<Bootstrap>("bootstrap"),
  updateSettings: (patch: unknown) => invoke<Settings>("update_settings", { patch }),
  resetSettings: () => invoke<Settings>("reset_settings"),
  setLyricsOffset: (offsetMs: number) => invoke<Settings>("set_lyrics_offset", { offsetMs }),
  exportSettings: (path: string) => invoke<void>("export_settings", { path }),
  importSettings: (path: string) => invoke<Settings>("import_settings", { path }),
  getSettings: () => invoke<Settings>("get_settings"),
  getMedia: () => invoke<MediaSnapshot>("get_media"),
  refreshMedia: () => invoke<void>("refresh_media"),
  playPause: () => invoke<boolean>("playback_play_pause"),
  next: () => invoke<boolean>("playback_next"),
  previous: () => invoke<boolean>("playback_previous"),
  seek: (positionMs: number) => invoke<boolean>("playback_seek", { positionMs }),
  currentLyrics: () => invoke<LyricsDoc | null>("get_current_lyrics"),
  lyricsStatus: () => invoke<LyricsStatus>("get_lyrics_status"),
  searchLyrics: (query: string) => invoke<LyricSearchResult[]>("search_lyrics", { query }),
  fetchSearchResult: (id: number) => invoke<LyricsDoc>("fetch_search_result", { id }),
  applySearchResult: (id: number, saveAsCustom: boolean) =>
    invoke<void>("apply_search_result", { id, saveAsCustom }),
  saveCustomLyrics: (lrc: string) => invoke<LyricsDoc>("save_custom_lyrics", { lrc }),
  importLyricsFile: (path: string) => invoke<LyricsDoc>("import_lyrics_file", { path }),
  deleteCustomLyrics: () => invoke<void>("delete_custom_lyrics"),
  exportLrc: (path: string, lrc: string) => invoke<void>("export_lrc", { path, lrc }),
  themes: () => invoke<Theme[]>("get_themes"),
  saveTheme: (theme: Theme) => invoke<Theme[]>("save_theme", { theme }),
  deleteTheme: (id: string) => invoke<Theme[]>("delete_theme", { id }),
  applyTheme: (id: string) => invoke<Settings>("apply_theme", { id }),
  duplicateTheme: (id: string) => invoke<Theme[]>("duplicate_theme", { id }),
  exportTheme: (id: string, path: string) => invoke<void>("export_theme", { id, path }),
  importTheme: (path: string) => invoke<Theme[]>("import_theme", { path }),
  monitors: () => invoke<MonitorInfo[]>("list_monitors"),
  overlayState: () => invoke<OverlayRuntimeState>("overlay_state"),
  overlayShow: () => invoke<void>("overlay_show"),
  overlayHide: () => invoke<void>("overlay_hide"),
  overlayToggle: () => invoke<void>("overlay_toggle"),
  overlayClickThrough: (enabled: boolean) => invoke<void>("overlay_set_click_through", { enabled }),
  overlayLocked: (locked: boolean) => invoke<void>("overlay_set_locked", { locked }),
  overlayAlwaysOnTop: (enabled: boolean) => invoke<void>("overlay_set_always_on_top", { enabled }),
  overlayMonitor: (monitor: string) => invoke<void>("overlay_set_monitor", { monitor }),
  overlayRecenter: () => invoke<void>("overlay_recenter"),
  overlayBounds: (x: number, y: number, width: number, height: number) =>
    invoke<void>("overlay_set_bounds", { x, y, width, height }),
  shortcuts: () => invoke<{ bindings: Record<string, string>; conflicts: ShortcutConflict[] }>("get_shortcuts"),
  updateShortcut: (action: string, accelerator: string) =>
    invoke<ShortcutConflict[]>("update_shortcut", { action, accelerator }),
  resetShortcuts: () => invoke<ShortcutConflict[]>("reset_shortcuts"),
  validateShortcut: (accelerator: string) => invoke<boolean>("validate_shortcut", { accelerator }),
  testNotification: (kind: string) => invoke<void>("test_notification", { kind }),
  clearCache: () => invoke<void>("clear_cache"),
  clearHistory: () => invoke<void>("clear_history"),
  openDataDir: () => invoke<void>("open_data_dir"),
  openLogs: () => invoke<void>("open_logs"),
  diagnostics: () => invoke<Diagnostics>("diagnostics"),
  quit: () => invoke<void>("quit"),
  showMain: () => invoke<void>("show_main"),
  hideMain: () => invoke<void>("hide_main"),
  minimizeMain: () => invoke<void>("minimize_main"),
  toggleMaximizeMain: () => invoke<void>("toggle_maximize_main"),
  closeMain: () => invoke<void>("close_main"),
  notifySettingsChanged: () => invoke<void>("notify_settings_changed"),
};

export const events = {
  media: (handler: (media: MediaSnapshot) => void) =>
    listen<MediaSnapshot>("media:state", (event) => handler(event.payload)),
  lyrics: (handler: (lyrics: LyricsDoc | null) => void) =>
    listen<LyricsDoc | null>("lyrics:loaded", (event) => handler(event.payload)),
  lyricsStatus: (handler: (status: LyricsStatus) => void) =>
    listen<LyricsStatus>("lyrics:status", (event) => handler(event.payload)),
  settings: (handler: (settings: Settings) => void) =>
    listen<Settings>("settings:changed", (event) => handler(event.payload)),
  syncTick: (handler: (tick: import("../types").SyncTick) => void) =>
    listen<import("../types").SyncTick>("sync:tick", (event) => handler(event.payload)),
  syncLine: (handler: (payload: { lineIndex: number; trackKey: string }) => void) =>
    listen<{ lineIndex: number; trackKey: string }>("sync:line", (event) => handler(event.payload)),
  overlay: (handler: (state: OverlayRuntimeState) => void) =>
    listen<OverlayRuntimeState>("overlay:state", (event) => handler(event.payload)),
  history: (handler: (history: HistoryEntry[]) => void) =>
    listen<HistoryEntry[]>("history:changed", (event) => handler(event.payload)),
  shortcuts: (
    handler: (payload: { bindings: Record<string, string>; conflicts: ShortcutConflict[] }) => void,
  ) => listen("shortcuts:changed", (event) => handler(event.payload as never)),
  monitors: (handler: (monitors: MonitorInfo[]) => void) =>
    listen<MonitorInfo[]>("monitors:changed", (event) => handler(event.payload)),
  navigate: (handler: (page: string) => void) =>
    listen<string>("nav:goto", (event) => handler(event.payload)),
  mediaControl: (handler: (payload: { action: string; ok: boolean; message: string }) => void) =>
    listen<{ action: string; ok: boolean; message: string }>("media:control", (event) =>
      handler(event.payload),
    ),
};

export async function subscribeAll(subscriptions: Array<() => Promise<UnlistenFn>>): Promise<UnlistenFn> {
  const unlisteners = await Promise.all(subscriptions.map((subscribe) => subscribe()));
  return () => unlisteners.forEach((unlisten) => unlisten());
}
