import { AreaChart, Area, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { formatMoney } from "@/lib/money";
import type { SeriesPoint } from "@/store/selectors";
import type { CurrencyCode } from "@/types";

interface Props {
  data: SeriesPoint[];
  currency: CurrencyCode;
}

export function RevenueChart({ data, currency }: Props) {
  const config: ChartConfig = {
    received: {
      label: "Получено",
      color: "var(--chart-1)",
    },
    earned: {
      label: "Заработано",
      color: "var(--chart-2)",
    },
  };

  return (
    <ChartContainer config={config} className="aspect-auto h-[300px] w-full">
      <AreaChart data={data} margin={{ top: 8, right: 12, left: 12, bottom: 0 }}>
        <defs>
          <linearGradient id="fillReceived" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-received)" stopOpacity={0.45} />
            <stop offset="95%" stopColor="var(--color-received)" stopOpacity={0.05} />
          </linearGradient>
          <linearGradient id="fillEarned" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-earned)" stopOpacity={0.45} />
            <stop offset="95%" stopColor="var(--color-earned)" stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={32} />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={70}
          tickFormatter={(v) => formatMoney(Number(v), currency, { compact: true })}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              formatter={(v) => formatMoney(Number(v), currency)}
            />
          }
        />
        <Area
          type="monotone"
          dataKey="earned"
          stroke="var(--color-earned)"
          fill="url(#fillEarned)"
          strokeWidth={2}
          stackId="a"
        />
        <Area
          type="monotone"
          dataKey="received"
          stroke="var(--color-received)"
          fill="url(#fillReceived)"
          strokeWidth={2}
        />
      </AreaChart>
    </ChartContainer>
  );
}
