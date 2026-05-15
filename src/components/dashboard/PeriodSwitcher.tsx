import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { Calendar as CalendarIcon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { PeriodKey, Range } from "@/lib/periods";

interface Props {
  value: PeriodKey;
  onChange: (next: PeriodKey) => void;
  customRange: Range;
  onCustomChange: (range: Range) => void;
}

const PERIOD_LABELS: { key: PeriodKey; label: string }[] = [
  { key: "day", label: "День" },
  { key: "week", label: "Неделя" },
  { key: "month", label: "Месяц" },
  { key: "quarter", label: "Квартал" },
  { key: "year", label: "Год" },
];

function toInputValue(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

export function PeriodSwitcher({ value, onChange, customRange, onCustomChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <ToggleGroup
        type="single"
        size="sm"
        value={value === "custom" ? "" : value}
        onValueChange={(v) => v && onChange(v as PeriodKey)}
      >
        {PERIOD_LABELS.map((p) => (
          <ToggleGroupItem key={p.key} value={p.key}>
            {p.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant={value === "custom" ? "default" : "outline"}
            size="sm"
            className="gap-2"
          >
            <CalendarIcon className="size-4" />
            {value === "custom"
              ? `${format(customRange.start, "d MMM", { locale: ru })} — ${format(customRange.end, "d MMM yyyy", { locale: ru })}`
              : "Свой период"}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-72 space-y-3">
          <div className="grid gap-1.5">
            <label className="text-xs text-[var(--muted-foreground)]">С</label>
            <Input
              type="date"
              value={toInputValue(customRange.start)}
              onChange={(e) => {
                if (!e.target.value) return;
                const next = new Date(e.target.value);
                next.setHours(0, 0, 0, 0);
                onCustomChange({ start: next, end: customRange.end });
                onChange("custom");
              }}
            />
          </div>
          <div className="grid gap-1.5">
            <label className="text-xs text-[var(--muted-foreground)]">По</label>
            <Input
              type="date"
              value={toInputValue(customRange.end)}
              onChange={(e) => {
                if (!e.target.value) return;
                const next = new Date(e.target.value);
                next.setHours(23, 59, 59, 999);
                onCustomChange({ start: customRange.start, end: next });
                onChange("custom");
              }}
            />
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
