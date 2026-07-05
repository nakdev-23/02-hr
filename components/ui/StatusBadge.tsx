import { Badge } from "./Badge";
import {
  ATTENDANCE_STATUS_TH,
  EMPLOYEE_STATUS_TH,
  LEAVE_STATUS_TH,
  type AttendanceStatus,
  type EmployeeStatus,
  type LeaveStatus,
} from "@/lib/types";

type Tone = "neutral" | "primary" | "accent" | "success" | "warning" | "danger";

const employeeTone: Record<EmployeeStatus, Tone> = {
  active: "success",
  on_leave: "warning",
  probation: "accent",
  resigned: "neutral",
};

const leaveTone: Record<LeaveStatus, Tone> = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
};

const attendanceTone: Record<AttendanceStatus, Tone> = {
  present: "success",
  late: "warning",
  absent: "danger",
  leave: "accent",
  wfh: "primary",
  weekend: "neutral",
};

export function EmployeeStatusBadge({ status }: { status: EmployeeStatus }) {
  return (
    <Badge tone={employeeTone[status]} dot>
      {EMPLOYEE_STATUS_TH[status]}
    </Badge>
  );
}

export function LeaveStatusBadge({ status }: { status: LeaveStatus }) {
  return (
    <Badge tone={leaveTone[status]} dot>
      {LEAVE_STATUS_TH[status]}
    </Badge>
  );
}

export function AttendanceStatusBadge({ status }: { status: AttendanceStatus }) {
  return <Badge tone={attendanceTone[status]}>{ATTENDANCE_STATUS_TH[status]}</Badge>;
}
