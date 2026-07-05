"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LeaveRequest, LeaveStatus, LeaveType } from "@/lib/types";
import { leaveRequests as seed } from "@/lib/data/leave";
import { useEmployees } from "./employees";
import { uid, daysBetween } from "@/lib/utils";

interface NewLeaveInput {
  employeeId: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
}

interface LeaveState {
  requests: LeaveRequest[];
  addRequest: (input: NewLeaveInput) => LeaveRequest;
  approve: (id: string, deciderId: string, note: string) => void;
  reject: (id: string, deciderId: string, note: string) => void;
  cancel: (id: string) => void;
  forEmployee: (employeeId: string) => LeaveRequest[];
  pending: () => LeaveRequest[];
}

export const useLeave = create<LeaveState>()(
  persist(
    (set, get) => ({
      requests: seed,
      addRequest: (input) => {
        const req: LeaveRequest = {
          id: uid("lr"),
          employeeId: input.employeeId,
          type: input.type,
          startDate: input.startDate,
          endDate: input.endDate,
          days: daysBetween(input.startDate, input.endDate),
          reason: input.reason.trim(),
          status: "pending",
          createdAt: new Date().toISOString(),
          decidedBy: null,
          decidedAt: null,
          decisionNote: null,
        };
        set((s) => ({ requests: [req, ...s.requests] }));
        return req;
      },
      approve: (id, deciderId, note) => {
        const req = get().requests.find((r) => r.id === id);
        if (!req || req.status !== "pending") return;
        // Deduct the balance from the employee on approval.
        useEmployees.getState().adjustLeaveUsed(req.employeeId, req.type, req.days);
        set((s) => ({
          requests: s.requests.map((r) =>
            r.id === id
              ? {
                  ...r,
                  status: "approved" as LeaveStatus,
                  decidedBy: deciderId,
                  decidedAt: new Date().toISOString(),
                  decisionNote: note.trim() || null,
                }
              : r,
          ),
        }));
      },
      reject: (id, deciderId, note) => {
        set((s) => ({
          requests: s.requests.map((r) =>
            r.id === id && r.status === "pending"
              ? {
                  ...r,
                  status: "rejected" as LeaveStatus,
                  decidedBy: deciderId,
                  decidedAt: new Date().toISOString(),
                  decisionNote: note.trim() || null,
                }
              : r,
          ),
        }));
      },
      cancel: (id) => {
        const req = get().requests.find((r) => r.id === id);
        if (!req || req.status !== "pending") return;
        set((s) => ({ requests: s.requests.filter((r) => r.id !== id) }));
      },
      forEmployee: (employeeId) =>
        get()
          .requests.filter((r) => r.employeeId === employeeId)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      pending: () =>
        get()
          .requests.filter((r) => r.status === "pending")
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    }),
    { name: "nkt-leave", version: 1 },
  ),
);
