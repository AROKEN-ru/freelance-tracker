import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAppStore } from "@/store/useAppStore";
import { STATUS_LABELS, type Status } from "@/types";

export interface DashboardFilters {
  client: string | "all";
  status: Status | "all";
  typeId: string | "all";
  tagId: string | "all";
}

export const DEFAULT_DASHBOARD_FILTERS: DashboardFilters = {
  client: "all",
  status: "all",
  typeId: "all",
  tagId: "all",
};

interface Props {
  value: DashboardFilters;
  onChange: (next: DashboardFilters) => void;
  clients: string[];
}

export function FiltersBar({ value, onChange, clients }: Props) {
  const types = useAppStore((s) => s.orderTypes);
  const tags = useAppStore((s) => s.tags);
  const update = <K extends keyof DashboardFilters>(k: K, v: DashboardFilters[K]) =>
    onChange({ ...value, [k]: v });

  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      <Select value={value.client} onValueChange={(v) => update("client", v)}>
        <SelectTrigger>
          <SelectValue placeholder="Клиент" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Все клиенты</SelectItem>
          {clients.map((c) => (
            <SelectItem key={c} value={c}>
              {c}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={value.status} onValueChange={(v) => update("status", v as Status | "all")}>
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
    </div>
  );
}
