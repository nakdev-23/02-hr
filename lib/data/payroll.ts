import type { Payslip } from "@/lib/types";
import { employees } from "./employees";

function socialSecurity(base: number): number {
  // 5% capped at 750 THB/month (Thai SSO rule).
  return Math.min(Math.round(base * 0.05), 750);
}

function providentFund(base: number): number {
  return Math.round(base * 0.03);
}

function withholdingTax(annualIncome: number): number {
  // Simplified Thai progressive brackets on annualised income, per month.
  const brackets = [
    { upTo: 150000, rate: 0 },
    { upTo: 300000, rate: 0.05 },
    { upTo: 500000, rate: 0.1 },
    { upTo: 750000, rate: 0.15 },
    { upTo: 1000000, rate: 0.2 },
    { upTo: 2000000, rate: 0.25 },
    { upTo: 5000000, rate: 0.3 },
    { upTo: Infinity, rate: 0.35 },
  ];
  const taxable = Math.max(0, annualIncome - 160000); // rough allowances
  let tax = 0;
  let prev = 0;
  for (const b of brackets) {
    if (taxable > prev) {
      const slice = Math.min(taxable, b.upTo) - prev;
      tax += slice * b.rate;
      prev = b.upTo;
    } else break;
  }
  return Math.round(tax / 12);
}

// Fixed monthly allowance by level.
const allowanceByLevel: Record<string, number> = {
  executive: 15000,
  head: 8000,
  manager: 6000,
  lead: 5000,
  senior: 3000,
  junior: 1500,
};

const PERIODS = ["2026-04", "2026-05", "2026-06"];
const OT_BY_PERIOD: Record<string, number> = {
  "2026-04": 0.8,
  "2026-05": 1.0,
  "2026-06": 0.6,
};

export function generatePayslips(): Payslip[] {
  const slips: Payslip[] = [];
  for (const emp of employees) {
    if (emp.status === "resigned") continue;
    const allowance = allowanceByLevel[emp.level] ?? 1500;
    for (const period of PERIODS) {
      const base = emp.salary;
      const overtimeUnit = emp.level === "junior" || emp.level === "senior" ? 1 : 0;
      const overtime = Math.round(base * 0.02 * overtimeUnit * OT_BY_PERIOD[period]);
      // Mid-year bonus in June for active staff.
      const bonus = period === "2026-06" && emp.status === "active"
        ? Math.round(base * 0.5)
        : 0;
      const grossAnnual = (base + allowance) * 12 + bonus;
      const tax = withholdingTax(grossAnnual);
      const ss = socialSecurity(base);
      const pf = providentFund(base);
      const earnings = { base, allowance, overtime, bonus };
      const deductions = { tax, socialSecurity: ss, providentFund: pf, other: 0 };
      const gross = base + allowance + overtime + bonus;
      const totalDed = tax + ss + pf;
      const net = gross - totalDed;
      const [y, m] = period.split("-");
      slips.push({
        id: `ps_${emp.id}_${period}`,
        employeeId: emp.id,
        period,
        earnings,
        deductions,
        net,
        issuedDate: `${y}-${m}-25`,
        status: period === "2026-06" ? "paid" : "paid",
      });
    }
  }
  return slips;
}
