import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Cell } from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { HoursByTypeRow } from "@/store/selectors";

const PALETTE = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

interface Props {
  rows: HoursByTypeRow[];
}

export function HoursByTypeChart({ rows }: Props) {
  const config: ChartConfig = {
    hours: { label: "Часы", color: "var(--chart-1)" },
  };

  if (rows.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Часы по типам заказов</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-[var(--muted-foreground)]">
            Закрытые заказы за период пока не найдены.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Часы по типам заказов</CardTitle>
      </CardHeader>
      <CardContent className="pl-0 pr-2">
        <ChartContainer config={config} className="aspect-auto h-[240px] w-full">
          <BarChart data={rows} margin={{ top: 8, right: 12, left: 12, bottom: 0 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={16} />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={40}
              tickFormatter={(v) => `${v} ч`}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(v) => `${Number(v).toFixed(1)} ч`}
                />
              }
            />
            <Bar dataKey="hours" radius={[6, 6, 0, 0]}>
              {rows.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
