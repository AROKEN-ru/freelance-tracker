import { useMemo } from "react";
import { parseISO, compareAsc } from "date-fns";
import type { Order } from "@/types";
import { orderCost } from "@/lib/orderCost";
import { PRIORITY_ORDER } from "@/store/useAppStore";
import type { OrderFilterState } from "@/components/orders/OrderFilters";

export function useFilteredOrders(orders: Order[], filters: OrderFilterState): Order[] {
  return useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    let result = orders.filter((o) => {
      if (filters.status !== "all" && o.status !== filters.status) return false;
      if (filters.priority !== "all" && o.priority !== filters.priority) return false;
      if (filters.typeId !== "all" && o.typeId !== filters.typeId) return false;
      if (filters.tagId !== "all" && !o.tagIds.includes(filters.tagId)) return false;
      if (q) {
        const hay = `${o.title} ${o.client} ${o.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    result = [...result].sort((a, b) => {
      switch (filters.sort) {
        case "priority":
          return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
        case "deadline":
          if (!a.deadline && !b.deadline) return 0;
          if (!a.deadline) return 1;
          if (!b.deadline) return -1;
          return compareAsc(parseISO(a.deadline), parseISO(b.deadline));
        case "cost":
          return orderCost(b) - orderCost(a);
        case "createdAt":
        default:
          return compareAsc(parseISO(b.createdAt), parseISO(a.createdAt));
      }
    });

    return result;
  }, [orders, filters]);
}
