import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfQuarter,
  endOfQuarter,
  startOfYear,
  endOfYear,
  eachDayOfInterval,
  eachWeekOfInterval,
  eachMonthOfInterval,
  format,
  isWithinInterval,
  parseISO,
  differenceInDays,
} from "date-fns";
import { ru } from "date-fns/locale";

export type PeriodKey = "day" | "week" | "month" | "quarter" | "year" | "custom";

export interface Range {
  start: Date;
  end: Date;
}

export function rangeForPeriod(period: PeriodKey, custom?: Range): Range {
  const now = new Date();
  switch (period) {
    case "day":
      return { start: startOfDay(now), end: endOfDay(now) };
    case "week":
      return {
        start: startOfWeek(now, { weekStartsOn: 1 }),
        end: endOfWeek(now, { weekStartsOn: 1 }),
      };
    case "month":
      return { start: startOfMonth(now), end: endOfMonth(now) };
    case "quarter":
      return { start: startOfQuarter(now), end: endOfQuarter(now) };
    case "year":
      return { start: startOfYear(now), end: endOfYear(now) };
    case "custom":
      return custom ?? { start: startOfMonth(now), end: endOfMonth(now) };
  }
}

export function isInRange(iso: string | undefined, range: Range): boolean {
  if (!iso) return false;
  try {
    const d = parseISO(iso);
    return isWithinInterval(d, range);
  } catch {
    return false;
  }
}

export type Granularity = "day" | "week" | "month";

export function pickGranularity(range: Range): Granularity {
  const days = differenceInDays(range.end, range.start);
  if (days <= 31) return "day";
  if (days <= 120) return "week";
  return "month";
}

export function bucketsForRange(range: Range, granularity: Granularity): Date[] {
  switch (granularity) {
    case "day":
      return eachDayOfInterval(range);
    case "week":
      return eachWeekOfInterval(range, { weekStartsOn: 1 });
    case "month":
      return eachMonthOfInterval(range);
  }
}

export function bucketKey(date: Date, granularity: Granularity): string {
  switch (granularity) {
    case "day":
      return format(date, "yyyy-MM-dd");
    case "week":
      return format(startOfWeek(date, { weekStartsOn: 1 }), "yyyy-MM-dd");
    case "month":
      return format(startOfMonth(date), "yyyy-MM");
  }
}

export function bucketLabel(date: Date, granularity: Granularity): string {
  switch (granularity) {
    case "day":
      return format(date, "d MMM", { locale: ru });
    case "week":
      return format(date, "d MMM", { locale: ru });
    case "month":
      return format(date, "LLL yyyy", { locale: ru });
  }
}

export function formatRange(range: Range): string {
  return `${format(range.start, "d MMM yyyy", { locale: ru })} — ${format(range.end, "d MMM yyyy", { locale: ru })}`;
}

export function todayISO(): string {
  return new Date().toISOString();
}
