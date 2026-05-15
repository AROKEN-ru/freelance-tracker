import { useState } from "react";
import { OrderCard } from "./OrderCard";
import { useAppStore } from "@/store/useAppStore";
import { STATUS_LABELS, type Order, type Status } from "@/types";
import { orderCost } from "@/lib/orderCost";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";

const COLUMN_ORDER: Status[] = ["planned", "in_progress", "done", "paid"];

const COLUMN_TINTS: Record<Status, string> = {
  planned: "border-l-[var(--muted-foreground)]",
  in_progress: "border-l-[var(--primary)]",
  done: "border-l-[var(--warning)]",
  paid: "border-l-[var(--success)]",
  cancelled: "border-l-[var(--destructive)]",
};

interface Props {
  orders: Order[];
  onEdit: (order: Order) => void;
}

export function KanbanBoard({ orders, onEdit }: Props) {
  const setOrderStatus = useAppStore((s) => s.setOrderStatus);
  const currency = useAppStore((s) => s.settings.currency);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<Status | null>(null);

  const grouped: Record<Status, Order[]> = {
    planned: [],
    in_progress: [],
    done: [],
    paid: [],
    cancelled: [],
  };
  for (const o of orders) grouped[o.status].push(o);

  const columns: Status[] = [...COLUMN_ORDER];
  if (grouped.cancelled.length > 0) columns.push("cancelled");

  return (
    <div className="grid gap-3 lg:grid-cols-4 xl:grid-cols-5">
      {columns.map((status) => {
        const list = grouped[status];
        const total = list.reduce((acc, o) => acc + orderCost(o), 0);
        return (
          <div
            key={status}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverCol(status);
            }}
            onDragLeave={() => setDragOverCol((c) => (c === status ? null : c))}
            onDrop={() => {
              if (dragId) setOrderStatus(dragId, status);
              setDragId(null);
              setDragOverCol(null);
            }}
            className={cn(
              "flex flex-col gap-2 rounded-xl border-l-4 bg-[var(--secondary)]/40 p-2",
              COLUMN_TINTS[status],
              dragOverCol === status && "ring-2 ring-[var(--ring)]"
            )}
          >
            <div className="flex items-center justify-between gap-2 px-2 pb-1 pt-1">
              <div className="text-sm font-medium">
                {STATUS_LABELS[status]}{" "}
                <span className="text-[var(--muted-foreground)]">· {list.length}</span>
              </div>
              <div className="text-xs tabular-nums text-[var(--muted-foreground)]">
                {formatMoney(total, currency, { compact: true })}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {list.length === 0 && (
                <div className="rounded-md border border-dashed p-3 text-center text-[10px] text-[var(--muted-foreground)]">
                  Перетащите сюда заказ
                </div>
              )}
              {list.map((o) => (
                <div
                  key={o.id}
                  draggable
                  onDragStart={() => setDragId(o.id)}
                  onDragEnd={() => {
                    setDragId(null);
                    setDragOverCol(null);
                  }}
                  className={cn(dragId === o.id && "opacity-50")}
                >
                  <OrderCard order={o} onEdit={onEdit} compact />
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
