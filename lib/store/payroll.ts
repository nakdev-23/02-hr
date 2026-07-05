"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Payslip } from "@/lib/types";
import { generatePayslips } from "@/lib/data/payroll";

interface PayrollState {
  payslips: Payslip[];
  getById: (id: string) => Payslip | undefined;
  forEmployee: (employeeId: string) => Payslip[];
}

export const usePayroll = create<PayrollState>()(
  persist(
    (_set, get) => ({
      payslips: generatePayslips(),
      getById: (id) => get().payslips.find((p) => p.id === id),
      forEmployee: (employeeId) =>
        get()
          .payslips.filter((p) => p.employeeId === employeeId)
          .sort((a, b) => b.period.localeCompare(a.period)),
    }),
    { name: "nkt-payroll", version: 1 },
  ),
);
