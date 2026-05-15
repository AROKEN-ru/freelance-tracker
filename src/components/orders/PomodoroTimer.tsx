import { useEffect, useState } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/useAppStore";

function formatHMS(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s
    .toString()
    .padStart(2, "0")}`;
}

interface Props {
  orderId: string;
  actualSeconds: number;
  timerStartedAt?: string;
  compact?: boolean;
}

export function PomodoroTimer({ orderId, actualSeconds, timerStartedAt, compact }: Props) {
  const startTimer = useAppStore((s) => s.startTimer);
  const stopTimer = useAppStore((s) => s.stopTimer);
  const resetTimer = useAppStore((s) => s.resetTimer);

  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!timerStartedAt) return;
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [timerStartedAt]);
  void tick;

  const liveSeconds = timerStartedAt
    ? actualSeconds + Math.max(0, Math.floor((Date.now() - new Date(timerStartedAt).getTime()) / 1000))
    : actualSeconds;
  const running = Boolean(timerStartedAt);

  return (
    <div className="flex items-center gap-1.5 rounded-md border bg-[var(--secondary)] px-2 py-1 text-xs">
      <span className="tabular-nums font-medium">{formatHMS(liveSeconds)}</span>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="size-6"
        onClick={(e) => {
          e.stopPropagation();
          if (running) stopTimer(orderId);
          else startTimer(orderId);
        }}
        title={running ? "Пауза" : "Старт"}
      >
        {running ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
      </Button>
      {!compact && liveSeconds > 0 && (
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-6"
          onClick={(e) => {
            e.stopPropagation();
            if (confirm("Сбросить отработанное время?")) resetTimer(orderId);
          }}
          title="Сбросить"
        >
          <RotateCcw className="size-3.5" />
        </Button>
      )}
    </div>
  );
}
