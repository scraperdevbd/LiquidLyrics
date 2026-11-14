import { create } from "zustand";
import defaults, { BUILTIN_THEMES, DEFAULT_MEDIA, DEFAULT_SYNC } from "../defaults";
import { events, ipc } from "../services/ipc";
import type {
  HistoryEntry,
  LyricsDoc,
  LyricsStatus,
  MediaSnapshot,
  MonitorInfo,
  OverlayRuntimeState,
  PageId,
  Settings,
  ShortcutConflict,
  SyncTick,
  Theme,
  Toast,
} from "../types";

type Dict = Record<string, unknown>;

export function isObject(value: unknown): value is Dict {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function withThemeIntent(patch: unknown): unknown {
  if (isObject(patch) && "style" in patch && !("themeId" in patch)) {
    return { ...patch, themeId: "custom" };
  }
  return patch;
}

export function deepMerge<T>(base: T, patch: unknown): T {
  if (!isObject(base) || !isObject(patch)) {
    return (patch === undefined ? base : (patch as T)) as T;
  }
  const result: Dict = { ...(base as unknown as Dict) };
  for (const [key, value] of Object.entries(patch)) {
    const current = result[key];
    result[key] = isObject(current) && isObject(value) ? deepMerge(current, value) : value;
  }
  return result as unknown as T;
}

interface AppStore {
  ready: boolean;
  page: PageId;
  settings: Settings;
  media: MediaSnapshot;
  lyrics: LyricsDoc | null;
  lyricsStatus: LyricsStatus;
  themes: Theme[];
  monitors: MonitorInfo[];
  overlay: OverlayRuntimeState;
  history: HistoryEntry[];
  conflicts: ShortcutConflict[];
  sync: SyncTick;
  tickAt: number;
  version: string;
  dataDir: string;
  toasts: Toast[];
  setPage: (page: PageId) => void;
  init: () => Promise<void>;
  updateSettings: (patch: unknown) => void;
  replaceSettings: (settings: Settings) => void;
  refreshLyrics: (force?: boolean) => Promise<void>;
  setThemes: (themes: Theme[]) => void;
  setOverlay: (state: OverlayRuntimeState) => void;
  showToast: (toast: Omit<Toast, "id">) => void;
  dismissToast: (id: string) => void;
}

let initialized = false;
let unlisten: (() => void) | null = null;
let pendingPatch: Dict | null = null;
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let flushing = false;

const statusDefault: LyricsStatus = {
  state: "idle",
  message: "Waiting for a media player",
  trackKey: "",
};

export const useAppStore = create<AppStore>((set, get) => {
  const scheduleFlush = () => {
    if (flushTimer) clearTimeout(flushTimer);
    flushTimer = setTimeout(() => {
      flushTimer = null;
      void flush();
    }, 90);
  };

  const flush = async () => {
    if (flushing || !pendingPatch) return;
    const patch = pendingPatch;
    pendingPatch = null;
    flushing = true;
    try {
      const saved = await ipc.updateSettings(patch);
      const next = pendingPatch ? deepMerge(saved, pendingPatch) : saved;
      set({ settings: next });
    } catch (error) {
      get().showToast({
        tone: "error",
        title: "Could not save settings",
        message: String(error),
      });
    } finally {
      flushing = false;
      if (pendingPatch) scheduleFlush();
    }
  };

  const onSettings = (incoming: Settings) => {
    const next = pendingPatch ? deepMerge(incoming, pendingPatch) : incoming;
    set({ settings: next });
  };

  return {
    ready: false,
    page: "home",
    settings: defaults,
    media: DEFAULT_MEDIA,
    lyrics: null,
    lyricsStatus: statusDefault,
    themes: BUILTIN_THEMES,
    monitors: [],
    overlay: {
      visible: false,
      clickThrough: false,
      locked: false,
      alwaysOnTop: true,
      monitor: "primary",
      x: 0,
      y: 0,
      width: 900,
      height: 260,
    },
    history: [],
    conflicts: [],
    sync: { ...DEFAULT_SYNC },
    tickAt: 0,
    version: "",
    dataDir: "",
    toasts: [],

    setPage: (page) => set({ page }),

    init: async () => {
      if (initialized) return;
      initialized = true;
      const stop = await Promise.all([
        events.media((media) => set({ media })),
        events.lyrics((lyrics) => set({ lyrics })),
        events.lyricsStatus((lyricsStatus) => set({ lyricsStatus })),
        events.settings(onSettings),
        events.syncTick((sync) =>
          set((state) => ({
            sync: sync.trackKey === state.sync.trackKey ? sync : sync,
            tickAt: performance.now(),
          })),
        ),
        events.overlay((overlay) =>
          set((state) => ({
            overlay,
            settings: {
              ...state.settings,
              overlay: {
                ...state.settings.overlay,
                visible: overlay.visible,
                clickThrough: overlay.clickThrough,
                lockPosition: overlay.locked,
                alwaysOnTop: overlay.alwaysOnTop,
                monitor: overlay.monitor,
              },
            },
          })),
        ),
        events.history((history) => set({ history })),
        events.shortcuts(({ bindings, conflicts }) =>
          set((state) => ({
            conflicts,
            settings: { ...state.settings, shortcuts: bindings },
          })),
        ),
        events.monitors((monitors) => set({ monitors })),
        events.navigate((page) => {
          if (typeof page === "string" && page.length > 0) {
            set({ page: page as PageId });
            if (page === "settings" || page === "about") {
              ipc.notifySettingsChanged().catch(() => undefined);
            }
          }
        }),
        events.mediaControl((payload) => {
          if (!payload.ok) {
            get().showToast({ tone: "error", title: "Playback", message: payload.message });
          }
        }),
      ]);
      unlisten = () => stop.forEach((fn) => fn());
      try {
        const data = await ipc.bootstrap();
        set({
          ready: true,
          settings: data.settings,
          media: data.media,
          lyrics: data.lyrics,
          lyricsStatus: data.lyricsStatus ?? statusDefault,
          themes: data.themes,
          monitors: data.monitors,
          overlay: data.overlay,
          history: data.history,
          conflicts: data.conflicts,
          version: data.version,
          dataDir: data.dataDir,
          sync: {
            ...DEFAULT_SYNC,
            positionMs: data.media.positionMs,
            durationMs: data.media.durationMs,
            playing: data.media.playing,
            trackKey: data.media.trackKey,
            atMs: data.media.updatedAtMs,
          },
        });
      } catch (error) {
        set({ ready: true });
        get().showToast({
          tone: "error",
          title: "LiquidLyrics could not connect to its engine",
          message: String(error),
        });
      }
    },

    updateSettings: (patch) => {
      const next = withThemeIntent(patch);
      set((state) => ({ settings: deepMerge(state.settings, next) }));
      pendingPatch = deepMerge(pendingPatch ?? {}, next);
      scheduleFlush();
    },

    replaceSettings: (settings) => {
      pendingPatch = null;
      set({ settings });
      ipc.notifySettingsChanged().catch(() => undefined);
    },

    refreshLyrics: async (force = true) => {
      try {
        if (force) {
          await ipc.refreshMedia();
        }
        const lyrics = await ipc.currentLyrics();
        set({ lyrics });
      } catch (error) {
        get().showToast({ tone: "error", title: "Lyrics", message: String(error) });
      }
    },

    setThemes: (themes) => set({ themes }),

    setOverlay: (overlay) =>
      set((state) => ({
        overlay,
        settings: {
          ...state.settings,
          overlay: {
            ...state.settings.overlay,
            visible: overlay.visible,
            clickThrough: overlay.clickThrough,
            lockPosition: overlay.locked,
            alwaysOnTop: overlay.alwaysOnTop,
            monitor: overlay.monitor,
          },
        },
      })),

    showToast: (toast) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      set((state) => ({ toasts: [...state.toasts.slice(-3), { ...toast, id }] }));
      setTimeout(() => get().dismissToast(id), 4800);
    },

    dismissToast: (id) =>
      set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
  };
});

export function disposeStore() {
  unlisten?.();
  initialized = false;
}
