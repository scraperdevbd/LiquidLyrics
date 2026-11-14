import { useEffect, useRef, memo } from "react";

export interface SettingsCanvasProps {
  className?: string;
}

interface MeshNode {
  baseX: number;
  baseY: number;
  phase: number;
  driftSpeed: number;
}

export const SettingsCanvas = memo(function SettingsCanvas({
  className = "",
}: SettingsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number>(0);
  const startTimeRef = useRef<number>(performance.now());
  const nodesRef = useRef<MeshNode[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    // Generate obsidian lattice nodes
    const cols = 9;
    const rows = 7;
    const generatedNodes: MeshNode[] = [];
    for (let c = 0; c <= cols; c++) {
      for (let r = 0; r <= rows; r++) {
        generatedNodes.push({
          baseX: c / cols,
          baseY: r / rows,
          phase: Math.random() * Math.PI * 2,
          driftSpeed: Math.random() * 0.0004 + 0.0002,
        });
      }
    }
    nodesRef.current = generatedNodes;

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

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Deep Cupertino obsidian radial gradients in corners
      const g1 = ctx.createRadialGradient(
        width * 0.15,
        height * 0.2,
        0,
        width * 0.15,
        height * 0.2,
        Math.max(200, width * 0.6),
      );
      g1.addColorStop(0, "rgba(49, 46, 129, 0.18)"); // Deep Indigo
      g1.addColorStop(0.5, "rgba(30, 27, 75, 0.08)");
      g1.addColorStop(1, "rgba(10, 10, 18, 0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const g2 = ctx.createRadialGradient(
        width * 0.85,
        height * 0.75,
        0,
        width * 0.85,
        height * 0.75,
        Math.max(200, width * 0.55),
      );
      g2.addColorStop(0, "rgba(67, 56, 202, 0.14)"); // Deep Slate/Indigo
      g2.addColorStop(0.6, "rgba(30, 27, 75, 0.05)");
      g2.addColorStop(1, "rgba(10, 10, 18, 0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // Calculate animated node positions
      const nodes = nodesRef.current;
      const computedPositions = nodes.map((node) => {
        const ox = Math.sin(elapsed * node.driftSpeed + node.phase) * 14;
        const oy = Math.cos(elapsed * node.driftSpeed * 0.8 + node.phase) * 14;
        return {
          x: node.baseX * width + ox,
          y: node.baseY * height + oy,
        };
      });

      // Draw subtle obsidian mesh lines
      ctx.strokeStyle = "rgba(142, 156, 255, 0.045)";
      ctx.lineWidth = 1;
      ctx.beginPath();

      const totalNodes = computedPositions.length;
      for (let i = 0; i < totalNodes; i++) {
        // Connect to right neighbor
        if ((i + 1) % (rows + 1) !== 0 && i + 1 < totalNodes) {
          ctx.moveTo(computedPositions[i].x, computedPositions[i].y);
          ctx.lineTo(computedPositions[i + 1].x, computedPositions[i + 1].y);
        }
        // Connect to bottom neighbor
        if (i + (rows + 1) < totalNodes) {
          ctx.moveTo(computedPositions[i].x, computedPositions[i].y);
          ctx.lineTo(computedPositions[i + (rows + 1)].x, computedPositions[i + (rows + 1)].y);
        }
      }
      ctx.stroke();

      // Draw subtle lattice nodes
      ctx.fillStyle = "rgba(165, 180, 252, 0.12)";
      for (let i = 0; i < totalNodes; i++) {
        const pos = computedPositions[i];
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 1.2, 0, Math.PI * 2);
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
