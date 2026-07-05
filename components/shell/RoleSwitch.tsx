"use client";

import { ShieldCheck, User } from "lucide-react";
import { useSession } from "@/lib/store/session";
import { useMounted } from "@/lib/hooks";
import { Segmented } from "@/components/ui/Segmented";
import { toast } from "@/lib/store/toast";
import type { Role } from "@/lib/types";

export function RoleSwitch({ size = "md" }: { size?: "sm" | "md" }) {
  const mounted = useMounted();
  const role = useSession((s) => s.role);
  const switchRole = useSession((s) => s.switchRole);

  const onSwitch = (r: Role) => {
    if (r === role) return;
    switchRole(r);
    toast.info(
      r === "hr_admin" ? "สลับเป็นมุมมองผู้ดูแล HR" : "สลับเป็นมุมมองพนักงาน",
      r === "hr_admin"
        ? "เห็นเมนูอนุมัติและข้อมูลทั้งองค์กร"
        : "เห็นเฉพาะข้อมูลของตัวเอง",
    );
  };

  return (
    <Segmented<Role>
      size={size}
      ariaLabel="สลับบทบาทผู้ใช้งาน"
      value={mounted ? role : "employee"}
      onChange={onSwitch}
      options={[
        {
          value: "employee",
          label: "พนักงาน",
          icon: <User className="size-4" aria-hidden />,
        },
        {
          value: "hr_admin",
          label: "ผู้ดูแล HR",
          icon: <ShieldCheck className="size-4" aria-hidden />,
        },
      ]}
    />
  );
}
