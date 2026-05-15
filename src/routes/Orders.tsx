import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OrderList } from "@/components/orders/OrderList";
import { OrderDialog } from "@/components/orders/OrderDialog";
import {
  OrderFilters,
  DEFAULT_ORDER_FILTERS,
  type OrderFilterState,
} from "@/components/orders/OrderFilters";
import { useFilteredOrders } from "@/hooks/useFilteredOrders";
import { useAppStore } from "@/store/useAppStore";
import type { Order } from "@/types";

export function OrdersPage() {
  const orders = useAppStore((s) => s.orders);
  const [filters, setFilters] = useState<OrderFilterState>(DEFAULT_ORDER_FILTERS);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Order | undefined>();

  const filtered = useFilteredOrders(orders, filters);

  const openCreate = () => {
    setEditing(undefined);
    setDialogOpen(true);
  };

  const openEdit = (order: Order) => {
    setEditing(order);
    setDialogOpen(true);
  };

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--muted-foreground)]">
            Найдено: {filtered.length} из {orders.length}
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" /> Новый заказ
        </Button>
      </div>

      <OrderFilters value={filters} onChange={setFilters} />

      <OrderList orders={filtered} onEdit={openEdit} />

      <OrderDialog open={dialogOpen} onOpenChange={setDialogOpen} order={editing} />
    </div>
  );
}
