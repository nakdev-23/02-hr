"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Role } from "@/lib/types";
import { CURRENT_EMPLOYEE_ID, HR_ADMIN_ID } from "@/lib/data/employees";

interface SessionState {
  authed: boolean;
  role: Role;
  currentEmployeeId: string;
  login: (role: Role) => void;
  switchRole: (role: Role) => void;
  logout: () => void;
}

const idForRole = (role: Role) =>
  role === "hr_admin" ? HR_ADMIN_ID : CURRENT_EMPLOYEE_ID;

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      authed: false,
      role: "employee",
      currentEmployeeId: CURRENT_EMPLOYEE_ID,
      login: (role) =>
        set({ authed: true, role, currentEmployeeId: idForRole(role) }),
      switchRole: (role) =>
        set({ role, currentEmployeeId: idForRole(role) }),
      logout: () => set({ authed: false }),
    }),
    { name: "nkt-session", version: 1 },
  ),
);
