"use client";

import { use, useMemo } from "react";
import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Briefcase,
  Building2,
  FileText,
  Download,
  UserRound,
  Cake,
  BadgeCheck,
  Users,
  UserX,
} from "lucide-react";
import { useEmployees } from "@/lib/store/employees";
import { useLeave } from "@/lib/store/leave";
import { useMounted } from "@/lib/hooks";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import {
  EmployeeStatusBadge,
  LeaveStatusBadge,
} from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  DEPARTMENT_TH,
  LEAVE_TYPE_TH,
  type LeaveType,
} from "@/lib/types";
import {
  initials,
  formatThaiDate,
  formatThaiDateShort,
  ageFrom,
  tenureFrom,
} from "@/lib/utils";

const DOC_LABEL: Record<string, string> = {
  contract: "สัญญา",
  id: "บัตรประชาชน",
  certificate: "ใบรับรอง",
  tax: "ภาษี",
  other: "อื่นๆ",
};

export default function EmployeeProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const mounted = useMounted();
  const employees = useEmployees((s) => s.employees);
  const rawRequests = useLeave((s) => s.requests);
  const requests = useMemo(
    () =>
      rawRequests
        .filter((r) => r.employeeId === id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [rawRequests, id],
  );

  if (!mounted) {
    return (
      <div>
        <Skeleton className="mb-6 h-4 w-24" />
        <Skeleton className="h-44 w-full" />
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-64 lg:col-span-2" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  const emp = employees.find((e) => e.id === id);

  if (!emp) {
    return (
      <div>
        <PageHeader
          title="ไม่พบพนักงาน"
          backHref="/employees"
          backLabel="กลับไปทำเนียบพนักงาน"
        />
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface">
          <EmptyState
            icon={UserX}
            title="ไม่พบข้อมูลพนักงานรายนี้"
            description="อาจถูกลบออกจากระบบแล้ว หรือลิงก์ไม่ถูกต้อง"
          />
        </div>
      </div>
    );
  }

  const manager = emp.managerId
    ? employees.find((e) => e.id === emp.managerId)
    : null;
  const reports = employees.filter((e) => e.managerId === emp.id);

  type InfoItem = {
    icon: typeof Mail;
    label: string;
    value: string;
    href?: string;
  };

  const contactItems: InfoItem[] = [
    { icon: Mail, label: "อีเมล", value: emp.email, href: `mailto:${emp.email}` },
    { icon: Phone, label: "เบอร์โทร", value: emp.phone, href: `tel:${emp.phone}` },
    { icon: MapPin, label: "ที่ตั้ง", value: emp.location },
  ];

  const jobItems: InfoItem[] = [
    { icon: Building2, label: "แผนก", value: DEPARTMENT_TH[emp.department] },
    { icon: Briefcase, label: "ตำแหน่ง", value: emp.position },
    {
      icon: CalendarDays,
      label: "เริ่มงาน",
      value: `${formatThaiDate(emp.startDate)} · อายุงาน ${tenureFrom(emp.startDate)}`,
    },
    {
      icon: Cake,
      label: "วันเกิด",
      value: `${formatThaiDate(emp.birthDate)} · อายุ ${ageFrom(emp.birthDate)} ปี`,
    },
  ];

  return (
    <div>
      <PageHeader
        title="ข้อมูลพนักงาน"
        backHref="/employees"
        backLabel="กลับไปทำเนียบพนักงาน"
      />

      {/* Identity header */}
      <Card>
        <CardBody className="pt-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Avatar
              src={emp.avatarUrl}
              alt={emp.firstName}
              fallback={initials(emp.firstName, emp.lastName)}
              size="xl"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-2xl font-bold text-ink">
                  {emp.firstName} {emp.lastName}
                </h2>
                <EmployeeStatusBadge status={emp.status} />
              </div>
              <p className="mt-1 text-[15px] text-ink-2">
                {emp.position} · ชื่อเล่น {emp.nickname}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Badge tone="primary">{DEPARTMENT_TH[emp.department]}</Badge>
                <span className="tnum inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-0.5 text-xs text-ink-2">
                  <BadgeCheck className="size-3.5" aria-hidden />
                  {emp.employeeCode}
                </span>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Left column */}
        <div className="space-y-4 lg:col-span-2">
          {/* Job & contact */}
          <Card>
            <CardHeader>
              <CardTitle>ข้อมูลการทำงานและการติดต่อ</CardTitle>
            </CardHeader>
            <CardBody className="pt-0">
              <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                {[...jobItems, ...contactItems].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-start gap-3">
                      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-surface-2 text-muted">
                        <Icon className="size-[18px]" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <dt className="text-xs text-muted">{item.label}</dt>
                        <dd className="mt-0.5 text-sm font-medium text-ink">
                          {item.href ? (
                            <a
                              href={item.href}
                              className="hover:text-primary hover:underline"
                            >
                              {item.value}
                            </a>
                          ) : (
                            item.value
                          )}
                        </dd>
                      </div>
                    </div>
                  );
                })}
              </dl>
            </CardBody>
          </Card>

          {/* Leave history */}
          <Card>
            <CardHeader>
              <CardTitle>ประวัติการลาล่าสุด</CardTitle>
            </CardHeader>
            <CardBody className="pt-0">
              {requests.length === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title="ยังไม่มีประวัติการลา"
                  description="พนักงานรายนี้ยังไม่เคยยื่นคำขอลา"
                />
              ) : (
                <ul className="divide-y divide-border">
                  {requests.slice(0, 5).map((r) => (
                    <li
                      key={r.id}
                      className="flex items-center gap-3 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-ink">
                          {LEAVE_TYPE_TH[r.type]} · {r.days} วัน
                        </p>
                        <p className="text-xs text-muted">
                          {formatThaiDateShort(r.startDate)} –{" "}
                          {formatThaiDateShort(r.endDate)}
                        </p>
                      </div>
                      <LeaveStatusBadge status={r.status} />
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Leave balance */}
          <Card>
            <CardHeader>
              <CardTitle>สิทธิการลาคงเหลือ</CardTitle>
            </CardHeader>
            <CardBody className="pt-0 space-y-3.5">
              {(Object.keys(emp.leaveBalance) as LeaveType[])
                .filter((t) => emp.leaveBalance[t].total > 0)
                .map((t) => {
                  const b = emp.leaveBalance[t];
                  const remaining = b.total - b.used;
                  const pct = b.total > 0 ? (remaining / b.total) * 100 : 0;
                  return (
                    <div key={t}>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="text-ink-2">{LEAVE_TYPE_TH[t]}</span>
                        <span className="tnum text-muted">
                          <span className="font-semibold text-ink">
                            {remaining}
                          </span>
                          /{b.total} วัน
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                        <div
                          className="h-full rounded-full bg-primary transition-[width]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </CardBody>
          </Card>

          {/* Reporting line */}
          <Card>
            <CardHeader>
              <CardTitle>สายการบังคับบัญชา</CardTitle>
            </CardHeader>
            <CardBody className="pt-0">
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">
                หัวหน้างาน
              </p>
              {manager ? (
                <Link
                  href={`/employees/${manager.id}`}
                  className="flex items-center gap-3 rounded-[var(--radius-md)] border border-border p-2.5 transition-colors hover:border-primary hover:bg-surface-2"
                >
                  <Avatar
                    src={manager.avatarUrl}
                    alt={manager.firstName}
                    fallback={initials(manager.firstName, manager.lastName)}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {manager.firstName} {manager.lastName}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {manager.position.split(" (")[0]}
                    </p>
                  </div>
                </Link>
              ) : (
                <p className="flex items-center gap-2 rounded-[var(--radius-md)] bg-surface-2 px-3 py-2.5 text-sm text-muted">
                  <UserRound className="size-4" aria-hidden />
                  เป็นผู้บริหารระดับสูงสุด
                </p>
              )}

              {reports.length > 0 && (
                <>
                  <p className="mb-2 mt-4 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted">
                    <Users className="size-3.5" aria-hidden />
                    ผู้ใต้บังคับบัญชา ({reports.length})
                  </p>
                  <ul className="space-y-1.5">
                    {reports.map((r) => (
                      <li key={r.id}>
                        <Link
                          href={`/employees/${r.id}`}
                          className="flex items-center gap-2.5 rounded-[var(--radius-md)] p-1.5 transition-colors hover:bg-surface-2"
                        >
                          <Avatar
                            src={r.avatarUrl}
                            alt={r.firstName}
                            fallback={initials(r.firstName, r.lastName)}
                            size="sm"
                          />
                          <span className="truncate text-sm text-ink-2">
                            {r.firstName} {r.lastName}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </CardBody>
          </Card>

          {/* Documents */}
          <Card>
            <CardHeader>
              <CardTitle>เอกสาร</CardTitle>
            </CardHeader>
            <CardBody className="pt-0">
              {emp.documents.length === 0 ? (
                <p className="text-sm text-muted">ยังไม่มีเอกสาร</p>
              ) : (
                <ul className="space-y-2">
                  {emp.documents.map((doc) => (
                    <li
                      key={doc.name}
                      className="flex items-center gap-3 rounded-[var(--radius-md)] border border-border p-2.5"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-danger-soft text-danger-ink">
                        <FileText className="size-[18px]" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">
                          {doc.name}
                        </p>
                        <p className="text-xs text-muted">
                          {DOC_LABEL[doc.type]} ·{" "}
                          {formatThaiDateShort(doc.uploadedAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`ดาวน์โหลด ${doc.name}`}
                        className="flex size-9 items-center justify-center rounded-[var(--radius-md)] text-muted hover:bg-surface-2 hover:text-ink transition-colors cursor-pointer"
                      >
                        <Download className="size-[18px]" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
