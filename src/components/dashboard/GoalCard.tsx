import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { Target, Sparkles } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { formatMoney } from "@/lib/money";
import type { GoalProjection } from "@/store/selectors";
import type { CurrencyCode } from "@/types";
import { GOAL_PERIOD_LABELS } from "@/types";
import { cn } from "@/lib/utils";

const STATUS_BADGE: Record<GoalProjection["status"], { label: string; cls: string }> = {
  on_track: { label: "В графике", cls: "bg-[var(--primary)] text-[var(--primary-foreground)]" },
  ahead: { label: "Опережаем", cls: "bg-[var(--success)] text-[var(--primary-foreground)]" },
  behind: { label: "Отстаём", cls: "bg-[var(--warning)] text-black/85" },
  achieved: { label: "Цель достигнута", cls: "bg-[var(--success)] text-[var(--primary-foreground)]" },
  idle: { label: "Цель не задана", cls: "bg-[var(--secondary)] text-[var(--muted-foreground)]" },
};

interface Props {
  proj: GoalProjection;
  currency: CurrencyCode;
  effectiveRate: number;
}

export function GoalCard({ proj, currency, effectiveRate }: Props) {
  const status = STATUS_BADGE[proj.status];
  const period = GOAL_PERIOD_LABELS[proj.period];

  const recs: string[] = [];
  if (proj.status === "idle") {
    recs.push("Задай денежную цель в Настройках — и тут появятся рекомендации.");
  } else if (proj.status === "achieved") {
    recs.push("Поздравляю — цель закрыта! Самое время поднять планку.");
  } else {
    if (proj.daysRemaining > 0) {
      recs.push(
        `Чтобы закрыть цель за оставшиеся ${proj.daysRemaining} дн., нужно ≈ ${formatMoney(proj.paceNeeded, currency)} / день.`
      );
    }
    if (effectiveRate > 0 && proj.hoursNeeded > 0) {
      recs.push(
        `Это примерно ${proj.hoursNeeded.toFixed(1)} ч работы по средней ставке ${formatMoney(effectiveRate, currency)} / час.`
      );
    }
    if (proj.etaDate && proj.paceNow > 0) {
      recs.push(
        `При текущем темпе цель будет достигнута к ${format(proj.etaDate, "d MMM", { locale: ru })}.`
      );
    } else if (proj.paceNow === 0) {
      recs.push("Пока нет оплат в текущем периоде — пора закрывать заказы.");
    }
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg bg-[var(--primary)]/15 text-[var(--primary)]">
            <Target className="size-4" />
          </div>
          <div>
            <CardTitle className="text-base">Цель дохода · {period}</CardTitle>
            <p className="text-xs text-[var(--muted-foreground)]">
              {format(proj.range.start, "d MMM", { locale: ru })} —{" "}
              {format(proj.range.end, "d MMM yyyy", { locale: ru })}
            </p>
          </div>
        </div>
        <Badge className={cn("h-6", status.cls)}>{status.label}</Badge>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {proj.amount > 0 ? (
          <>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="text-2xl font-semibold tabular-nums">
                  {formatMoney(proj.receivedSoFar, currency)}
                </div>
                <div className="text-xs text-[var(--muted-foreground)]">
                  из {formatMoney(proj.amount, currency)} · осталось{" "}
                  {formatMoney(proj.remaining, currency)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">{proj.progressPct.toFixed(0)}%</div>
                <div className="text-xs text-[var(--muted-foreground)]">
                  день {proj.daysPassed} / {proj.daysTotal}
                </div>
              </div>
            </div>
            <Progress value={proj.progressPct} />
          </>
        ) : null}
        <ul className="flex flex-col gap-1.5 text-xs">
          {recs.map((r, i) => (
            <li key={i} className="inline-flex items-start gap-2 text-[var(--foreground)]">
              <Sparkles className="mt-0.5 size-3.5 shrink-0 text-[var(--primary)]" />
              <span>{r}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
