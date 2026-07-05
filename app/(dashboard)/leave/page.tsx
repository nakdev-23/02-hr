"use client";

import { useMemo, useState } from "react";
import { CalendarPlus, CalendarDays, Trash2, Palmtree } from "lucide-react";
import { useEmployees } from "@/lib/store/employees";
import { useLeave } from "@/lib/store/leave";
import { useSession } from "@/lib/store/session";
import { useMounted } from "@/lib/hooks";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LeaveStatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { TableWrap, Th, Td } from "@/components/ui/Table";
import { RequestLeaveModal } from "@/components/leave/RequestLeaveModal";
import { toast } from "@/lib/store/toast";
import {
  LEAVE_TYPE_TH,
  type LeaveType,
} from "@/lib/types";
import { formatThaiDateShort, formatThaiDate } from "@/lib/utils";

const balanceTone: Record<LeaveType, string> = {
  annual: "text-primary",
  sick: "text-warning-ink",
  personal: "text-accent-ink",
  maternity: "text-success-ink",
};

export default function LeavePage() {
  const mounted = useMounted();
  const currentId = useSession((s) => s.currentEmployeeId);
  const me = useEmployees((s) => s.getById(currentId));
  const rawRequests = useLeave((s) => s.requests);
  const requests = useMemo(
    () =>
      rawRequests
        .filter((r) => r.employeeId === currentId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [rawRequests, currentId],
  );
  const cancel = useLeave((s) => s.cancel);

  const [modalOpen, setModalOpen] = useState(false);
  const [cancelId, setCancelId] = useState<string | null>(null);

  if (!mounted || !me) {
    return (
      <div>
        <Skeleton className="mb-6 h-8 w-48" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="mt-6 h-64" />
      </div>
    );
  }

  const balanceTypes = (Object.keys(me.leaveBalance) as LeaveType[]).filter(
    (t) => me.leaveBalance[t].total > 0,
  );

  const doCancel = () => {
    if (!cancelId) return;
    cancel(cancelId);
    setCancelId(null);
    toast.success("ยกเลิกคำขอลาแล้ว");
  };

  return (
    <div>
      <PageHeader
        title="การลาของฉัน"
        description="ตรวจสอบสิทธิการลาคงเหลือ ยื่นคำขอใหม่ และติดตามสถานะการอนุมัติ"
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <CalendarPlus className="size-4" aria-hidden />
            ยื่นคำขอลา
          </Button>
        }
      />

      {/* Balance cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {balanceTypes.map((t) => {
          const b = me.leaveBalance[t];
          const remaining = b.total - b.used;
          const pct = b.total > 0 ? (remaining / b.total) * 100 : 0;
          return (
            <Card key={t}>
              <CardBody className="pt-5">
                <p className="text-sm text-muted">{LEAVE_TYPE_TH[t]}</p>
                <p className="mt-2 flex items-baseline gap-1">
                  <span
                    className={`tnum font-display text-3xl font-bold ${balanceTone[t]}`}
                  >
                    {remaining}
                  </span>
                  <span className="tnum text-sm text-muted">/ {b.total} วัน</span>
                </p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full rounded-full bg-current opacity-80"
                    style={{
                      width: `${pct}%`,
                      color: "var(--primary)",
                    }}
                  />
                </div>
                <p className="tnum mt-2 text-xs text-muted">ใช้ไป {b.used} วัน</p>
              </CardBody>
            </Card>
          );
        })}
      </div>

      {/* History */}
      <div className="mt-8">
        <h2 className="mb-3 font-display text-lg font-semibold text-ink">
          ประวัติคำขอลา
        </h2>
        {requests.length === 0 ? (
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface">
            <EmptyState
              icon={Palmtree}
              title="ยังไม่มีคำขอลา"
              description="เริ่มต้นด้วยการยื่นคำขอลาครั้งแรกของคุณ"
              action={
                <Button onClick={() => setModalOpen(true)}>
                  <CalendarPlus className="size-4" aria-hidden />
                  ยื่นคำขอลา
                </Button>
              }
            />
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block">
              <TableWrap>
                <thead>
                  <tr>
                    <Th>ประเภท</Th>
                    <Th>ช่วงวันที่</Th>
                    <Th align="center">จำนวนวัน</Th>
                    <Th>เหตุผล</Th>
                    <Th>สถานะ</Th>
                    <Th align="right">จัดการ</Th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((r) => (
                    <tr key={r.id} className="hover:bg-surface-2 transition-colors">
                      <Td>
                        <span className="font-medium text-ink">
                          {LEAVE_TYPE_TH[r.type]}
                        </span>
                      </Td>
                      <Td>
                        <span className="text-sm">
                          {formatThaiDateShort(r.startDate)} –{" "}
                          {formatThaiDateShort(r.endDate)}
                        </span>
                      </Td>
                      <Td align="center">
                        <span className="tnum">{r.days}</span>
                      </Td>
                      <Td>
                        <span className="line-clamp-1 max-w-xs text-sm">
                          {r.reason}
                        </span>
                        {r.decisionNote && (
                          <span className="mt-0.5 block text-xs text-muted">
                            หมายเหตุ: {r.decisionNote}
                          </span>
                        )}
                      </Td>
                      <Td>
                        <LeaveStatusBadge status={r.status} />
                      </Td>
                      <Td align="right">
                        {r.status === "pending" ? (
                          <button
                            onClick={() => setCancelId(r.id)}
                            className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2 py-1 text-sm text-danger-ink hover:bg-danger-soft transition-colors cursor-pointer"
                          >
                            <Trash2 className="size-4" aria-hidden />
                            ยกเลิก
                          </button>
                        ) : (
                          <span className="text-xs text-muted">—</span>
                        )}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            </div>

            {/* Mobile cards */}
            <ul className="space-y-3 md:hidden">
              {requests.map((r) => (
                <li
                  key={r.id}
                  className="rounded-[var(--radius-lg)] border border-border bg-surface p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-semibold text-ink">
                      {LEAVE_TYPE_TH[r.type]}
                    </span>
                    <LeaveStatusBadge status={r.status} />
                  </div>
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm text-ink-2">
                    <CalendarDays className="size-4 text-muted" aria-hidden />
                    {formatThaiDate(r.startDate)} – {formatThaiDate(r.endDate)}
                    <Badge tone="neutral" className="ml-auto">
                      {r.days} วัน
                    </Badge>
                  </p>
                  <p className="mt-2 text-sm text-muted">{r.reason}</p>
                  {r.decisionNote && (
                    <p className="mt-1.5 rounded-[var(--radius-sm)] bg-surface-2 px-2.5 py-1.5 text-xs text-ink-2">
                      หมายเหตุจาก HR: {r.decisionNote}
                    </p>
                  )}
                  {r.status === "pending" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3 w-full"
                      onClick={() => setCancelId(r.id)}
                    >
                      <Trash2 className="size-4" aria-hidden />
                      ยกเลิกคำขอ
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <RequestLeaveModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        employee={me}
      />
      <ConfirmDialog
        open={!!cancelId}
        onClose={() => setCancelId(null)}
        onConfirm={doCancel}
        title="ยกเลิกคำขอลา"
        message="คุณต้องการยกเลิกคำขอลานี้ใช่หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้"
        confirmLabel="ยกเลิกคำขอ"
        cancelLabel="ไม่ใช่"
        destructive
      />
    </div>
  );
}
