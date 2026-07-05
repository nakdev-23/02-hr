"use client";

import { useEffect, useMemo, useState } from "react";
import {
  LogIn,
  LogOut,
  Clock,
  CheckCircle2,
  CalendarClock,
  TimerReset,
} from "lucide-react";
import { useEmployees } from "@/lib/store/employees";
import { useAttendance } from "@/lib/store/attendance";
import { useSession } from "@/lib/store/session";
import { useMounted } from "@/lib/hooks";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { AttendanceStatusBadge } from "@/components/ui/StatusBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { TableWrap, Th, Td } from "@/components/ui/Table";
import { toast } from "@/lib/store/toast";
import type { AttendanceStatus } from "@/lib/types";
import {
  formatTime,
  formatThaiMonth,
  todayISO,
} from "@/lib/utils";

function LiveClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    // Subscribe to the system clock (an external source), ticking every second.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const time = now
    ? new Intl.DateTimeFormat("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(now)
    : "--:--:--";
  const date = now
    ? new Intl.DateTimeFormat("th-TH", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(now)
    : "";

  return (
    <div className="text-center sm:text-left">
      <p className="tnum font-display text-5xl font-bold tracking-tight text-ink sm:text-6xl">
        {time}
      </p>
      <p className="mt-1 text-sm text-muted">{date}</p>
    </div>
  );
}

function hoursBetween(inISO: string | null, outISO: string | null): string {
  if (!inISO || !outISO) return "—";
  const diff = new Date(outISO).getTime() - new Date(inISO).getTime();
  if (diff <= 0) return "—";
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${h} ชม. ${m} น.`;
}

export default function AttendancePage() {
  const mounted = useMounted();
  const currentId = useSession((s) => s.currentEmployeeId);
  const me = useEmployees((s) => s.getById(currentId));
  const records = useAttendance((s) => s.records);
  const checkIn = useAttendance((s) => s.checkIn);
  const checkOut = useAttendance((s) => s.checkOut);
  const [busy, setBusy] = useState<"in" | "out" | null>(null);

  const today = todayISO();
  const todayRecord = useMemo(
    () => records.find((r) => r.employeeId === currentId && r.date === today),
    [records, currentId, today],
  );

  const monthRecords = useMemo(() => {
    const now = new Date();
    const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    return records
      .filter((r) => r.employeeId === currentId && r.date.startsWith(prefix))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [records, currentId]);

  const summary = useMemo(() => {
    const c = (s: AttendanceStatus) =>
      monthRecords.filter((r) => r.status === s).length;
    return {
      present: c("present") + c("wfh"),
      late: c("late"),
      absent: c("absent"),
      leave: c("leave"),
    };
  }, [monthRecords]);

  if (!mounted || !me) {
    return (
      <div>
        <Skeleton className="mb-6 h-8 w-48" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="mt-6 h-96 w-full" />
      </div>
    );
  }

  const hasCheckedIn = !!todayRecord?.checkIn;
  const hasCheckedOut = !!todayRecord?.checkOut;

  const doCheckIn = () => {
    setBusy("in");
    setTimeout(() => {
      checkIn(currentId);
      setBusy(null);
      toast.success("ลงเวลาเข้างานสำเร็จ", `บันทึกเวลา ${formatTime(new Date())}`);
    }, 500);
  };
  const doCheckOut = () => {
    setBusy("out");
    setTimeout(() => {
      checkOut(currentId);
      setBusy(null);
      toast.success("ลงเวลาออกงานสำเร็จ", "ขอบคุณสำหรับวันนี้ พักผ่อนให้เต็มที่");
    }, 500);
  };

  return (
    <div>
      <PageHeader
        title="ลงเวลาทำงาน"
        description="บันทึกเวลาเข้า–ออกงานประจำวัน และตรวจสอบประวัติการลงเวลารายเดือน"
      />

      {/* Clock + actions */}
      <Card>
        <CardBody className="pt-6">
          <div className="flex flex-col items-center gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <span className="hidden size-14 items-center justify-center rounded-full bg-primary-soft text-primary-ink sm:flex">
                <Clock className="size-7" aria-hidden />
              </span>
              <LiveClock />
            </div>

            <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
              {/* Status chips */}
              <div className="flex items-center justify-center gap-4 rounded-[var(--radius-lg)] bg-surface-2 px-5 py-3">
                <div className="text-center">
                  <p className="text-xs text-muted">เข้างาน</p>
                  <p className="tnum mt-0.5 font-display text-lg font-semibold text-ink">
                    {formatTime(todayRecord?.checkIn)}
                  </p>
                </div>
                <div className="h-8 w-px bg-border" aria-hidden />
                <div className="text-center">
                  <p className="text-xs text-muted">ออกงาน</p>
                  <p className="tnum mt-0.5 font-display text-lg font-semibold text-ink">
                    {formatTime(todayRecord?.checkOut)}
                  </p>
                </div>
              </div>

              {!hasCheckedIn ? (
                <Button size="lg" onClick={doCheckIn} loading={busy === "in"}>
                  <LogIn className="size-5" aria-hidden />
                  ลงเวลาเข้างาน
                </Button>
              ) : !hasCheckedOut ? (
                <Button
                  size="lg"
                  variant="danger"
                  onClick={doCheckOut}
                  loading={busy === "out"}
                >
                  <LogOut className="size-5" aria-hidden />
                  ลงเวลาออกงาน
                </Button>
              ) : (
                <div className="flex items-center justify-center gap-2 rounded-[var(--radius-md)] bg-success-soft px-5 py-3 text-sm font-medium text-success-ink">
                  <CheckCircle2 className="size-5" aria-hidden />
                  ลงเวลาครบแล้ววันนี้
                </div>
              )}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Monthly summary */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "มาทำงาน", value: summary.present, tone: "text-success-ink", icon: CheckCircle2 },
          { label: "มาสาย", value: summary.late, tone: "text-warning-ink", icon: TimerReset },
          { label: "ลา", value: summary.leave, tone: "text-accent-ink", icon: CalendarClock },
          { label: "ขาดงาน", value: summary.absent, tone: "text-danger-ink", icon: Clock },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="flex items-center gap-3 rounded-[var(--radius-lg)] border border-border bg-surface p-4"
            >
              <Icon className={`size-5 shrink-0 ${s.tone}`} aria-hidden />
              <div>
                <p className={`tnum font-display text-2xl font-bold ${s.tone}`}>
                  {s.value}
                </p>
                <p className="text-xs text-muted">{s.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Monthly table */}
      <div className="mt-8">
        <h2 className="mb-3 font-display text-lg font-semibold text-ink">
          ประวัติการลงเวลา · {formatThaiMonth(new Date())}
        </h2>
        <TableWrap>
          <thead>
            <tr>
              <Th>วันที่</Th>
              <Th align="center">เวลาเข้า</Th>
              <Th align="center">เวลาออก</Th>
              <Th align="center">ชั่วโมงทำงาน</Th>
              <Th>สถานะ</Th>
            </tr>
          </thead>
          <tbody>
            {monthRecords.map((r) => {
              const d = new Date(r.date + "T00:00:00");
              const weekday = new Intl.DateTimeFormat("th-TH", {
                weekday: "short",
              }).format(d);
              const dayNum = new Intl.DateTimeFormat("th-TH", {
                day: "numeric",
                month: "short",
              }).format(d);
              const isToday = r.date === today;
              return (
                <tr
                  key={r.id}
                  className={
                    isToday
                      ? "bg-primary-soft/40"
                      : "hover:bg-surface-2 transition-colors"
                  }
                >
                  <Td>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-ink">{dayNum}</span>
                      <span className="text-xs text-muted">{weekday}</span>
                      {isToday && (
                        <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-medium text-on-primary">
                          วันนี้
                        </span>
                      )}
                    </div>
                  </Td>
                  <Td align="center">
                    <span className="tnum">{formatTime(r.checkIn)}</span>
                  </Td>
                  <Td align="center">
                    <span className="tnum">{formatTime(r.checkOut)}</span>
                  </Td>
                  <Td align="center">
                    <span className="tnum text-sm">
                      {r.status === "weekend"
                        ? "—"
                        : hoursBetween(r.checkIn, r.checkOut)}
                    </span>
                  </Td>
                  <Td>
                    <AttendanceStatusBadge status={r.status} />
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </div>
    </div>
  );
}
