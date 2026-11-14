import { memo, type FC } from "react";
import { Sparkles, X, Activity, Eye, Sliders } from "lucide-react";
import type { OrbSettings } from "../types";

export interface OrbsControlsPopoverProps {
  orbs: OrbSettings;
  onChange: (patch: Partial<OrbSettings>) => void;
  onClose: () => void;
}

const ORB_PRESETS = [
  { label: "Cosmic", color1: "#6366f1", color2: "#ec4899" },
  { label: "Cyberpunk", color1: "#06b6d4", color2: "#8b5cf6" },
  { label: "Sunset", color1: "#f97316", color2: "#f43f5e" },
  { label: "Aurora", color1: "#10b981", color2: "#06b6d4" },
  { label: "Moonlight", color1: "#93c5fd", color2: "#c084fc" },
];

export const OrbsControlsPopover: FC<OrbsControlsPopoverProps> = memo(function OrbsControlsPopover({
  orbs,
  onChange,
  onClose,
}) {
  return (
    <div
      className="no-drag absolute top-12 left-0 z-50 w-80 rounded-2xl border border-white/15 bg-[#090b14]/92 p-4 text-white shadow-[0_16px_40px_rgba(0,0,0,0.7)] backdrop-blur-2xl transition-all animate-in fade-in zoom-in-95 duration-150 select-none"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-400">
            <Sparkles size={13} />
          </div>
          <div>
            <div className="text-xs font-semibold tracking-wide text-white/90">Glowing Orbs HUD</div>
            <div className="text-[10px] text-white/40">Live ambient customization</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-6 w-6 items-center justify-center rounded-full text-white/50 hover:bg-white/10 hover:text-white transition-colors"
          title="Close HUD"
        >
          <X size={14} />
        </button>
      </div>

      <div className="mt-3.5 space-y-3 text-xs">
        {/* Enable / Disable */}
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-white/80 font-medium">
            <Eye size={12} className="text-white/50" /> Enable Orbs
          </span>
          <button
            type="button"
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
              orbs.enabled ? "bg-indigo-500" : "bg-white/20"
            }`}
            onClick={() => onChange({ enabled: !orbs.enabled })}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                orbs.enabled ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Count: 1 or 2 Orbs */}
        <div className="flex items-center justify-between">
          <span className="text-white/80 font-medium">Orb Count</span>
          <div className="inline-flex rounded-lg bg-white/10 p-0.5">
            <button
              type="button"
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-all ${
                orbs.count === 1 ? "bg-white text-black shadow-sm" : "text-white/60 hover:text-white"
              }`}
              onClick={() => onChange({ count: 1 })}
            >
              1 Orb
            </button>
            <button
              type="button"
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-all ${
                orbs.count === 2 ? "bg-white text-black shadow-sm" : "text-white/60 hover:text-white"
              }`}
              onClick={() => onChange({ count: 2 })}
            >
              2 Orbs
            </button>
          </div>
        </div>

        {/* Preset Palettes */}
        <div>
          <span className="text-[10px] uppercase tracking-wider text-white/40 font-semibold block mb-1.5">
            Palettes
          </span>
          <div className="flex flex-wrap gap-1.5">
            {ORB_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[10.5px] text-white/70 hover:border-white/25 hover:bg-white/10 hover:text-white transition-all"
                onClick={() =>
                  onChange({
                    color1: preset.color1,
                    color2: preset.color2,
                  })
                }
              >
                <span className="flex -space-x-1">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full shadow-xs"
                    style={{ backgroundColor: preset.color1 }}
                  />
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full shadow-xs"
                    style={{ backgroundColor: preset.color2 }}
                  />
                </span>
                <span>{preset.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Color Pickers */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className="text-[10.5px] text-white/60 block mb-1">Orb 1 Color</span>
            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2 py-1">
              <input
                type="color"
                value={orbs.color1}
                onChange={(e) => onChange({ color1: e.target.value })}
                className="h-5 w-5 cursor-pointer rounded-full border-0 bg-transparent p-0"
              />
              <span className="font-mono text-[11px] text-white/80 uppercase">
                {orbs.color1}
              </span>
            </div>
          </div>
          {orbs.count >= 2 && (
            <div>
              <span className="text-[10.5px] text-white/60 block mb-1">Orb 2 Color</span>
              <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2 py-1">
                <input
                  type="color"
                  value={orbs.color2}
                  onChange={(e) => onChange({ color2: e.target.value })}
                  className="h-5 w-5 cursor-pointer rounded-full border-0 bg-transparent p-0"
                />
                <span className="font-mono text-[11px] text-white/80 uppercase">
                  {orbs.color2}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Sliders: Speed, Radius, Blur */}
        <div className="space-y-2.5 border-t border-white/10 pt-2.5">
          {/* Speed */}
          <div>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-white/70">Drift Speed</span>
              <span className="font-mono text-white/50">{Number(orbs.speed || 1).toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="3.0"
              step="0.1"
              value={orbs.speed || 1}
              onChange={(e) => onChange({ speed: parseFloat(e.target.value) })}
              className="range h-1 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-indigo-400"
            />
          </div>

          {/* Glow Radius */}
          <div>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-white/70">Glow Radius</span>
              <span className="font-mono text-white/50">{Math.round(orbs.radius || 280)}px</span>
            </div>
            <input
              type="range"
              min="100"
              max="600"
              step="10"
              value={orbs.radius || 280}
              onChange={(e) => onChange({ radius: parseFloat(e.target.value) })}
              className="range h-1 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-indigo-400"
            />
          </div>

          {/* Blur Intensity */}
          <div>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-white/70">Soft Blur</span>
              <span className="font-mono text-white/50">{Math.round(orbs.blur || 60)}px</span>
            </div>
            <input
              type="range"
              min="20"
              max="120"
              step="5"
              value={orbs.blur || 60}
              onChange={(e) => onChange({ blur: parseFloat(e.target.value) })}
              className="range h-1 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-indigo-400"
            />
          </div>
        </div>

        {/* Music Reactivity */}
        <div className="flex items-center justify-between border-t border-white/10 pt-2.5">
          <span className="flex items-center gap-1.5 text-white/80 font-medium">
            <Activity size={12} className="text-indigo-400" /> Audio Reactive Pulse
          </span>
          <button
            type="button"
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
              orbs.musicReactive ? "bg-indigo-500" : "bg-white/20"
            }`}
            onClick={() => onChange({ musicReactive: !orbs.musicReactive })}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                orbs.musicReactive ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
});
