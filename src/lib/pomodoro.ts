export type TimerMode = "focus" | "short_break" | "long_break";

export const POMODORO_SECONDS: Record<TimerMode, number> = {
  focus: 25 * 60,
  short_break: 5 * 60,
  long_break: 15 * 60,
};

export const LONG_BREAK_EVERY = 4;

export const MODE_LABEL: Record<TimerMode, string> = {
  focus: "Фокус",
  short_break: "Перерыв",
  long_break: "Длинный перерыв",
};

export const MODE_EMOJI: Record<TimerMode, string> = {
  focus: "🍅",
  short_break: "☕",
  long_break: "🌿",
};

export function nextMode(current: TimerMode, completedFocusCount: number): TimerMode {
  if (current === "focus") {
    return completedFocusCount > 0 && completedFocusCount % LONG_BREAK_EVERY === 0
      ? "long_break"
      : "short_break";
  }
  return "focus";
}

export function formatMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}
