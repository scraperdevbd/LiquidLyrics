import { useEffect, useState } from "react";
import {
  Activity,
  Bell,
  Cpu,
  Database,
  Download,
  FolderOpen,
  Gauge,
  LifeBuoy,
  Loader2,
  PlayCircle,
  RefreshCw,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Trash2,
  Upload,
  Volume2,
} from "lucide-react";
import { open, save } from "@tauri-apps/plugin-dialog";
import { useAppStore } from "../stores/app";
import { SectionHeading, Segmented, SettingRow, SliderRow, Switch } from "../components/ui";
import { ipc } from "../services/ipc";
import { cn, formatSigned } from "../lib/utils";
import type { Diagnostics } from "../types";
import { SettingsCanvas } from "../components/canvas/SettingsCanvas";

type Tab = "general" | "lyrics" | "notifications" | "data";

interface ConfirmState {
  title: string;
  message: string;
  action: "reset" | "cache" | "history";
}

export function SettingsPage() {
  const settings = useAppStore((state) => state.settings);
  const version = useAppStore((state) => state.version);
  const dataDir = useAppStore((state) => state.dataDir);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const replaceSettings = useAppStore((state) => state.replaceSettings);
  const setThemes = useAppStore((state) => state.setThemes);
  const refreshLyrics = useAppStore((state) => state.refreshLyrics);
  const showToast = useAppStore((state) => state.showToast);
  const [tab, setTab] = useState<Tab>("general");
  const [diagnostics, setDiagnostics] = useState<Diagnostics | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);

  const loadDiagnostics = async () => {
    try {
      setDiagnostics(await ipc.diagnostics());
    } catch {
      setDiagnostics(null);
    }
  };

  useEffect(() => {
    void loadDiagnostics();
  }, []);

  const testNotification = async () => {
    try {
      await ipc.testNotification("test");
      showToast({ tone: "success", title: "Test sent", message: "Check the Windows notification area." });
    } catch (error) {
      showToast({ tone: "error", title: "Notification failed", message: String(error) });
    }
  };

  const exportSettings = async () => {
    const path = await save({
      defaultPath: "liquidlyrics-settings.json",
      filters: [{ name: "LiquidLyrics settings", extensions: ["json"] }],
    });
    if (typeof path !== "string") return;
    setBusy("export");
    try {
      await ipc.exportSettings(path);
      showToast({ tone: "success", title: "Settings exported", message: path });
    } catch (error) {
      showToast({ tone: "error", title: "Export failed", message: String(error) });
    } finally {
      setBusy(null);
    }
  };

  const importSettings = async () => {
    const path = await open({
      multiple: false,
      directory: false,
      filters: [{ name: "LiquidLyrics settings", extensions: ["json"] }],
    });
    if (typeof path !== "string") return;
    setBusy("import");
    try {
      const next = await ipc.importSettings(path);
      replaceSettings(next);
      setThemes(await ipc.themes());
      await loadDiagnostics();
      showToast({ tone: "success", title: "Settings imported", message: "Your preferences were restored." });
    } catch (error) {
      showToast({ tone: "error", title: "Import failed", message: String(error) });
    } finally {
      setBusy(null);
    }
  };

  const runConfirmed = async () => {
    if (!confirm) return;
    const action = confirm.action;
    setBusy(action);
    try {
      if (action === "reset") {
        const next = await ipc.resetSettings();
        replaceSettings(next);
        showToast({ tone: "info", title: "Settings reset", message: "LiquidLyrics is back to its factory configuration." });
      } else if (action === "cache") {
        await ipc.clearCache();
        showToast({ tone: "info", title: "Cache cleared", message: "Fetched lyrics were removed from the local cache." });
      } else {
        await ipc.clearHistory();
        showToast({ tone: "info", title: "History cleared", message: "Listening history was deleted." });
      }
      await loadDiagnostics();
      setConfirm(null);
    } catch (error) {
      showToast({ tone: "error", title: "Action failed", message: String(error) });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="relative min-h-full space-y-6">
      {/* Cupertino Obsidian Mesh Canvas Background */}
      <SettingsCanvas />

      <div className="relative z-10 space-y-6">
        <SectionHeading
          eyebrow="Preferences"
          title="Settings"
          subtitle="Startup, playback behavior, notifications and local data. Everything here saves automatically unless noted."
          actions={
            <button type="button" className="btn" onClick={exportSettings} disabled={busy === "export"}>
              <Download size={13} /> Export settings
            </button>
          }
        />

        {/* Live Cupertino Telemetry Health Capsule */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-500/25 bg-gradient-to-r from-indigo-500/10 via-[#0d0e1b]/80 to-purple-500/10 px-4 py-2.5 shadow-[0_8px_30px_rgba(0,0,0,0.5)] backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
              <Activity size={14} className="animate-pulse" />
            </span>
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="font-semibold text-white">System Telemetry:</span>
              <span className="flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 font-mono text-[9.5px] text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                ENGINE OPTIMAL
              </span>
              <span className="text-white/30">•</span>
              <span className="font-mono text-[10.5px] text-[#cbd5e1]">Tauri v2 Native</span>
              <span className="text-white/30">•</span>
              <span className="font-mono text-[10.5px] text-[#a5b4fc]">60/120 FPS DirectX/Metal</span>
            </div>
          </div>
          <div className="flex items-center gap-3 font-mono text-[10.5px] text-[#94a3b8]">
            <span>
              Cache: <strong className="text-white">{diagnostics?.cacheEntries ?? 0}</strong> tracks
            </span>
            <span className="text-white/20">|</span>
            <span>
              DB: <strong className="text-indigo-300">SQLite v3</strong>
            </span>
            <span className="text-white/20">|</span>
            <span>
              Build: <strong className="text-white">v{version || "2.0.0"}</strong>
            </span>
          </div>
        </div>

        {/* macOS-style Inset Grouped Navigation */}
        <div className="panel flex items-center justify-between rounded-2xl border border-white/[0.08] bg-[#0c0d18]/65 px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.5)] backdrop-blur-2xl">
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { value: "general", label: "General" },
              { value: "lyrics", label: "Lyrics" },
              { value: "notifications", label: "Notifications" },
              { value: "data", label: "Data" },
            ]}
          />
          <span className="hidden items-center gap-1.5 text-[9.5px] text-[#4e5468] sm:flex">
            <span className="status-dot" data-tone="live" /> Auto-saved
          </span>
        </div>

      {tab === "general" && (
        <div className="grid grid-cols-12 gap-5">
          <section className="panel col-span-12 p-5 xl:col-span-7">
            <div className="flex items-center gap-2">
              <Settings2 size={13.5} className="text-[#7c83a0]" />
              <span className="section-label">Startup</span>
            </div>
            <div className="mt-2 divide-y divide-white/[0.045]">
              <SettingRow title="Start with Windows" hint="Launch LiquidLyrics when you sign in">
                <Switch
                  checked={settings.behavior.startWithWindows}
                  onChange={(value) => updateSettings({ behavior: { startWithWindows: value } })}
                />
              </SettingRow>
              <SettingRow title="Start minimized" hint="Open straight to the tray">
                <Switch
                  checked={settings.behavior.startMinimized}
                  onChange={(value) => updateSettings({ behavior: { startMinimized: value } })}
                />
              </SettingRow>
              <SettingRow title="Hide main window on launch" hint="Keep the overlay ready without the dashboard">
                <Switch
                  checked={settings.behavior.autoHideMainOnStart}
                  onChange={(value) => updateSettings({ behavior: { autoHideMainOnStart: value } })}
                />
              </SettingRow>
            </div>

            <div className="mt-5 flex items-center gap-2 border-t border-white/[0.055] pt-5">
              <Volume2 size={13.5} className="text-[#7c83a0]" />
              <span className="section-label">Window behavior</span>
            </div>
            <div className="mt-2 divide-y divide-white/[0.045]">
              <SettingRow title="Close to tray" hint="Closing the window keeps LiquidLyrics running">
                <Switch
                  checked={settings.behavior.closeToTray}
                  onChange={(value) => updateSettings({ behavior: { closeToTray: value } })}
                />
              </SettingRow>
              <SettingRow title="Tray notifications" hint="Allow background now-playing updates">
                <Switch
                  checked={settings.behavior.showTrayNotifications}
                  onChange={(value) => updateSettings({ behavior: { showTrayNotifications: value } })}
                />
              </SettingRow>
            </div>
          </section>

          <section className="col-span-12 space-y-5 xl:col-span-5">
            <div className="panel p-5">
              <div className="flex items-center gap-2">
                <Gauge size={13.5} className="text-[#7c83a0]" />
                <span className="section-label">Comfort</span>
              </div>
              <div className="mt-2 divide-y divide-white/[0.045]">
                <SettingRow title="Reduce motion" hint="Minimize transitions in the app">
                  <Switch
                    checked={settings.behavior.reduceMotion}
                    onChange={(value) => updateSettings({ behavior: { reduceMotion: value } })}
                  />
                </SettingRow>
              </div>
            </div>

            <div className="panel p-5">
              <div className="text-[12.5px] font-[550] text-text">Need help?</div>
              <p className="mt-1 text-[10.5px] leading-relaxed text-faint">
                Open the data folder to inspect logs, cache and custom lyrics. Diagnostics in the Data tab summarize
                runtime details for bug reports.
              </p>
              <button type="button" className="btn mt-3 w-full" onClick={() => setTab("data")}>
                <LifeBuoy size={13} /> Open diagnostics
              </button>
            </div>
          </section>
        </div>
      )}

      {tab === "lyrics" && (
        <div className="grid grid-cols-12 gap-5">
          <section className="panel col-span-12 p-5 xl:col-span-7">
            <div className="flex items-center gap-2">
              <RefreshCw size={13.5} className="text-[#7c83a0]" />
              <span className="section-label">Fetching</span>
            </div>
            <div className="mt-2 divide-y divide-white/[0.045]">
              <SettingRow title="Auto-fetch lyrics" hint="Search as each new track begins">
                <Switch
                  checked={settings.lyrics.autoFetch}
                  onChange={(value) => updateSettings({ lyrics: { autoFetch: value } })}
                />
              </SettingRow>
              <SettingRow title="Save listening history" hint="Keep the last 30 detected tracks">
                <Switch
                  checked={settings.lyrics.saveHistory}
                  onChange={(value) => updateSettings({ lyrics: { saveHistory: value } })}
                />
              </SettingRow>
              <SliderRow
                label="Cache lifetime"
                value={settings.lyrics.cacheDays}
                min={0}
                max={365}
                step={5}
                format={(value) => (value === 0 ? "Never expires" : `${value} days`)}
                onChange={(value) => updateSettings({ lyrics: { cacheDays: value } })}
              />
              <SliderRow
                label="Global lyric offset"
                value={settings.lyrics.offsetMs}
                min={-2000}
                max={2000}
                step={10}
                format={formatSigned}
                onChange={(value) => updateSettings({ lyrics: { offsetMs: value } })}
              />
            </div>
            <p className="mt-1 text-[9.5px] leading-relaxed text-[#4e5468]">
              Positive offsets reveal lyrics earlier. Fine-tune individual tracks from the player or Lyrics Studio.
            </p>
          </section>

          <section className="col-span-12 space-y-5 xl:col-span-5">
            <div className="panel p-5">
              <div className="flex items-center gap-2">
                <PlayCircle size={13.5} className="text-[#7c83a0]" />
                <span className="section-label">Current track</span>
              </div>
              <p className="mt-1.5 text-[10.5px] leading-relaxed text-faint">
                Force a fresh lookup for the track that is playing right now, ignoring any cached copy.
              </p>
              <button
                type="button"
                className="btn mt-3 w-full"
                onClick={() => refreshLyrics(true).catch(() => undefined)}
              >
                <RefreshCw size={13} /> Re-fetch current lyrics
              </button>
            </div>

            <div className="panel p-5">
              <div className="flex items-center gap-2">
                <Database size={13.5} className="text-[#7c83a0]" />
                <span className="section-label">Local lyrics cache</span>
              </div>
              <div className="mt-3 flex items-center justify-between rounded-[9px] border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                <span className="text-[10.5px] text-[#8b91a6]">Cached lyric documents</span>
                <span className="tabular text-[12px] font-[560] text-text">{diagnostics?.cacheEntries ?? "—"}</span>
              </div>
              <button
                type="button"
                className="btn btn-danger mt-3 w-full"
                onClick={() =>
                  setConfirm({
                    title: "Clear lyric cache?",
                    message: "Cached lyrics will be removed. Custom lyrics and themes are not affected.",
                    action: "cache",
                  })
                }
              >
                <Trash2 size={13} /> Clear cache
              </button>
            </div>
          </section>
        </div>
      )}

      {tab === "notifications" && (
        <div className="grid grid-cols-12 gap-5">
          <section className="panel col-span-12 p-5 xl:col-span-7">
            <div className="flex items-center gap-2">
              <Bell size={13.5} className="text-[#7c83a0]" />
              <span className="section-label">Notifications</span>
            </div>
            <div className="mt-2 divide-y divide-white/[0.045]">
              <SettingRow title="Enable notifications" hint="Master switch for Windows toast notifications">
                <Switch
                  checked={settings.notifications.enabled}
                  onChange={(value) => updateSettings({ notifications: { enabled: value } })}
                />
              </SettingRow>
              <div className={cn(!settings.notifications.enabled && "pointer-events-none opacity-40")}>
                <SettingRow title="Song changes" hint="Show the track that started playing">
                  <Switch
                    checked={settings.notifications.songChanged}
                    onChange={(value) => updateSettings({ notifications: { songChanged: value } })}
                  />
                </SettingRow>
                <SettingRow title="Lyrics found" hint="Notify when synced lyrics become ready">
                  <Switch
                    checked={settings.notifications.lyricsFound}
                    onChange={(value) => updateSettings({ notifications: { lyricsFound: value } })}
                  />
                </SettingRow>
                <SettingRow title="Lyrics missing" hint="Tell me when no lyrics could be found">
                  <Switch
                    checked={settings.notifications.lyricsMissing}
                    onChange={(value) => updateSettings({ notifications: { lyricsMissing: value } })}
                  />
                </SettingRow>
                <SettingRow title="Player disconnected" hint="Warn when the media session disappears">
                  <Switch
                    checked={settings.notifications.playerDisconnected}
                    onChange={(value) => updateSettings({ notifications: { playerDisconnected: value } })}
                  />
                </SettingRow>
              </div>
            </div>
          </section>

          <section className="col-span-12 space-y-5 xl:col-span-5">
            <div className="panel p-5">
              <div className="text-[12.5px] font-[550] text-text">Test delivery</div>
              <p className="mt-1 text-[10.5px] leading-relaxed text-faint">
                Sends a single toast through Windows. If nothing appears, check Focus Assist and notification
                permissions for LiquidLyrics.
              </p>
              <button type="button" className="btn btn-primary mt-3 w-full" onClick={testNotification}>
                <Bell size={13} /> Send test notification
              </button>
            </div>

            <div className="panel p-5">
              <div className="text-[12.5px] font-[550] text-text">Overlay visibility</div>
              <p className="mt-1 text-[10.5px] leading-relaxed text-faint">
                Automatic overlay show/hide rules are configured in the Overlay Editor under Window behavior.
              </p>
            </div>
          </section>
        </div>
      )}

      {tab === "data" && (
        <div className="space-y-5">
          <div className="panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Database size={13.5} className="text-[#7c83a0]" />
                <span className="section-label">Diagnostics</span>
              </div>
              <button type="button" className="btn btn-xs" onClick={loadDiagnostics}>
                <RefreshCw size={11} /> Refresh
              </button>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["Version", diagnostics?.version ?? version],
                ["Identifier", diagnostics?.identifier ?? "—"],
                ["WebView", diagnostics?.webview ?? "—"],
                ["Platform", diagnostics ? `${diagnostics.platform} · ${diagnostics.arch}` : "—"],
                ["Cache entries", diagnostics ? String(diagnostics.cacheEntries) : "—"],
                ["User themes", diagnostics ? String(diagnostics.userThemes) : "—"],
                ["Monitors", diagnostics ? String(diagnostics.monitors) : "—"],
                ["Overlay", diagnostics ? (diagnostics.overlayVisible ? "Visible" : "Hidden") : "—"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-[9px] border border-white/[0.055] bg-white/[0.02] px-3 py-2.5">
                  <div className="text-[9px] uppercase tracking-[0.12em] text-[#565c70]">{label}</div>
                  <div className="mt-1 truncate text-[11px] text-[#c3c8d9]" title={value}>
                    {value}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 truncate rounded-[9px] border border-white/[0.055] bg-white/[0.02] px-3 py-2.5 text-[10px] text-[#656b80]">
              Data folder · {diagnostics?.dataDir ?? dataDir}
            </div>
            {diagnostics?.logFile && (
              <div className="mt-2 truncate rounded-[9px] border border-white/[0.055] bg-white/[0.02] px-3 py-2.5 text-[10px] text-[#656b80]">
                Log file · {diagnostics.logFile}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="panel p-5">
              <div className="text-[12.5px] font-[550] text-text">Backup & transfer</div>
              <p className="mt-1 text-[10.5px] leading-relaxed text-faint">
                Exports include all settings and custom themes. Import merges your custom theme library.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn btn-xs" onClick={exportSettings} disabled={busy === "export"}>
                  <Download size={11} /> Export
                </button>
                <button type="button" className="btn btn-xs" onClick={importSettings} disabled={busy === "import"}>
                  {busy === "import" ? <Loader2 size={11} className="animate-spin" /> : <Upload size={11} />}
                  Import
                </button>
                <button type="button" className="btn btn-xs" onClick={() => ipc.openDataDir().catch(() => undefined)}>
                  <FolderOpen size={11} /> Data folder
                </button>
                <button type="button" className="btn btn-xs" onClick={() => ipc.openLogs().catch(() => undefined)}>
                  <FolderOpen size={11} /> Logs
                </button>
              </div>
            </div>

            <div className="panel p-5">
              <div className="text-[12.5px] font-[550] text-text">Maintenance</div>
              <p className="mt-1 text-[10.5px] leading-relaxed text-faint">
                Clear cached lyrics or listening history. These actions are local and cannot be undone.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-xs"
                  onClick={() =>
                    setConfirm({
                      title: "Clear listening history?",
                      message: "Recent tracks will be removed from the dashboard. Lyrics and themes remain intact.",
                      action: "history",
                    })
                  }
                >
                  <Trash2 size={11} /> Clear history
                </button>
                <button
                  type="button"
                  className="btn btn-xs"
                  onClick={() =>
                    setConfirm({
                      title: "Clear lyric cache?",
                      message: "Cached lyric documents will be removed. They will be fetched again when needed.",
                      action: "cache",
                    })
                  }
                >
                  <Trash2 size={11} /> Clear cache
                </button>
              </div>
            </div>
          </div>

          <div className="panel flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <div className="text-[12.5px] font-[550] text-[#ffb4b4]">Reset all settings</div>
              <p className="mt-1 text-[10.5px] text-faint">
                Restores defaults and hides the overlay. Themes, lyrics and history are kept.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() =>
                setConfirm({
                  title: "Reset all settings?",
                  message: "Every preference returns to factory defaults. Custom themes and cached lyrics are preserved.",
                  action: "reset",
                })
              }
            >
              <RotateCcw size={13} /> Reset settings
            </button>
          </div>
        </div>
      )}

      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-6 backdrop-blur-sm" onClick={() => setConfirm(null)}>
          <div
            className="panel w-full max-w-md p-5 shadow-[0_24px_80px_rgba(0,0,0,0.6)]"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 className="font-display text-[19px] text-text">{confirm.title}</h3>
            <p className="mt-2 text-[11.5px] leading-relaxed text-faint">{confirm.message}</p>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" className="btn" onClick={() => setConfirm(null)}>
                Cancel
              </button>
              <button
                type="button"
                className={cn("btn", confirm.action === "reset" ? "btn-danger" : "btn-primary")}
                onClick={runConfirmed}
                disabled={busy !== null}
              >
                {busy ? <Loader2 size={12} className="animate-spin" /> : null}
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  </div>
);
}
