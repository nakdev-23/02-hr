# ระบบ HR ขนาดเล็ก

ระบบบุคคลสำหรับองค์กรเล็ก: ไดเรกทอรีพนักงาน, ขอลา→อนุมัติ→ตัดยอดวันลา, เช็คอิน/เช็คเอาต์, สลิปเงินเดือน (พิมพ์ได้), ผังองค์กร, ประกาศ

ส่วนหนึ่งของพอร์ตโฟลิโอ 10 เว็บ — ดูภาพรวมทั้งหมดที่ [`../README.md`](../README.md)

## Demo roles
employee / hr_admin (เลือกที่ /login) — เป็น **mock login** (ไม่มีรหัสผ่านจริง) ข้อมูลเก็บใน localStorage และคงอยู่หลัง refresh

## Routes
- `/`
- `/announcements`
- `/attendance`
- `/employees`
- `/employees/[id]`
- `/leave`
- `/leave/approvals`
- `/org`
- `/payroll`
- `/payroll/[id]`
- `/login`

## Tech stack
Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · **Zustand** (persist) · lucide-react · framer-motion · recharts

โค้ด/ข้อมูลเป็น mock ทั้งหมด ไม่มี backend — โฟลว์หลักทำงานครบผ่าน client store

## รันโปรเจกต์
```bash
npm install      # ครั้งแรกเท่านั้น
npm run dev      # http://localhost:3000
# หลายแอปพร้อมกัน: npm run dev -- -p 3005
npm run build    # production build
```

## โครงสร้าง
```
app/            routes (App Router)
components/      UI primitives + feature components
lib/store/       Zustand stores (persisted)
lib/data/        mock seed data (บริบทไทย)
lib/utils.ts     cn() + ตัวจัดรูปแบบ THB/วันที่
```

> ดีไซน์ยึด `_shared/design-systems/02-hr.md` (สร้างด้วย skill ui-ux-pro-max) และกฎ craft ของ impeccable
