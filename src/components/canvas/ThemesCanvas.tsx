import { useEffect, useRef, memo } from "react";

export interface ThemesCanvasProps {
  speedMultiplier?: number;
  className?: string;
}

export const ThemesCanvas = memo(function ThemesCanvas({
  speedMultiplier = 1.0,
  className = "",
}: ThemesCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number>(0);
  const startTimeRef = useRef<number>(performance.now());
  const propsRef = useRef({ speedMultiplier });

  useEffect(() => {
    propsRef.current = { speedMultiplier };
  }, [speedMultiplier]);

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
      const speed = (propsRef.current.speedMultiplier || 1.0) * 0.0004;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      ctx.globalCompositeOperation = "screen";

      // Prismatic chromatic dispersion ribbons (Cyan, Violet, Emerald, Magenta)
      const ribbons = [
        {
          color: "rgba(56, 189, 248, ", // Cyan
          baseY: height * 0.35,
          amp: height * 0.16,
          freq: 0.0018,
          phase: 0.0,
          tilt: -0.15,
        },
        {
          color: "rgba(168, 85, 247, ", // Violet
          baseY: height * 0.45,
          amp: height * 0.18,
          freq: 0.0022,
          phase: 1.4,
          tilt: -0.1,
        },
        {
          color: "rgba(52, 211, 153, ", // Emerald
          baseY: height * 0.55,
          amp: height * 0.14,
          freq: 0.0015,
          phase: 2.8,
          tilt: -0.08,
        },
        {
          color: "rgba(244, 114, 182, ", // Rose/Magenta
          baseY: height * 0.65,
          amp: height * 0.15,
          freq: 0.002,
          phase: 4.2,
          tilt: -0.12,
        },
      ];

      for (let r = 0; r < ribbons.length; r++) {
        const ribbon = ribbons[r];
        ctx.beginPath();

        const step = 12;
        let firstX = 0;
        let firstY = 0;

        for (let x = -50; x <= width + 50; x += step) {
          const wave =
            Math.sin(x * ribbon.freq + elapsed * speed + ribbon.phase) * ribbon.amp +
            Math.cos(x * ribbon.freq * 0.6 - elapsed * speed * 0.5) * (ribbon.amp * 0.4);
          const y = ribbon.baseY + wave + (x - width * 0.5) * ribbon.tilt;

          if (x === -50) {
            firstX = x;
            firstY = y;
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        // Complete polygon for translucent dispersion curtain
        ctx.lineTo(width + 50, height);
        ctx.lineTo(-50, height);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, ribbon.baseY - ribbon.amp, 0, ribbon.baseY + ribbon.amp * 2);
        grad.addColorStop(0, `${ribbon.color}0)`);
        grad.addColorStop(0.3, `${ribbon.color}0.14)`);
        grad.addColorStop(0.7, `${ribbon.color}0.05)`);
        grad.addColorStop(1, `${ribbon.color}0)`);

        ctx.fillStyle = grad;
        ctx.fill();

        // Stroke highlight on upper crest
        ctx.beginPath();
        for (let x = -50; x <= width + 50; x += step) {
          const wave =
            Math.sin(x * ribbon.freq + elapsed * speed + ribbon.phase) * ribbon.amp +
            Math.cos(x * ribbon.freq * 0.6 - elapsed * speed * 0.5) * (ribbon.amp * 0.4);
          const y = ribbon.baseY + wave + (x - width * 0.5) * ribbon.tilt;
          if (x === -50) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `${ribbon.color}0.28)`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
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
