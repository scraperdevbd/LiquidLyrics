import { useEffect, useState } from "react";
import { useAppStore } from "../stores/app";
import { clamp } from "../lib/utils";

const MAX_FRAME_MS = 16;
const MIN_CHANGE_MS = 8;

export function usePlaybackClock(): number {
  const [position, setPosition] = useState(() => useAppStore.getState().sync.positionMs);

  useEffect(() => {
    let frame = 0;
    let lastPaint = 0;
    let lastValue = -1;

    const loop = (now: number) => {
      if (now - lastPaint >= MAX_FRAME_MS) {
        lastPaint = now;
        const { sync, tickAt } = useAppStore.getState();
        const elapsed = sync.playing ? Math.max(0, performance.now() - tickAt) : 0;
        const limit = sync.durationMs > 0 ? sync.durationMs : Number.MAX_SAFE_INTEGER;
        const next = clamp(sync.positionMs + elapsed, 0, limit);
        if (lastValue < 0 || Math.abs(next - lastValue) >= MIN_CHANGE_MS) {
          lastValue = next;
          setPosition(next);
        }
      }
      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  return position;
}
