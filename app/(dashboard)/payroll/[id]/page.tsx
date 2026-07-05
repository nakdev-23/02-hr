"use client";

import { use } from "react";
import { Printer, Hexagon, ShieldAlert, Receipt } from "lucide-react";
import { useEmployees } from "@/lib/store/employees";
import { usePayroll } from "@/lib/store/payroll";
import { useSession } from "@/lib/store/session";
import { useMounted } from "@/lib/hooks";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { COMPANY_NAME, COMPANY_NAME_EN } from "@/lib/data/employees";
import {
  DEPARTMENT_TH,
  type Payslip,
} from "@/lib/types";
import {
  formatTHB2,
  formatThaiMonth,
  formatThaiDate,
  initials,
} from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";

function LineItems({
  title,
  items,
  total,
  totalLabel,
}: {
  title: string;
  items: { label: string; value: number }[];
  total: number;
  totalLabel: string;
}) {
  return (
    <div>
      <h3 className="mb-2 font-display text-sm font-semibold uppercase tracking-wide text-muted">
        {title}
      </h3>
      <dl className="divide-y divide-border rounded-[var(--radius-md)] border border-border">
        {items.map((it) => (
          <div
            key={it.label}
            className="flex items-center justify-between px-3.5 py-2.5 text-sm"
          >
            <dt className="text-ink-2">{it.label}</dt>
            <dd className="tnum font-medium text-ink">
              {it.value > 0 ? formatTHB2(it.value) : "—"}
            </dd>
          </div>
        ))}
        <div className="flex items-center justify-between bg-surface-2 px-3.5 py-2.5 text-sm font-semibold">
          <dt className="text-ink">{totalLabel}</dt>
          <dd className="tnum text-ink">{formatTHB2(total)}</dd>
        </div>
      </dl>
    </div>
  );
}

export default function PayslipPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const mounted = useMounted();
  const role = useSession((s) => s.role);
  const currentId = useSession((s) => s.currentEmployeeId);
  const payslips = usePayroll((s) => s.payslips);
  const employees = useEmployees((s) => s.employees);

  if (!mounted) {
    return (
      <div>
        <Skeleton className="mb-6 h-4 w-32" />
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  const slip: Payslip | undefined = payslips.find((p) => p.id === id);
  const emp = slip ? employees.find((e) => e.id === slip.employeeId) : undefined;

  if (!slip || !emp) {
    return (
      <div>
        <PageHeader title="ไม่พบสลิปเงินเดือน" backHref="/payroll" backLabel="กลับไปหน้าเงินเดือน" />
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface">
          <EmptyState icon={Receipt} title="ไม่พบสลิปเงินเดือนนี้" />
        </div>
      </div>
    );
  }

  if (role !== "hr_admin" && slip.employeeId !== currentId) {
    return (
      <div>
        <PageHeader title="สลิปเงินเดือน" backHref="/payroll" backLabel="กลับไปหน้าเงินเดือน" />
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface">
          <EmptyState
            icon={ShieldAlert}
            title="ไม่มีสิทธิ์เข้าถึง"
            description="คุณสามารถดูได้เฉพาะสลิปเงินเดือนของตัวเองเท่านั้น"
          />
        </div>
      </div>
    );
  }

  const earnings = [
    { label: "เงินเดือนพื้นฐาน", value: slip.earnings.base },
    { label: "ค่าตำแหน่ง/ค่าครองชีพ", value: slip.earnings.allowance },
    { label: "ค่าล่วงเวลา (OT)", value: slip.earnings.overtime },
    { label: "โบนัส", value: slip.earnings.bonus },
  ];
  const totalEarn =
    slip.earnings.base + slip.earnings.allowance + slip.earnings.overtime + slip.earnings.bonus;

  const deductions = [
    { label: "ภาษีหัก ณ ที่จ่าย", value: slip.deductions.tax },
    { label: "ประกันสังคม", value: slip.deductions.socialSecurity },
    { label: "กองทุนสำรองเลี้ยงชีพ", value: slip.deductions.providentFund },
    { label: "อื่นๆ", value: slip.deductions.other },
  ];
  const totalDed =
    slip.deductions.tax +
    slip.deductions.socialSecurity +
    slip.deductions.providentFund +
    slip.deductions.other;

  return (
    <div>
      <div className="no-print">
        <PageHeader
          title="สลิปเงินเดือน"
          backHref="/payroll"
          backLabel="กลับไปหน้าเงินเดือน"
          actions={
            <Button onClick={() => window.print()}>
              <Printer className="size-4" aria-hidden />
              พิมพ์สลิป
            </Button>
          }
        />
      </div>

      <div className="print-area mx-auto max-w-3xl rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-xs sm:p-9">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-[var(--radius-md)] bg-primary text-on-primary">
              <Hexagon className="size-6" aria-hidden />
            </span>
            <div>
              <p className="font-display text-lg font-bold text-ink">{COMPANY_NAME}</p>
              <p className="text-xs text-muted">{COMPANY_NAME_EN}</p>
            </div>
          </div>
          <div className="sm:text-right">
            <p className="font-display text-sm font-semibold uppercase tracking-wide text-muted">
              สลิปเงินเดือน / Payslip
            </p>
            <p className="mt-0.5 font-display text-lg font-bold text-ink">
              {formatThaiMonth(slip.period + "-01")}
            </p>
            <p className="tnum text-xs text-muted">เลขที่ {slip.id.toUpperCase()}</p>
          </div>
        </div>

        {/* Employee info */}
        <div className="grid grid-cols-1 gap-4 border-b border-border py-6 sm:grid-cols-2">
          <div className="flex items-center gap-3">
            <Avatar
              src={emp.avatarUrl}
              alt={emp.firstName}
              fallback={initials(emp.firstName, emp.lastName)}
              size="lg"
            />
            <div>
              <p className="font-display font-semibold text-ink">
                {emp.firstName} {emp.lastName}
              </p>
              <p className="text-sm text-muted">{emp.position.split(" (")[0]}</p>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm sm:justify-self-end">
            <dt className="text-muted">รหัสพนักงาน</dt>
            <dd className="tnum text-right font-medium text-ink">{emp.employeeCode}</dd>
            <dt className="text-muted">แผนก</dt>
            <dd className="text-right font-medium text-ink">
              {DEPARTMENT_TH[emp.department]}
            </dd>
            <dt className="text-muted">วันที่จ่าย</dt>
            <dd className="text-right font-medium text-ink">
              {formatThaiDate(slip.issuedDate)}
            </dd>
            <dt className="text-muted">ธนาคาร</dt>
            <dd className="text-right font-medium text-ink">{emp.bankName}</dd>
          </dl>
        </div>

        {/* Earnings & deductions */}
        <div className="grid grid-cols-1 gap-6 py-6 sm:grid-cols-2 print-break">
          <LineItems
            title="รายรับ"
            items={earnings}
            total={totalEarn}
            totalLabel="รวมรายรับ"
          />
          <LineItems
            title="รายการหัก"
            items={deductions}
            total={totalDed}
            totalLabel="รวมรายการหัก"
          />
        </div>

        {/* Net */}
        <div className="flex flex-col gap-1 rounded-[var(--radius-lg)] bg-primary-soft px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-primary-ink">เงินเดือนสุทธิที่ได้รับ</p>
            <p className="text-xs text-primary-ink/70">
              รายรับรวม {formatTHB2(totalEarn)} หักทั้งสิ้น {formatTHB2(totalDed)}
            </p>
          </div>
          <p className="tnum font-display text-3xl font-bold text-primary-ink">
            {formatTHB2(slip.net)}
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          เอกสารนี้ออกโดยระบบอัตโนมัติ ใช้เพื่อการอ้างอิงภายในเท่านั้น ·{" "}
          {COMPANY_NAME_EN}
        </p>
      </div>
    </div>
  );
}
