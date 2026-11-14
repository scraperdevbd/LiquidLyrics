import {
  AudioLines,
  ExternalLink,
  FolderOpen,
  Heart,
  Layers,
  MonitorPlay,
  Palette,
  ShieldCheck,
  Sparkles,
  Timer,
} from "lucide-react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { useAppStore } from "../stores/app";
import { LogoMark } from "../components/Brand";
import { Badge, SectionHeading } from "../components/ui";
import { ipc } from "../services/ipc";

const FEATURES = [
  {
    icon: <AudioLines size={15} />,
    title: "Automatic detection",
    text: "Reads the Windows media session, so Spotify, browsers and local players work without plugins.",
  },
  {
    icon: <Sparkles size={15} />,
    title: "Synchronized lyrics",
    text: "Fetches synced LRC from LRCLIB, caches locally, and supports word-level enhanced timings.",
  },
  {
    icon: <MonitorPlay size={15} />,
    title: "Desktop overlay",
    text: "A transparent, click-through window with glass surfaces, album art and cinematic motion.",
  },
  {
    icon: <Palette size={15} />,
    title: "Deep customization",
    text: "Ten built-in themes plus a full editor for typography, layout, backgrounds and animation.",
  },
  {
    icon: <Timer size={15} />,
    title: "Frame-accurate sync",
    text: "A Rust sync engine interpolates position between media updates for smooth line transitions.",
  },
  {
    icon: <ShieldCheck size={15} />,
    title: "Local first",
    text: "Settings, themes, custom lyrics and history stay on your machine in a local SQLite database.",
  },
];

const LINKS = [
  { label: "ScraperDev BD", href: "https://scraperdevbd.fun", note: "Studio" },
  { label: "LRCLIB", href: "https://lrclib.net", note: "Lyrics provider" },
  { label: "Tauri", href: "https://tauri.app", note: "App framework" },
  { label: "React", href: "https://react.dev", note: "Interface" },
];

export function AboutPage() {
  const version = useAppStore((state) => state.version);
  const dataDir = useAppStore((state) => state.dataDir);
  const showToast = useAppStore((state) => state.showToast);

  const open = async (href: string) => {
    try {
      await openUrl(href);
    } catch (error) {
      showToast({ tone: "error", title: "Could not open link", message: String(error) });
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="About"
        title="LiquidLyrics"
        subtitle="A quieter way to follow every word. Built for Windows, designed for the desktop."
        actions={
          <button type="button" className="btn" onClick={() => open("https://scraperdevbd.fun")}>
            <ExternalLink size={13} /> Visit studio
          </button>
        }
      />

      <section className="panel relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#8e9cff]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-24 h-52 w-52 rounded-full bg-[#63e2d0]/[0.07] blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="grid h-[92px] w-[92px] shrink-0 place-items-center rounded-[24px] border border-white/[0.09] bg-white/[0.03] shadow-[0_20px_60px_-20px_rgba(142,156,255,0.45)]">
            <LogoMark size={62} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[26px] font-[680] tracking-[0.16em] text-text">LiquidLyrics</span>
              <Badge tone="accent">v{version || "2.0.0"}</Badge>
              <Badge>Windows</Badge>
            </div>
            <p className="mt-2 max-w-xl text-[12px] leading-relaxed text-[#8b91a6]">
              LiquidLyrics paints synchronized lyrics over your desktop while you listen anywhere on Windows. No account, no
              cloud library, no distraction — just the words, exactly when they happen.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="btn btn-xs" onClick={() => ipc.openDataDir().catch(() => undefined)}>
                <FolderOpen size={11} /> Data folder
              </button>
              <button type="button" className="btn btn-xs" onClick={() => open("https://lrclib.net")}>
                <ExternalLink size={11} /> LRCLIB
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <div key={feature.title} className="panel p-5">
            <div className="grid h-8 w-8 place-items-center rounded-[9px] border border-white/[0.07] bg-white/[0.03] text-[#9aa6ff]">
              {feature.icon}
            </div>
            <div className="mt-3 text-[12.5px] font-[560] text-text">{feature.title}</div>
            <p className="mt-1 text-[10.5px] leading-relaxed text-[#656b80]">{feature.text}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-5">
        <section className="panel col-span-12 p-5 lg:col-span-7">
          <div className="flex items-center gap-2">
            <Layers size={13.5} className="text-[#7c83a0]" />
            <span className="section-label">Under the hood</span>
          </div>
          <div className="mt-4 space-y-3">
            {[
              ["Engine", "Rust + Tauri 2", "Native Windows media, SQLite cache and sync runtime"],
              ["Interface", "React 19 + TypeScript", "Vite, Tailwind CSS 4 and Framer Motion"],
              ["Integration", "Windows SMTC", "System Media Transport Controls for detection and playback"],
              ["Storage", dataDir || "Local app data", "Settings, themes, custom lyrics and history"],
            ].map(([label, value, hint]) => (
              <div key={label} className="flex items-start justify-between gap-4 border-b border-white/[0.045] pb-3 last:border-0 last:pb-0">
                <div>
                  <div className="text-[11px] font-[550] text-[#c3c8d9]">{label}</div>
                  <div className="mt-0.5 text-[9.5px] text-[#565c70]">{hint}</div>
                </div>
                <div className="max-w-[55%] truncate text-right text-[10.5px] text-[#8b91a6]" title={value}>
                  {value}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel col-span-12 p-5 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Heart size={13.5} className="text-[#7c83a0]" />
            <span className="section-label">Credits</span>
          </div>
          <div className="mt-3 space-y-1">
            {LINKS.map((link) => (
              <button
                key={link.label}
                type="button"
                onClick={() => open(link.href)}
                className="group flex w-full items-center justify-between rounded-[9px] px-2.5 py-2.5 text-left transition-colors hover:bg-white/[0.04]"
              >
                <span>
                  <span className="block text-[11.5px] text-[#c3c8d9]">{link.label}</span>
                  <span className="block text-[9px] text-[#565c70]">{link.note}</span>
                </span>
                <ExternalLink size={11} className="text-[#4e5468] transition-colors group-hover:text-[#9aa6ff]" />
              </button>
            ))}
          </div>
          <p className="mt-3 border-t border-white/[0.055] pt-3 text-[9.5px] leading-relaxed text-[#4e5468]">
            Lyrics are provided by LRCLIB and their contributors. LiquidLyrics is an independent desktop client and is not
            affiliated with any streaming service.
          </p>
        </section>
      </div>

      <div className="flex flex-col items-center justify-center gap-1 py-3 text-center">
        <div className="flex items-center gap-1.5 text-[10px] text-[#565c70]">
          Crafted by <span className="text-[#9aa6ff]">ScraperDev BD</span>
        </div>
        <div className="text-[9px] text-[#3e4456]">Your Music. Your Moments. · Made for Windows</div>
      </div>
    </div>
  );
}
