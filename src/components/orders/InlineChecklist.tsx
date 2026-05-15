import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";
import type { ChecklistItem } from "@/types";

interface Props {
  orderId: string;
  items: ChecklistItem[];
}

export function InlineChecklist({ orderId, items }: Props) {
  const toggle = useAppStore((s) => s.toggleChecklistItem);
  const total = items.length;
  const done = items.filter((c) => c.done).length;
  const [open, setOpen] = useState(false);

  if (total === 0) return null;
  const pct = total ? (done / total) * 100 : 0;

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider text-[var(--muted-foreground)]"
      >
        <span className="inline-flex items-center gap-1">
          {open ? <ChevronDown className="size-3" /> : <ChevronRight className="size-3" />}
          Чек-лист
        </span>
        <span>
          {done} / {total}
        </span>
      </button>
      <Progress value={pct} />
      {open && (
        <ul className="mt-1 flex flex-col gap-1.5" onClick={(e) => e.stopPropagation()}>
          {items.map((it) => (
            <li key={it.id} className="flex items-start gap-2 text-xs">
              <Checkbox
                checked={it.done}
                onCheckedChange={() => toggle(orderId, it.id)}
                className="mt-0.5"
              />
              <span className={cn(it.done && "line-through opacity-60")}>{it.text || "—"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
