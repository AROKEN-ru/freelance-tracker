import { useRef, useState } from "react";
import {
  Download,
  Plus,
  Trash2,
  Upload,
  AlertTriangle,
  ListChecks,
  Sparkles,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { ChecklistEditor } from "@/components/orders/ChecklistEditor";
import { useAppStore } from "@/store/useAppStore";
import {
  CURRENCY_LABELS,
  GOAL_PERIOD_LABELS,
  type CurrencyCode,
  type GoalPeriod,
  type OrderType,
  type ChecklistItem,
} from "@/types";
import { uid } from "@/lib/utils";

const COLOR_PRESETS = [
  "#3b82f6", "#a855f7", "#06b6d4", "#22c55e",
  "#ef4444", "#f97316", "#84cc16", "#eab308",
  "#ec4899", "#14b8a6", "#8b5cf6", "#f43f5e",
];

export function SettingsPage() {
  const settings = useAppStore((s) => s.settings);
  const tags = useAppStore((s) => s.tags);
  const types = useAppStore((s) => s.orderTypes);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const addTag = useAppStore((s) => s.addTag);
  const updateTag = useAppStore((s) => s.updateTag);
  const removeTag = useAppStore((s) => s.removeTag);
  const addOrderType = useAppStore((s) => s.addOrderType);
  const updateOrderType = useAppStore((s) => s.updateOrderType);
  const removeOrderType = useAppStore((s) => s.removeOrderType);
  const setTypeChecklist = useAppStore((s) => s.setTypeChecklist);
  const resetAll = useAppStore((s) => s.resetAll);
  const importState = useAppStore((s) => s.importState);
  const loadDemo = useAppStore((s) => s.loadDemo);

  const [newTag, setNewTag] = useState("");
  const [newTagColor, setNewTagColor] = useState(COLOR_PRESETS[0]);
  const [newType, setNewType] = useState("");
  const [editingType, setEditingType] = useState<OrderType | null>(null);
  const [draftChecklist, setDraftChecklist] = useState<ChecklistItem[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);

  const openTypeTemplate = (t: OrderType) => {
    setEditingType(t);
    setDraftChecklist(t.defaultChecklist.map((c) => ({ ...c, id: c.id || uid(), done: false })));
  };

  const saveTypeTemplate = () => {
    if (!editingType) return;
    setTypeChecklist(
      editingType.id,
      draftChecklist
        .filter((c) => c.text.trim())
        .map((c) => ({ id: c.id || uid(), text: c.text, done: false }))
    );
    setEditingType(null);
  };

  const handleExport = () => {
    const state = useAppStore.getState();
    const payload = {
      orders: state.orders,
      tags: state.tags,
      orderTypes: state.orderTypes,
      settings: state.settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `freelance-calc-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        importState(data);
      } catch {
        alert("Не удалось распарсить файл");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Основные</CardTitle>
          <CardDescription>Валюта применяется ко всем суммам в приложении.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:max-w-md">
          <div className="grid gap-1.5">
            <Label>Валюта</Label>
            <Select
              value={settings.currency}
              onValueChange={(v) => updateSettings({ currency: v as CurrencyCode })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(CURRENCY_LABELS) as CurrencyCode[]).map((c) => (
                  <SelectItem key={c} value={c}>
                    {CURRENCY_LABELS[c].symbol} {c} — {CURRENCY_LABELS[c].name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Цель дохода</CardTitle>
          <CardDescription>
            На дашборде появится прогресс к цели и рекомендации по достижению.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 sm:max-w-2xl">
          <div className="grid gap-1.5">
            <Label htmlFor="goal-amount">Сумма цели</Label>
            <Input
              id="goal-amount"
              type="number"
              inputMode="decimal"
              min={0}
              value={settings.goalAmount || ""}
              placeholder="0"
              onChange={(e) =>
                updateSettings({ goalAmount: e.target.value === "" ? 0 : Number(e.target.value) })
              }
            />
          </div>
          <div className="grid gap-1.5">
            <Label>Период цели</Label>
            <Select
              value={settings.goalPeriod}
              onValueChange={(v) => updateSettings({ goalPeriod: v as GoalPeriod })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(GOAL_PERIOD_LABELS) as GoalPeriod[]).map((p) => (
                  <SelectItem key={p} value={p}>
                    Каждый {GOAL_PERIOD_LABELS[p]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Налог и комиссии</CardTitle>
          <CardDescription>
            Используется для расчёта «чистыми» на дашборде. Указывайте проценты от валовой суммы.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 sm:max-w-2xl">
          <div className="grid gap-1.5">
            <Label htmlFor="tax-rate">Налог, %</Label>
            <Input
              id="tax-rate"
              type="number"
              inputMode="decimal"
              min={0}
              max={100}
              step={0.5}
              value={settings.taxRate || ""}
              placeholder="0"
              onChange={(e) =>
                updateSettings({ taxRate: e.target.value === "" ? 0 : Number(e.target.value) })
              }
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="commission-rate">Комиссия платёжной системы, %</Label>
            <Input
              id="commission-rate"
              type="number"
              inputMode="decimal"
              min={0}
              max={100}
              step={0.5}
              value={settings.commissionRate || ""}
              placeholder="0"
              onChange={(e) =>
                updateSettings({
                  commissionRate: e.target.value === "" ? 0 : Number(e.target.value),
                })
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Типы заказов</CardTitle>
          <CardDescription>
            Шаблоны типов работ. Для каждого можно задать чек-лист — он подставится в новый заказ.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            {types.map((t) => (
              <div
                key={t.id}
                className="flex items-center gap-2 rounded-md border bg-[var(--secondary)] px-2 py-1"
              >
                <Input
                  value={t.label}
                  className="h-8 border-none bg-transparent px-1 text-sm focus-visible:ring-0"
                  onChange={(e) => updateOrderType(t.id, { label: e.target.value })}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 gap-1 text-xs"
                  onClick={() => openTypeTemplate(t)}
                >
                  <ListChecks className="size-3.5" />
                  Шаблон ({t.defaultChecklist.length})
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  onClick={() => removeOrderType(t.id)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Input
              value={newType}
              placeholder="Новый тип…"
              onChange={(e) => setNewType(e.target.value)}
              className="max-w-xs"
            />
            <Button
              size="sm"
              onClick={() => {
                if (!newType.trim()) return;
                addOrderType(newType.trim());
                setNewType("");
              }}
            >
              <Plus className="size-4" /> Добавить
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Теги</CardTitle>
          <CardDescription>
            Как в Notion — добавляй любые теги к заказам, выбирай цвет.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <div
                key={t.id}
                className="flex items-center gap-1 rounded-md border px-2 py-1"
                style={{ background: `${t.color}1f`, borderColor: `${t.color}55` }}
              >
                <span className="size-2.5 rounded-full" style={{ background: t.color }} />
                <Input
                  value={t.name}
                  className="h-7 w-32 border-none bg-transparent px-1 text-xs focus-visible:ring-0"
                  onChange={(e) => updateTag(t.id, { name: e.target.value })}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-6"
                  onClick={() => removeTag(t.id)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>
          <Separator />
          <div className="flex flex-wrap items-center gap-2">
            <Input
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="Новый тег…"
              className="max-w-xs"
            />
            <div className="flex items-center gap-1">
              {COLOR_PRESETS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setNewTagColor(c)}
                  className="size-5 rounded-full"
                  style={{
                    background: c,
                    outline: newTagColor === c ? `2px solid ${c}` : "none",
                    outlineOffset: 2,
                  }}
                />
              ))}
            </div>
            <Button
              size="sm"
              onClick={() => {
                if (!newTag.trim()) return;
                addTag(newTag.trim(), newTagColor);
                setNewTag("");
              }}
            >
              <Plus className="size-4" /> Добавить
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Данные</CardTitle>
          <CardDescription>
            Все данные хранятся в localStorage этого браузера. Делай экспорт, чтобы перенести.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="size-4" /> Экспорт JSON
          </Button>
          <Button variant="outline" onClick={() => fileInput.current?.click()}>
            <Upload className="size-4" /> Импорт JSON
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              if (
                confirm(
                  "Загрузить 15 демо-заказов и установить цель 250 000 ₽ / месяц? Текущие заказы будут заменены."
                )
              )
                loadDemo();
            }}
          >
            <Sparkles className="size-4" /> Загрузить демо
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImport}
          />
          <Button
            variant="destructive"
            onClick={() => {
              if (confirm("Удалить все заказы и сбросить настройки?")) resetAll();
            }}
          >
            <AlertTriangle className="size-4" /> Сбросить всё
          </Button>
        </CardContent>
      </Card>

      <Dialog open={Boolean(editingType)} onOpenChange={(o) => !o && setEditingType(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Шаблон чек-листа</DialogTitle>
            <DialogDescription>
              Эти пункты автоматически подставятся при создании заказа типа «{editingType?.label}».
            </DialogDescription>
          </DialogHeader>
          <ChecklistEditor items={draftChecklist} onChange={setDraftChecklist} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingType(null)}>
              Отмена
            </Button>
            <Button onClick={saveTypeTemplate}>Сохранить</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
