import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Plus, LayoutGrid, KanbanSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { OrderList } from "@/components/orders/OrderList";
import { OrderDialog } from "@/components/orders/OrderDialog";
import { KanbanBoard } from "@/components/orders/KanbanBoard";
import {
  OrderFilters,
  DEFAULT_ORDER_FILTERS,
  type OrderFilterState,
} from "@/components/orders/OrderFilters";
import { useFilteredOrders } from "@/hooks/useFilteredOrders";
import { useAppStore } from "@/store/useAppStore";
import type { Order } from "@/types";

type ViewMode = "grid" | "kanban";

export function OrdersPage() {
  const orders = useAppStore((s) => s.orders);
  const [filters, setFilters] = useState<OrderFilterState>(DEFAULT_ORDER_FILTERS);
  const [view, setView] = useState<ViewMode>("grid");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Order | undefined>();

  const navigate = useNavigate();
  const location = useLocation();

  const filtered = useFilteredOrders(orders, filters);

  // Deep-link: /orders?id=... → open edit dialog
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get("id");
    if (!id) return;
    const found = orders.find((o) => o.id === id);
    if (found) {
      setEditing(found);
      setDialogOpen(true);
    }
    navigate("/orders", { replace: true });
  }, [location.search, orders, navigate]);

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--muted-foreground)]">
          Найдено: {filtered.length} из {orders.length}
        </p>
        <div className="flex items-center gap-2">
          <ToggleGroup
            type="single"
            size="sm"
            value={view}
            onValueChange={(v) => v && setView(v as ViewMode)}
          >
            <ToggleGroupItem value="grid" aria-label="Сетка">
              <LayoutGrid className="size-4" />
            </ToggleGroupItem>
            <ToggleGroupItem value="kanban" aria-label="Kanban">
              <KanbanSquare className="size-4" />
            </ToggleGroupItem>
          </ToggleGroup>
          <Button onClick={openCreate}>
            <Plus className="size-4" /> Новый заказ
          </Button>
        </div>
      </div>

      <OrderFilters value={filters} onChange={setFilters} />

      {view === "grid" ? (
        <OrderList orders={filtered} onEdit={openEdit} />
      ) : (
        <KanbanBoard orders={filtered} onEdit={openEdit} />
      )}

      <OrderDialog open={dialogOpen} onOpenChange={setDialogOpen} order={editing} />
    </div>
  );
}
