import * as React from "react";
import * as RechartsPrimitive from "recharts";
import { cn } from "@/lib/utils";

export interface ChartConfig {
  [k: string]: {
    label?: React.ReactNode;
    color?: string;
  };
}

interface ChartContextProps {
  config: ChartConfig;
}

const ChartContext = React.createContext<ChartContextProps | null>(null);

export function useChart() {
  const ctx = React.useContext(ChartContext);
  if (!ctx) throw new Error("useChart must be used within <ChartContainer />");
  return ctx;
}

export const ChartContainer = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div"> & {
    config: ChartConfig;
    children: React.ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>["children"];
  }
>(({ id, className, config, children, ...props }, ref) => {
  const uniqueId = React.useId();
  const chartId = `chart-${id ?? uniqueId.replace(/:/g, "")}`;

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        ref={ref}
        data-chart={chartId}
        className={cn(
          "flex aspect-video justify-center text-xs",
          "[&_.recharts-cartesian-axis-tick_text]:fill-[var(--muted-foreground)]",
          "[&_.recharts-cartesian-grid_line]:stroke-[var(--border)]",
          "[&_.recharts-polar-grid_line]:stroke-[var(--border)]",
          "[&_.recharts-tooltip-cursor]:stroke-[var(--border)]",
          "[&_.recharts-reference-line_line]:stroke-[var(--border)]",
          "[&_.recharts-dot]:stroke-transparent",
          "[&_.recharts-layer]:outline-none",
          "[&_.recharts-sector]:outline-none",
          "[&_.recharts-surface]:outline-none",
          className
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        <RechartsPrimitive.ResponsiveContainer>{children}</RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
});
ChartContainer.displayName = "ChartContainer";

function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
  const colorEntries = Object.entries(config).filter(([, v]) => v.color);
  if (!colorEntries.length) return null;
  const css = colorEntries
    .map(([key, value]) => `  --color-${key}: ${value.color};`)
    .join("\n");
  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `[data-chart=${id}] {\n${css}\n}`,
      }}
    />
  );
}

interface TooltipPayloadEntry {
  value?: number;
  name?: string;
  dataKey?: string;
  color?: string;
}

interface ChartTooltipContentProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: React.ReactNode;
  formatter?: (value: number, name: string) => React.ReactNode;
  className?: string;
  labelFormatter?: (label: React.ReactNode) => React.ReactNode;
}

export const ChartTooltipContent: React.FC<ChartTooltipContentProps> = ({
  active,
  payload,
  label,
  formatter,
  labelFormatter,
  className,
}) => {
  const { config } = useChart();
  if (!active || !payload?.length) return null;

  return (
    <div
      className={cn(
        "min-w-[10rem] rounded-md border bg-[var(--popover)] px-3 py-2 text-xs text-[var(--popover-foreground)] shadow-md",
        className
      )}
    >
      {label !== undefined && (
        <div className="mb-1 font-medium">
          {labelFormatter ? labelFormatter(label) : label}
        </div>
      )}
      <div className="flex flex-col gap-1">
        {payload.map((entry, index) => {
          const key = entry.dataKey ?? entry.name ?? String(index);
          const item = config[key];
          const color = item?.color ?? entry.color;
          const name = item?.label ?? entry.name ?? key;
          return (
            <div key={String(key) + index} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block size-2 rounded-sm"
                  style={{ background: color }}
                />
                <span className="text-[var(--muted-foreground)]">{name}</span>
              </div>
              <span className="font-medium text-[var(--foreground)]">
                {entry.value !== undefined
                  ? formatter
                    ? formatter(entry.value, String(name))
                    : entry.value
                  : null}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ChartTooltip = RechartsPrimitive.Tooltip;
export const ChartLegend = RechartsPrimitive.Legend;
