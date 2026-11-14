export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function formatTime(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return "0:00";
  const total = Math.floor(ms / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function formatTimePrecise(ms: number): string {
  const negative = ms < 0;
  const value = Math.abs(Math.round(ms));
  const minutes = Math.floor(value / 60000);
  const seconds = Math.floor((value % 60000) / 1000);
  const centis = Math.floor((value % 1000) / 10);
  return `${negative ? "-" : ""}${minutes}:${String(seconds).padStart(2, "0")}.${String(centis).padStart(2, "0")}`;
}

export function formatSigned(ms: number): string {
  return `${ms >= 0 ? "+" : ""}${ms} ms`;
}

export function formatDate(timestampMs: number): string {
  if (!timestampMs) return "—";
  return new Date(timestampMs).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatRelative(timestampMs: number): string {
  if (!timestampMs) return "—";
  const diff = Date.now() - timestampMs;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(timestampMs);
}

export function greeting(hour = new Date().getHours()): string {
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 21) return "Good evening";
  return "Good night";
}

export function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function accentGradient(seed: string): [string, string, string] {
  const palettes: Array<[string, string, string]> = [
    ["#667eea", "#764ba2", "#f093fb"],
    ["#4facfe", "#00f2fe", "#43e97b"],
    ["#fa709a", "#fee140", "#ff9966"],
    ["#30cfd0", "#330867", "#a8edea"],
    ["#a18cd1", "#fbc2eb", "#8fd3f4"],
    ["#ff0844", "#ffb199", "#f6d365"],
    ["#21d4fd", "#b721ff", "#ff6a88"],
    ["#13547a", "#80d0c7", "#fbc2eb"],
  ];
  return palettes[hashString(seed) % palettes.length];
}

export function hexToRgba(color: string, alpha: number): string {
  if (color.startsWith("rgba(") || color.startsWith("rgb(")) {
    const parts = color.replace(/[^\d.,]/g, "").split(",");
    if (parts.length >= 3) {
      return `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${alpha})`;
    }
    return color;
  }
  let hex = color.replace("#", "").trim();
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((char) => char + char)
      .join("");
  }
  if (hex.length !== 6 || /[^0-9a-f]/i.test(hex)) {
    return `rgba(142, 156, 255, ${alpha})`;
  }
  const value = parseInt(hex, 16);
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
}

export function initials(value: string): string {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "··";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function isAcceleratorKey(event: KeyboardEvent): boolean {
  const key = event.key;
  return (
    !["Control", "Shift", "Alt", "Meta", "CapsLock", "Tab", "Escape"].includes(key) ||
    (event.ctrlKey || event.shiftKey || event.altKey) === false
  );
}

export function eventToAccelerator(event: KeyboardEvent): string | null {
  const modifiers: string[] = [];
  if (event.ctrlKey) modifiers.push("Ctrl");
  if (event.altKey) modifiers.push("Alt");
  if (event.shiftKey) modifiers.push("Shift");
  if (event.metaKey) modifiers.push("Super");
  const key = event.key;
  const named: Record<string, string> = {
    ArrowUp: "Up",
    ArrowDown: "Down",
    ArrowLeft: "Left",
    ArrowRight: "Right",
    Escape: "Escape",
    Enter: "Return",
    " ": "Space",
    Tab: "Tab",
    Backspace: "Backspace",
    Delete: "Delete",
    Home: "Home",
    End: "End",
    PageUp: "PageUp",
    PageDown: "PageDown",
  };
  let name: string | null = null;
  if (modifiers.length === 0) return null;
  if (named[key]) {
    name = named[key];
  } else if (key.length === 1) {
    name = key.toUpperCase();
  } else if (/^F\d{1,2}$/.test(key)) {
    name = key;
  }
  if (!name) return null;
  return [...modifiers, name].join("+");
}
