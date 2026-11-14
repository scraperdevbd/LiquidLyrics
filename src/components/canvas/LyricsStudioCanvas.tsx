import { useEffect, useRef, memo } from "react";

export interface LyricsStudioCanvasProps {
  playing?: boolean;
  waveColor?: string;
  className?: string;
}

interface StardustParticle {
  x: number;
  y: number;
  speed: number;
  amplitude: number;
  phase: number;
  radius: number;
  alpha: number;
}

export const LyricsStudioCanvas = memo(function LyricsStudioCanvas({
  playing = false,
  waveColor = "#818cf8",
  className = "",
}: LyricsStudioCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number>(0);
  const startTimeRef = useRef<number>(performance.now());
  const propsRef = useRef({ playing, waveColor });
  const stardustRef = useRef<StardustParticle[]>([]);

  useEffect(() => {
    propsRef.current = { playing, waveColor };
  }, [playing, waveColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    // Initialize undulating stardust particles
    const particleCount = 36;
    stardustRef.current = Array.from({ length: particleCount }, () => ({
      x: Math.random(),
      y: 0.5 + (Math.random() - 0.5) * 0.4,
      speed: Math.random() * 0.0003 + 0.0001,
      amplitude: Math.random() * 24 + 8,
      phase: Math.random() * Math.PI * 2,
      radius: Math.random() * 1.6 + 0.6,
      alpha: Math.random() * 0.5 + 0.25,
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
      const { playing: isPlaying } = propsRef.current;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const motionSpeed = isPlaying ? 1.0 : 0.4;
      const centerY = height * 0.55;

      // 3 Stacked Harmonic DAW Frequency Waves
      const waves = [
        {
          freq: 0.0022,
          speed: 0.00085 * motionSpeed,
          amp: isPlaying ? 38 : 18,
          alpha: 0.12,
          color: "rgba(129, 140, 248, ", // Indigo
          lineWidth: 1.5,
        },
        {
          freq: 0.0035,
          speed: 0.0012 * motionSpeed,
          amp: isPlaying ? 26 : 12,
          alpha: 0.09,
          color: "rgba(167, 139, 250, ", // Purple
          lineWidth: 1.2,
        },
        {
          freq: 0.0014,
          speed: 0.0006 * motionSpeed,
          amp: isPlaying ? 48 : 22,
          alpha: 0.06,
          color: "rgba(96, 165, 250, ", // Blue
          lineWidth: 1.0,
        },
      ];

      for (let w = 0; w < waves.length; w++) {
        const wave = waves[w];
        ctx.beginPath();
        ctx.moveTo(0, centerY);

        const sampleStep = 8;
        for (let x = 0; x <= width; x += sampleStep) {
          const harmonic1 = Math.sin(x * wave.freq + elapsed * wave.speed);
          const harmonic2 = Math.cos(x * wave.freq * 1.8 - elapsed * wave.speed * 0.7) * 0.4;
          const y = centerY + (harmonic1 + harmonic2) * wave.amp;
          ctx.lineTo(x, y);
        }

        // Stroke wave line
        ctx.strokeStyle = `${wave.color}${wave.alpha * 2.2})`;
        ctx.lineWidth = wave.lineWidth;
        ctx.stroke();

        // Gradient fill under wave
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, centerY - wave.amp, 0, height);
        grad.addColorStop(0, `${wave.color}${wave.alpha})`);
        grad.addColorStop(1, `${wave.color}0)`);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // Stardust frequency particles undulating with harmonic flow
      ctx.globalCompositeOperation = "lighter";
      const particles = stardustRef.current;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.speed * (isPlaying ? 1.5 : 0.8);
        if (p.x > 1) p.x = 0;

        const px = p.x * width;
        const waveOffset = Math.sin(px * 0.003 + elapsed * 0.001) * p.amplitude;
        const py = p.y * height + waveOffset;

        const pulseAlpha = p.alpha * (0.8 + 0.2 * Math.sin(elapsed * 0.003 + p.phase));

        ctx.fillStyle = `rgba(224, 231, 255, ${pulseAlpha})`;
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
