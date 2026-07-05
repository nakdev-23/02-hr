"use client";

import { Menu } from "lucide-react";
import { RoleSwitch } from "./RoleSwitch";
import { ThemeToggle } from "./ThemeToggle";

export function Topbar({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-surface/85 px-4 backdrop-blur-md sm:px-6">
      <button
        onClick={onMenu}
        aria-label="เปิดเมนู"
        className="flex size-10 items-center justify-center rounded-[var(--radius-md)] border border-border text-ink-2 hover:bg-surface-2 lg:hidden cursor-pointer"
      >
        <Menu className="size-5" aria-hidden />
      </button>

      <div className="hidden sm:block">
        <p className="text-sm text-muted">
          ยินดีต้อนรับสู่ระบบบริหารทรัพยากรบุคคล
        </p>
      </div>

      <div className="ml-auto flex items-center gap-2.5">
        <div className="hidden sm:block">
          <RoleSwitch />
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}
