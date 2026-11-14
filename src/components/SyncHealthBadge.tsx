import { useState } from "react";
import { Activity, Check, Info, Sparkles, Wand2, Zap } from "lucide-react";
import { useSyncCalibration } from "../lib/syncCalibration";
import { cn } from "../lib/utils";

interface SyncHealthBadgeProps {
  compact?: boolean;
  showAutoCalibrate?: boolean;
  className?: string;
}

export function SyncHealthBadge({
  compact = false,
  showAutoCalibrate = true,
  className,
}: SyncHealthBadgeProps) {
  const { stats, autoCalibrate, isCalibrating } = useSyncCalibration();
  const [showDetails, setShowDetails] = useState(false);

  // Status-based colors & glow
  const statusColor =
    stats.status === "locked"
      ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
      : stats.status === "stable"
        ? "text-teal-400 border-teal-500/30 bg-teal-500/10"
        : stats.status === "drifting"
          ? "text-amber-400 border-amber-500/30 bg-amber-500/10"
          : "text-rose-400 border-rose-500/30 bg-rose-500/10";

  const dotColor =
    stats.status === "locked"
      ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"
      : stats.status === "stable"
        ? "bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.8)]"
        : stats.status === "drifting"
          ? "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"
          : "bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.8)]";

  return (
    <div className={cn("relative inline-flex items-center gap-1.5", className)}>
      <div
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] font-[550] tracking-tight backdrop-blur-md transition-all select-none",
          statusColor,
          compact && "px-2 py-0.5 text-[10px]"
        )}
        title={`Jitter: ±${stats.jitterMs}ms | Current Drift: ${stats.driftMs >= 0 ? "+" : ""}${stats.driftMs}ms`}
      >
        <span className={cn("h-1.5 w-1.5 rounded-full animate-pulse", dotColor)} />
        <span className="flex items-center gap-1">
          <span className="text-[11px]">⚡</span>
          <span>Sync Health:</span>
          <span className="font-semibold tracking-normal">{stats.statusLabel}</span>
        </span>

        {/* Micro info toggle */}
        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          className="ml-0.5 -mr-0.5 flex h-4 w-4 items-center justify-center rounded-full opacity-60 hover:opacity-100 transition-opacity"
          title="Toggle synchronization telemetry"
        >
          <Info size={10} />
        </button>
      </div>

      {showAutoCalibrate && (
        <button
          type="button"
          onClick={() => void autoCalibrate()}
          disabled={isCalibrating}
          className={cn(
            "btn btn-xs group relative inline-flex items-center gap-1.5 overflow-hidden rounded-full border border-[#8e9cff]/30 bg-[#8e9cff]/10 px-2.5 py-1 text-[10.5px] font-[550] text-[#c4cbff] hover:bg-[#8e9cff]/20 hover:text-white transition-all active:scale-95 disabled:opacity-50",
            compact && "px-2 py-0.5 text-[10px]"
          )}
          title="Auto-calibrate lyrics offset to zero drift"
        >
          {isCalibrating ? (
            <Sparkles size={11} className="animate-spin text-[#8e9cff]" />
          ) : (
            <Wand2 size={11} className="transition-transform group-hover:rotate-12" />
          )}
          <span>{isCalibrating ? "Locking..." : "Auto-Calibrate"}</span>
        </button>
      )}

      {/* Floating telemetry popover */}
      {showDetails && (
        <div
          className="absolute top-full left-0 z-50 mt-2 w-64 rounded-xl border border-white/12 bg-[#0c0d16]/95 p-3 text-[11px] text-white/80 shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150"
          onMouseLeave={() => setShowDetails(false)}
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2 font-semibold text-white/95">
            <span className="flex items-center gap-1.5">
              <Activity size={12} className="text-[#8e9cff]" />
              Sync Engine Telemetry
            </span>
            <span className="text-[10px] text-white/50">{stats.healthPercent}% locked</span>
          </div>

          <div className="space-y-1.5 font-mono text-[10px]">
            <div className="flex justify-between">
              <span className="text-white/50">Drift Offset:</span>
              <span className={stats.driftMs === 0 ? "text-emerald-400" : "text-amber-400"}>
                {stats.driftMs >= 0 ? `+${stats.driftMs}` : stats.driftMs} ms
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Clock Jitter:</span>
              <span className="text-white/90">±{stats.jitterMs} ms</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Drift Samples:</span>
              <span className="text-white/90">{stats.sampleCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Recommended:</span>
              <span className="text-[#8e9cff]">
                {stats.recommendedOffsetMs >= 0 ? `+${stats.recommendedOffsetMs}` : stats.recommendedOffsetMs} ms
              </span>
            </div>
          </div>

          <div className="mt-2.5 pt-2 border-t border-white/10 text-[9.5px] text-white/40">
            Real-time clock synchronizer active across themes and animations.
          </div>
        </div>
      )}
    </div>
  );
}
