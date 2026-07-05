import {
  LayoutDashboard,
  Users,
  CalendarDays,
  ClipboardCheck,
  Clock,
  Wallet,
  Network,
  Megaphone,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/lib/types";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  roles?: Role[]; // undefined = all roles
  match?: (pathname: string) => boolean;
  badge?: "pendingLeave";
}

export const navItems: NavItem[] = [
  {
    href: "/",
    label: "แดชบอร์ด",
    icon: LayoutDashboard,
    match: (p) => p === "/",
  },
  {
    href: "/employees",
    label: "พนักงาน",
    icon: Users,
    match: (p) => p.startsWith("/employees"),
  },
  {
    href: "/leave",
    label: "การลาของฉัน",
    icon: CalendarDays,
    match: (p) => p === "/leave",
  },
  {
    href: "/leave/approvals",
    label: "อนุมัติการลา",
    icon: ClipboardCheck,
    roles: ["hr_admin"],
    match: (p) => p.startsWith("/leave/approvals"),
    badge: "pendingLeave",
  },
  {
    href: "/attendance",
    label: "ลงเวลาทำงาน",
    icon: Clock,
    match: (p) => p.startsWith("/attendance"),
  },
  {
    href: "/payroll",
    label: "เงินเดือน",
    icon: Wallet,
    match: (p) => p.startsWith("/payroll"),
  },
  {
    href: "/org",
    label: "ผังองค์กร",
    icon: Network,
    match: (p) => p.startsWith("/org"),
  },
  {
    href: "/announcements",
    label: "ประกาศ",
    icon: Megaphone,
    match: (p) => p.startsWith("/announcements"),
  },
];
