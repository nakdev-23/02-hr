"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  LayoutGrid,
  Table as TableIcon,
  Mail,
  Phone,
  UserX,
  Users,
} from "lucide-react";
import { useEmployees } from "@/lib/store/employees";
import { useMounted } from "@/lib/hooks";
import { PageHeader } from "@/components/ui/PageHeader";
import { Input, Select } from "@/components/ui/Field";
import { Segmented } from "@/components/ui/Segmented";
import { Avatar } from "@/components/ui/Avatar";
import { EmployeeStatusBadge } from "@/components/ui/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { TableWrap, Th, Td } from "@/components/ui/Table";
import {
  DEPARTMENTS,
  DEPARTMENT_TH,
  EMPLOYEE_STATUS_TH,
  type Department,
  type EmployeeStatus,
} from "@/lib/types";
import { initials } from "@/lib/utils";

type View = "grid" | "table";
type DeptFilter = Department | "all";
type StatusFilter = EmployeeStatus | "all";

export default function EmployeesPage() {
  const mounted = useMounted();
  const employees = useEmployees((s) => s.employees);
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState<DeptFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [view, setView] = useState<View>("grid");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return employees
      .filter((e) => (dept === "all" ? true : e.department === dept))
      .filter((e) => (status === "all" ? true : e.status === status))
      .filter((e) => {
        if (!q) return true;
        return (
          `${e.firstName} ${e.lastName}`.toLowerCase().includes(q) ||
          e.nickname.toLowerCase().includes(q) ||
          e.position.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.employeeCode.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.employeeCode.localeCompare(b.employeeCode));
  }, [employees, query, dept, status]);

  return (
    <div>
      <PageHeader
        title="ทำเนียบพนักงาน"
        description="ค้นหาและดูข้อมูลพนักงานทั้งองค์กร แยกตามแผนกและสถานะการทำงาน"
        actions={
          <Segmented<View>
            ariaLabel="เลือกรูปแบบการแสดงผล"
            value={view}
            onChange={setView}
            options={[
              {
                value: "grid",
                label: "การ์ด",
                icon: <LayoutGrid className="size-4" aria-hidden />,
              },
              {
                value: "table",
                label: "ตาราง",
                icon: <TableIcon className="size-4" aria-hidden />,
              },
            ]}
          />
        }
      />

      {/* Filters */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <label htmlFor="emp-search" className="sr-only">
            ค้นหาพนักงาน
          </label>
          <Input
            id="emp-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาชื่อ ตำแหน่ง อีเมล หรือรหัสพนักงาน"
            className="pl-9"
          />
        </div>
        <div className="flex gap-3">
          <div className="min-w-40 flex-1 sm:flex-none">
            <label htmlFor="filter-dept" className="sr-only">
              กรองตามแผนก
            </label>
            <Select
              id="filter-dept"
              value={dept}
              onChange={(e) => setDept(e.target.value as DeptFilter)}
            >
              <option value="all">ทุกแผนก</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {DEPARTMENT_TH[d]}
                </option>
              ))}
            </Select>
          </div>
          <div className="min-w-36 flex-1 sm:flex-none">
            <label htmlFor="filter-status" className="sr-only">
              กรองตามสถานะ
            </label>
            <Select
              id="filter-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as StatusFilter)}
            >
              <option value="all">ทุกสถานะ</option>
              {(Object.keys(EMPLOYEE_STATUS_TH) as EmployeeStatus[]).map((s) => (
                <option key={s} value={s}>
                  {EMPLOYEE_STATUS_TH[s]}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      {!mounted ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface">
          <EmptyState
            icon={UserX}
            title="ไม่พบพนักงานที่ตรงกับเงื่อนไข"
            description="ลองปรับคำค้นหาหรือล้างตัวกรองเพื่อดูผลลัพธ์เพิ่มเติม"
          />
        </div>
      ) : (
        <>
          <p className="mb-3 flex items-center gap-1.5 text-sm text-muted">
            <Users className="size-4" aria-hidden />
            พบ <span className="font-semibold text-ink">{filtered.length}</span> คน
          </p>
          {view === "grid" ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((e) => (
                <Link
                  key={e.id}
                  href={`/employees/${e.id}`}
                  className="group flex flex-col rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-xs transition-all hover:border-primary hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)]"
                >
                  <div className="flex items-start justify-between">
                    <Avatar
                      src={e.avatarUrl}
                      alt={e.firstName}
                      fallback={initials(e.firstName, e.lastName)}
                      size="lg"
                    />
                    <EmployeeStatusBadge status={e.status} />
                  </div>
                  <h3 className="mt-3 font-display text-base font-semibold text-ink group-hover:text-primary-ink">
                    {e.firstName} {e.lastName}
                  </h3>
                  <p className="text-sm text-muted">({e.nickname})</p>
                  <p className="mt-1.5 line-clamp-2 text-sm text-ink-2">
                    {e.position.split(" (")[0]}
                  </p>
                  <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
                    <Badge tone="neutral">{DEPARTMENT_TH[e.department]}</Badge>
                    <span className="tnum ml-auto text-xs text-muted">
                      {e.employeeCode}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <TableWrap>
              <thead>
                <tr>
                  <Th>พนักงาน</Th>
                  <Th>รหัส</Th>
                  <Th>แผนก</Th>
                  <Th>ตำแหน่ง</Th>
                  <Th>ติดต่อ</Th>
                  <Th>สถานะ</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr
                    key={e.id}
                    className="group transition-colors hover:bg-surface-2"
                  >
                    <Td>
                      <Link
                        href={`/employees/${e.id}`}
                        className="flex items-center gap-3"
                      >
                        <Avatar
                          src={e.avatarUrl}
                          alt={e.firstName}
                          fallback={initials(e.firstName, e.lastName)}
                          size="md"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ink group-hover:text-primary-ink">
                            {e.firstName} {e.lastName}
                          </p>
                          <p className="truncate text-xs text-muted">
                            {e.nickname}
                          </p>
                        </div>
                      </Link>
                    </Td>
                    <Td>
                      <span className="tnum text-sm">{e.employeeCode}</span>
                    </Td>
                    <Td>{DEPARTMENT_TH[e.department]}</Td>
                    <Td>
                      <span className="text-sm">
                        {e.position.split(" (")[0]}
                      </span>
                    </Td>
                    <Td>
                      <div className="flex items-center gap-2 text-muted">
                        <a
                          href={`mailto:${e.email}`}
                          aria-label={`ส่งอีเมลถึง ${e.firstName}`}
                          className="hover:text-primary"
                        >
                          <Mail className="size-4" aria-hidden />
                        </a>
                        <a
                          href={`tel:${e.phone}`}
                          aria-label={`โทรหา ${e.firstName}`}
                          className="hover:text-primary"
                        >
                          <Phone className="size-4" aria-hidden />
                        </a>
                      </div>
                    </Td>
                    <Td>
                      <EmployeeStatusBadge status={e.status} />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          )}
        </>
      )}
    </div>
  );
}
