import type { AttendanceRecord, AttendanceStatus } from "@/lib/types";
import { employees } from "./employees";
import { leaveRequests } from "./leave";
import { toISODate } from "@/lib/utils";

// Small deterministic PRNG so seed data is stable across SSR/CSR.
function seeded(str: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function approvedLeaveDates(employeeId: string): Set<string> {
  const set = new Set<string>();
  for (const lr of leaveRequests) {
    if (lr.employeeId !== employeeId || lr.status !== "approved") continue;
    const start = new Date(lr.startDate + "T00:00:00");
    const end = new Date(lr.endDate + "T00:00:00");
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      set.add(toISODate(new Date(d)));
    }
  }
  return set;
}

function timeOn(dateISO: string, h: number, m: number): string {
  // Normalize minute overflow (e.g. m=74 -> +1h, 14m) so we never build an
  // invalid time string like "08:74:00".
  h += Math.floor(m / 60);
  m = m % 60;
  return `${dateISO}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`;
}

/**
 * Generate attendance for the current month, up to (but NOT including) today.
 * Today is intentionally left unseeded so employees can clock in/out themselves
 * on the attendance page.
 */
export function generateAttendance(): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayDate = now.getDate();

  for (const emp of employees) {
    const rng = seeded(emp.id);
    const leaveDates = approvedLeaveDates(emp.id);

    for (let day = 1; day < todayDate; day++) {
      const d = new Date(year, month, day);
      const iso = toISODate(d);
      const dow = d.getDay(); // 0 Sun .. 6 Sat
      let status: AttendanceStatus;
      let checkIn: string | null = null;
      let checkOut: string | null = null;

      if (dow === 0 || dow === 6) {
        status = "weekend";
      } else if (leaveDates.has(iso)) {
        status = "leave";
      } else {
        const roll = rng();
        if (roll < 0.04) {
          status = "absent";
        } else if (roll < 0.12) {
          status = "wfh";
          checkIn = timeOn(iso, 8, 30 + Math.floor(rng() * 30));
          checkOut = timeOn(iso, 17, 30 + Math.floor(rng() * 29));
        } else if (roll < 0.24) {
          status = "late";
          checkIn = timeOn(iso, 9, 16 + Math.floor(rng() * 40));
          checkOut = timeOn(iso, 18, Math.floor(rng() * 40));
        } else {
          status = "present";
          checkIn = timeOn(iso, 8, 40 + Math.floor(rng() * 35));
          checkOut = timeOn(iso, 18, Math.floor(rng() * 45));
        }
      }

      records.push({
        id: `att_${emp.id}_${iso}`,
        employeeId: emp.id,
        date: iso,
        checkIn,
        checkOut,
        status,
      });
    }
  }
  return records;
}
