import { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, SkipForward, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/useAppStore";
import {
  POMODORO_SECONDS,
  MODE_EMOJI,
  MODE_LABEL,
  formatMMSS,
  type TimerMode,
} from "@/lib/pomodoro";
import { cn } from "@/lib/utils";

interface Props {
  orderId: string;
  timerMode: TimerMode;
  timerStartedAt?: string;
  pomodorosCompleted: number;
  compact?: boolean;
}

const MODE_COLORS: Record<TimerMode, string> = {
  focus:
    "border-[var(--destructive)]/40 bg-[var(--destructive)]/10 text-[var(--destructive)]",
  short_break:
    "border-[var(--success)]/40 bg-[var(--success)]/10 text-[var(--success)]",
  long_break:
    "border-[var(--primary)]/40 bg-[var(--primary)]/10 text-[var(--primary)]",
};

export function PomodoroTimer({
  orderId,
  timerMode,
  timerStartedAt,
  pomodorosCompleted,
  compact,
}: Props) {
  const startTimer = useAppStore((s) => s.startTimer);
  const pauseTimer = useAppStore((s) => s.pauseTimer);
  const resetTimer = useAppStore((s) => s.resetTimer);
  const completePomodoro = useAppStore((s) => s.completePomodoro);
  const skipBlock = useAppStore((s) => s.skipBlock);

  const total = POMODORO_SECONDS[timerMode];
  const completedRef = useRef(false);

  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!timerStartedAt) return;
    completedRef.current = false;
    const id = setInterval(() => setTick((t) => t + 1), 500);
    return () => clearInterval(id);
  }, [timerStartedAt, timerMode]);
  void tick;

  const elapsed = timerStartedAt
    ? Math.max(0, Math.floor((Date.now() - new Date(timerStartedAt).getTime()) / 1000))
    : 0;

  const remaining = Math.max(0, total - elapsed);
  const running = Boolean(timerStartedAt);

  useEffect(() => {
    if (running && remaining <= 0 && !completedRef.current) {
      completedRef.current = true;
      completePomodoro(orderId);
      try {
        // Subtle audio notification (1-line beep via WebAudio)
        const Ctx = (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }).AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (Ctx) {
          const ctx = new Ctx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.frequency.value = 880;
          gain.gain.value = 0.04;
          osc.connect(gain).connect(ctx.destination);
          osc.start();
          setTimeout(() => {
            osc.stop();
            ctx.close().catch(() => {});
          }, 200);
        }
      } catch {
        /* noop */
      }
    }
  }, [running, remaining, orderId, completePomodoro]);

  const progressPct = Math.min(100, (elapsed / total) * 100);

  return (
    <div
      className={cn(
        "relative flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs",
        MODE_COLORS[timerMode]
      )}
      onClick={(e) => e.stopPropagation()}
    >
      <span
        className="absolute inset-x-0 bottom-0 h-0.5 rounded-b-md bg-current opacity-50 transition-[width]"
        style={{ width: `${progressPct}%` }}
      />
      <span aria-hidden className="select-none">{MODE_EMOJI[timerMode]}</span>
      <span className="tabular-nums font-semibold">{formatMMSS(remaining)}</span>
      {!compact && (
        <span className="hidden text-[10px] uppercase opacity-70 sm:inline">
          {MODE_LABEL[timerMode]}
        </span>
      )}
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="size-6 text-current hover:bg-current/15"
        onClick={(e) => {
          e.stopPropagation();
          if (running) pauseTimer(orderId);
          else startTimer(orderId);
        }}
        title={running ? "Пауза" : "Старт"}
      >
        {running ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
      </Button>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="size-6 text-current hover:bg-current/15"
        onClick={(e) => {
          e.stopPropagation();
          skipBlock(orderId);
        }}
        title="Пропустить блок"
      >
        <SkipForward className="size-3.5" />
      </Button>
      {pomodorosCompleted > 0 && (
        <span
          className="inline-flex items-center gap-0.5 rounded-md bg-[var(--destructive)]/15 px-1 py-0.5 text-[10px] font-medium text-[var(--destructive)]"
          title={`Помидоров завершено: ${pomodorosCompleted}`}
        >
          <Flame className="size-3" />
          {pomodorosCompleted}
        </span>
      )}
      {!compact && pomodorosCompleted > 0 && (
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-6 text-current hover:bg-current/15"
          onClick={(e) => {
            e.stopPropagation();
            if (confirm("Сбросить счётчик помидоров и время?")) resetTimer(orderId);
          }}
          title="Сбросить"
        >
          <RotateCcw className="size-3.5" />
        </Button>
      )}
    </div>
  );
}
