import type { CSSProperties, ReactNode } from "react";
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
    <div className={cn("flex items-end justify-between gap-6", className)}>
      <div className="min-w-0">
        {eyebrow && <div className="section-label mb-2.5">{eyebrow}</div>}
        <h1 className="text-[27px] font-[650] leading-tight tracking-[-0.02em] text-text">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-[640px] text-[13px] leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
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
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      data-on={checked}
      disabled={disabled}
      className="switch"
      onClick={() => onChange(!checked)}
    />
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
  const progress = ((value - min) / (max - min)) * 100;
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
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-[12px] font-[520] text-[#c3c8d9]">{label}</span>
        <span className="tabular text-[11px] text-faint">
          {format ? format(value) : `${value}${unit ?? ""}`}
        </span>
      </div>
      <Slider value={value} min={min} max={max} step={step} onChange={onChange} />
    </div>
  );
}

export function Select({
  value,
  onChange,
  options,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string; group?: string }>;
  className?: string;
}) {
  const hasGroups = options.some((opt) => !!opt.group);

  if (hasGroups) {
    const groups: { [key: string]: Array<{ value: string; label: string }> } = {};
    for (const opt of options) {
      const g = opt.group || "General";
      if (!groups[g]) groups[g] = [];
      groups[g].push(opt);
    }

    return (
      <select
        className={cn("field select-field", className)}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {Object.entries(groups).map(([groupName, groupOptions]) => (
          <optgroup key={groupName} label={groupName} className="bg-[#0b0c12] text-[#8b91a6] font-semibold">
            {groupOptions.map((option) => (
              <option key={option.value} value={option.value} className="bg-[#0b0c12] text-text font-normal">
                {option.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    );
  }

  return (
    <select
      className={cn("field select-field", className)}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value} className="bg-[#0b0c12] text-text">
          {option.label}
        </option>
      ))}
    </select>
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
  return (
    <div className={cn("inline-flex items-center gap-1 rounded-[11px] border border-white/[0.07] bg-white/[0.025] p-1", className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          data-active={option.value === value}
          className={cn(
            "flex h-[27px] items-center gap-1.5 rounded-[8px] px-2.5 text-[11.5px] font-[520] transition-colors",
            option.value === value
              ? "bg-white/[0.09] text-text shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
              : "text-faint hover:text-[#c3c8d9]",
          )}
        >
          {option.icon}
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function ColorField({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      {label && <span className="text-[11.5px] text-faint">{label}</span>}
      <input type="color" value={value.startsWith("#") ? value : "#8E9CFF"} onChange={(event) => onChange(event.target.value)} />
      <span className="tabular text-[10.5px] uppercase text-faint">{value}</span>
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
  return <span className={cn("chip", tones[tone], className)} title={title}>{children}</span>;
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
