"use client";

import { useMemo, useState } from "react";
import {
  Megaphone,
  Plus,
  Pin,
  PinOff,
  Trash2,
} from "lucide-react";
import { useAnnouncements } from "@/lib/store/announcements";
import { useEmployees } from "@/lib/store/employees";
import { useSession } from "@/lib/store/session";
import { useMounted } from "@/lib/hooks";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Segmented } from "@/components/ui/Segmented";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CreateAnnouncementModal } from "@/components/announcements/CreateAnnouncementModal";
import { toast } from "@/lib/store/toast";
import {
  ANNOUNCEMENT_CATEGORY_TH,
  type AnnouncementCategory,
} from "@/lib/types";
import { initials, formatThaiDate, timeAgo } from "@/lib/utils";

const categoryTone: Record<
  AnnouncementCategory,
  "neutral" | "primary" | "accent" | "warning" | "danger" | "success"
> = {
  general: "neutral",
  policy: "primary",
  event: "accent",
  benefit: "success",
  urgent: "danger",
};

type Filter = AnnouncementCategory | "all";

export default function AnnouncementsPage() {
  const mounted = useMounted();
  const role = useSession((s) => s.role);
  const authorId = useSession((s) => s.currentEmployeeId);
  const rawItems = useAnnouncements((s) => s.items);
  const items = useMemo(
    () =>
      [...rawItems].sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      }),
    [rawItems],
  );
  const togglePin = useAnnouncements((s) => s.togglePin);
  const remove = useAnnouncements((s) => s.remove);
  const employees = useEmployees((s) => s.employees);

  const [filter, setFilter] = useState<Filter>("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [removeId, setRemoveId] = useState<string | null>(null);

  const empById = useMemo(
    () => new Map(employees.map((e) => [e.id, e])),
    [employees],
  );

  const filtered = useMemo(
    () => (filter === "all" ? items : items.filter((a) => a.category === filter)),
    [items, filter],
  );

  if (!mounted) {
    return (
      <div>
        <Skeleton className="mb-6 h-8 w-48" />
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
      </div>
    );
  }

  const isAdmin = role === "hr_admin";

  const doRemove = () => {
    if (!removeId) return;
    remove(removeId);
    setRemoveId(null);
    toast.success("ลบประกาศแล้ว");
  };

  return (
    <div>
      <PageHeader
        title="ประกาศบริษัท"
        description="ข่าวสาร นโยบาย และกิจกรรมภายในองค์กร"
        actions={
          isAdmin ? (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="size-4" aria-hidden />
              สร้างประกาศ
            </Button>
          ) : undefined
        }
      />

      {/* Category filter */}
      <div className="mb-5 overflow-x-auto pb-1">
        <Segmented<Filter>
          ariaLabel="กรองตามหมวดหมู่"
          size="sm"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "ทั้งหมด" },
            ...(Object.keys(ANNOUNCEMENT_CATEGORY_TH) as AnnouncementCategory[]).map(
              (c) => ({ value: c, label: ANNOUNCEMENT_CATEGORY_TH[c] }),
            ),
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface">
          <EmptyState
            icon={Megaphone}
            title="ยังไม่มีประกาศในหมวดนี้"
            description={
              isAdmin
                ? "เริ่มต้นด้วยการสร้างประกาศแรกของคุณ"
                : "เมื่อมีประกาศใหม่จะแสดงที่นี่"
            }
            action={
              isAdmin ? (
                <Button onClick={() => setCreateOpen(true)}>
                  <Plus className="size-4" aria-hidden />
                  สร้างประกาศ
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <ul className="space-y-4">
          {filtered.map((a) => {
            const author = empById.get(a.authorId);
            return (
              <li
                key={a.id}
                className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={categoryTone[a.category]} dot>
                      {ANNOUNCEMENT_CATEGORY_TH[a.category]}
                    </Badge>
                    {a.pinned && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-primary-ink">
                        <Pin className="size-3.5" aria-hidden />
                        ปักหมุด
                      </span>
                    )}
                  </div>
                  {isAdmin && (
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        onClick={() => {
                          togglePin(a.id);
                          toast.info(a.pinned ? "ยกเลิกปักหมุดแล้ว" : "ปักหมุดประกาศแล้ว");
                        }}
                        aria-label={a.pinned ? "ยกเลิกปักหมุด" : "ปักหมุด"}
                        className="flex size-8 items-center justify-center rounded-[var(--radius-sm)] text-muted hover:bg-surface-2 hover:text-ink transition-colors cursor-pointer"
                      >
                        {a.pinned ? (
                          <PinOff className="size-4" aria-hidden />
                        ) : (
                          <Pin className="size-4" aria-hidden />
                        )}
                      </button>
                      <button
                        onClick={() => setRemoveId(a.id)}
                        aria-label="ลบประกาศ"
                        className="flex size-8 items-center justify-center rounded-[var(--radius-sm)] text-muted hover:bg-danger-soft hover:text-danger-ink transition-colors cursor-pointer"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </div>
                  )}
                </div>

                <h2 className="mt-3 font-display text-lg font-semibold text-ink">
                  {a.title}
                </h2>
                <p className="mt-1.5 whitespace-pre-line text-[15px] leading-relaxed text-ink-2">
                  {a.body}
                </p>

                <div className="mt-4 flex items-center gap-2.5 border-t border-border pt-3.5">
                  {author && (
                    <Avatar
                      src={author.avatarUrl}
                      alt={author.firstName}
                      fallback={initials(author.firstName, author.lastName)}
                      size="sm"
                    />
                  )}
                  <p className="text-xs text-muted">
                    {author ? `${author.firstName} ${author.lastName}` : "ฝ่ายบุคคล"}
                    {" · "}
                    <time dateTime={a.createdAt} title={formatThaiDate(a.createdAt)}>
                      {timeAgo(a.createdAt)}
                    </time>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <CreateAnnouncementModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        authorId={authorId}
      />
      <ConfirmDialog
        open={!!removeId}
        onClose={() => setRemoveId(null)}
        onConfirm={doRemove}
        title="ลบประกาศ"
        message="คุณต้องการลบประกาศนี้ใช่หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้"
        confirmLabel="ลบประกาศ"
        destructive
      />
    </div>
  );
}
