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
} from "@/types";
import { uid } from "@/lib/utils";

interface Actions {
  addOrder: (input: Omit<Order, "id" | "createdAt" | "updatedAt">) => string;
  updateOrder: (id: string, patch: Partial<Order>) => void;
  removeOrder: (id: string) => void;
  duplicateOrder: (id: string) => void;
  setOrderStatus: (id: string, status: Status) => void;
  toggleChecklistItem: (orderId: string, itemId: string) => void;

  addTag: (name: string, color: string) => Tag;
  updateTag: (id: string, patch: Partial<Tag>) => void;
  removeTag: (id: string) => void;

  addOrderType: (label: string) => OrderType;
  updateOrderType: (id: string, label: string) => void;
  removeOrderType: (id: string) => void;

  updateSettings: (patch: Partial<Settings>) => void;
  resetAll: () => void;
  importState: (state: AppState) => void;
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
  { id: uid(), label: "Создание сайта" },
  { id: uid(), label: "Доработки сайта" },
  { id: uid(), label: "Консультация / аудит" },
  { id: uid(), label: "Настройки сайта" },
];

const DEFAULT_SETTINGS: Settings = {
  currency: "RUB",
  theme: "dark",
};

const initialState: AppState = {
  orders: [],
  tags: DEFAULT_TAGS,
  orderTypes: DEFAULT_TYPES,
  settings: DEFAULT_SETTINGS,
};

export const useAppStore = create<AppState & Actions>()(
  persist(
    (set, get) => ({
      ...initialState,

      addOrder: (input) => {
        const now = new Date().toISOString();
        const order: Order = {
          ...input,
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
        const t: OrderType = { id: uid(), label: label.trim() };
        set((s) => ({ orderTypes: [...s.orderTypes, t] }));
        return t;
      },

      updateOrderType: (id, label) => {
        set((s) => ({
          orderTypes: s.orderTypes.map((t) => (t.id === id ? { ...t, label } : t)),
        }));
      },

      removeOrderType: (id) => {
        set((s) => ({
          orderTypes: s.orderTypes.filter((t) => t.id !== id),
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

      importState: (state) => {
        set({
          orders: state.orders ?? [],
          tags: state.tags ?? DEFAULT_TAGS,
          orderTypes: state.orderTypes ?? DEFAULT_TYPES,
          settings: { ...DEFAULT_SETTINGS, ...(state.settings ?? {}) },
        });
      },
    }),
    {
      name: "freelance-calc:v1",
      version: 1,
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
