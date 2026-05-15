import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AppState,
  Order,
  Tag,
  OrderType,
  Settings,
  Status,
  Priority,
  ChecklistItem,
} from "@/types";
import { uid } from "@/lib/utils";
import { POMODORO_SECONDS, nextMode, type TimerMode } from "@/lib/pomodoro";

interface Actions {
  addOrder: (input: Omit<Order, "id" | "createdAt" | "updatedAt" | "actualSeconds">) => string;
  updateOrder: (id: string, patch: Partial<Order>) => void;
  removeOrder: (id: string) => void;
  duplicateOrder: (id: string) => void;
  setOrderStatus: (id: string, status: Status) => void;
  toggleChecklistItem: (orderId: string, itemId: string) => void;

  // Pomodoro
  startTimer: (orderId: string) => void;
  pauseTimer: (orderId: string) => void;
  resetTimer: (orderId: string) => void;
  completePomodoro: (orderId: string) => void;
  skipBlock: (orderId: string) => void;

  addTag: (name: string, color: string) => Tag;
  updateTag: (id: string, patch: Partial<Tag>) => void;
  removeTag: (id: string) => void;

  addOrderType: (label: string) => OrderType;
  updateOrderType: (id: string, patch: Partial<OrderType>) => void;
  removeOrderType: (id: string) => void;
  setTypeChecklist: (typeId: string, items: ChecklistItem[]) => void;

  updateSettings: (patch: Partial<Settings>) => void;
  resetAll: () => void;
  importState: (state: AppState) => void;
  loadDemo: () => void;
}

const DEFAULT_TAGS: Tag[] = [
  { id: uid(), name: "wordpress", color: "#3b82f6" },
  { id: uid(), name: "верстка", color: "#a855f7" },
  { id: uid(), name: "react", color: "#06b6d4" },
  { id: uid(), name: "vue", color: "#22c55e" },
  { id: uid(), name: "laravel", color: "#ef4444" },
  { id: uid(), name: "modx", color: "#f97316" },
  { id: uid(), name: "opencart", color: "#84cc16" },
  { id: uid(), name: "аудит", color: "#eab308" },
];

const DEFAULT_TYPES: OrderType[] = [
  { id: uid(), label: "Создание сайта", defaultChecklist: [] },
  { id: uid(), label: "Доработки сайта", defaultChecklist: [] },
  { id: uid(), label: "Консультация / аудит", defaultChecklist: [] },
  { id: uid(), label: "Настройки сайта", defaultChecklist: [] },
];

const DEFAULT_SETTINGS: Settings = {
  currency: "RUB",
  theme: "dark",
  goalAmount: 0,
  goalPeriod: "month",
  taxRate: 0,
  commissionRate: 0,
};

const initialState: AppState = {
  orders: [],
  tags: DEFAULT_TAGS,
  orderTypes: DEFAULT_TYPES,
  settings: DEFAULT_SETTINGS,
};

function normalizeOrder(o: Partial<Order>): Order {
  return {
    id: o.id ?? uid(),
    title: o.title ?? "",
    client: o.client ?? "",
    description: o.description ?? "",
    checklist: o.checklist ?? [],
    pricingMode: o.pricingMode ?? "hourly",
    hours: o.hours,
    rate: o.rate,
    fixedPrice: o.fixedPrice,
    priority: o.priority ?? "normal",
    typeId: o.typeId ?? "",
    tagIds: o.tagIds ?? [],
    status: o.status ?? "planned",
    deadline: o.deadline,
    paidAt: o.paidAt,
    completedAt: o.completedAt,
    createdAt: o.createdAt ?? new Date().toISOString(),
    updatedAt: o.updatedAt ?? new Date().toISOString(),
    actualSeconds: o.actualSeconds ?? 0,
    timerStartedAt: o.timerStartedAt,
    timerMode: (o.timerMode as TimerMode) ?? "focus",
    pomodorosCompleted: o.pomodorosCompleted ?? 0,
  };
}

export const useAppStore = create<AppState & Actions>()(
  persist(
    (set, get) => ({
      ...initialState,

      addOrder: (input) => {
        const now = new Date().toISOString();
        const tpl = get().orderTypes.find((t) => t.id === input.typeId);
        const seedChecklist =
          input.checklist.length === 0 && tpl && tpl.defaultChecklist.length > 0
            ? tpl.defaultChecklist.map((c) => ({ ...c, id: uid(), done: false }))
            : input.checklist.map((c) => ({ ...c, id: c.id || uid() }));
        const order: Order = {
          ...input,
          checklist: seedChecklist,
          actualSeconds: 0,
          id: uid(),
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ orders: [order, ...s.orders] }));
        return order.id;
      },

      updateOrder: (id, patch) => {
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === id ? { ...o, ...patch, updatedAt: new Date().toISOString() } : o
          ),
        }));
      },

      removeOrder: (id) => {
        set((s) => ({ orders: s.orders.filter((o) => o.id !== id) }));
      },

      duplicateOrder: (id) => {
        const src = get().orders.find((o) => o.id === id);
        if (!src) return;
        const now = new Date().toISOString();
        const copy: Order = {
          ...src,
          id: uid(),
          title: `${src.title} (копия)`,
          status: "planned",
          completedAt: undefined,
          paidAt: undefined,
          actualSeconds: 0,
          timerStartedAt: undefined,
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ orders: [copy, ...s.orders] }));
      },

      setOrderStatus: (id, status) => {
        const now = new Date().toISOString();
        set((s) => ({
          orders: s.orders.map((o) => {
            if (o.id !== id) return o;
            const patch: Partial<Order> = { status, updatedAt: now };
            if ((status === "done" || status === "paid") && !o.completedAt) {
              patch.completedAt = now;
            }
            if (status === "paid" && !o.paidAt) {
              patch.paidAt = now;
            }
            return { ...o, ...patch };
          }),
        }));
      },

      toggleChecklistItem: (orderId, itemId) => {
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  checklist: o.checklist.map((c) =>
                    c.id === itemId ? { ...c, done: !c.done } : c
                  ),
                  updatedAt: new Date().toISOString(),
                }
              : o
          ),
        }));
      },

      startTimer: (orderId) => {
        const now = new Date().toISOString();
        // Pause timers on other orders so only one runs at a time
        set((s) => ({
          orders: s.orders.map((o) => {
            if (o.id === orderId) {
              return o.timerStartedAt ? o : { ...o, timerStartedAt: now, updatedAt: now };
            }
            if (o.timerStartedAt) {
              const started = new Date(o.timerStartedAt).getTime();
              const elapsed = Math.max(0, Math.floor((Date.now() - started) / 1000));
              const credit = o.timerMode === "focus" ? elapsed : 0;
              return {
                ...o,
                actualSeconds: o.actualSeconds + credit,
                timerStartedAt: undefined,
                updatedAt: now,
              };
            }
            return o;
          }),
        }));
      },

      pauseTimer: (orderId) => {
        set((s) => ({
          orders: s.orders.map((o) => {
            if (o.id !== orderId || !o.timerStartedAt) return o;
            const started = new Date(o.timerStartedAt).getTime();
            const elapsed = Math.max(0, Math.floor((Date.now() - started) / 1000));
            // Only credit focus time toward actualSeconds; break time is free
            const credit = o.timerMode === "focus" ? elapsed : 0;
            return {
              ...o,
              actualSeconds: o.actualSeconds + credit,
              timerStartedAt: undefined,
              updatedAt: new Date().toISOString(),
            };
          }),
        }));
      },

      completePomodoro: (orderId) => {
        set((s) => ({
          orders: s.orders.map((o) => {
            if (o.id !== orderId) return o;
            const isFocus = o.timerMode === "focus";
            const nextCompleted = isFocus ? o.pomodorosCompleted + 1 : o.pomodorosCompleted;
            const credit = isFocus ? POMODORO_SECONDS.focus : 0;
            return {
              ...o,
              actualSeconds: o.actualSeconds + credit,
              pomodorosCompleted: nextCompleted,
              timerMode: nextMode(o.timerMode, nextCompleted),
              timerStartedAt: undefined,
              updatedAt: new Date().toISOString(),
            };
          }),
        }));
      },

      skipBlock: (orderId) => {
        set((s) => ({
          orders: s.orders.map((o) => {
            if (o.id !== orderId) return o;
            return {
              ...o,
              timerMode: nextMode(o.timerMode, o.pomodorosCompleted),
              timerStartedAt: undefined,
              updatedAt: new Date().toISOString(),
            };
          }),
        }));
      },

      resetTimer: (orderId) => {
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  actualSeconds: 0,
                  timerStartedAt: undefined,
                  timerMode: "focus",
                  pomodorosCompleted: 0,
                  updatedAt: new Date().toISOString(),
                }
              : o
          ),
        }));
      },

      addTag: (name, color) => {
        const tag: Tag = { id: uid(), name: name.trim(), color };
        set((s) => ({ tags: [...s.tags, tag] }));
        return tag;
      },

      updateTag: (id, patch) => {
        set((s) => ({
          tags: s.tags.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        }));
      },

      removeTag: (id) => {
        set((s) => ({
          tags: s.tags.filter((t) => t.id !== id),
          orders: s.orders.map((o) => ({
            ...o,
            tagIds: o.tagIds.filter((tid) => tid !== id),
          })),
        }));
      },

      addOrderType: (label) => {
        const t: OrderType = { id: uid(), label: label.trim(), defaultChecklist: [] };
        set((s) => ({ orderTypes: [...s.orderTypes, t] }));
        return t;
      },

      updateOrderType: (id, patch) => {
        set((s) => ({
          orderTypes: s.orderTypes.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        }));
      },

      removeOrderType: (id) => {
        set((s) => ({
          orderTypes: s.orderTypes.filter((t) => t.id !== id),
        }));
      },

      setTypeChecklist: (typeId, items) => {
        set((s) => ({
          orderTypes: s.orderTypes.map((t) =>
            t.id === typeId ? { ...t, defaultChecklist: items } : t
          ),
        }));
      },

      updateSettings: (patch) => {
        set((s) => ({ settings: { ...s.settings, ...patch } }));
      },

      resetAll: () => {
        set({
          orders: [],
          tags: DEFAULT_TAGS,
          orderTypes: DEFAULT_TYPES,
          settings: DEFAULT_SETTINGS,
        });
      },

      loadDemo: () => {
        const current = get();
        // Lazy import to avoid circular deps at module init
        import("@/lib/demoData").then(({ buildDemoData }) => {
          const { orders, settingsPatch } = buildDemoData(current);
          set((s) => ({
            orders,
            settings: { ...s.settings, ...settingsPatch },
          }));
        });
      },

      importState: (state) => {
        set({
          orders: (state.orders ?? []).map(normalizeOrder),
          tags: state.tags ?? DEFAULT_TAGS,
          orderTypes: (state.orderTypes ?? DEFAULT_TYPES).map((t) => ({
            ...t,
            defaultChecklist: t.defaultChecklist ?? [],
          })),
          settings: { ...DEFAULT_SETTINGS, ...(state.settings ?? {}) },
        });
      },
    }),
    {
      name: "freelance-calc:v1",
      version: 3,
      migrate: (persisted, version) => {
        const p = persisted as Partial<AppState>;
        if (version < 3 && p) {
          return {
            orders: (p.orders ?? []).map(normalizeOrder),
            tags: p.tags ?? DEFAULT_TAGS,
            orderTypes: (p.orderTypes ?? DEFAULT_TYPES).map((t) => ({
              ...t,
              defaultChecklist: t.defaultChecklist ?? [],
            })),
            settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) },
          };
        }
        return persisted as AppState;
      },
      partialize: (state) => ({
        orders: state.orders,
        tags: state.tags,
        orderTypes: state.orderTypes,
        settings: state.settings,
      }),
    }
  )
);

export const PRIORITY_ORDER: Record<Priority, number> = {
  urgent: 0,
  high: 1,
  normal: 2,
  low: 3,
};
