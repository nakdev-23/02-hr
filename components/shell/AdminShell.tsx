"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { RoleSwitch } from "./RoleSwitch";
import { useSession } from "@/lib/store/session";
import { useMounted } from "@/lib/hooks";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const mounted = useMounted();
  const authed = useSession((s) => s.authed);
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (mounted && !authed) router.replace("/login");
  }, [mounted, authed, router]);

  if (!mounted || !authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <div className="size-8 animate-spin rounded-full border-2 border-border border-t-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-[264px] border-r border-border lg:block">
        <Sidebar />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div
              className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
              onClick={() => setDrawerOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.18 }}
              aria-hidden
            />
            <motion.aside
              className="absolute inset-y-0 left-0 w-[280px] max-w-[82vw] border-r border-border shadow-lg"
              initial={reduce ? { opacity: 0 } : { x: "-100%" }}
              animate={reduce ? { opacity: 1 } : { x: 0 }}
              exit={reduce ? { opacity: 0 } : { x: "-100%" }}
              transition={{ duration: reduce ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex h-full flex-col">
                <div className="flex-1 overflow-hidden">
                  <Sidebar onNavigate={() => setDrawerOpen(false)} />
                </div>
                <div className="border-t border-border bg-surface p-3">
                  <RoleSwitch size="sm" />
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="lg:pl-[264px]">
        <Topbar onMenu={() => setDrawerOpen(true)} />
        <main className="mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
