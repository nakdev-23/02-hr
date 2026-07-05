"use client";

import { useMemo, useState } from "react";
import { CalendarPlus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Label, Select, Input, Textarea, FieldError } from "@/components/ui/Field";
import { useLeave } from "@/lib/store/leave";
import { toast } from "@/lib/store/toast";
import {
  LEAVE_TYPES,
  LEAVE_TYPE_TH,
  type Employee,
  type LeaveType,
} from "@/lib/types";
import { daysBetween, rangesOverlap, todayISO, formatNumber } from "@/lib/utils";

export function RequestLeaveModal({
  open,
  onClose,
  employee,
}: {
  open: boolean;
  onClose: () => void;
  employee: Employee;
}) {
  const requests = useLeave((s) => s.requests);
  const addRequest = useLeave((s) => s.addRequest);

  const [type, setType] = useState<LeaveType>("annual");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);

  const reset = () => {
    setType("annual");
    setStartDate("");
    setEndDate("");
    setReason("");
    setTouched({});
  };

  const days =
    startDate && endDate && endDate >= startDate
      ? daysBetween(startDate, endDate)
      : 0;

  const balance = employee.leaveBalance[type];
  const remaining = balance.total - balance.used;

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    const today = todayISO();
    if (!startDate) e.startDate = "กรุณาเลือกวันเริ่มลา";
    else if (startDate < today) e.startDate = "ไม่สามารถลาย้อนหลังได้ เลือกวันที่ตั้งแต่วันนี้เป็นต้นไป";
    if (!endDate) e.endDate = "กรุณาเลือกวันสิ้นสุด";
    else if (startDate && endDate < startDate)
      e.endDate = "วันสิ้นสุดต้องไม่ก่อนวันเริ่มลา";
    if (!reason.trim()) e.reason = "กรุณาระบุเหตุผลการลา";
    else if (reason.trim().length < 10)
      e.reason = "กรุณาระบุเหตุผลอย่างน้อย 10 ตัวอักษร";

    if (days > 0 && remaining >= 0 && days > remaining && balance.total > 0)
      e.type = `สิทธิ${LEAVE_TYPE_TH[type]}คงเหลือ ${remaining} วัน แต่คุณขอลา ${days} วัน`;
    if (balance.total === 0)
      e.type = `คุณไม่มีสิทธิ${LEAVE_TYPE_TH[type]}`;

    if (startDate && endDate && endDate >= startDate) {
      const overlap = requests.find(
        (r) =>
          r.employeeId === employee.id &&
          r.status !== "rejected" &&
          rangesOverlap(startDate, endDate, r.startDate, r.endDate),
      );
      if (overlap)
        e.overlap = "ช่วงวันที่นี้ทับซ้อนกับคำขอลาที่มีอยู่แล้ว กรุณาเลือกช่วงอื่น";
    }
    return e;
  }, [startDate, endDate, reason, days, remaining, balance.total, type, requests, employee.id]);

  const isValid = Object.keys(errors).length === 0 && days > 0;

  const show = (k: string) => touched[k] || touched._submit;

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    setTouched((t) => ({ ...t, _submit: true }));
    if (!isValid) return;
    setSubmitting(true);
    // Simulate async round-trip to the store.
    setTimeout(() => {
      addRequest({ employeeId: employee.id, type, startDate, endDate, reason });
      setSubmitting(false);
      toast.success(
        "ส่งคำขอลาเรียบร้อย",
        `${LEAVE_TYPE_TH[type]} ${days} วัน กำลังรอฝ่าย HR พิจารณา`,
      );
      reset();
      onClose();
    }, 550);
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="ยื่นคำขอลา"
      description="กรอกรายละเอียดการลา ระบบจะส่งให้ฝ่าย HR พิจารณา"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="leave-type" required>
            ประเภทการลา
          </Label>
          <Select
            id="leave-type"
            value={type}
            onChange={(e) => setType(e.target.value as LeaveType)}
            invalid={show("type") && !!errors.type}
          >
            {LEAVE_TYPES.map((t) => {
              const b = employee.leaveBalance[t];
              return (
                <option key={t} value={t}>
                  {LEAVE_TYPE_TH[t]} (เหลือ {b.total - b.used}/{b.total} วัน)
                </option>
              );
            })}
          </Select>
          <FieldError>{show("type") ? errors.type : undefined}</FieldError>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="leave-start" required>
              วันเริ่มลา
            </Label>
            <Input
              id="leave-start"
              type="date"
              value={startDate}
              min={todayISO()}
              onChange={(e) => setStartDate(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, startDate: true }))}
              invalid={show("startDate") && !!errors.startDate}
            />
            <FieldError>
              {show("startDate") ? errors.startDate : undefined}
            </FieldError>
          </div>
          <div>
            <Label htmlFor="leave-end" required>
              วันสิ้นสุด
            </Label>
            <Input
              id="leave-end"
              type="date"
              value={endDate}
              min={startDate || todayISO()}
              onChange={(e) => setEndDate(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, endDate: true }))}
              invalid={show("endDate") && !!errors.endDate}
            />
            <FieldError>
              {show("endDate") ? errors.endDate : undefined}
            </FieldError>
          </div>
        </div>

        {days > 0 && !errors.startDate && !errors.endDate && (
          <div className="flex items-center justify-between rounded-[var(--radius-md)] bg-surface-2 px-3.5 py-2.5 text-sm">
            <span className="text-ink-2">รวมจำนวนวันลา</span>
            <span className="tnum font-semibold text-ink">
              {formatNumber(days)} วัน
            </span>
          </div>
        )}

        {show("overlap") && errors.overlap && (
          <FieldError>{errors.overlap}</FieldError>
        )}

        <div>
          <Label htmlFor="leave-reason" required>
            เหตุผลการลา
          </Label>
          <Textarea
            id="leave-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, reason: true }))}
            placeholder="เช่น เดินทางไปต่างจังหวัดกับครอบครัว"
            invalid={show("reason") && !!errors.reason}
            maxLength={280}
          />
          <FieldError>{show("reason") ? errors.reason : undefined}</FieldError>
        </div>

        <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={handleClose}>
            ยกเลิก
          </Button>
          <Button type="submit" loading={submitting}>
            <CalendarPlus className="size-4" aria-hidden />
            ส่งคำขอลา
          </Button>
        </div>
      </form>
    </Modal>
  );
}
