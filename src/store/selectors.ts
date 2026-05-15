import { parseISO, differenceInDays, isAfter } from "date-fns";
import type { Order, Status, Settings, OrderType, GoalPeriod } from "@/types";
import { orderCost, orderHours } from "@/lib/orderCost";
import {
  type Range,
  type Granularity,
  bucketsForRange,
  bucketKey,
  bucketLabel,
  isInRange,
  rangeForPeriod,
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
    if (f.client && f.client !== "all" && o.client.toLowerCase() !== f.client.toLowerCase())
      return false;
    return true;
  });
}

export interface DashboardMetrics {
  received: number;        // paid, by paidAt in range
  earned: number;          // done|paid, by completedAt in range
  pending: number;         // done (delivered but not paid)
  planned: number;         // planned + in_progress (potential pipeline)
  netReceived: number;     // received minus tax + commission
  hours: number;           // hours worked in range (by completedAt)
  effectiveHourlyRate: number;
  ordersCount: number;
}

function totalActualSeconds(o: Order): number {
  const stored = o.actualSeconds ?? 0;
  if (!o.timerStartedAt) return stored;
  return stored + Math.max(0, Math.floor((Date.now() - new Date(o.timerStartedAt).getTime()) / 1000));
}

export function effectiveHours(o: Order): number {
  if (o.pricingMode === "hourly") {
    const planned = orderHours(o);
    const actualH = totalActualSeconds(o) / 3600;
    return Math.max(planned, actualH);
  }
  return totalActualSeconds(o) / 3600;
}

export function netRate(settings: Pick<Settings, "taxRate" | "commissionRate">): number {
  const tax = Math.max(0, Math.min(100, settings.taxRate ?? 0));
  const fee = Math.max(0, Math.min(100, settings.commissionRate ?? 0));
  return Math.max(0, 1 - tax / 100) * Math.max(0, 1 - fee / 100);
}

export function calcMetrics(
  orders: Order[],
  range: Range,
  settings: Pick<Settings, "taxRate" | "commissionRate">
): DashboardMetrics {
  let received = 0;
  let earned = 0;
  let pending = 0;
  let planned = 0;
  let hours = 0;

  for (const o of orders) {
    const cost = orderCost(o);
    if (o.status === "paid" && isInRange(o.paidAt, range)) {
      received += cost;
    }
    if ((o.status === "done" || o.status === "paid") && isInRange(o.completedAt, range)) {
      earned += cost;
      hours += effectiveHours(o);
    }
    if (o.status === "done") {
      pending += cost;
    }
    if (o.status === "planned" || o.status === "in_progress") {
      planned += cost;
    }
  }

  return {
    received,
    earned,
    pending,
    planned,
    netReceived: received * netRate(settings),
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

    if (
      (o.status === "done" || o.status === "paid") &&
      isInRange(o.completedAt, range) &&
      o.completedAt
    ) {
      const key = bucketKey(parseISO(o.completedAt), granularity);
      const point = map.get(key);
      if (point) point.earned += cost;
    }
  }

  return Array.from(map.values());
}

export interface HoursByTypeRow {
  typeId: string;
  label: string;
  hours: number;
  orders: number;
  revenue: number;
}

export function hoursByType(
  orders: Order[],
  range: Range,
  types: OrderType[]
): HoursByTypeRow[] {
  const map = new Map<string, HoursByTypeRow>();
  types.forEach((t) => map.set(t.id, { typeId: t.id, label: t.label, hours: 0, orders: 0, revenue: 0 }));
  map.set("__none", { typeId: "__none", label: "Без типа", hours: 0, orders: 0, revenue: 0 });

  for (const o of orders) {
    if (!(o.status === "done" || o.status === "paid")) continue;
    if (!isInRange(o.completedAt, range)) continue;
    const key = map.has(o.typeId) ? o.typeId : "__none";
    const row = map.get(key)!;
    row.hours += effectiveHours(o);
    row.orders += 1;
    row.revenue += orderCost(o);
  }

  return Array.from(map.values()).filter((r) => r.hours > 0 || r.orders > 0).sort((a, b) => b.hours - a.hours);
}

export interface ClientStat {
  client: string;
  ordersCount: number;
  revenue: number;
  avgCheck: number;
  lastDate?: string;
}

export function bestClients(orders: Order[]): ClientStat[] {
  const map = new Map<string, ClientStat>();
  for (const o of orders) {
    const name = (o.client || "").trim();
    if (!name) continue;
    if (o.status !== "paid" && o.status !== "done") continue;
    const cost = orderCost(o);
    const cur = map.get(name) ?? { client: name, ordersCount: 0, revenue: 0, avgCheck: 0 };
    cur.ordersCount += 1;
    cur.revenue += cost;
    const candidate = o.paidAt ?? o.completedAt;
    if (candidate && (!cur.lastDate || isAfter(parseISO(candidate), parseISO(cur.lastDate)))) {
      cur.lastDate = candidate;
    }
    map.set(name, cur);
  }
  return Array.from(map.values())
    .map((c) => ({ ...c, avgCheck: c.ordersCount ? c.revenue / c.ordersCount : 0 }))
    .sort((a, b) => b.revenue - a.revenue);
}

export interface GoalProjection {
  amount: number;            // target
  period: GoalPeriod;
  range: Range;
  receivedSoFar: number;
  remaining: number;
  progressPct: number;
  daysTotal: number;
  daysPassed: number;
  daysRemaining: number;
  paceNow: number;           // avg ₽/day so far
  paceNeeded: number;        // ₽/day needed to hit goal
  hoursNeeded: number;       // remaining ÷ avgEffectiveRate
  etaDate?: Date;            // projected date of reaching goal at current pace
  status: "on_track" | "behind" | "ahead" | "achieved" | "idle";
}

export function goalProjection(
  orders: Order[],
  settings: Settings,
  effectiveRate: number
): GoalProjection {
  const today = new Date();
  const range = rangeForPeriod(settings.goalPeriod);
  let receivedSoFar = 0;
  for (const o of orders) {
    if (o.status === "paid" && isInRange(o.paidAt, range)) receivedSoFar += orderCost(o);
  }
  const daysTotal = Math.max(1, differenceInDays(range.end, range.start) + 1);
  const daysPassed = Math.max(1, Math.min(daysTotal, differenceInDays(today, range.start) + 1));
  const daysRemaining = Math.max(0, daysTotal - daysPassed);
  const remaining = Math.max(0, settings.goalAmount - receivedSoFar);
  const progressPct = settings.goalAmount > 0 ? Math.min(100, (receivedSoFar / settings.goalAmount) * 100) : 0;
  const paceNow = receivedSoFar / daysPassed;
  const paceNeeded = daysRemaining > 0 ? remaining / daysRemaining : 0;
  const hoursNeeded = effectiveRate > 0 ? remaining / effectiveRate : 0;

  let status: GoalProjection["status"];
  if (settings.goalAmount <= 0) status = "idle";
  else if (receivedSoFar >= settings.goalAmount) status = "achieved";
  else if (paceNow >= paceNeeded) status = paceNow > paceNeeded * 1.1 ? "ahead" : "on_track";
  else status = "behind";

  const etaDate =
    paceNow > 0
      ? new Date(today.getTime() + (remaining / paceNow) * 24 * 3600 * 1000)
      : undefined;

  return {
    amount: settings.goalAmount,
    period: settings.goalPeriod,
    range,
    receivedSoFar,
    remaining,
    progressPct,
    daysTotal,
    daysPassed,
    daysRemaining,
    paceNow,
    paceNeeded,
    hoursNeeded,
    etaDate,
    status,
  };
}
