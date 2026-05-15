import { OrderCard } from "./OrderCard";
import type { Order } from "@/types";

interface Props {
  orders: Order[];
  onEdit: (order: Order) => void;
}

export function OrderList({ orders, onEdit }: Props) {
  if (orders.length === 0) {
    return (
      <div className="rounded-xl border border-dashed bg-[var(--card)] p-8 text-center">
        <p className="text-sm text-[var(--muted-foreground)]">
          Здесь будут твои заказы. Нажми «Новый заказ», чтобы добавить первый.
        </p>
      </div>
    );
  }
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {orders.map((o) => (
        <OrderCard key={o.id} order={o} onEdit={onEdit} />
      ))}
    </div>
  );
}
