"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Hexagon,
  User,
  ShieldCheck,
  ArrowRight,
  CalendarCheck,
  Clock,
  Wallet,
  Users,
  ClipboardCheck,
  Megaphone,
} from "lucide-react";
import { useSession } from "@/lib/store/session";
import { useMounted } from "@/lib/hooks";
import { useEmployees } from "@/lib/store/employees";
import { CURRENT_EMPLOYEE_ID, HR_ADMIN_ID, COMPANY_NAME } from "@/lib/data/employees";
import { Avatar } from "@/components/ui/Avatar";
import { initials } from "@/lib/utils";
import type { Role } from "@/lib/types";

const roleCards: {
  role: Role;
  personaId: string;
  icon: typeof User;
  title: string;
  blurb: string;
  perks: { icon: typeof User; label: string }[];
}[] = [
  {
    role: "employee",
    personaId: CURRENT_EMPLOYEE_ID,
    icon: User,
    title: "พนักงาน",
    blurb: "จัดการเรื่องส่วนตัวของคุณ — ยื่นลา ลงเวลา และดูสลิปเงินเดือน",
    perks: [
      { icon: CalendarCheck, label: "ยื่นและติดตามการลา" },
      { icon: Clock, label: "ลงเวลาเข้า–ออกงาน" },
      { icon: Wallet, label: "ดูสลิปเงินเดือน" },
    ],
  },
  {
    role: "hr_admin",
    personaId: HR_ADMIN_ID,
    icon: ShieldCheck,
    title: "ผู้ดูแล HR",
    blurb: "ดูแลทั้งองค์กร — อนุมัติการลา จัดการพนักงาน และออกประกาศ",
    perks: [
      { icon: ClipboardCheck, label: "อนุมัติ/ปฏิเสธการลา" },
      { icon: Users, label: "จัดการข้อมูลพนักงาน" },
      { icon: Megaphone, label: "ประกาศถึงทั้งบริษัท" },
    ],
  },
];

export default function LoginPage() {
  const mounted = useMounted();
  const router = useRouter();
  const login = useSession((s) => s.login);
  const authed = useSession((s) => s.authed);
  const getById = useEmployees((s) => s.getById);

  useEffect(() => {
    if (mounted && authed) router.replace("/");
  }, [mounted, authed, router]);

  const onPick = (role: Role) => {
    login(role);
    router.push("/");
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-ink p-10 text-white lg:flex xl:p-14">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.09]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "22px 22px",
          }}
          aria-hidden
        />
        <div className="relative flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-[var(--radius-md)] bg-primary text-on-primary">
            <Hexagon className="size-6" aria-hidden />
          </span>
          <div className="leading-tight">
            <p className="font-display text-lg font-bold">Nakatech HR</p>
            <p className="text-sm text-white/60">Human Resource Console</p>
          </div>
        </div>

        <div className="relative max-w-md">
          <h1 className="font-display text-4xl font-bold leading-tight xl:text-[42px]">
            บริหารคนทั้งองค์กร
            <br />
            ในที่เดียว
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-white/70">
            ระบบทรัพยากรบุคคลสำหรับทีมขนาดเล็ก — ดูแลพนักงาน การลา การลงเวลา
            เงินเดือน และการสื่อสารภายใน ด้วยหน้าจอที่สะอาดและเข้าใจง่าย
          </p>
          <dl className="mt-9 grid grid-cols-3 gap-5">
            {[
              { n: "20", l: "พนักงาน" },
              { n: "5", l: "แผนก" },
              { n: "8", l: "โมดูลหลัก" },
            ].map((s) => (
              <div key={s.l}>
                <dt className="tnum text-3xl font-bold text-white">{s.n}</dt>
                <dd className="mt-0.5 text-sm text-white/55">{s.l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="relative text-sm text-white/45">{COMPANY_NAME}</p>
      </div>

      {/* Login panel */}
      <div className="flex flex-col justify-center bg-bg px-5 py-12 sm:px-10">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex size-10 items-center justify-center rounded-[var(--radius-md)] bg-primary text-on-primary">
              <Hexagon className="size-5" aria-hidden />
            </span>
            <p className="font-display text-lg font-bold text-ink">Nakatech HR</p>
          </div>

          <h2 className="font-display text-2xl font-bold text-ink">
            เลือกบทบาทเพื่อเข้าสู่ระบบ
          </h2>
          <p className="mt-2 text-sm text-muted">
            นี่คือระบบสาธิต ไม่ต้องใช้รหัสผ่าน — เลือกบทบาทเพื่อทดลองใช้งาน
            คุณสามารถสลับบทบาทได้ตลอดเวลาจากแถบด้านบน
          </p>

          <div className="mt-7 space-y-4">
            {roleCards.map((card) => {
              const persona = mounted ? getById(card.personaId) : undefined;
              const Icon = card.icon;
              return (
                <button
                  key={card.role}
                  onClick={() => onPick(card.role)}
                  className="group block w-full rounded-[var(--radius-lg)] border border-border bg-surface p-5 text-left shadow-xs transition-all hover:border-primary hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)] cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-[var(--radius-md)] bg-primary-soft text-primary-ink">
                      <Icon className="size-6" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-lg font-semibold text-ink">
                          {card.title}
                        </h3>
                      </div>
                      <p className="mt-0.5 text-sm text-muted">{card.blurb}</p>
                    </div>
                    <ArrowRight
                      className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                      aria-hidden
                    />
                  </div>

                  <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-border pt-3.5">
                    {card.perks.map((p) => {
                      const PIcon = p.icon;
                      return (
                        <li
                          key={p.label}
                          className="flex items-center gap-1.5 text-xs text-ink-2"
                        >
                          <PIcon className="size-3.5 text-primary" aria-hidden />
                          {p.label}
                        </li>
                      );
                    })}
                  </ul>

                  {persona && (
                    <div className="mt-4 flex items-center gap-2.5 rounded-[var(--radius-md)] bg-surface-2 px-3 py-2">
                      <Avatar
                        src={persona.avatarUrl}
                        alt={persona.firstName}
                        fallback={initials(persona.firstName, persona.lastName)}
                        size="sm"
                      />
                      <p className="text-xs text-muted">
                        เข้าใช้งานในนาม{" "}
                        <span className="font-medium text-ink">
                          {persona.firstName} {persona.lastName}
                        </span>{" "}
                        · {persona.position.split(" (")[0]}
                      </p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
