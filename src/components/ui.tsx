import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Pipette, Search } from "lucide-react";
import { cn } from "../lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        {eyebrow && <div className="section-label mb-2">{eyebrow}</div>}
        <h1 className="text-[26px] font-[650] leading-tight tracking-[-0.025em] text-text">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-[620px] text-[13px] leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({
  children,
  className,
  padded = true,
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return <div className={cn("panel", padded && "p-5", className)}>{children}</div>;
}

export function SettingRow({
  title,
  hint,
  children,
  className,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-6 py-3.5", className)}>
      <div className="min-w-0">
        <div className="text-[13px] font-[520] text-text">{title}</div>
        {hint && <div className="mt-0.5 text-[11.5px] leading-relaxed text-faint">{hint}</div>}
      </div>
      <div className="flex shrink-0 items-center gap-2.5">{children}</div>
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <motion.button
      type="button"
      role="switch"
      aria-checked={checked}
      data-on={checked}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.94 }}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-[22px] w-[38px] shrink-0 cursor-pointer items-center rounded-full border p-[2px] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8e9cff]/60 disabled:cursor-not-allowed disabled:opacity-45",
        checked
          ? "border-[#9aa6ff]/40 bg-gradient-to-b from-[#a9b3ff] to-[#8492ff] shadow-[0_2px_10px_-2px_rgba(138,150,255,0.5)]"
          : "border-white/[0.08] bg-white/[0.11] hover:bg-white/[0.15]",
      )}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 560, damping: 34, mass: 0.45 }}
        className="block h-4 w-4 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.45)]"
        style={{ marginLeft: checked ? "auto" : 0 }}
      />
    </motion.button>
  );
}

export function Slider({
  value,
  min,
  max,
  step = 1,
  onChange,
  className,
  disabled,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  className?: string;
  disabled?: boolean;
}) {
  const span = max - min || 1;
  const progress = Math.max(0, Math.min(100, ((value - min) / span) * 100));
  return (
    <input
      type="range"
      className={cn("range", className)}
      min={min}
      max={max}
      step={step}
      value={value}
      disabled={disabled}
      style={{ "--range-progress": `${progress}%` } as CSSProperties}
      onChange={(event) => onChange(Number(event.target.value))}
    />
  );
}

export function SliderRow({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  format?: (value: number) => string;
}) {
  return (
    <div className="py-2.5">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-[12px] font-[520] text-[#c3c8d9]">{label}</span>
        <span className="tabular rounded-[6px] bg-white/[0.04] px-1.5 py-0.5 text-[10.5px] font-[540] text-[#a9b0c6]">
          {format ? format(value) : `${value}${unit ?? ""}`}
        </span>
      </div>
      <Slider value={value} min={min} max={max} step={step} onChange={onChange} />
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
  group?: string;
}

export function Select({
  value,
  onChange,
  options,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [highlightIndex, setHighlightIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const searchable = options.length > 10;
  const selected = useMemo(
    () => options.find((opt) => opt.value === value) ?? options[0],
    [options, value],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q) ||
        (opt.group && opt.group.toLowerCase().includes(q)),
    );
  }, [options, search]);

  const grouped = useMemo(() => {
    const hasGroups = filtered.some((opt) => Boolean(opt.group));
    if (!hasGroups) return [{ group: "", items: filtered }];
    const map = new Map<string, SelectOption[]>();
    for (const opt of filtered) {
      const g = opt.group || "General";
      const list = map.get(g);
      if (list) list.push(opt);
      else map.set(g, [opt]);
    }
    return Array.from(map.entries()).map(([group, items]) => ({ group, items }));
  }, [filtered]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setSearch("");
      const idx = Math.max(
        0,
        options.findIndex((opt) => opt.value === value),
      );
      setHighlightIndex(idx);
      if (searchable) {
        requestAnimationFrame(() => searchRef.current?.focus());
      }
    }
  }, [open, searchable, options, value]);

  const selectOption = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!open) {
      if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
        event.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightIndex((i) => (filtered.length > 0 ? (i + 1) % filtered.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightIndex((i) => (filtered.length > 0 ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = filtered[highlightIndex];
      if (target) selectOption(target.value);
    }
  };

  let runningIndex = -1;

  return (
    <div ref={rootRef} className={cn("relative", className)} onKeyDown={handleKeyDown}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "field flex items-center justify-between gap-2 text-left transition-colors",
          open && "border-[#8e9cff]/50 bg-white/[0.055] shadow-[0_0_0_3px_rgba(var(--accent-rgb),0.12)]",
        )}
      >
        <span className="truncate text-[12.5px] text-text">{selected?.label ?? value}</span>
        <ChevronDown
          size={14}
          className={cn("shrink-0 text-[#7d8399] transition-transform duration-200", open && "rotate-180 text-[#b9c1ff]")}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.14, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.1 } }}
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-[12px] border border-white/[0.11] bg-[#0e1018]/98 shadow-[0_22px_50px_-12px_rgba(0,0,0,0.92)] backdrop-blur-2xl"
          >
            {searchable && (
              <div className="flex items-center gap-2 border-b border-white/[0.06] px-2.5 py-2">
                <Search size={13} className="shrink-0 text-[#6c7288]" />
                <input
                  ref={searchRef}
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setHighlightIndex(0);
                  }}
                  placeholder="Filter options…"
                  className="w-full bg-transparent text-[12px] text-text placeholder:text-[#5c6276] focus:outline-none"
                />
              </div>
            )}

            <div role="listbox" className="max-h-[260px] overflow-y-auto p-1.5">
              {filtered.length === 0 ? (
                <div className="px-3 py-4 text-center text-[11.5px] text-faint">No matching options</div>
              ) : (
                grouped.map((section) => (
                  <div key={section.group || "default"} className="mb-1 last:mb-0">
                    {section.group && (
                      <div className="px-2.5 pb-1 pt-2 text-[9.5px] font-[640] uppercase tracking-[0.14em] text-[#60667b]">
                        {section.group}
                      </div>
                    )}
                    {section.items.map((option) => {
                      runningIndex += 1;
                      const isSelected = option.value === value;
                      const isHighlighted = runningIndex === highlightIndex;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => selectOption(option.value)}
                          className={cn(
                            "flex w-full items-center justify-between gap-2 rounded-[8px] px-2.5 py-1.5 text-left text-[12px] transition-colors",
                            isSelected
                              ? "bg-[#8e9cff]/15 text-[#dfe4ff]"
                              : isHighlighted
                                ? "bg-white/[0.06] text-text"
                                : "text-[#b6bccf] hover:bg-white/[0.05] hover:text-text",
                          )}
                        >
                          <span className="truncate">{option.label}</span>
                          {isSelected && <Check size={13} className="shrink-0 text-[#9aa6ff]" />}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  className,
}: {
  value: T;
  options: Array<{ value: T; label: string; icon?: ReactNode }>;
  onChange: (value: T) => void;
  className?: string;
}) {
  const pillId = useId();
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-[11px] border border-white/[0.07] bg-white/[0.025] p-1",
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            data-active={active}
            className={cn(
              "relative flex h-[27px] items-center justify-center gap-1.5 rounded-[8px] px-2.5 text-[11.5px] font-[520] transition-colors",
              active ? "text-text" : "text-faint hover:text-[#c3c8d9]",
            )}
          >
            {active && (
              <motion.span
                layoutId={`segmented-${pillId}`}
                transition={{ type: "spring", stiffness: 520, damping: 36, mass: 0.6 }}
                className="absolute inset-0 rounded-[8px] bg-white/[0.095] shadow-[inset_0_1px_0_rgba(255,255,255,0.09)]"
              />
            )}
            <span className="relative z-[1] inline-flex items-center gap-1.5">
              {option.icon}
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

const SWATCHES = [
  "#FFFFFF",
  "#F4F6FF",
  "#9AA6FF",
  "#63E2D0",
  "#38BDF8",
  "#FF7A99",
  "#F5D08A",
  "#5CFF9D",
  "#0B0C12",
  "#050508",
];

export function ColorField({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const nativeRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    return () => window.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const commitHex = (raw: string) => {
    setDraft(raw);
    if (/^#[0-9a-fA-F]{6}$/.test(raw.trim())) {
      onChange(raw.trim().toUpperCase());
    }
  };

  return (
    <div ref={rootRef} className="relative flex items-center gap-2">
      {label && <span className="text-[11.5px] text-faint">{label}</span>}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-8 items-center gap-2 rounded-[9px] border border-white/[0.11] bg-white/[0.03] px-2 transition-colors hover:border-white/[0.2]"
      >
        <span
          className="h-4 w-4 rounded-[5px] border border-white/20 shadow-inner"
          style={{ background: value }}
        />
        <span className="tabular text-[10.5px] uppercase text-[#c3c8d9]">{value}</span>
      </button>

      <input
        ref={nativeRef}
        type="color"
        className="sr-only"
        value={value.startsWith("#") && value.length === 7 ? value : "#8E9CFF"}
        onChange={(event) => onChange(event.target.value)}
      />

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.14, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ opacity: 0, y: 4, scale: 0.96, transition: { duration: 0.1 } }}
            className="absolute right-0 top-[calc(100%+6px)] z-50 w-[216px] rounded-[13px] border border-white/[0.11] bg-[#0e1018]/98 p-3 shadow-[0_22px_50px_-12px_rgba(0,0,0,0.92)] backdrop-blur-2xl"
          >
            <div className="grid grid-cols-5 gap-1.5">
              {SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  title={hex}
                  onClick={() => {
                    onChange(hex);
                    setOpen(false);
                  }}
                  className={cn(
                    "h-7 w-full rounded-[7px] border transition-transform hover:scale-105",
                    value.toUpperCase() === hex ? "border-white ring-2 ring-[#8e9cff]/50" : "border-white/15",
                  )}
                  style={{ background: hex }}
                />
              ))}
            </div>
            <div className="mt-2.5 flex items-center gap-1.5">
              <input
                type="text"
                value={draft}
                onChange={(e) => commitHex(e.target.value)}
                placeholder="#FFFFFF"
                className="field h-8 flex-1 px-2 text-[11px] uppercase tabular"
              />
              <button
                type="button"
                title="Custom system picker"
                onClick={() => nativeRef.current?.click()}
                className="icon-btn h-8 w-8 shrink-0 border border-white/[0.08] bg-white/[0.04]"
              >
                <Pipette size={13} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Badge({
  children,
  tone = "default",
  className,
  title,
}: {
  children: ReactNode;
  tone?: "default" | "accent" | "teal" | "warn" | "danger";
  className?: string;
  title?: string;
}) {
  const tones: Record<string, string> = {
    default: "border-white/[0.08] bg-white/[0.035] text-[#a8aec2]",
    accent: "border-[#8e9cff]/25 bg-[#8e9cff]/10 text-[#b9c1ff]",
    teal: "border-[#63e2d0]/25 bg-[#63e2d0]/10 text-[#8bf0e2]",
    warn: "border-[#ffb454]/25 bg-[#ffb454]/10 text-[#ffcc86]",
    danger: "border-[#ff6b6b]/25 bg-[#ff6b6b]/10 text-[#ff9f9f]",
  };
  return (
    <span className={cn("chip", tones[tone], className)} title={title}>
      {children}
    </span>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-6 min-w-6 items-center justify-center rounded-[6px] border border-white/[0.1] bg-white/[0.045] px-1.5 font-sans text-[10.5px] font-[550] text-[#b6bccd] shadow-[0_1px_0_rgba(0,0,0,0.4)]">
      {children}
    </kbd>
  );
}

export function EmptyHint({
  icon,
  title,
  message,
  action,
}: {
  icon?: ReactNode;
  title: string;
  message?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      {icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.03] text-[#7c83a0]">
          {icon}
        </div>
      )}
      <div className="text-[13.5px] font-[550] text-[#c9cedd]">{title}</div>
      {message && <div className="mt-1 max-w-[320px] text-[11.5px] leading-relaxed text-faint">{message}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Equalizer({ className }: { className?: string }) {
  return (
    <span className={cn("flex h-3 items-end gap-[2px] text-[#63e2d0]", className)}>
      {[0, 1, 2, 3].map((index) => (
        <span
          key={index}
          className="eq-bar h-3"
          style={{ animationDelay: `${index * 0.13}s`, animationDuration: `${0.9 + index * 0.08}s` }}
        />
      ))}
    </span>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-block h-3.5 w-3.5 animate-spin rounded-full border-[1.5px] border-white/20 border-t-white/80",
        className,
      )}
    />
  );
}
