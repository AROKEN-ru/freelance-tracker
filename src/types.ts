export type Priority = "urgent" | "high" | "normal" | "low";

export type Status = "planned" | "in_progress" | "done" | "paid" | "cancelled";

export type PricingMode = "hourly" | "fixed";

export type CurrencyCode = "RUB" | "USD" | "EUR" | "BYN" | "KZT" | "UAH";

export type ThemeMode = "dark" | "light" | "system";

export type GoalPeriod = "month" | "quarter" | "year";

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface OrderType {
  id: string;
  label: string;
  defaultChecklist: ChecklistItem[];
}

export interface Order {
  id: string;
  title: string;
  client: string;
  description: string;
  checklist: ChecklistItem[];
  pricingMode: PricingMode;
  hours?: number;
  rate?: number;
  fixedPrice?: number;
  priority: Priority;
  typeId: string;
  tagIds: string[];
  status: Status;
  deadline?: string;
  paidAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  // Pomodoro / time tracking
  actualSeconds: number;
  timerStartedAt?: string;
  timerMode: "focus" | "short_break" | "long_break";
  pomodorosCompleted: number;
}

export interface Settings {
  currency: CurrencyCode;
  theme: ThemeMode;
  goalAmount: number;
  goalPeriod: GoalPeriod;
  taxRate: number;
  commissionRate: number;
}

export interface AppState {
  orders: Order[];
  tags: Tag[];
  orderTypes: OrderType[];
  settings: Settings;
}

export const PRIORITY_LABELS: Record<Priority, string> = {
  urgent: "Срочно",
  high: "Высокий",
  normal: "Обычный",
  low: "Низкий",
};

export const STATUS_LABELS: Record<Status, string> = {
  planned: "Запланирован",
  in_progress: "В работе",
  done: "Готово",
  paid: "Оплачен",
  cancelled: "Отменён",
};

export const CURRENCY_LABELS: Record<CurrencyCode, { symbol: string; name: string }> = {
  RUB: { symbol: "₽", name: "Российский рубль" },
  USD: { symbol: "$", name: "Доллар США" },
  EUR: { symbol: "€", name: "Евро" },
  BYN: { symbol: "Br", name: "Белорусский рубль" },
  KZT: { symbol: "₸", name: "Казахстанский тенге" },
  UAH: { symbol: "₴", name: "Украинская гривна" },
};

export const GOAL_PERIOD_LABELS: Record<GoalPeriod, string> = {
  month: "месяц",
  quarter: "квартал",
  year: "год",
};
