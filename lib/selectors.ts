import type { Employee, LeaveRequest } from "@/lib/types";
import { daysUntilAnnual } from "@/lib/utils";

export interface UpcomingEvent {
  employee: Employee;
  kind: "birthday" | "anniversary";
  inDays: number;
  years?: number; // for anniversaries
}

/** Birthdays + work anniversaries within the next `within` days. */
export function upcomingEvents(
  employees: Employee[],
  within = 30,
): UpcomingEvent[] {
  const events: UpcomingEvent[] = [];
  for (const e of employees) {
    if (e.status === "resigned") continue;
    const bd = daysUntilAnnual(e.birthDate);
    if (bd <= within) events.push({ employee: e, kind: "birthday", inDays: bd });
    const ann = daysUntilAnnual(e.startDate);
    if (ann <= within) {
      const years = new Date().getFullYear() - new Date(e.startDate).getFullYear();
      if (years > 0)
        events.push({ employee: e, kind: "anniversary", inDays: ann, years });
    }
  }
  return events.sort((a, b) => a.inDays - b.inDays);
}

const MONTH_LABELS_TH = [
  "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
  "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
];

export interface LeaveTrendPoint {
  month: string;
  annual: number;
  sick: number;
  personal: number;
}

/** Approved leave days per month for the last `months` months. */
export function leaveTrend(
  requests: LeaveRequest[],
  months = 6,
): LeaveTrendPoint[] {
  const now = new Date();
  const buckets: LeaveTrendPoint[] = [];
  const index = new Map<string, LeaveTrendPoint>();

  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const point: LeaveTrendPoint = {
      month: MONTH_LABELS_TH[d.getMonth()],
      annual: 0,
      sick: 0,
      personal: 0,
    };
    buckets.push(point);
    index.set(key, point);
  }

  for (const r of requests) {
    if (r.status !== "approved") continue;
    if (r.type === "maternity") continue; // long-tail, skip from the trend
    const start = new Date(r.startDate + "T00:00:00");
    const end = new Date(r.endDate + "T00:00:00");
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const point = index.get(key);
      if (point) point[r.type] += 1;
    }
  }

  return buckets;
}
