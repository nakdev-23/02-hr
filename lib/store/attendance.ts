"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AttendanceRecord } from "@/lib/types";
import { generateAttendance } from "@/lib/data/attendance";
import { todayISO } from "@/lib/utils";

interface AttendanceState {
  records: AttendanceRecord[];
  todayFor: (employeeId: string) => AttendanceRecord | undefined;
  forEmployee: (employeeId: string) => AttendanceRecord[];
  checkIn: (employeeId: string) => void;
  checkOut: (employeeId: string) => void;
}

const LATE_THRESHOLD_MIN = 9 * 60 + 15; // 09:15

export const useAttendance = create<AttendanceState>()(
  persist(
    (set, get) => ({
      records: generateAttendance(),
      todayFor: (employeeId) => {
        const today = todayISO();
        return get().records.find(
          (r) => r.employeeId === employeeId && r.date === today,
        );
      },
      forEmployee: (employeeId) =>
        get()
          .records.filter((r) => r.employeeId === employeeId)
          .sort((a, b) => b.date.localeCompare(a.date)),
      checkIn: (employeeId) => {
        const today = todayISO();
        const now = new Date();
        const mins = now.getHours() * 60 + now.getMinutes();
        const status = mins > LATE_THRESHOLD_MIN ? "late" : "present";
        const iso = now.toISOString();
        set((s) => {
          const existing = s.records.find(
            (r) => r.employeeId === employeeId && r.date === today,
          );
          if (existing) {
            return {
              records: s.records.map((r) =>
                r.id === existing.id
                  ? { ...r, checkIn: iso, status }
                  : r,
              ),
            };
          }
          return {
            records: [
              {
                id: `att_${employeeId}_${today}`,
                employeeId,
                date: today,
                checkIn: iso,
                checkOut: null,
                status,
              },
              ...s.records,
            ],
          };
        });
      },
      checkOut: (employeeId) => {
        const today = todayISO();
        const iso = new Date().toISOString();
        set((s) => ({
          records: s.records.map((r) =>
            r.employeeId === employeeId && r.date === today
              ? { ...r, checkOut: iso }
              : r,
          ),
        }));
      },
    }),
    {
      name: "nkt-attendance",
      version: 2,
      // v2: today is no longer pre-seeded (so employees can clock in). Reset any
      // stale persisted data that still contains a pre-filled "today" record.
      migrate: () => ({ records: generateAttendance() }),
    },
  ),
);
