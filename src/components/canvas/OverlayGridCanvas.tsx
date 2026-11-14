import { useEffect, useRef, memo } from "react";

export interface OverlayGridCanvasProps {
  gridSpacing?: number;
  interactive?: boolean;
  className?: string;
}

export const OverlayGridCanvas = memo(function OverlayGridCanvas({
  gridSpacing = 32,
  interactive = true,
  className = "",
}: OverlayGridCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number>(0);
  const startTimeRef = useRef<number>(performance.now());
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const propsRef = useRef({ gridSpacing, interactive });

  useEffect(() => {
    propsRef.current = { gridSpacing, interactive };
  }, [gridSpacing, interactive]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas || !propsRef.current.interactive) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (x >= -100 && x <= rect.width + 100 && y >= -100 && y <= rect.height + 100) {
        mouseRef.current = { x, y, active: true };
      } else {
        mouseRef.current.active = false;
      }
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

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

    // Flashlight smooth lerp position
    let smoothX = width / 2;
    let smoothY = height / 2;

    const render = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const { gridSpacing: spacing } = propsRef.current;
      const mouse = mouseRef.current;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Smooth mouse flashlight tracking
      const targetX = mouse.active ? mouse.x : width / 2 + Math.sin(elapsed * 0.0006) * (width * 0.25);
      const targetY = mouse.active ? mouse.y : height / 2 + Math.cos(elapsed * 0.0008) * (height * 0.2);
      smoothX += (targetX - smoothX) * 0.12;
      smoothY += (targetY - smoothY) * 0.12;

      const flashlightRadius = 260;

      // Draw faint blueprint grid lines
      ctx.strokeStyle = "rgba(142, 156, 255, 0.04)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += spacing) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y <= height; y += spacing) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Draw dot matrix points with flashlight illumination
      const step = Math.max(16, spacing);
      for (let x = step / 2; x < width; x += step) {
        for (let y = step / 2; y < height; y += step) {
          const dx = x - smoothX;
          const dy = y - smoothY;
          const dist = Math.hypot(dx, dy);

          let pointAlpha = 0.09;
          let pointRadius = 1.0;
          let pointColor = "rgba(165, 180, 252, ";

          if (dist < flashlightRadius) {
            const proximity = 1 - dist / flashlightRadius;
            const boost = Math.pow(proximity, 1.8);
            pointAlpha = 0.12 + boost * 0.75;
            pointRadius = 1.0 + boost * 1.5;
            pointColor = "rgba(199, 210, 254, ";
          }

          ctx.fillStyle = `${pointColor}${pointAlpha})`;
          ctx.beginPath();
          ctx.arc(x, y, pointRadius, 0, Math.PI * 2);
          ctx.fill();

          // Subtle blueprint coordinate ticks every 4 steps
          if (Math.round(x / step) % 4 === 0 && Math.round(y / step) % 4 === 0 && dist < flashlightRadius * 0.9) {
            const coordAlpha = (1 - dist / (flashlightRadius * 0.9)) * 0.35;
            ctx.fillStyle = `rgba(165, 180, 252, ${coordAlpha})`;
            ctx.font = "8px 'SF Mono', monospace";
            ctx.fillText(`${Math.round(x)},${Math.round(y)}`, x + 4, y - 4);
          }
        }
      }

      // Flashlight cursor crosshairs
      if (mouse.active || !propsRef.current.interactive) {
        ctx.strokeStyle = "rgba(142, 156, 255, 0.22)";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);

        ctx.beginPath();
        ctx.moveTo(smoothX - 32, smoothY);
        ctx.lineTo(smoothX + 32, smoothY);
        ctx.moveTo(smoothX, smoothY - 32);
        ctx.lineTo(smoothX, smoothY + 32);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(smoothX, smoothY, 8, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(142, 156, 255, 0.35)";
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
