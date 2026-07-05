"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Hexagon, LogOut } from "lucide-react";
import { navItems } from "./nav";
import { useSession } from "@/lib/store/session";
import { useLeave } from "@/lib/store/leave";
import { useEmployees } from "@/lib/store/employees";
import { COMPANY_NAME_EN } from "@/lib/data/employees";
import { Avatar } from "@/components/ui/Avatar";
import { initials } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const role = useSession((s) => s.role);
  const currentId = useSession((s) => s.currentEmployeeId);
  const logout = useSession((s) => s.logout);
  const pendingCount = useLeave((s) => s.requests.filter((r) => r.status === "pending").length);
  const me = useEmployees((s) => s.employees.find((e) => e.id === currentId));

  const items = navItems.filter((i) => !i.roles || i.roles.includes(role));

  return (
    <div className="flex h-full flex-col bg-surface">
      <div className="flex h-16 items-center gap-2.5 px-5 border-b border-border">
        <span className="flex size-9 items-center justify-center rounded-[var(--radius-md)] bg-primary text-on-primary">
          <Hexagon className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 leading-tight">
          <p className="font-display text-sm font-bold text-ink">Nakatech HR</p>
          <p className="truncate text-[11px] text-muted">{COMPANY_NAME_EN}</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="เมนูหลัก">
        <ul className="space-y-1">
          {items.map((item) => {
            const active = item.match
              ? item.match(pathname)
              : pathname === item.href;
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group flex items-center gap-3 rounded-[var(--radius-md)] px-3 h-11 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary-soft text-primary-ink"
                      : "text-ink-2 hover:bg-surface-2 hover:text-ink",
                  )}
                >
                  <Icon
                    className={cn(
                      "size-[18px] shrink-0",
                      active ? "text-primary" : "text-muted group-hover:text-ink-2",
                    )}
                    aria-hidden
                  />
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge === "pendingLeave" && pendingCount > 0 && (
                    <span className="tnum inline-flex min-w-5 items-center justify-center rounded-full bg-warning-soft px-1.5 text-[11px] font-semibold text-warning-ink">
                      {pendingCount}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-border p-3">
        {me && (
          <div className="flex items-center gap-3 rounded-[var(--radius-md)] px-2 py-2">
            <Avatar
              src={me.avatarUrl}
              alt={me.firstName}
              fallback={initials(me.firstName, me.lastName)}
              size="md"
            />
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-medium text-ink">
                {me.firstName} {me.lastName}
              </p>
              <p className="truncate text-xs text-muted">{me.position}</p>
            </div>
            <button
              onClick={logout}
              aria-label="ออกจากระบบ"
              className="flex size-9 items-center justify-center rounded-[var(--radius-md)] text-muted hover:bg-surface-2 hover:text-danger-ink transition-colors cursor-pointer"
            >
              <LogOut className="size-[18px]" aria-hidden />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
