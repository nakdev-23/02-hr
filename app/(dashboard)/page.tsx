"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  Users,
  CalendarOff,
  ClipboardCheck,
  Cake,
  ArrowRight,
  PartyPopper,
  Megaphone,
  CircleUserRound,
} from "lucide-react";
import { useEmployees } from "@/lib/store/employees";
import { useLeave } from "@/lib/store/leave";
import { useAttendance } from "@/lib/store/attendance";
import { useAnnouncements } from "@/lib/store/announcements";
import { useSession } from "@/lib/store/session";
import { useMounted } from "@/lib/hooks";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { LeaveStatusBadge } from "@/components/ui/StatusBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { AttendanceDonut } from "@/components/charts/AttendanceDonut";
import { LeaveTrendChart } from "@/components/charts/LeaveTrendChart";
import { upcomingEvents, leaveTrend } from "@/lib/selectors";
import { initials, todayISO, formatThaiDate, timeAgo } from "@/lib/utils";
import { LEAVE_TYPE_TH, ANNOUNCEMENT_CATEGORY_TH } from "@/lib/types";

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-8 w-56" />
        <Skeleton className="mt-2 h-4 w-80" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Skeleton className="h-80 lg:col-span-2" />
        <Skeleton className="h-80" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const mounted = useMounted();
  const employees = useEmployees((s) => s.employees);
  const requests = useLeave((s) => s.requests);
  const records = useAttendance((s) => s.records);
  const rawAnnouncements = useAnnouncements((s) => s.items);
  const announcements = useMemo(
    () =>
      [...rawAnnouncements].sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      }),
    [rawAnnouncements],
  );
  const role = useSession((s) => s.role);

  const today = todayISO();

  const metrics = useMemo(() => {
    const active = employees.filter((e) => e.status !== "resigned");
    const onLeaveToday = requests.filter(
      (r) =>
        r.status === "approved" &&
        r.startDate <= today &&
        r.endDate >= today,
    );
    const pending = requests.filter((r) => r.status === "pending");
    const events = upcomingEvents(employees, 30);
    const events14 = events.filter((e) => e.inDays <= 14);

    const todayRecords = records.filter((r) => r.date === today);
    const count = (s: string) =>
      todayRecords.filter((r) => r.status === s).length;
    const donut = [
      { label: "มาปกติ", value: count("present"), color: "var(--success)" },
      { label: "มาสาย", value: count("late"), color: "var(--warning)" },
      { label: "ทำงานที่บ้าน", value: count("wfh"), color: "var(--primary)" },
      { label: "ลา", value: count("leave"), color: "var(--accent)" },
      { label: "ขาดงาน", value: count("absent"), color: "var(--danger)" },
    ];
    const checkedIn = count("present") + count("late") + count("wfh");
    const expected = checkedIn + count("absent");
    const rate = expected > 0 ? Math.round((checkedIn / expected) * 100) : 100;

    return {
      active,
      onLeaveToday,
      pending,
      events,
      events14,
      donut,
      checkedIn,
      rate,
    };
  }, [employees, requests, records, today]);

  const trend = useMemo(() => leaveTrend(requests, 6), [requests]);
  const empById = useMemo(
    () => new Map(employees.map((e) => [e.id, e])),
    [employees],
  );

  if (!mounted) return <DashboardSkeleton />;

  const dateLabel = formatThaiDate(new Date());

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
          แดชบอร์ด
        </h1>
        <p className="mt-1.5 text-sm text-muted sm:text-[15px]">
          ภาพรวมองค์กรประจำวันที่ {dateLabel}
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Users}
          label="พนักงานทั้งหมด"
          value={metrics.active.length}
          tone="primary"
          sublabel="คนที่ยังทำงานอยู่"
        />
        <StatCard
          icon={CalendarOff}
          label="ลาวันนี้"
          value={metrics.onLeaveToday.length}
          tone="accent"
          sublabel={`จาก ${metrics.active.length} คน`}
        />
        <StatCard
          icon={ClipboardCheck}
          label="คำขอรออนุมัติ"
          value={metrics.pending.length}
          tone="warning"
        >
          {role === "hr_admin" ? (
            <Link
              href="/leave/approvals"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-hover"
            >
              ไปที่หน้าอนุมัติ
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          ) : (
            <p className="text-xs text-muted">รอฝ่าย HR พิจารณา</p>
          )}
        </StatCard>
        <StatCard
          icon={Cake}
          label="วันเกิด/ครบรอบใน 14 วัน"
          value={metrics.events14.length}
          tone="success"
        >
          <div className="flex -space-x-2">
            {metrics.events14.slice(0, 5).map((ev) => (
              <Avatar
                key={`${ev.employee.id}-${ev.kind}`}
                src={ev.employee.avatarUrl}
                alt={ev.employee.firstName}
                fallback={initials(
                  ev.employee.firstName,
                  ev.employee.lastName,
                )}
                size="sm"
                className="ring-2 ring-surface"
              />
            ))}
            {metrics.events14.length === 0 && (
              <p className="text-xs text-muted">ไม่มีในช่วงนี้</p>
            )}
          </div>
        </StatCard>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>แนวโน้มการลา 6 เดือนล่าสุด</CardTitle>
              <p className="mt-0.5 text-xs text-muted">
                จำนวนวันลาที่อนุมัติแล้ว แยกตามประเภท
              </p>
            </div>
            <div className="hidden items-center gap-3 text-xs text-muted sm:flex">
              {[
                { c: "var(--primary)", l: "พักร้อน" },
                { c: "var(--warning)", l: "ป่วย" },
                { c: "var(--accent)", l: "กิจ" },
              ].map((x) => (
                <span key={x.l} className="flex items-center gap-1.5">
                  <span
                    className="size-2.5 rounded-[2px]"
                    style={{ background: x.c }}
                    aria-hidden
                  />
                  {x.l}
                </span>
              ))}
            </div>
          </CardHeader>
          <CardBody>
            <LeaveTrendChart data={trend} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>การเข้างานวันนี้</CardTitle>
              <p className="mt-0.5 text-xs text-muted">
                สถานะการลงเวลาของทั้งบริษัท
              </p>
            </div>
          </CardHeader>
          <CardBody>
            <AttendanceDonut
              data={metrics.donut}
              centerValue={`${metrics.rate}%`}
              centerLabel="อัตราเข้างาน"
            />
          </CardBody>
        </Card>
      </div>

      {/* Lists */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Upcoming events */}
        <Card>
          <CardHeader>
            <CardTitle>วันสำคัญที่กำลังจะถึง</CardTitle>
          </CardHeader>
          <CardBody className="pt-0">
            {metrics.events.length === 0 ? (
              <EmptyState
                icon={PartyPopper}
                title="ไม่มีวันสำคัญเร็วๆ นี้"
                description="ไม่มีวันเกิดหรือวันครบรอบการทำงานใน 30 วันข้างหน้า"
              />
            ) : (
              <ul className="divide-y divide-border">
                {metrics.events.slice(0, 6).map((ev) => (
                  <li
                    key={`${ev.employee.id}-${ev.kind}`}
                    className="flex items-center gap-3 py-2.5"
                  >
                    <Avatar
                      src={ev.employee.avatarUrl}
                      alt={ev.employee.firstName}
                      fallback={initials(
                        ev.employee.firstName,
                        ev.employee.lastName,
                      )}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">
                        {ev.employee.firstName} {ev.employee.lastName}
                      </p>
                      <p className="flex items-center gap-1.5 text-xs text-muted">
                        {ev.kind === "birthday" ? (
                          <>
                            <Cake className="size-3.5 text-accent" aria-hidden />
                            วันเกิด
                          </>
                        ) : (
                          <>
                            <PartyPopper
                              className="size-3.5 text-success"
                              aria-hidden
                            />
                            ครบรอบ {ev.years} ปี
                          </>
                        )}
                      </p>
                    </div>
                    <Badge tone={ev.inDays === 0 ? "success" : "neutral"}>
                      {ev.inDays === 0 ? "วันนี้" : `อีก ${ev.inDays} วัน`}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>

        {/* Pending approvals (admin) or announcements */}
        {role === "hr_admin" ? (
          <Card>
            <CardHeader>
              <CardTitle>คำขอลารออนุมัติ</CardTitle>
              <Link
                href="/leave/approvals"
                className="text-sm font-medium text-primary hover:text-primary-hover"
              >
                ดูทั้งหมด
              </Link>
            </CardHeader>
            <CardBody className="pt-0">
              {metrics.pending.length === 0 ? (
                <EmptyState
                  icon={ClipboardCheck}
                  title="ไม่มีคำขอค้างอยู่"
                  description="คำขอลาทั้งหมดได้รับการพิจารณาแล้ว"
                />
              ) : (
                <ul className="divide-y divide-border">
                  {metrics.pending.slice(0, 5).map((r) => {
                    const emp = empById.get(r.employeeId);
                    if (!emp) return null;
                    return (
                      <li key={r.id} className="flex items-center gap-3 py-2.5">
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
                          <p className="text-xs text-muted">
                            {LEAVE_TYPE_TH[r.type]} · {r.days} วัน
                          </p>
                        </div>
                        <LeaveStatusBadge status={r.status} />
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardBody>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>สรุปการลาของฉัน</CardTitle>
              <Link
                href="/leave"
                className="text-sm font-medium text-primary hover:text-primary-hover"
              >
                จัดการ
              </Link>
            </CardHeader>
            <CardBody className="pt-0">
              <MyLeaveMini />
            </CardBody>
          </Card>
        )}

        {/* Announcements */}
        <Card>
          <CardHeader>
            <CardTitle>ประกาศล่าสุด</CardTitle>
            <Link
              href="/announcements"
              className="text-sm font-medium text-primary hover:text-primary-hover"
            >
              ดูทั้งหมด
            </Link>
          </CardHeader>
          <CardBody className="pt-0">
            {announcements.length === 0 ? (
              <EmptyState icon={Megaphone} title="ยังไม่มีประกาศ" />
            ) : (
              <ul className="space-y-3.5">
                {announcements.slice(0, 4).map((a) => (
                  <li key={a.id}>
                    <Link
                      href="/announcements"
                      className="group block rounded-[var(--radius-md)] -mx-2 px-2 py-1.5 hover:bg-surface-2 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Badge
                          tone={a.category === "urgent" ? "danger" : "neutral"}
                        >
                          {ANNOUNCEMENT_CATEGORY_TH[a.category]}
                        </Badge>
                        <span className="text-xs text-muted">
                          {timeAgo(a.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-1 text-sm font-medium text-ink group-hover:text-primary-ink">
                        {a.title}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

function MyLeaveMini() {
  const currentId = useSession((s) => s.currentEmployeeId);
  const me = useEmployees((s) => s.getById(currentId));
  if (!me)
    return (
      <EmptyState icon={CircleUserRound} title="ไม่พบข้อมูลพนักงาน" />
    );

  const entries = (["annual", "sick", "personal"] as const).map((t) => {
    const b = me.leaveBalance[t];
    return { type: t, remaining: b.total - b.used, total: b.total };
  });

  return (
    <ul className="space-y-3">
      {entries.map((e) => {
        const pct = e.total > 0 ? (e.remaining / e.total) * 100 : 0;
        return (
          <li key={e.type}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-ink-2">{LEAVE_TYPE_TH[e.type]}</span>
              <span className="tnum text-muted">
                เหลือ{" "}
                <span className="font-semibold text-ink">{e.remaining}</span>/
                {e.total} วัน
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-2">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${pct}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
