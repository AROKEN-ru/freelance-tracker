import { format, parseISO } from "date-fns";
import { ru } from "date-fns/locale";
import { Crown } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatMoney } from "@/lib/money";
import type { ClientStat } from "@/store/selectors";
import type { CurrencyCode } from "@/types";

interface Props {
  rows: ClientStat[];
  currency: CurrencyCode;
}

export function BestClientsCard({ rows, currency }: Props) {
  const top = rows.slice(0, 5);

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">Лучшие клиенты</CardTitle>
        <Badge variant="outline">{rows.length}</Badge>
      </CardHeader>
      <CardContent>
        {top.length === 0 ? (
          <p className="text-sm text-[var(--muted-foreground)]">
            Нет завершённых заказов. Сдай первый — и здесь появится рейтинг.
          </p>
        ) : (
          <ul className="flex flex-col divide-y">
            {top.map((c, idx) => (
              <li key={c.client} className="flex items-center justify-between gap-3 py-2">
                <div className="flex min-w-0 items-center gap-2">
                  {idx === 0 && <Crown className="size-4 shrink-0 text-[var(--warning)]" />}
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{c.client}</div>
                    <div className="text-xs text-[var(--muted-foreground)]">
                      {c.ordersCount} заказ{c.ordersCount === 1 ? "" : c.ordersCount < 5 ? "а" : "ов"} · средний{" "}
                      {formatMoney(c.avgCheck, currency)}
                      {c.lastDate && (
                        <> · посл. {format(parseISO(c.lastDate), "d MMM yyyy", { locale: ru })}</>
                      )}
                    </div>
                  </div>
                </div>
                <div className="shrink-0 text-right text-sm font-semibold tabular-nums">
                  {formatMoney(c.revenue, currency)}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
