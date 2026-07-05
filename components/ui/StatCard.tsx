import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "primary" | "accent" | "warning" | "success" | "neutral";

const iconTone: Record<Tone, string> = {
  primary: "bg-primary-soft text-primary-ink",
  accent: "bg-accent-soft text-accent-ink",
  warning: "bg-warning-soft text-warning-ink",
  success: "bg-success-soft text-success-ink",
  neutral: "bg-surface-2 text-ink-2",
};

export function StatCard({
  icon: Icon,
  label,
  value,
  sublabel,
  tone = "neutral",
  children,
  className,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  sublabel?: string;
  tone?: Tone;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-xs",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-md)]",
            iconTone[tone],
          )}
        >
          <Icon className="size-5" aria-hidden />
        </span>
        <p className="text-sm font-medium text-muted">{label}</p>
      </div>
      <div className="mt-4 flex items-end justify-between gap-2">
        <p className="tnum font-display text-3xl font-bold leading-none text-ink">
          {value}
        </p>
        {sublabel && <p className="pb-0.5 text-xs text-muted">{sublabel}</p>}
      </div>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
