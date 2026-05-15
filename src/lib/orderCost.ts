import type { Order } from "@/types";

export function orderCost(order: Pick<Order, "pricingMode" | "hours" | "rate" | "fixedPrice">): number {
  if (order.pricingMode === "hourly") {
    return (order.hours ?? 0) * (order.rate ?? 0);
  }
  return order.fixedPrice ?? 0;
}

export function orderHours(order: Pick<Order, "pricingMode" | "hours">): number {
  return order.pricingMode === "hourly" ? order.hours ?? 0 : 0;
}
