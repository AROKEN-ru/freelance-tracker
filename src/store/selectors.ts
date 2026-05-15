import { parseISO } from "date-fns";
import type { Order, Status } from "@/types";
import { orderCost, orderHours } from "@/lib/orderCost";
import {
  type Range,
  type Granularity,
  bucketsForRange,
  bucketKey,
  bucketLabel,
  isInRange,
} from "@/lib/periods";

interface OrderFilterPredicate {
  client?: string | null;
  status?: Status | "all";
  typeId?: string | "all";
  tagId?: string | "all";
}

export function applyDashboardFilters(orders: Order[], f: OrderFilterPredicate): Order[] {
  return orders.filter((o) => {
    if (f.status && f.status !== "all" && o.status !== f.status) return false;
    if (f.typeId && f.typeId !== "all" && o.typeId !== f.typeId) return false;
    if (f.tagId && f.tagId !== "all" && !o.tagIds.includes(f.tagId)) return false;
    if (f.client && f.client !== "all" && o.client.toLowerCase() !== f.client.toLowerCase()) return false;
    return true;
  });
}

export interface DashboardMetrics {
  received: number;
  earned: number;
  pending: number;
  hours: number;
  effectiveHourlyRate: number;
  ordersCount: number;
}

export function calcMetrics(orders: Order[], range: Range): DashboardMetrics {
  let received = 0;
  let earned = 0;
  let pending = 0;
  let hours = 0;

  for (const o of orders) {
    const cost = orderCost(o);
    if (o.status === "paid" && isInRange(o.paidAt, range)) {
      received += cost;
    }
    if ((o.status === "done" || o.status === "paid") && isInRange(o.completedAt, range)) {
      earned += cost;
      hours += orderHours(o);
    }
    if (o.status === "done") {
      pending += cost;
    }
  }

  return {
    received,
    earned,
    pending,
    hours,
    effectiveHourlyRate: hours > 0 ? earned / hours : 0,
    ordersCount: orders.length,
  };
}

export interface SeriesPoint {
  key: string;
  label: string;
  received: number;
  earned: number;
}

export function calcSeries(
  orders: Order[],
  range: Range,
  granularity: Granularity
): SeriesPoint[] {
  const buckets = bucketsForRange(range, granularity);
  const map = new Map<string, SeriesPoint>();
  for (const b of buckets) {
    const key = bucketKey(b, granularity);
    map.set(key, { key, label: bucketLabel(b, granularity), received: 0, earned: 0 });
  }

  for (const o of orders) {
    const cost = orderCost(o);

    if (o.status === "paid" && isInRange(o.paidAt, range) && o.paidAt) {
      const key = bucketKey(parseISO(o.paidAt), granularity);
      const point = map.get(key);
      if (point) point.received += cost;
    }

    if ((o.status === "done" || o.status === "paid") && isInRange(o.completedAt, range) && o.completedAt) {
      const key = bucketKey(parseISO(o.completedAt), granularity);
      const point = map.get(key);
      if (point) point.earned += cost;
    }
  }

  return Array.from(map.values());
}
