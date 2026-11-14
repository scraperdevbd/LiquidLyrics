import { useEffect, useRef, memo } from "react";

export interface NowPlayingCanvasProps {
  playing?: boolean;
  durationMs?: number;
  positionMs?: number;
  color?: string;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  baseAlpha: number;
  phase: number;
}

function toRgba(hexOrRgb: string, alpha: number): string {
  if (!hexOrRgb) return `rgba(142, 156, 255, ${alpha})`;
  const trimmed = hexOrRgb.trim();
  if (trimmed.startsWith("rgba")) {
    return trimmed.replace(/[\d.]+\)$/g, `${alpha})`);
  }
  if (trimmed.startsWith("rgb")) {
    const match = trimmed.match(/\d+/g);
    if (match && match.length >= 3) {
      return `rgba(${match[0]}, ${match[1]}, ${match[2]}, ${alpha})`;
    }
  }
  let hex = trimmed.replace("#", "");
  if (hex.length === 3) {
    hex = hex.split("").map((c) => c + c).join("");
  }
  if (hex.length >= 6) {
    const r = parseInt(hex.substring(0, 2), 16) || 0;
    const g = parseInt(hex.substring(2, 4), 16) || 0;
    const b = parseInt(hex.substring(4, 6), 16) || 0;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(142, 156, 255, ${alpha})`;
}

export const NowPlayingCanvas = memo(function NowPlayingCanvas({
  playing = false,
  durationMs = 0,
  positionMs = 0,
  color = "#8e9cff",
  className = "",
}: NowPlayingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number>(0);
  const startTimeRef = useRef<number>(performance.now());
  const propsRef = useRef({ playing, durationMs, positionMs, color });
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    propsRef.current = { playing, durationMs, positionMs, color };
  }, [playing, durationMs, positionMs, color]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    // Initialize floating micro-particles
    const particleCount = 42;
    particlesRef.current = Array.from({ length: particleCount }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00015,
      vy: -(Math.random() * 0.00025 + 0.00008),
      radius: Math.random() * 1.8 + 0.6,
      alpha: 0.3,
      baseAlpha: Math.random() * 0.5 + 0.2,
      phase: Math.random() * Math.PI * 2,
    }));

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
      const { playing: isPlaying, positionMs: pos, color: tintColor } = propsRef.current;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Music-reactive breathing pulse
      let pulse = 1.0;
      if (isPlaying) {
        const beat = Math.sin(elapsed * 0.0028) * 0.08;
        const sub = Math.cos(elapsed * 0.0019) * 0.04;
        pulse = 1.0 + beat + sub;
      }

      // Chromatic Radial Ambient Glows
      const speed = isPlaying ? 1.0 : 0.35;
      const cx1 = width * (0.35 + 0.22 * Math.sin(elapsed * 0.00045 * speed));
      const cy1 = height * (0.42 + 0.18 * Math.cos(elapsed * 0.00038 * speed));
      const r1 = Math.max(80, Math.min(width, height) * 0.55 * pulse);

      ctx.globalCompositeOperation = "screen";

      // Glow Core 1 (Primary tint)
      const grad1 = ctx.createRadialGradient(cx1, cy1, 0, cx1, cy1, r1);
      grad1.addColorStop(0, toRgba(tintColor, 0.42));
      grad1.addColorStop(0.3, toRgba(tintColor, 0.22));
      grad1.addColorStop(0.65, toRgba(tintColor, 0.07));
      grad1.addColorStop(1, toRgba(tintColor, 0));
      ctx.fillStyle = grad1;
      ctx.beginPath();
      ctx.arc(cx1, cy1, r1, 0, Math.PI * 2);
      ctx.fill();

      // Glow Core 2 (Complementary warm violet/amber flare)
      const cx2 = width * (0.68 + 0.18 * Math.cos(elapsed * 0.00052 * speed + 1.2));
      const cy2 = height * (0.58 + 0.20 * Math.sin(elapsed * 0.00034 * speed + 0.7));
      const r2 = Math.max(70, Math.min(width, height) * 0.48 * pulse);

      const grad2 = ctx.createRadialGradient(cx2, cy2, 0, cx2, cy2, r2);
      grad2.addColorStop(0, "rgba(192, 132, 252, 0.32)"); // Electric violet
      grad2.addColorStop(0.35, "rgba(244, 114, 182, 0.16)"); // Soft rose
      grad2.addColorStop(0.7, "rgba(142, 156, 255, 0.05)");
      grad2.addColorStop(1, "rgba(142, 156, 255, 0)");
      ctx.fillStyle = grad2;
      ctx.beginPath();
      ctx.arc(cx2, cy2, r2, 0, Math.PI * 2);
      ctx.fill();

      // Floating Micro-Particles
      ctx.globalCompositeOperation = "lighter";
      const particles = particlesRef.current;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx * (isPlaying ? 1.4 : 0.8);
        p.y += p.vy * (isPlaying ? 1.4 : 0.8);

        // Wrap around boundaries
        if (p.x < 0) p.x = 1;
        if (p.x > 1) p.x = 0;
        if (p.y < 0) p.y = 1;
        if (p.y > 1) p.y = 0;

        const twinkle = Math.sin(elapsed * 0.002 + p.phase) * 0.3;
        const currentAlpha = Math.max(0.05, Math.min(0.9, p.baseAlpha + twinkle));

        const px = p.x * width;
        const py = p.y * height;

        ctx.fillStyle = `rgba(224, 231, 255, ${currentAlpha})`;
        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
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

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="h-full w-full"
        style={{
          transform: "translate3d(0, 0, 0)",
          willChange: "transform",
        }}
      />
    </div>
  );
});
