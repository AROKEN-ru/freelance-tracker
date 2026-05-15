import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  accent?: "default" | "primary" | "success" | "warning" | "destructive";
}

const ACCENT_STYLES: Record<NonNullable<Props["accent"]>, string> = {
  default: "bg-[var(--secondary)] text-[var(--muted-foreground)]",
  primary: "bg-[var(--primary)]/15 text-[var(--primary)]",
  success: "bg-[var(--success)]/15 text-[var(--success)]",
  warning: "bg-[var(--warning)]/20 text-[var(--warning)]",
  destructive: "bg-[var(--destructive)]/15 text-[var(--destructive)]",
};

export function StatCard({ label, value, hint, icon, accent = "default" }: Props) {
  return (
    <Card className="relative overflow-hidden p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-xs uppercase tracking-wide text-[var(--muted-foreground)]">
            {label}
          </div>
          <div className="mt-2 truncate text-2xl font-semibold tabular-nums">{value}</div>
          {hint && (
            <div className="mt-1 truncate text-xs text-[var(--muted-foreground)]">{hint}</div>
          )}
        </div>
        {icon && (
          <div className={cn("flex size-9 items-center justify-center rounded-lg", ACCENT_STYLES[accent])}>
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
}
