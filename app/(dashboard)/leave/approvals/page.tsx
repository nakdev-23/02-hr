"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  X,
  ClipboardCheck,
  ShieldAlert,
  CalendarDays,
  Inbox,
} from "lucide-react";
import { useEmployees } from "@/lib/store/employees";
import { useLeave } from "@/lib/store/leave";
import { useSession } from "@/lib/store/session";
import { useMounted } from "@/lib/hooks";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { LeaveStatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Modal } from "@/components/ui/Modal";
import { Label, Textarea } from "@/components/ui/Field";
import { toast } from "@/lib/store/toast";
import {
  DEPARTMENT_TH,
  LEAVE_TYPE_TH,
  type LeaveRequest,
} from "@/lib/types";
import {
  initials,
  formatThaiDate,
  formatThaiDateShort,
  timeAgo,
} from "@/lib/utils";

type Decision = "approve" | "reject";

export default function ApprovalsPage() {
  const mounted = useMounted();
  const role = useSession((s) => s.role);
  const deciderId = useSession((s) => s.currentEmployeeId);
  const employees = useEmployees((s) => s.employees);
  const requests = useLeave((s) => s.requests);
  const approve = useLeave((s) => s.approve);
  const reject = useLeave((s) => s.reject);

  const [active, setActive] = useState<{
    req: LeaveRequest;
    decision: Decision;
  } | null>(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!mounted) {
    return (
      <div>
        <Skeleton className="mb-6 h-8 w-56" />
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      </div>
    );
  }

  if (role !== "hr_admin") {
    return (
      <div>
        <PageHeader title="อนุมัติการลา" />
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface">
          <EmptyState
            icon={ShieldAlert}
            title="เฉพาะผู้ดูแล HR เท่านั้น"
            description="หน้านี้สำหรับการอนุมัติคำขอลา กรุณาสลับเป็นบทบาทผู้ดูแล HR จากแถบด้านบนเพื่อเข้าใช้งาน"
            action={
              <Link href="/" className="text-sm font-medium text-primary hover:text-primary-hover">
                กลับสู่แดชบอร์ด
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const empById = new Map(employees.map((e) => [e.id, e]));
  const pending = requests
    .filter((r) => r.status === "pending")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const decided = requests
    .filter((r) => r.status !== "pending" && r.decidedAt)
    .sort((a, b) => (b.decidedAt || "").localeCompare(a.decidedAt || ""))
    .slice(0, 6);

  const openDecision = (req: LeaveRequest, decision: Decision) => {
    setActive({ req, decision });
    setNote("");
  };

  const confirm = () => {
    if (!active) return;
    if (active.decision === "reject" && !note.trim()) {
      toast.error("กรุณาระบุเหตุผล", "การไม่อนุมัติต้องแจ้งเหตุผลให้พนักงานทราบ");
      return;
    }
    setSubmitting(true);
    const emp = empById.get(active.req.employeeId);
    setTimeout(() => {
      if (active.decision === "approve") {
        approve(active.req.id, deciderId, note);
        toast.success(
          "อนุมัติคำขอลาแล้ว",
          `${emp?.firstName ?? ""} · ${LEAVE_TYPE_TH[active.req.type]} ${active.req.days} วัน — หักสิทธิการลาเรียบร้อย`,
        );
      } else {
        reject(active.req.id, deciderId, note);
        toast.info(
          "ไม่อนุมัติคำขอลา",
          `แจ้งผลให้ ${emp?.firstName ?? "พนักงาน"} เรียบร้อยแล้ว`,
        );
      }
      setSubmitting(false);
      setActive(null);
    }, 500);
  };

  return (
    <div>
      <PageHeader
        title="อนุมัติการลา"
        description="พิจารณาคำขอลาของพนักงาน การอนุมัติจะหักสิทธิการลาของพนักงานทันที"
        actions={
          <Badge tone={pending.length > 0 ? "warning" : "success"}>
            รออนุมัติ {pending.length} รายการ
          </Badge>
        }
      />

      {pending.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface">
          <EmptyState
            icon={ClipboardCheck}
            title="ไม่มีคำขอค้างอยู่"
            description="คำขอลาทั้งหมดได้รับการพิจารณาแล้ว เยี่ยมมาก!"
          />
        </div>
      ) : (
        <ul className="space-y-3">
          {pending.map((r) => {
            const emp = empById.get(r.employeeId);
            if (!emp) return null;
            const b = emp.leaveBalance[r.type];
            const remaining = b.total - b.used;
            const insufficient = b.total > 0 && r.days > remaining;
            return (
              <li key={r.id}>
                <Card>
                  <CardBody className="pt-5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                      <Link
                        href={`/employees/${emp.id}`}
                        className="flex min-w-0 items-center gap-3 lg:w-64"
                      >
                        <Avatar
                          src={emp.avatarUrl}
                          alt={emp.firstName}
                          fallback={initials(emp.firstName, emp.lastName)}
                          size="lg"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ink hover:text-primary-ink">
                            {emp.firstName} {emp.lastName}
                          </p>
                          <p className="truncate text-xs text-muted">
                            {DEPARTMENT_TH[emp.department]} ·{" "}
                            {emp.position.split(" (")[0]}
                          </p>
                        </div>
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="primary">{LEAVE_TYPE_TH[r.type]}</Badge>
                          <span className="flex items-center gap-1.5 text-sm text-ink-2">
                            <CalendarDays className="size-4 text-muted" aria-hidden />
                            {formatThaiDateShort(r.startDate)} –{" "}
                            {formatThaiDateShort(r.endDate)}
                          </span>
                          <Badge tone="neutral">{r.days} วัน</Badge>
                          <span className="text-xs text-muted">
                            ยื่นเมื่อ {timeAgo(r.createdAt)}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-ink-2">{r.reason}</p>
                        <p className="tnum mt-1.5 text-xs text-muted">
                          สิทธิคงเหลือหลังอนุมัติ:{" "}
                          <span
                            className={
                              insufficient
                                ? "font-semibold text-danger-ink"
                                : "font-semibold text-ink"
                            }
                          >
                            {remaining - r.days} วัน
                          </span>
                          {insufficient && " (เกินสิทธิ)"}
                        </p>
                      </div>

                      <div className="flex shrink-0 gap-2.5">
                        <Button
                          variant="outline"
                          onClick={() => openDecision(r, "reject")}
                        >
                          <X className="size-4" aria-hidden />
                          ไม่อนุมัติ
                        </Button>
                        <Button onClick={() => openDecision(r, "approve")}>
                          <Check className="size-4" aria-hidden />
                          อนุมัติ
                        </Button>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      {/* Recently decided */}
      <div className="mt-8">
        <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-ink">
          <Inbox className="size-5 text-muted" aria-hidden />
          พิจารณาล่าสุด
        </h2>
        {decided.length === 0 ? (
          <p className="text-sm text-muted">ยังไม่มีประวัติการพิจารณา</p>
        ) : (
          <ul className="divide-y divide-border rounded-[var(--radius-lg)] border border-border bg-surface">
            {decided.map((r) => {
              const emp = empById.get(r.employeeId);
              if (!emp) return null;
              return (
                <li key={r.id} className="flex items-center gap-3 px-4 py-3">
                  <Avatar
                    src={emp.avatarUrl}
                    alt={emp.firstName}
                    fallback={initials(emp.firstName, emp.lastName)}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">
                      {emp.firstName} {emp.lastName}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {LEAVE_TYPE_TH[r.type]} · {r.days} วัน ·{" "}
                      {formatThaiDate(r.startDate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <LeaveStatusBadge status={r.status} />
                    {r.decidedAt && (
                      <p className="mt-0.5 text-xs text-muted">
                        {timeAgo(r.decidedAt)}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Decision modal */}
      <Modal
        open={!!active}
        onClose={() => !submitting && setActive(null)}
        title={active?.decision === "approve" ? "ยืนยันการอนุมัติ" : "ยืนยันการไม่อนุมัติ"}
        description={
          active
            ? `${empById.get(active.req.employeeId)?.firstName ?? ""} · ${LEAVE_TYPE_TH[active.req.type]} ${active.req.days} วัน`
            : undefined
        }
      >
        {active && (
          <div className="space-y-4">
            <div className="rounded-[var(--radius-md)] bg-surface-2 px-3.5 py-3 text-sm">
              <p className="text-ink-2">{active.req.reason}</p>
              <p className="mt-1 text-xs text-muted">
                {formatThaiDate(active.req.startDate)} –{" "}
                {formatThaiDate(active.req.endDate)}
              </p>
            </div>
            <div>
              <Label htmlFor="decision-note" required={active.decision === "reject"}>
                หมายเหตุถึงพนักงาน
                {active.decision === "approve" && " (ไม่บังคับ)"}
              </Label>
              <Textarea
                id="decision-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  active.decision === "approve"
                    ? "เช่น อนุมัติ ขอให้ส่งมอบงานก่อนลา"
                    : "โปรดระบุเหตุผลที่ไม่อนุมัติ"
                }
                data-autofocus
              />
            </div>
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                onClick={() => setActive(null)}
                disabled={submitting}
              >
                ยกเลิก
              </Button>
              <Button
                variant={active.decision === "approve" ? "primary" : "danger"}
                onClick={confirm}
                loading={submitting}
              >
                {active.decision === "approve" ? (
                  <>
                    <Check className="size-4" aria-hidden />
                    อนุมัติคำขอ
                  </>
                ) : (
                  <>
                    <X className="size-4" aria-hidden />
                    ไม่อนุมัติ
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
