import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, PanelLeftClose, PanelLeftOpen, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { NAV_GROUPS } from "../../lib/navigation";
import { cn } from "../../lib/utils";
import { useAppStore } from "../../stores/app";
import { ipc } from "../../services/ipc";
import { CoverArt } from "../CoverArt";
import { Equalizer } from "../ui";
import type { PageId } from "../../types";

export function Sidebar() {
  const page = useAppStore((state) => state.page);
  const setPage = useAppStore((state) => state.setPage);
  const settings = useAppStore((state) => state.settings);
  const media = useAppStore((state) => state.media);
  const overlayVisible = useAppStore((state) => state.overlay.visible);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const collapsed = settings.ui.sidebarCollapsed;

  const navigate = (id: PageId) => setPage(id);

  const toggleOverlay = () => {
    ipc.overlayToggle().catch(() => undefined);
  };

  return (
    <motion.aside
      className="flex shrink-0 flex-col border-r border-white/[0.055] bg-[#08090e]/60"
      animate={{ width: collapsed ? 74 : 240 }}
      transition={{ type: "spring", stiffness: 400, damping: 30, mass: 0.8 }}
      data-collapsed={collapsed}
    >
      <nav className="no-scrollbar flex-1 space-y-6 overflow-y-auto px-2.5 pb-4 pt-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0, transition: { duration: 0.2 } }}
                  exit={{ opacity: 0, x: -8, transition: { duration: 0.1 } }}
                  className="section-label mb-2 px-2.5"
                >
                  {group.label}
                </motion.div>
              )}
            </AnimatePresence>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = page === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={collapsed ? item.label : undefined}
                    onClick={() => navigate(item.id)}
                    className={cn(
                      "group relative flex h-[34px] w-full items-center gap-2.5 rounded-[9px] px-2.5 text-[12.5px] font-[490] transition-[background-color,color,box-shadow] duration-200",
                      collapsed && "justify-center px-0",
                      active
                        ? "bg-white/[0.065] text-text"
                        : "text-[#8a90a5] hover:bg-white/[0.035] hover:text-[#cfd3e2]",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-indicator"
                        className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-[#9aa6ff] shadow-[0_0_10px_rgba(154,166,255,0.8)]"
                        transition={{ type: "spring", stiffness: 500, damping: 35, mass: 0.5 }}
                      />
                    )}
                    <Icon
                      size={15.5}
                      strokeWidth={active ? 2 : 1.7}
                      className={cn("shrink-0", active ? "text-[#b3bcff]" : "text-[#747a90] group-hover:text-[#aeb4c9]")}
                    />
                    <AnimatePresence>
                      {!collapsed && (
                        <motion.span
                          initial={{ opacity: 0, width: 0 }}
                          animate={{ opacity: 1, width: "auto", transition: { duration: 0.2, delay: 0.05 } }}
                          exit={{ opacity: 0, width: 0, transition: { duration: 0.1 } }}
                          className="truncate"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-2 border-t border-white/[0.055] p-2.5">
        <button
          type="button"
          onClick={toggleOverlay}
          title={overlayVisible ? "Hide overlay" : "Show overlay"}
          className={cn(
            "flex w-full items-center gap-2.5 rounded-[10px] border px-2.5 py-2 text-left transition-colors",
            overlayVisible
              ? "border-[#8e9cff]/25 bg-[#8e9cff]/[0.09]"
              : "border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.045]",
            collapsed && "justify-center px-0",
          )}
        >
          <span
            className={cn(
              "flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px]",
              overlayVisible ? "bg-[#8e9cff]/20 text-[#c3caff]" : "bg-white/[0.05] text-[#7d8399]",
            )}
          >
            {overlayVisible ? <Eye size={13} /> : <EyeOff size={13} />}
          </span>
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto", transition: { duration: 0.2 } }}
                exit={{ opacity: 0, width: 0, transition: { duration: 0.1 } }}
                className="min-w-0 flex-1"
              >
                <span className="block text-[11.5px] font-[540] text-[#d4d8e6]">Overlay</span>
                <span className="block text-[9.5px] text-[#6d738a]">
                  {overlayVisible ? "Live on screen" : "Hidden"}
                </span>
              </motion.span>
            )}
          </AnimatePresence>
          {!collapsed && <span className={cn("status-dot", overlayVisible && "pulse-soft")} data-tone={overlayVisible ? "live" : undefined} />}
        </button>

        <button
          type="button"
          onClick={() => navigate("now-playing")}
          className={cn(
            "flex w-full items-center gap-2.5 rounded-[10px] px-1.5 py-1.5 text-left transition-colors hover:bg-white/[0.04]",
            collapsed && "justify-center px-0",
          )}
        >
          <CoverArt
            artwork={media.artwork}
            title={media.title}
            artist={media.artist}
            className="h-9 w-9"
            rounded="rounded-[8px]"
          />
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto", transition: { duration: 0.2 } }}
                exit={{ opacity: 0, width: 0, transition: { duration: 0.1 } }}
                className="min-w-0 flex-1"
              >
                <span className="block truncate text-[11px] font-[540] text-[#cbd0df]">
                  {media.title || "Nothing playing"}
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 text-[9.5px] text-[#6d738a]">
                  {media.playing ? <Equalizer className="scale-75 origin-left" /> : <span className="h-1 w-1 rounded-full bg-[#5b6074]" />}
                  <span className="truncate">{media.artist || "Waiting for a player"}</span>
                </span>
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto", transition: { duration: 0.2 } }}
              exit={{ opacity: 0, height: 0, transition: { duration: 0.12 } }}
              className="flex items-center justify-center gap-1 pb-0.5 overflow-hidden"
            >
              <button type="button" className="icon-btn h-7 w-8" title="Previous" onClick={() => ipc.previous().catch(() => undefined)}>
                <SkipBack size={13} />
              </button>
              <button
                type="button"
                className="mx-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.08] text-text transition hover:bg-white/[0.14]"
                title={media.playing ? "Pause" : "Play"}
                onClick={() => ipc.playPause().catch(() => undefined)}
              >
                {media.playing ? <Pause size={12.5} fill="currentColor" /> : <Play size={12.5} fill="currentColor" className="translate-x-[1px]" />}
              </button>
              <button type="button" className="icon-btn h-7 w-8" title="Next" onClick={() => ipc.next().catch(() => undefined)}>
                <SkipForward size={13} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => updateSettings({ ui: { sidebarCollapsed: !collapsed } })}
          className={cn(
            "flex h-7 w-full items-center gap-2 rounded-[8px] px-2 text-[10.5px] text-[#62687e] transition-colors hover:bg-white/[0.035] hover:text-[#a3a9bd]",
            collapsed && "justify-center px-0",
          )}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen size={14} /> : <PanelLeftClose size={14} />}
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { delay: 0.1 } }}
                exit={{ opacity: 0, transition: { duration: 0.05 } }}
              >
                Collapse
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}
