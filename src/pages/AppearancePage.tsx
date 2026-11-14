import { Palette, RotateCcw, Sidebar as SidebarIcon, Sparkles, Type, Wind } from "lucide-react";
import { useAppStore } from "../stores/app";
import { useNavigate } from "../lib/useNavigate";
import { ColorField, SectionHeading, SettingRow, Switch } from "../components/ui";
import defaults from "../defaults";
import { cn } from "../lib/utils";

const ACCENTS = [
  { value: "#8E9CFF", label: "Periwinkle" },
  { value: "#63E2D0", label: "Mint" },
  { value: "#FFB454", label: "Amber" },
  { value: "#FF8FB1", label: "Rose" },
  { value: "#B79CFF", label: "Violet" },
  { value: "#7DD3FC", label: "Sky" },
  { value: "#A3E635", label: "Lime" },
  { value: "#F87171", label: "Coral" },
];

export function AppearancePage() {
  const navigate = useNavigate();
  const settings = useAppStore((state) => state.settings);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const showToast = useAppStore((state) => state.showToast);

  const accent = settings.ui.accent;
  const reduceMotion = settings.behavior.reduceMotion;

  const reset = () => {
    updateSettings({
      ui: defaults.ui,
      behavior: { reduceMotion: false },
    });
    showToast({ tone: "info", title: "Appearance reset", message: "Interface accent and spacing are back to defaults." });
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Interface"
        title="Appearance"
        subtitle="Tune the main window without touching the lyric overlay. Accent color, navigation density and motion preferences live here."
        actions={
          <>
            <button type="button" className="btn" onClick={() => navigate("themes")}>
              <Sparkles size={13} /> Overlay themes
            </button>
            <button type="button" className="btn" onClick={reset}>
              <RotateCcw size={13} /> Reset
            </button>
          </>
        }
      />

      <div className="grid grid-cols-12 gap-5">
        <section className="col-span-12 space-y-5 xl:col-span-7">
          <div className="panel p-5">
            <div className="flex items-center gap-2">
              <Palette size={13.5} className="text-[#7c83a0]" />
              <span className="section-label">Accent color</span>
            </div>
            <p className="mt-1.5 text-[10.5px] text-faint">
              Applied across buttons, focus rings, active navigation and playback highlights.
            </p>

            <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-8">
              {ACCENTS.map((option) => {
                const active = accent.toLowerCase() === option.value.toLowerCase();
                return (
                  <button
                    key={option.value}
                    type="button"
                    title={option.label}
                    onClick={() => updateSettings({ ui: { accent: option.value } })}
                    className={cn(
                      "group flex h-12 flex-col items-center justify-center gap-1 rounded-[10px] border transition-colors",
                      active
                        ? "border-white/[0.22] bg-white/[0.06]"
                        : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.14]",
                    )}
                  >
                    <span
                      className="h-4 w-4 rounded-full ring-1 ring-inset ring-white/25"
                      style={{ background: option.value }}
                    />
                    <span className="text-[8.5px] text-[#656b80]">{option.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-white/[0.055] pt-4">
              <ColorField label="Custom accent" value={accent} onChange={(value) => updateSettings({ ui: { accent: value } })} />
              <span className="text-[9.5px] text-[#4e5468]">Hex values are supported.</span>
            </div>
          </div>

          <div className="panel p-5">
            <div className="flex items-center gap-2">
              <SidebarIcon size={13.5} className="text-[#7c83a0]" />
              <span className="section-label">Navigation</span>
            </div>
            <div className="mt-2 divide-y divide-white/[0.045]">
              <SettingRow title="Collapse sidebar by default" hint="Icon-only navigation with more canvas space">
                <Switch
                  checked={settings.ui.sidebarCollapsed}
                  onChange={(value) => updateSettings({ ui: { sidebarCollapsed: value } })}
                />
              </SettingRow>
            </div>
          </div>

          <div className="panel p-5">
            <div className="flex items-center gap-2">
              <Type size={13.5} className="text-[#7c83a0]" />
              <span className="section-label">Home</span>
            </div>
            <div className="mt-3">
              <label className="mb-1.5 block text-[10px] text-[#7d8399]">Greeting line</label>
              <input
                value={settings.ui.homeGreeting}
                onChange={(event) => updateSettings({ ui: { homeGreeting: event.target.value } })}
                placeholder="Welcome back"
                className="field w-full"
                maxLength={40}
              />
              <p className="mt-1.5 text-[9.5px] text-[#4e5468]">
                Displayed on the dashboard. Leave empty to use a time-aware greeting.
              </p>
            </div>
          </div>
        </section>

        <section className="col-span-12 space-y-5 xl:col-span-5">
          <div className="panel overflow-hidden">
            <div className="border-b border-white/[0.055] px-4 py-3">
              <span className="section-label">Live preview</span>
            </div>
            <div className="bg-[#06070c] p-4">
              <div className="rounded-[12px] border border-white/[0.07] bg-[#0b0c12] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-[7px]" style={{ background: accent }} />
                    <span className="text-[11px] font-[580] text-[#d4d8e6]">LiquidLyrics</span>
                  </div>
                  <span className="text-[9px] text-[#565c70]">Preview</span>
                </div>
                <div className="mt-4 space-y-1.5">
                  <div className="text-[16px] font-display leading-tight text-[#f2f4ff]">A quieter way to listen</div>
                  <div className="text-[10px] text-[#656b80]">Lyrics that follow every word, right on your desktop.</div>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    className="rounded-[8px] px-3 py-1.5 text-[10.5px] font-[600] text-[#06070c]"
                    style={{ background: accent }}
                  >
                    Show overlay
                  </button>
                  <button type="button" className="rounded-[8px] border border-white/[0.09] px-3 py-1.5 text-[10.5px] text-[#aab0c4]">
                    Lyrics studio
                  </button>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                    <span className="block h-full w-2/3 rounded-full" style={{ background: accent }} />
                  </span>
                  <span className="text-[8.5px] tabular text-[#565c70]">2:14</span>
                </div>
              </div>
            </div>
          </div>

          <div className="panel p-5">
            <div className="flex items-center gap-2">
              <Wind size={13.5} className="text-[#7c83a0]" />
              <span className="section-label">Motion & comfort</span>
            </div>
            <div className="mt-2 divide-y divide-white/[0.045]">
              <SettingRow title="Reduce motion" hint="Collapse transitions and pulsing effects">
                <Switch
                  checked={reduceMotion}
                  onChange={(value) => updateSettings({ behavior: { reduceMotion: value } })}
                />
              </SettingRow>
            </div>
            <div className="mt-3 rounded-[9px] border border-white/[0.05] bg-white/[0.02] px-3 py-2.5 text-[10px] leading-relaxed text-[#656b80]">
              This affects the LiquidLyrics window. Overlay lyric motion is controlled separately in{" "}
              <button type="button" className="text-[#b9c0d6] underline-offset-2 hover:underline" onClick={() => navigate("animation-studio")}>
                Animation Studio
              </button>
              .
            </div>
          </div>

          <div className="panel p-5">
            <div className="flex items-center gap-2">
              <Sparkles size={13.5} className="text-[#7c83a0]" />
              <span className="section-label">Overlay style</span>
            </div>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-faint">
              Lyric typography, background surfaces and on-screen placement are managed in the Overlay Editor.
            </p>
            <button type="button" className="btn mt-3 w-full" onClick={() => navigate("overlay-editor")}>
              Open Overlay Editor
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
