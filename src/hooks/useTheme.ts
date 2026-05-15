import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";

function applyThemeClass(mode: "dark" | "light" | "system") {
  const html = document.documentElement;
  if (mode === "system") {
    const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    html.classList.toggle("dark", isDark);
  } else {
    html.classList.toggle("dark", mode === "dark");
  }
}

export function useTheme() {
  const theme = useAppStore((s) => s.settings.theme);

  useEffect(() => {
    applyThemeClass(theme);
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyThemeClass("system");
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, [theme]);
}
