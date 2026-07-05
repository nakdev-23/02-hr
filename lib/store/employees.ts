"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Employee, EmployeeStatus, LeaveType } from "@/lib/types";
import { employees as seed } from "@/lib/data/employees";

interface EmployeesState {
  employees: Employee[];
  getById: (id: string) => Employee | undefined;
  updateStatus: (id: string, status: EmployeeStatus) => void;
  adjustLeaveUsed: (id: string, type: LeaveType, deltaDays: number) => void;
}

export const useEmployees = create<EmployeesState>()(
  persist(
    (set, get) => ({
      employees: seed,
      getById: (id) => get().employees.find((e) => e.id === id),
      updateStatus: (id, status) =>
        set((s) => ({
          employees: s.employees.map((e) =>
            e.id === id ? { ...e, status } : e,
          ),
        })),
      adjustLeaveUsed: (id, type, deltaDays) =>
        set((s) => ({
          employees: s.employees.map((e) => {
            if (e.id !== id) return e;
            const cur = e.leaveBalance[type];
            const nextUsed = Math.max(0, cur.used + deltaDays);
            return {
              ...e,
              leaveBalance: {
                ...e.leaveBalance,
                [type]: { ...cur, used: nextUsed },
              },
            };
          }),
        })),
    }),
    { name: "nkt-employees", version: 1 },
  ),
);
