import { NavLink } from "react-router-dom";
import { LayoutDashboard, ListChecks, Settings as SettingsIcon, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { to: "/", label: "Дашборд", icon: LayoutDashboard, end: true },
  { to: "/orders", label: "Заказы", icon: ListChecks, end: false },
  { to: "/settings", label: "Настройки", icon: SettingsIcon, end: false },
];

export function Sidebar() {
  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col gap-1 border-r bg-[var(--sidebar)] p-4">
      <div className="mb-6 flex items-center gap-2 px-2">
        <div className="flex size-9 items-center justify-center rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)]">
          <Wallet className="size-5" />
        </div>
        <div>
          <div className="text-sm font-semibold leading-tight">Freelance</div>
          <div className="text-xs text-[var(--muted-foreground)] leading-tight">Calculator</div>
        </div>
      </div>

      <nav className="flex flex-col gap-1">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                "hover:bg-[var(--sidebar-accent)] hover:text-[var(--sidebar-accent-foreground)]",
                isActive
                  ? "bg-[var(--sidebar-accent)] text-[var(--sidebar-accent-foreground)]"
                  : "text-[var(--muted-foreground)]"
              )
            }
          >
            <Icon className="size-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto px-2 text-[10px] uppercase tracking-wider text-[var(--muted-foreground)]">
        v0.1 · localStorage
      </div>
    </aside>
  );
}
