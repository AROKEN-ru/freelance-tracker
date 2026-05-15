import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Wallet,
  TrendingUp,
  Clock,
  HandCoins,
  Calendar as CalendarIcon,
  Hourglass,
  Percent,
  ChevronRight,
} from "lucide-react";
import { format, parseISO, differenceInCalendarDays } from "date-fns";
import { ru } from "date-fns/locale";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/dashboard/StatCard";
import { PeriodSwitcher } from "@/components/dashboard/PeriodSwitcher";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { GoalCard } from "@/components/dashboard/GoalCard";
import { HoursByTypeChart } from "@/components/dashboard/HoursByTypeChart";
import { BestClientsCard } from "@/components/dashboard/BestClientsCard";
import {
  FiltersBar,
  DEFAULT_DASHBOARD_FILTERS,
  type DashboardFilters,
} from "@/components/dashboard/FiltersBar";
import { useAppStore } from "@/store/useAppStore";
import {
  applyDashboardFilters,
  calcMetrics,
  calcSeries,
  hoursByType,
  bestClients,
  goalProjection,
  netRate,
} from "@/store/selectors";
import { formatMoney } from "@/lib/money";
import {
  rangeForPeriod,
  pickGranularity,
  formatRange,
  type PeriodKey,
  type Range,
} from "@/lib/periods";
import { startOfMonth, endOfMonth } from "date-fns";
import { cn } from "@/lib/utils";
import { STATUS_LABELS } from "@/types";

export function DashboardPage() {
  const orders = useAppStore((s) => s.orders);
  const settings = useAppStore((s) => s.settings);
  const types = useAppStore((s) => s.orderTypes);
  const currency = settings.currency;

  const [period, setPeriod] = useState<PeriodKey>("month");
  const [customRange, setCustomRange] = useState<Range>(() => ({
    start: startOfMonth(new Date()),
    end: endOfMonth(new Date()),
  }));
  const [filters, setFilters] = useState<DashboardFilters>(DEFAULT_DASHBOARD_FILTERS);

  const range = useMemo(() => rangeForPeriod(period, customRange), [period, customRange]);

  const filteredOrders = useMemo(
    () => applyDashboardFilters(orders, filters),
    [orders, filters]
  );

  const metrics = useMemo(
    () => calcMetrics(filteredOrders, range, settings),
    [filteredOrders, range, settings]
  );
  const granularity = useMemo(() => pickGranularity(range), [range]);
  const series = useMemo(
    () => calcSeries(filteredOrders, range, granularity),
    [filteredOrders, range, granularity]
  );
  const hoursRows = useMemo(
    () => hoursByType(filteredOrders, range, types),
    [filteredOrders, range, types]
  );
  const clientStats = useMemo(() => bestClients(filteredOrders), [filteredOrders]);
  const goal = useMemo(
    () => goalProjection(filteredOrders, settings, metrics.effectiveHourlyRate),
    [filteredOrders, settings, metrics.effectiveHourlyRate]
  );

  const clients = useMemo(() => {
    const set = new Set<string>();
    orders.forEach((o) => o.client && set.add(o.client));
    return Array.from(set).sort();
  }, [orders]);

  const upcoming = useMemo(() => {
    const now = new Date();
    return orders
      .filter((o) => o.deadline && o.status !== "paid" && o.status !== "cancelled")
      .map((o) => ({ o, days: differenceInCalendarDays(parseISO(o.deadline!), now) }))
      .sort((a, b) => a.days - b.days)
      .slice(0, 5);
  }, [orders]);

  const netPct = (1 - netRate(settings)) * 100;

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--muted-foreground)]">{formatRange(range)}</p>
        <PeriodSwitcher
          value={period}
          onChange={setPeriod}
          customRange={customRange}
          onCustomChange={setCustomRange}
        />
      </div>

      <FiltersBar value={filters} onChange={setFilters} clients={clients} />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard
          label="Получено"
          value={formatMoney(metrics.received, currency)}
          hint="Оплаченные заказы по дате оплаты"
          icon={<Wallet className="size-4" />}
          accent="success"
        />
        <StatCard
          label="Чистыми"
          value={formatMoney(metrics.netReceived, currency)}
          hint={
            netPct > 0
              ? `За вычетом ${netPct.toFixed(0)}% (налог + комиссия)`
              : "Без вычетов (см. Настройки)"
          }
          icon={<Percent className="size-4" />}
          accent="primary"
        />
        <StatCard
          label="Заработано"
          value={formatMoney(metrics.earned, currency)}
          hint="Сданные и оплаченные по дате сдачи"
          icon={<TrendingUp className="size-4" />}
          accent="primary"
        />
        <StatCard
          label="Ожидается"
          value={formatMoney(metrics.pending, currency)}
          hint="Сдано, ещё не оплачено"
          icon={<HandCoins className="size-4" />}
          accent="warning"
        />
        <StatCard
          label="В пайплайне"
          value={formatMoney(metrics.planned, currency)}
          hint="Запланировано + В работе"
          icon={<Hourglass className="size-4" />}
          accent="default"
        />
        <StatCard
          label="Часы / средняя ставка"
          value={`${metrics.hours.toFixed(1)} ч`}
          hint={
            metrics.effectiveHourlyRate > 0
              ? `≈ ${formatMoney(metrics.effectiveHourlyRate, currency)} / час`
              : "недостаточно данных"
          }
          icon={<Clock className="size-4" />}
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <GoalCard proj={goal} currency={currency} effectiveRate={metrics.effectiveHourlyRate} />
        </div>
        <BestClientsCard rows={clientStats} currency={currency} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Динамика дохода</CardTitle>
        </CardHeader>
        <CardContent className="pl-0 pr-2">
          <RevenueChart data={series} currency={currency} />
        </CardContent>
      </Card>

      <HoursByTypeChart rows={hoursRows} />

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">Ближайшие дедлайны</CardTitle>
          <Badge variant="outline">{upcoming.length}</Badge>
        </CardHeader>
        <CardContent>
          {upcoming.length === 0 ? (
            <p className="text-sm text-[var(--muted-foreground)]">
              Заказов с дедлайнами не найдено.
            </p>
          ) : (
            <ul className="flex flex-col divide-y">
              {upcoming.map(({ o, days }) => {
                const overdue = days < 0;
                return (
                  <li key={o.id}>
                    <Link
                      to={`/orders?id=${o.id}`}
                      className="-mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-2 text-sm transition-colors hover:bg-[var(--accent)]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium">{o.title || "Без названия"}</div>
                        <div className="truncate text-xs text-[var(--muted-foreground)]">
                          {o.client || "—"} · {STATUS_LABELS[o.status]}
                        </div>
                      </div>
                      <div
                        className={cn(
                          "flex items-center gap-1.5 text-xs",
                          overdue ? "text-[var(--destructive)]" : "text-[var(--muted-foreground)]"
                        )}
                      >
                        <CalendarIcon className="size-3.5" />
                        {format(parseISO(o.deadline!), "d MMM", { locale: ru })}
                        <span>
                          {overdue
                            ? `просрочка ${Math.abs(days)} дн.`
                            : days === 0
                            ? "сегодня"
                            : `через ${days} дн.`}
                        </span>
                        <ChevronRight className="size-3.5 opacity-60" />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      {orders.length === 0 && (
        <Card className="border-dashed bg-transparent shadow-none">
          <CardContent className="flex flex-col items-center gap-2 p-8 text-center">
            <p className="text-sm text-[var(--muted-foreground)]">
              Добавь первый заказ — и цифры на дашборде оживут.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
