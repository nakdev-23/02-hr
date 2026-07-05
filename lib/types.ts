export type Role = "employee" | "hr_admin";

export type Department =
  | "Engineering"
  | "Sales"
  | "HR"
  | "Finance"
  | "Marketing";

export const DEPARTMENTS: Department[] = [
  "Engineering",
  "Sales",
  "HR",
  "Finance",
  "Marketing",
];

export const DEPARTMENT_TH: Record<Department, string> = {
  Engineering: "วิศวกรรม",
  Sales: "ฝ่ายขาย",
  HR: "ทรัพยากรบุคคล",
  Finance: "การเงิน",
  Marketing: "การตลาด",
};

export type EmployeeStatus = "active" | "on_leave" | "probation" | "resigned";

export const EMPLOYEE_STATUS_TH: Record<EmployeeStatus, string> = {
  active: "ทำงานปกติ",
  on_leave: "กำลังลา",
  probation: "ทดลองงาน",
  resigned: "ลาออกแล้ว",
};

export type LeaveType = "annual" | "sick" | "personal" | "maternity";

export const LEAVE_TYPES: LeaveType[] = [
  "annual",
  "sick",
  "personal",
  "maternity",
];

export const LEAVE_TYPE_TH: Record<LeaveType, string> = {
  annual: "ลาพักร้อน",
  sick: "ลาป่วย",
  personal: "ลากิจ",
  maternity: "ลาคลอด",
};

export type LeaveStatus = "pending" | "approved" | "rejected";

export const LEAVE_STATUS_TH: Record<LeaveStatus, string> = {
  pending: "รออนุมัติ",
  approved: "อนุมัติแล้ว",
  rejected: "ไม่อนุมัติ",
};

export type LeaveBalance = Record<LeaveType, { total: number; used: number }>;

export interface EmployeeDocument {
  name: string;
  type: "contract" | "id" | "certificate" | "tax" | "other";
  uploadedAt: string;
}

export interface Employee {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  nickname: string;
  email: string;
  phone: string;
  department: Department;
  position: string;
  level: "junior" | "senior" | "lead" | "manager" | "head" | "executive";
  managerId: string | null;
  avatarUrl: string;
  status: EmployeeStatus;
  startDate: string; // ISO
  birthDate: string; // ISO
  location: string;
  salary: number;
  bankName: string;
  bankAccount: string;
  leaveBalance: LeaveBalance;
  documents: EmployeeDocument[];
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: LeaveType;
  startDate: string; // ISO
  endDate: string; // ISO
  days: number;
  reason: string;
  status: LeaveStatus;
  createdAt: string; // ISO datetime
  decidedBy: string | null;
  decidedAt: string | null;
  decisionNote: string | null;
}

export type AttendanceStatus =
  | "present"
  | "late"
  | "absent"
  | "leave"
  | "wfh"
  | "weekend";

export const ATTENDANCE_STATUS_TH: Record<AttendanceStatus, string> = {
  present: "มาปกติ",
  late: "มาสาย",
  absent: "ขาดงาน",
  leave: "ลา",
  wfh: "ทำงานที่บ้าน",
  weekend: "วันหยุด",
};

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string; // ISO date
  checkIn: string | null; // ISO datetime
  checkOut: string | null; // ISO datetime
  status: AttendanceStatus;
}

export interface Payslip {
  id: string;
  employeeId: string;
  period: string; // YYYY-MM
  earnings: {
    base: number;
    allowance: number;
    overtime: number;
    bonus: number;
  };
  deductions: {
    tax: number;
    socialSecurity: number;
    providentFund: number;
    other: number;
  };
  net: number;
  issuedDate: string; // ISO date
  status: "paid" | "processing";
}

export type AnnouncementCategory =
  | "general"
  | "policy"
  | "event"
  | "benefit"
  | "urgent";

export const ANNOUNCEMENT_CATEGORY_TH: Record<AnnouncementCategory, string> = {
  general: "ทั่วไป",
  policy: "นโยบาย",
  event: "กิจกรรม",
  benefit: "สวัสดิการ",
  urgent: "ด่วน",
};

export interface Announcement {
  id: string;
  title: string;
  body: string;
  category: AnnouncementCategory;
  authorId: string;
  createdAt: string; // ISO datetime
  pinned: boolean;
}
