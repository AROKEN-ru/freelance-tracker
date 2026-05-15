import { useEffect, useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TagPicker } from "./TagPicker";
import { ChecklistEditor } from "./ChecklistEditor";
import { useAppStore } from "@/store/useAppStore";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  type Order,
  type Priority,
  type Status,
  type PricingMode,
} from "@/types";
import { orderCost } from "@/lib/orderCost";
import { formatMoney } from "@/lib/money";
import { uid } from "@/lib/utils";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order?: Order;
}

function toDateInputValue(iso?: string): string {
  if (!iso) return "";
  try {
    return format(parseISO(iso), "yyyy-MM-dd");
  } catch {
    return "";
  }
}

function fromDateInputValue(value: string): string | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return undefined;
  d.setHours(12, 0, 0, 0);
  return d.toISOString();
}

const EMPTY_ORDER: Omit<Order, "id" | "createdAt" | "updatedAt"> = {
  title: "",
  client: "",
  description: "",
  checklist: [],
  pricingMode: "hourly",
  hours: undefined,
  rate: undefined,
  fixedPrice: undefined,
  priority: "normal",
  typeId: "",
  tagIds: [],
  status: "planned",
  deadline: undefined,
  paidAt: undefined,
  completedAt: undefined,
  actualSeconds: 0,
  timerStartedAt: undefined,
  timerMode: "focus",
  pomodorosCompleted: 0,
};

export function OrderDialog({ open, onOpenChange, order }: Props) {
  const types = useAppStore((s) => s.orderTypes);
  const currency = useAppStore((s) => s.settings.currency);
  const addOrder = useAppStore((s) => s.addOrder);
  const updateOrder = useAppStore((s) => s.updateOrder);

  const [draft, setDraft] = useState(EMPTY_ORDER);
  const [tab, setTab] = useState("main");

  useEffect(() => {
    if (!open) return;
    if (order) {
      const { id: _id, createdAt: _ca, updatedAt: _ua, ...rest } = order;
      void _id; void _ca; void _ua;
      setDraft(rest);
    } else {
      setDraft({
        ...EMPTY_ORDER,
        typeId: types[0]?.id ?? "",
      });
    }
    setTab("main");
  }, [open, order, types]);

  const cost = useMemo(() => orderCost(draft), [draft]);

  const update = <K extends keyof typeof draft>(key: K, val: (typeof draft)[K]) =>
    setDraft((d) => ({ ...d, [key]: val }));

  const submit = () => {
    if (!draft.title.trim()) {
      setTab("main");
      return;
    }
    if (order) {
      updateOrder(order.id, draft);
    } else {
      addOrder({
        ...draft,
        checklist: draft.checklist.map((c) => ({ ...c, id: c.id || uid() })),
      });
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{order ? "Редактировать заказ" : "Новый заказ"}</DialogTitle>
          <DialogDescription>
            Опиши заказ, расценки, теги и чек-лист — это войдёт в финансовую статистику.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="main">Основное</TabsTrigger>
            <TabsTrigger value="money">Деньги</TabsTrigger>
            <TabsTrigger value="checklist">Чек-лист</TabsTrigger>
          </TabsList>

          <TabsContent value="main" className="mt-4 grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="title">Название</Label>
              <Input
                id="title"
                value={draft.title}
                placeholder="Лендинг для пекарни"
                onChange={(e) => update("title", e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="client">Клиент</Label>
              <Input
                id="client"
                value={draft.client}
                placeholder="ООО «Хлеб»"
                onChange={(e) => update("client", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>Приоритет</Label>
                <Select
                  value={draft.priority}
                  onValueChange={(v) => update("priority", v as Priority)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(PRIORITY_LABELS) as Priority[]).map((p) => (
                      <SelectItem key={p} value={p}>
                        {PRIORITY_LABELS[p]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label>Тип заказа</Label>
                <Select
                  value={draft.typeId || (types[0]?.id ?? "")}
                  onValueChange={(v) => update("typeId", v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите тип" />
                  </SelectTrigger>
                  <SelectContent>
                    {types.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>Теги</Label>
              <TagPicker
                value={draft.tagIds}
                onChange={(next) => update("tagIds", next)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="description">Описание / ТЗ</Label>
              <Textarea
                id="description"
                rows={4}
                placeholder="Описание заказа для себя как ТЗ"
                value={draft.description}
                onChange={(e) => update("description", e.target.value)}
              />
            </div>
          </TabsContent>

          <TabsContent value="money" className="mt-4 grid gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>Способ расчёта</Label>
                <Select
                  value={draft.pricingMode}
                  onValueChange={(v) => update("pricingMode", v as PricingMode)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hourly">Почасовая ставка</SelectItem>
                    <SelectItem value="fixed">Фиксированная цена</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label>Статус</Label>
                <Select
                  value={draft.status}
                  onValueChange={(v) => update("status", v as Status)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(STATUS_LABELS) as Status[]).map((s) => (
                      <SelectItem key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {draft.pricingMode === "hourly" ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="hours">Часы</Label>
                  <Input
                    id="hours"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step={0.5}
                    value={draft.hours ?? ""}
                    onChange={(e) =>
                      update("hours", e.target.value === "" ? undefined : Number(e.target.value))
                    }
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="rate">Ставка / час</Label>
                  <Input
                    id="rate"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    value={draft.rate ?? ""}
                    onChange={(e) =>
                      update("rate", e.target.value === "" ? undefined : Number(e.target.value))
                    }
                  />
                </div>
              </div>
            ) : (
              <div className="grid gap-1.5">
                <Label htmlFor="fixedPrice">Фиксированная цена</Label>
                <Input
                  id="fixedPrice"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  value={draft.fixedPrice ?? ""}
                  onChange={(e) =>
                    update(
                      "fixedPrice",
                      e.target.value === "" ? undefined : Number(e.target.value)
                    )
                  }
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="deadline">Дедлайн</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={toDateInputValue(draft.deadline)}
                  onChange={(e) => update("deadline", fromDateInputValue(e.target.value))}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="completedAt">Дата сдачи</Label>
                <Input
                  id="completedAt"
                  type="date"
                  value={toDateInputValue(draft.completedAt)}
                  onChange={(e) => update("completedAt", fromDateInputValue(e.target.value))}
                />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="paidAt">Дата оплаты</Label>
              <Input
                id="paidAt"
                type="date"
                value={toDateInputValue(draft.paidAt)}
                onChange={(e) => update("paidAt", fromDateInputValue(e.target.value))}
              />
            </div>

            <div className="rounded-md border bg-[var(--secondary)] px-3 py-2 text-sm">
              <span className="text-[var(--muted-foreground)]">Стоимость заказа: </span>
              <span className="font-semibold">{formatMoney(cost, currency)}</span>
            </div>
          </TabsContent>

          <TabsContent value="checklist" className="mt-4 flex flex-col gap-3">
            {(() => {
              const tpl = types.find((t) => t.id === draft.typeId);
              if (!tpl || tpl.defaultChecklist.length === 0) return null;
              return (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="self-start"
                  onClick={() =>
                    update(
                      "checklist",
                      [
                        ...draft.checklist,
                        ...tpl.defaultChecklist.map((c) => ({
                          ...c,
                          id: uid(),
                          done: false,
                        })),
                      ]
                    )
                  }
                >
                  Применить шаблон «{tpl.label}» ({tpl.defaultChecklist.length} п.)
                </Button>
              );
            })()}
            <ChecklistEditor
              items={draft.checklist}
              onChange={(items) => update("checklist", items)}
            />
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Отмена
          </Button>
          <Button onClick={submit}>{order ? "Сохранить" : "Создать"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
