"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Wallet,
  ChevronRight,
  FileText,
  Search,
  Receipt,
} from "lucide-react";
import { useEmployees } from "@/lib/store/employees";
import { usePayroll } from "@/lib/store/payroll";
import { useSession } from "@/lib/store/session";
import { useMounted } from "@/lib/hooks";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Input, Select } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import type { Payslip } from "@/lib/types";
import { formatTHB, formatThaiMonth, initials } from "@/lib/utils";

function gross(p: Payslip) {
  return (
    p.earnings.base + p.earnings.allowance + p.earnings.overtime + p.earnings.bonus
  );
}

export default function PayrollPage() {
  const mounted = useMounted();
  const role = useSession((s) => s.role);
  const currentId = useSession((s) => s.currentEmployeeId);
  const employees = useEmployees((s) => s.employees);
  const payslips = usePayroll((s) => s.payslips);

  const periods = useMemo(
    () => [...new Set(payslips.map((p) => p.period))].sort((a, b) => b.localeCompare(a)),
    [payslips],
  );
  const [period, setPeriod] = useState<string>("");
  const [query, setQuery] = useState("");

  const activePeriod = period || periods[0] || "";
  const empById = useMemo(
    () => new Map(employees.map((e) => [e.id, e])),
    [employees],
  );

  if (!mounted) {
    return (
      <div>
        <Skeleton className="mb-6 h-8 w-48" />
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      </div>
    );
  }

  // Employee view — own payslips over time.
  if (role !== "hr_admin") {
    const mine = payslips
      .filter((p) => p.employeeId === currentId)
      .sort((a, b) => b.period.localeCompare(a.period));
    return (
      <div>
        <PageHeader
          title="สลิปเงินเดือนของฉัน"
          description="ดูรายละเอียดรายรับ–รายหักในแต่ละเดือน และพิมพ์สลิปเงินเดือนได้"
        />
        {mine.length === 0 ? (
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface">
            <EmptyState icon={Receipt} title="ยังไม่มีสลิปเงินเดือน" />
          </div>
        ) : (
          <ul className="space-y-3">
            {mine.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/payroll/${p.id}`}
                  className="group flex items-center gap-4 rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-xs transition-all hover:border-primary hover:shadow-md"
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-primary-soft text-primary-ink">
                    <FileText className="size-6" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-semibold text-ink group-hover:text-primary-ink">
                      {formatThaiMonth(p.period + "-01")}
                    </p>
                    <p className="text-xs text-muted">
                      จ่ายเมื่อ {formatThaiMonth(p.issuedDate)} · เลขที่ {p.id.toUpperCase()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted">เงินเดือนสุทธิ</p>
                    <p className="tnum font-display text-lg font-bold text-ink">
                      {formatTHB(p.net)}
                    </p>
                  </div>
                  <ChevronRight
                    className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  // Admin view — all employees for a given period.
  const rows = payslips
    .filter((p) => p.period === activePeriod)
    .filter((p) => {
      const e = empById.get(p.employeeId);
      if (!e) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        `${e.firstName} ${e.lastName}`.toLowerCase().includes(q) ||
        e.employeeCode.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      const ea = empById.get(a.employeeId)!;
      const eb = empById.get(b.employeeId)!;
      return ea.employeeCode.localeCompare(eb.employeeCode);
    });

  const totalNet = rows.reduce((s, p) => s + p.net, 0);

  return (
    <div>
      <PageHeader
        title="เงินเดือนพนักงาน"
        description="ภาพรวมการจ่ายเงินเดือนของทั้งองค์กร เลือกงวดเพื่อดูรายละเอียดและพิมพ์สลิป"
        actions={
          <div className="min-w-44">
            <label htmlFor="period" className="sr-only">
              เลือกงวดเงินเดือน
            </label>
            <Select
              id="period"
              value={activePeriod}
              onChange={(e) => setPeriod(e.target.value)}
            >
              {periods.map((p) => (
                <option key={p} value={p}>
                  {formatThaiMonth(p + "-01")}
                </option>
              ))}
            </Select>
          </div>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardBody className="flex items-center gap-3 pt-5">
            <span className="flex size-10 items-center justify-center rounded-[var(--radius-md)] bg-primary-soft text-primary-ink">
              <Wallet className="size-5" aria-hidden />
            </span>
            <div>
              <p className="tnum font-display text-2xl font-bold text-ink">
                {formatTHB(totalNet)}
              </p>
              <p className="text-xs text-muted">ยอดจ่ายสุทธิรวมของงวด</p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-center gap-3 pt-5">
            <span className="flex size-10 items-center justify-center rounded-[var(--radius-md)] bg-surface-2 text-ink-2">
              <Receipt className="size-5" aria-hidden />
            </span>
            <div>
              <p className="tnum font-display text-2xl font-bold text-ink">
                {rows.length}
              </p>
              <p className="text-xs text-muted">จำนวนสลิปในงวดนี้</p>
            </div>
          </CardBody>
        </Card>
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-3 size-4 text-muted"
            aria-hidden
          />
          <label htmlFor="pay-search" className="sr-only">
            ค้นหาพนักงาน
          </label>
          <Input
            id="pay-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาชื่อหรือรหัสพนักงาน"
            className="pl-9"
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface">
          <EmptyState
            icon={Receipt}
            title="ไม่พบสลิปที่ตรงกับเงื่อนไข"
            description="ลองปรับคำค้นหาหรือเลือกงวดอื่น"
          />
        </div>
      ) : (
        <ul className="space-y-2.5">
          {rows.map((p) => {
            const e = empById.get(p.employeeId)!;
            return (
              <li key={p.id}>
                <Link
                  href={`/payroll/${p.id}`}
                  className="group flex items-center gap-4 rounded-[var(--radius-lg)] border border-border bg-surface p-3.5 shadow-xs transition-all hover:border-primary hover:shadow-md"
                >
                  <Avatar
                    src={e.avatarUrl}
                    alt={e.firstName}
                    fallback={initials(e.firstName, e.lastName)}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-ink group-hover:text-primary-ink">
                      {e.firstName} {e.lastName}
                    </p>
                    <p className="tnum text-xs text-muted">{e.employeeCode}</p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <p className="text-xs text-muted">รายรับรวม</p>
                    <p className="tnum text-sm font-medium text-ink-2">
                      {formatTHB(gross(p))}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted">สุทธิ</p>
                    <p className="tnum font-display font-bold text-ink">
                      {formatTHB(p.net)}
                    </p>
                  </div>
                  <Badge tone={p.status === "paid" ? "success" : "warning"}>
                    {p.status === "paid" ? "จ่ายแล้ว" : "กำลังดำเนินการ"}
                  </Badge>
                  <ChevronRight
                    className="hidden size-5 shrink-0 text-muted group-hover:text-primary sm:block"
                    aria-hidden
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
