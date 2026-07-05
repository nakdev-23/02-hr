"use client";

import { useMemo } from "react";
import { Building2, Users } from "lucide-react";
import { useEmployees } from "@/lib/store/employees";
import { useMounted } from "@/lib/hooks";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { OrgTree, buildTree } from "@/components/org/OrgTree";
import { DEPARTMENTS, DEPARTMENT_TH } from "@/lib/types";

export default function OrgPage() {
  const mounted = useMounted();
  const employees = useEmployees((s) => s.employees);

  const tree = useMemo(() => buildTree(employees), [employees]);
  const deptCounts = useMemo(() => {
    const active = employees.filter((e) => e.status !== "resigned");
    return DEPARTMENTS.map((d) => ({
      dept: d,
      count: active.filter((e) => e.department === d).length,
    }));
  }, [employees]);

  if (!mounted) {
    return (
      <div>
        <Skeleton className="mb-6 h-8 w-48" />
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="ผังองค์กร"
        description="โครงสร้างการบังคับบัญชาและการกระจายพนักงานในแต่ละแผนก คลิกที่การ์ดเพื่อดูข้อมูลพนักงาน"
      />

      {/* Department distribution */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {deptCounts.map((d) => (
          <div
            key={d.dept}
            className="rounded-[var(--radius-lg)] border border-border bg-surface p-4"
          >
            <div className="flex items-center gap-2 text-muted">
              <Building2 className="size-4" aria-hidden />
              <p className="truncate text-xs font-medium">
                {DEPARTMENT_TH[d.dept]}
              </p>
            </div>
            <p className="tnum mt-2 flex items-baseline gap-1 font-display text-2xl font-bold text-ink">
              {d.count}
              <span className="text-xs font-normal text-muted">คน</span>
            </p>
          </div>
        ))}
      </div>

      <Card>
        <CardBody className="pt-5">
          <div className="mb-4 flex items-center gap-2 text-sm text-muted">
            <Users className="size-4" aria-hidden />
            สายการบังคับบัญชา
          </div>
          <div className="overflow-x-hidden">
            <OrgTree nodes={tree} />
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
