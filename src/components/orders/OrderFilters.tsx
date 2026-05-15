import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAppStore } from "@/store/useAppStore";
import { STATUS_LABELS, PRIORITY_LABELS, type Status, type Priority } from "@/types";

export interface OrderFilterState {
  query: string;
  status: Status | "all";
  priority: Priority | "all";
  typeId: string | "all";
  tagId: string | "all";
  sort: "createdAt" | "deadline" | "priority" | "cost";
}

export const DEFAULT_ORDER_FILTERS: OrderFilterState = {
  query: "",
  status: "all",
  priority: "all",
  typeId: "all",
  tagId: "all",
  sort: "createdAt",
};

interface Props {
  value: OrderFilterState;
  onChange: (next: OrderFilterState) => void;
}

export function OrderFilters({ value, onChange }: Props) {
  const types = useAppStore((s) => s.orderTypes);
  const tags = useAppStore((s) => s.tags);

  const update = <K extends keyof OrderFilterState>(key: K, v: OrderFilterState[K]) =>
    onChange({ ...value, [key]: v });

  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
      <div className="relative lg:col-span-2">
        <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
        <Input
          placeholder="Поиск по названию, клиенту, описанию…"
          value={value.query}
          onChange={(e) => update("query", e.target.value)}
          className="pl-8"
        />
      </div>
      <Select value={value.status} onValueChange={(v) => update("status", v as OrderFilterState["status"])}>
        <SelectTrigger>
          <SelectValue placeholder="Статус" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Все статусы</SelectItem>
          {(Object.keys(STATUS_LABELS) as Status[]).map((s) => (
            <SelectItem key={s} value={s}>
              {STATUS_LABELS[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={value.priority} onValueChange={(v) => update("priority", v as OrderFilterState["priority"])}>
        <SelectTrigger>
          <SelectValue placeholder="Приоритет" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Все приоритеты</SelectItem>
          {(Object.keys(PRIORITY_LABELS) as Priority[]).map((p) => (
            <SelectItem key={p} value={p}>
              {PRIORITY_LABELS[p]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={value.typeId} onValueChange={(v) => update("typeId", v)}>
        <SelectTrigger>
          <SelectValue placeholder="Тип" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Все типы</SelectItem>
          {types.map((t) => (
            <SelectItem key={t.id} value={t.id}>
              {t.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={value.tagId} onValueChange={(v) => update("tagId", v)}>
        <SelectTrigger>
          <SelectValue placeholder="Тег" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Все теги</SelectItem>
          {tags.map((t) => (
            <SelectItem key={t.id} value={t.id}>
              {t.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={value.sort} onValueChange={(v) => update("sort", v as OrderFilterState["sort"])}>
        <SelectTrigger>
          <SelectValue placeholder="Сортировка" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="createdAt">Сначала новые</SelectItem>
          <SelectItem value="priority">По приоритету</SelectItem>
          <SelectItem value="deadline">По дедлайну</SelectItem>
          <SelectItem value="cost">По сумме</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
