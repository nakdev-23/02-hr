"use client";

import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useToasts, type ToastKind } from "@/lib/store/toast";
import { useMounted } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const config: Record<
  ToastKind,
  { icon: typeof Info; ring: string; iconColor: string }
> = {
  success: {
    icon: CheckCircle2,
    ring: "border-l-0 border-border",
    iconColor: "text-success",
  },
  error: { icon: XCircle, ring: "border-border", iconColor: "text-danger" },
  info: { icon: Info, ring: "border-border", iconColor: "text-accent" },
};

export function Toaster() {
  const mounted = useMounted();
  const toasts = useToasts((s) => s.toasts);
  const dismiss = useToasts((s) => s.dismiss);
  const reduce = useReducedMotion();

  if (!mounted) return null;

  return createPortal(
    <div className="fixed bottom-4 right-4 z-[60] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5">
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const c = config[t.kind];
          const Icon = c.icon;
          return (
            <motion.div
              key={t.id}
              layout
              role="status"
              aria-live="polite"
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: 40, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: 40, scale: 0.96 }}
              transition={{ duration: reduce ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "flex items-start gap-3 rounded-[var(--radius-lg)] border bg-surface p-3.5 shadow-md",
                c.ring,
              )}
            >
              <Icon className={cn("mt-0.5 size-5 shrink-0", c.iconColor)} aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink">{t.title}</p>
                {t.description && (
                  <p className="mt-0.5 text-sm text-muted">{t.description}</p>
                )}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                aria-label="ปิดการแจ้งเตือน"
                className="shrink-0 rounded-md p-1 text-muted hover:bg-surface-2 hover:text-ink transition-colors cursor-pointer"
              >
                <X className="size-4" aria-hidden />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>,
    document.body,
  );
}
