"use client";

import { Moon, Sun } from "lucide-react";
import { useUi } from "@/lib/store/ui";
import { useMounted } from "@/lib/hooks";

export function ThemeToggle() {
  const mounted = useMounted();
  const theme = useUi((s) => s.theme);
  const toggle = useUi((s) => s.toggleTheme);
  const isDark = mounted && theme === "dark";

  return (
    <button
      onClick={toggle}
      aria-label={isDark ? "สลับเป็นโหมดสว่าง" : "สลับเป็นโหมดมืด"}
      title={isDark ? "โหมดสว่าง" : "โหมดมืด"}
      className="flex size-10 items-center justify-center rounded-[var(--radius-md)] border border-border text-ink-2 hover:bg-surface-2 hover:text-ink transition-colors cursor-pointer"
    >
      {mounted && isDark ? (
        <Sun className="size-[18px]" aria-hidden />
      ) : (
        <Moon className="size-[18px]" aria-hidden />
      )}
    </button>
  );
}
