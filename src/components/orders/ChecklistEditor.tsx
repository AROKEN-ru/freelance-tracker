import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import type { ChecklistItem } from "@/types";
import { uid } from "@/lib/utils";

interface Props {
  items: ChecklistItem[];
  onChange: (next: ChecklistItem[]) => void;
}

export function ChecklistEditor({ items, onChange }: Props) {
  const addItem = () => onChange([...items, { id: uid(), text: "", done: false }]);
  const updateItem = (id: string, patch: Partial<ChecklistItem>) =>
    onChange(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  const removeItem = (id: string) => onChange(items.filter((it) => it.id !== id));

  return (
    <div className="flex flex-col gap-2">
      {items.length === 0 && (
        <div className="rounded-md border border-dashed p-3 text-center text-xs text-[var(--muted-foreground)]">
          Распиши задачу по пунктам — поможет не забыть детали
        </div>
      )}
      {items.map((item) => (
        <div key={item.id} className="flex items-center gap-2">
          <Checkbox
            checked={item.done}
            onCheckedChange={(v) => updateItem(item.id, { done: Boolean(v) })}
          />
          <Input
            value={item.text}
            placeholder="Пункт чек-листа"
            onChange={(e) => updateItem(item.id, { text: e.target.value })}
            className={item.done ? "line-through opacity-60" : ""}
          />
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => removeItem(item.id)}
            className="size-8 shrink-0"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      ))}
      <Button type="button" size="sm" variant="outline" onClick={addItem} className="self-start">
        <Plus className="size-4" /> Добавить пункт
      </Button>
    </div>
  );
}
