import { useMemo, useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/store/useAppStore";

const COLOR_PRESETS = [
  "#3b82f6", "#a855f7", "#06b6d4", "#22c55e",
  "#ef4444", "#f97316", "#84cc16", "#eab308",
  "#ec4899", "#14b8a6", "#8b5cf6", "#f43f5e",
];

interface TagPickerProps {
  value: string[];
  onChange: (next: string[]) => void;
}

export function TagPicker({ value, onChange }: TagPickerProps) {
  const tags = useAppStore((s) => s.tags);
  const addTag = useAppStore((s) => s.addTag);
  const [query, setQuery] = useState("");
  const [color, setColor] = useState(COLOR_PRESETS[0]);
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tags;
    return tags.filter((t) => t.name.toLowerCase().includes(q));
  }, [tags, query]);

  const selectedTags = tags.filter((t) => value.includes(t.id));

  const toggleTag = (id: string) => {
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  };

  const canCreate =
    query.trim().length > 0 &&
    !tags.some((t) => t.name.toLowerCase() === query.trim().toLowerCase());

  const createTag = () => {
    const tag = addTag(query.trim(), color);
    onChange([...value, tag.id]);
    setQuery("");
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5">
        {selectedTags.map((t) => (
          <span
            key={t.id}
            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs"
            style={{ background: `${t.color}22`, color: t.color, border: `1px solid ${t.color}55` }}
          >
            {t.name}
            <button
              type="button"
              onClick={() => toggleTag(t.id)}
              className="-mr-1 rounded-sm hover:bg-black/10"
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button type="button" variant="outline" size="sm" className="h-7 gap-1 px-2 text-xs">
              <Plus className="size-3.5" /> Тег
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-72 p-2">
            <Input
              autoFocus
              placeholder="Найти или создать тег…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="mb-2 h-8 text-xs"
            />
            <div className="max-h-48 overflow-y-auto">
              {filtered.map((t) => {
                const active = value.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleTag(t.id)}
                    className="flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-xs hover:bg-[var(--accent)]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span className="size-2.5 rounded-full" style={{ background: t.color }} />
                      {t.name}
                    </span>
                    {active && <Check className="size-3.5" />}
                  </button>
                );
              })}
            </div>
            {canCreate && (
              <div className="mt-2 border-t pt-2">
                <div className="mb-1.5 text-[10px] uppercase tracking-wider text-[var(--muted-foreground)]">
                  Цвет нового тега
                </div>
                <div className="mb-2 flex flex-wrap gap-1">
                  {COLOR_PRESETS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className="size-5 rounded-full ring-2 ring-offset-1 ring-offset-[var(--popover)]"
                      style={{
                        background: c,
                        boxShadow: color === c ? `0 0 0 2px ${c}` : "none",
                      }}
                    />
                  ))}
                </div>
                <Button
                  type="button"
                  size="sm"
                  className="w-full h-7 text-xs"
                  onClick={createTag}
                >
                  <Plus className="size-3.5" /> Создать «{query.trim()}»
                </Button>
              </div>
            )}
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
