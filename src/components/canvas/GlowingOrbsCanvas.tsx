import { useEffect, useRef, memo } from "react";
import type { OrbSettings } from "../../types";
import { DEFAULT_ORB_SETTINGS } from "../../defaults";

export interface GlowingOrbsCanvasProps {
  orbs?: OrbSettings;
  playing?: boolean;
  lineProgress?: number;
  className?: string;
}

/**
 * Converts any hex or rgb color to an rgba string with custom alpha.
 */
function toRgba(colorStr: string, alpha: number): string {
  if (!colorStr) return `rgba(99, 102, 241, ${alpha})`;
  const trimmed = colorStr.trim();

  // If already rgba
  if (trimmed.startsWith("rgba")) {
    return trimmed.replace(/[\d.]+\)$/g, `${alpha})`);
  }
  // If rgb
  if (trimmed.startsWith("rgb")) {
    const match = trimmed.match(/\d+/g);
    if (match && match.length >= 3) {
      return `rgba(${match[0]}, ${match[1]}, ${match[2]}, ${alpha})`;
    }
  }
  // If hex
  let hex = trimmed.replace("#", "");
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (hex.length >= 6) {
    const r = parseInt(hex.substring(0, 2), 16) || 0;
    const g = parseInt(hex.substring(2, 4), 16) || 0;
    const b = parseInt(hex.substring(4, 6), 16) || 0;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(99, 102, 241, ${alpha})`;
}

export const GlowingOrbsCanvas = memo(function GlowingOrbsCanvas({
  orbs = DEFAULT_ORB_SETTINGS,
  playing = false,
  lineProgress = 0,
  className = "",
}: GlowingOrbsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number>(0);
  const startTimeRef = useRef<number>(performance.now());
  const propsRef = useRef({ orbs, playing, lineProgress });

  // Keep latest props in ref for 60/120 FPS loop without restarting
  useEffect(() => {
    propsRef.current = { orbs, playing, lineProgress };
  }, [orbs, playing, lineProgress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const updateSize = () => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    };

    updateSize();

    const resizeObserver = new ResizeObserver(() => {
      updateSize();
    });
    resizeObserver.observe(canvas);

    const render = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const { orbs: currentOrbs, playing: isPlaying, lineProgress: progress } = propsRef.current;

      if (!currentOrbs.enabled) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        animFrameRef.current = requestAnimationFrame(render);
        return;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const speed = Math.max(0.1, currentOrbs.speed || 1.0);
      const baseRadius = Math.max(40, currentOrbs.radius || 280);

      // Music-reactive breathing pulse
      let pulse = 1.0;
      if (currentOrbs.musicReactive && isPlaying) {
        const beatBreath = Math.sin(elapsed * 0.0032) * 0.09;
        const subHarmonic = Math.cos(elapsed * 0.0048) * 0.05;
        const lyricBump = (progress || 0) * 0.12;
        pulse = 1.0 + beatBreath + subHarmonic + lyricBump;
      }

      const effectiveRadius = baseRadius * pulse;

      // Lissajous Harmonic Drift Trajectories (non-resonant frequency ratios)
      // Orb 1:
      const x1 = width * (0.5 + 0.32 * Math.sin(elapsed * 0.00042 * speed + 0.3));
      const y1 = height * (0.5 + 0.28 * Math.cos(elapsed * 0.00031 * speed + 0.9));

      // Use screen blend mode for luminous chromatic overlap
      ctx.globalCompositeOperation = "screen";

      // Render Orb 1
      const grad1 = ctx.createRadialGradient(x1, y1, 0, x1, y1, Math.max(10, effectiveRadius));
      grad1.addColorStop(0, toRgba(currentOrbs.color1, 0.85));
      grad1.addColorStop(0.25, toRgba(currentOrbs.color1, 0.55));
      grad1.addColorStop(0.55, toRgba(currentOrbs.color1, 0.22));
      grad1.addColorStop(0.85, toRgba(currentOrbs.color1, 0.06));
      grad1.addColorStop(1, toRgba(currentOrbs.color1, 0));

      ctx.fillStyle = grad1;
      ctx.beginPath();
      ctx.arc(x1, y1, Math.max(10, effectiveRadius), 0, Math.PI * 2);
      ctx.fill();

      // Render Orb 2 if count >= 2
      if (currentOrbs.count >= 2) {
        const x2 = width * (0.5 + 0.34 * Math.cos(elapsed * 0.00037 * speed + 2.1));
        const y2 = height * (0.5 + 0.30 * Math.sin(elapsed * 0.00053 * speed + 1.4));

        const orb2Radius = effectiveRadius * 1.08;
        const grad2 = ctx.createRadialGradient(x2, y2, 0, x2, y2, Math.max(10, orb2Radius));
        grad2.addColorStop(0, toRgba(currentOrbs.color2, 0.82));
        grad2.addColorStop(0.25, toRgba(currentOrbs.color2, 0.52));
        grad2.addColorStop(0.55, toRgba(currentOrbs.color2, 0.20));
        grad2.addColorStop(0.85, toRgba(currentOrbs.color2, 0.05));
        grad2.addColorStop(1, toRgba(currentOrbs.color2, 0));

        ctx.fillStyle = grad2;
        ctx.beginPath();
        ctx.arc(x2, y2, Math.max(10, orb2Radius), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      resizeObserver.disconnect();
    };
  }, []);

  const blurAmount = Math.max(0, orbs.blur ?? 60);

  return (
    <div
      className={`pointer-events-none relative h-full w-full overflow-hidden bg-[#05060b] ${className}`}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="h-full w-full transition-[filter] duration-300"
        style={{
          filter: `blur(${blurAmount}px)`,
          transform: "translate3d(0, 0, 0)", // GPU compositing trigger
          willChange: "transform",
        }}
      />
    </div>
  );
});
