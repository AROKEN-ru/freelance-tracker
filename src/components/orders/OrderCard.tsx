import { format, parseISO, differenceInCalendarDays } from "date-fns";
import { ru } from "date-fns/locale";
import {
  Clock,
  Calendar,
  CircleAlert,
  MoreHorizontal,
  Copy,
  Pencil,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { useAppStore } from "@/store/useAppStore";
import { orderCost } from "@/lib/orderCost";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  type Order,
  type Priority,
  type Status,
} from "@/types";

const PRIORITY_STYLES: Record<Priority, string> = {
  urgent: "bg-[var(--destructive)] text-[var(--destructive-foreground)]",
  high: "bg-[var(--warning)] text-black/85",
  normal: "bg-[var(--secondary)] text-[var(--secondary-foreground)]",
  low: "bg-transparent text-[var(--muted-foreground)] border",
};

const STATUS_STYLES: Record<Status, string> = {
  planned: "bg-[var(--secondary)] text-[var(--secondary-foreground)]",
  in_progress: "bg-[var(--primary)] text-[var(--primary-foreground)]",
  done: "bg-[var(--warning)] text-black/85",
  paid: "bg-[var(--success)] text-[var(--primary-foreground)]",
  cancelled: "bg-transparent text-[var(--muted-foreground)] border line-through",
};

interface Props {
  order: Order;
  onEdit: (order: Order) => void;
}

export function OrderCard({ order, onEdit }: Props) {
  const tags = useAppStore((s) => s.tags);
  const types = useAppStore((s) => s.orderTypes);
  const currency = useAppStore((s) => s.settings.currency);
  const removeOrder = useAppStore((s) => s.removeOrder);
  const duplicateOrder = useAppStore((s) => s.duplicateOrder);
  const setOrderStatus = useAppStore((s) => s.setOrderStatus);

  const cost = orderCost(order);
  const orderTags = tags.filter((t) => order.tagIds.includes(t.id));
  const orderType = types.find((t) => t.id === order.typeId);

  const totalItems = order.checklist.length;
  const doneItems = order.checklist.filter((c) => c.done).length;
  const progress = totalItems ? (doneItems / totalItems) * 100 : 0;

  const deadlineInfo = (() => {
    if (!order.deadline) return null;
    try {
      const d = parseISO(order.deadline);
      const days = differenceInCalendarDays(d, new Date());
      const overdue = days < 0 && order.status !== "paid" && order.status !== "cancelled";
      return {
        formatted: format(d, "d MMM", { locale: ru }),
        days,
        overdue,
      };
    } catch {
      return null;
    }
  })();

  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold">{order.title || "Без названия"}</h3>
          {order.client && (
            <p className="truncate text-xs text-[var(--muted-foreground)]">{order.client}</p>
          )}
        </div>
        <div className="text-right">
          <div className="text-base font-semibold tabular-nums">{formatMoney(cost, currency)}</div>
          {order.pricingMode === "hourly" && order.hours ? (
            <div className="text-[10px] text-[var(--muted-foreground)]">
              {order.hours} ч × {formatMoney(order.rate ?? 0, currency)}
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Badge className={cn("h-5", PRIORITY_STYLES[order.priority])}>
          {order.priority === "urgent" && <CircleAlert className="mr-1 size-3" />}
          {PRIORITY_LABELS[order.priority]}
        </Badge>
        <Badge className={cn("h-5", STATUS_STYLES[order.status])}>
          {STATUS_LABELS[order.status]}
        </Badge>
        {orderType && (
          <Badge variant="outline" className="h-5">
            {orderType.label}
          </Badge>
        )}
      </div>

      {orderTags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {orderTags.map((t) => (
            <span
              key={t.id}
              className="rounded-md px-1.5 py-0.5 text-[10px]"
              style={{ background: `${t.color}22`, color: t.color }}
            >
              {t.name}
            </span>
          ))}
        </div>
      )}

      {totalItems > 0 && (
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[10px] text-[var(--muted-foreground)]">
            <span>Чек-лист</span>
            <span>
              {doneItems} / {totalItems}
            </span>
          </div>
          <Progress value={progress} />
        </div>
      )}

      <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted-foreground)]">
        <div className="flex flex-wrap items-center gap-3">
          {deadlineInfo && (
            <span
              className={cn(
                "inline-flex items-center gap-1",
                deadlineInfo.overdue && "text-[var(--destructive)]"
              )}
            >
              <Calendar className="size-3.5" />
              {deadlineInfo.formatted}
              {deadlineInfo.overdue && " · просрочка"}
            </span>
          )}
          {order.pricingMode === "hourly" && order.hours ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" />
              {order.hours} ч
            </span>
          ) : null}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="size-7">
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => onEdit(order)}>
              <Pencil className="mr-2 size-3.5" /> Редактировать
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => duplicateOrder(order.id)}>
              <Copy className="mr-2 size-3.5" /> Дублировать
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Статус</DropdownMenuLabel>
            {(Object.keys(STATUS_LABELS) as Status[]).map((s) => (
              <DropdownMenuItem key={s} onSelect={() => setOrderStatus(order.id, s)}>
                {STATUS_LABELS[s]}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => removeOrder(order.id)}
              className="text-[var(--destructive)]"
            >
              <Trash2 className="mr-2 size-3.5" /> Удалить
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  );
}
