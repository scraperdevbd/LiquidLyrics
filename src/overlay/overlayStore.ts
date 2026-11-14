import { create } from "zustand";
import defaults, { DEFAULT_MEDIA } from "../defaults";
import { events, ipc } from "../services/ipc";
import type { LyricsDoc, LyricsStatus, MediaSnapshot, Settings, SyncTick } from "../types";

interface OverlayStore {
  ready: boolean;
  settings: Settings;
  media: MediaSnapshot;
  lyrics: LyricsDoc | null;
  status: LyricsStatus;
  basePosition: number;
  rawPosition: number;
  tickAt: number;
  tickAtMs: number;
  trackKey: string;
  lastTick: SyncTick | null;
  playing: boolean;
  init: () => Promise<void>;
}

let initialized = false;
let unlisten: Array<() => void> = [];

export const useOverlayStore = create<OverlayStore>((set) => ({
  ready: false,
  settings: defaults,
  media: DEFAULT_MEDIA,
  lyrics: null,
  status: { state: "idle", message: "", trackKey: "" },
  basePosition: 0,
  rawPosition: 0,
  tickAt: performance.now(),
  tickAtMs: Date.now(),
  trackKey: "",
  lastTick: null,
  playing: false,

  init: async () => {
    if (initialized) return;
    initialized = true;

    unlisten = await Promise.all([
      events.settings((settings) => set({ settings })),
      events.media((media) => set({ media })),
      events.lyrics((lyrics) => set({ lyrics })),
      events.lyricsStatus((status) => set({ status })),
      events.syncTick((tick) => {
        const now = Date.now();
        const latency = tick.atMs > 0 ? Math.max(0, now - tick.atMs) : 0;
        const compensatedPosition = tick.positionMs + (tick.playing ? latency : 0);
        set((state) => ({
          basePosition: compensatedPosition,
          rawPosition: tick.positionMs,
          tickAt: performance.now(),
          tickAtMs: tick.atMs,
          playing: tick.playing,
          trackKey: tick.trackKey,
          lastTick: tick,
          media: {
            ...state.media,
            positionMs: tick.positionMs,
            durationMs: tick.durationMs > 0 ? tick.durationMs : state.media.durationMs,
            playing: tick.playing,
          },
        }));
      }),
    ]);

    try {
      const [settings, media, lyrics, status] = await Promise.all([
        ipc.getSettings(),
        ipc.getMedia(),
        ipc.currentLyrics(),
        ipc.lyricsStatus(),
      ]);
      set({
        ready: true,
        settings,
        media,
        lyrics,
        status,
        basePosition: media.positionMs,
        rawPosition: media.positionMs,
        tickAt: performance.now(),
        tickAtMs: Date.now(),
        trackKey: `${media.title}-${media.artist}`,
        lastTick: null,
        playing: media.playing,
      });
    } catch (error) {
      console.error("overlay bootstrap failed", error);
      set({ ready: true });
    }
  },
}));

export function disposeOverlayStore() {
  unlisten.forEach((stop) => stop());
  unlisten = [];
  initialized = false;
}
