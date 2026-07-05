"use client";

import Link from "next/link";
import { Users } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { DEPARTMENT_TH, type Employee } from "@/lib/types";
import { initials } from "@/lib/utils";

export interface OrgNodeData {
  employee: Employee;
  children: OrgNodeData[];
}

export function buildTree(employees: Employee[]): OrgNodeData[] {
  const byManager = new Map<string | null, Employee[]>();
  for (const e of employees) {
    if (e.status === "resigned") continue;
    const key = e.managerId;
    if (!byManager.has(key)) byManager.set(key, []);
    byManager.get(key)!.push(e);
  }
  const build = (managerId: string | null): OrgNodeData[] =>
    (byManager.get(managerId) ?? [])
      .sort((a, b) => a.employeeCode.localeCompare(b.employeeCode))
      .map((employee) => ({ employee, children: build(employee.id) }));
  return build(null);
}

function NodeCard({
  employee,
  reportCount,
}: {
  employee: Employee;
  reportCount: number;
}) {
  return (
    <Link
      href={`/employees/${employee.id}`}
      className="group inline-flex min-w-[210px] max-w-[240px] items-center gap-3 rounded-[var(--radius-lg)] border border-border bg-surface p-3 shadow-xs transition-all hover:border-primary hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)]"
    >
      <Avatar
        src={employee.avatarUrl}
        alt={employee.firstName}
        fallback={initials(employee.firstName, employee.lastName)}
        size="md"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink group-hover:text-primary-ink">
          {employee.firstName} {employee.lastName}
        </p>
        <p className="truncate text-xs text-muted">
          {employee.position.split(" (")[0]}
        </p>
        <div className="mt-1.5 flex items-center gap-1.5">
          <Badge tone="neutral">{DEPARTMENT_TH[employee.department]}</Badge>
          {reportCount > 0 && (
            <span className="tnum inline-flex items-center gap-0.5 text-[11px] text-muted">
              <Users className="size-3" aria-hidden />
              {reportCount}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

/** Recursive, indentation-based tree — responsive with no horizontal scroll. */
export function OrgTree({ nodes, depth = 0 }: { nodes: OrgNodeData[]; depth?: number }) {
  return (
    <ul className={depth === 0 ? "space-y-3" : "space-y-3"}>
      {nodes.map((node) => (
        <li key={node.employee.id}>
          <div className="flex items-start gap-2">
            <NodeCard
              employee={node.employee}
              reportCount={node.children.length}
            />
          </div>
          {node.children.length > 0 && (
            <div className="relative mt-3 pl-5 sm:pl-7">
              <span
                className="absolute left-2 top-0 bottom-3 w-px bg-border-strong sm:left-3"
                aria-hidden
              />
              <OrgTree nodes={node.children} depth={depth + 1} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
