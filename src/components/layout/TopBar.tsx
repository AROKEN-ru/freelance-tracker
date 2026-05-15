import { useLocation, NavLink } from "react-router-dom";
import { LayoutDashboard, ListChecks, Settings as SettingsIcon } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/lib/utils";

const titleMap: Record<string, string> = {
  "/": "Дашборд",
  "/orders": "Заказы",
  "/settings": "Настройки",
};

const mobileLinks = [
  { to: "/", label: "Дашборд", icon: LayoutDashboard, end: true },
  { to: "/orders", label: "Заказы", icon: ListChecks, end: false },
  { to: "/settings", label: "Настройки", icon: SettingsIcon, end: false },
];

export function TopBar() {
  const { pathname } = useLocation();
  const title = titleMap[pathname] ?? "";

  return (
    <header className="sticky top-0 z-30 flex flex-col gap-2 border-b bg-[var(--background)]/85 px-4 py-3 backdrop-blur md:px-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg font-semibold tracking-tight md:text-xl">{title}</h1>
        <ThemeToggle />
      </div>
      <nav className="-mx-1 flex gap-1 overflow-x-auto md:hidden">
        {mobileLinks.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium",
                isActive
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                  : "bg-[var(--secondary)] text-[var(--muted-foreground)]"
              )
            }
          >
            <Icon className="size-3.5" />
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
