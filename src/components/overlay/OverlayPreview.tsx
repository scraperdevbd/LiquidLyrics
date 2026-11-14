import { useLayoutEffect, useRef, useState } from "react";
import type { LyricsDoc, MediaSnapshot, Settings } from "../../types";
import { cn } from "../../lib/utils";
import { LyricsCanvas } from "../lyrics/LyricsCanvas";

export function OverlayPreview({
  settings,
  lyrics,
  media,
  positionMs,
  playing,
  className,
  radius = 18,
}: {
  settings: Settings;
  lyrics: LyricsDoc | null;
  media: MediaSnapshot;
  positionMs: number;
  playing: boolean;
  className?: string;
  radius?: number;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.5);

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const update = () => {
      const rect = host.getBoundingClientRect();
      const width = settings.overlay.width || 900;
      const height = settings.overlay.height || 260;
      const next = Math.min(rect.width / width, rect.height / height);
      setScale(Math.max(0.08, next));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(host);
    return () => observer.disconnect();
  }, [settings.overlay.width, settings.overlay.height]);

  const width = settings.overlay.width || 900;
  const height = settings.overlay.height || 260;

  return (
    <div
      ref={hostRef}
      className={cn("relative overflow-hidden bg-[#08090f]", className)}
      style={{ borderRadius: radius }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_0%,rgba(142,156,255,0.14),transparent_60%)]" />
      <div
        style={{
          width,
          height,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          position: "absolute",
          left: "50%",
          top: "50%",
          marginLeft: -(width * scale) / 2,
          marginTop: -(height * scale) / 2,
        }}
      >
        <LyricsCanvas
          settings={settings}
          lyrics={lyrics}
          media={media}
          positionMs={positionMs}
          playing={playing}
          preview
        />
      </div>
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/[0.07]" />
    </div>
  );
}
