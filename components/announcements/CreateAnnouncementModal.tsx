"use client";

import { useMemo, useState } from "react";
import { Send } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Label, Input, Textarea, Select, FieldError } from "@/components/ui/Field";
import { useAnnouncements } from "@/lib/store/announcements";
import { toast } from "@/lib/store/toast";
import {
  ANNOUNCEMENT_CATEGORY_TH,
  type AnnouncementCategory,
} from "@/lib/types";

const CATEGORIES = Object.keys(
  ANNOUNCEMENT_CATEGORY_TH,
) as AnnouncementCategory[];

export function CreateAnnouncementModal({
  open,
  onClose,
  authorId,
}: {
  open: boolean;
  onClose: () => void;
  authorId: string;
}) {
  const add = useAnnouncements((s) => s.add);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<AnnouncementCategory>("general");
  const [pinned, setPinned] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = "กรุณากรอกหัวข้อประกาศ";
    else if (title.trim().length < 5) e.title = "หัวข้อสั้นเกินไป (อย่างน้อย 5 ตัวอักษร)";
    if (!body.trim()) e.body = "กรุณากรอกเนื้อหาประกาศ";
    else if (body.trim().length < 20)
      e.body = "เนื้อหาสั้นเกินไป (อย่างน้อย 20 ตัวอักษร)";
    return e;
  }, [title, body]);

  const isValid = Object.keys(errors).length === 0;
  const show = (k: string) => touched[k] || touched._submit;

  const reset = () => {
    setTitle("");
    setBody("");
    setCategory("general");
    setPinned(false);
    setTouched({});
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    setTouched((t) => ({ ...t, _submit: true }));
    if (!isValid) return;
    setSubmitting(true);
    setTimeout(() => {
      add({ title, body, category, authorId, pinned });
      setSubmitting(false);
      toast.success("เผยแพร่ประกาศแล้ว", "พนักงานทุกคนจะเห็นประกาศนี้ในฟีด");
      reset();
      onClose();
    }, 500);
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="สร้างประกาศใหม่"
      description="ประกาศจะแสดงในฟีดของพนักงานทุกคนทันที"
      size="lg"
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="an-title" required>
            หัวข้อ
          </Label>
          <Input
            id="an-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, title: true }))}
            placeholder="เช่น ประกาศวันหยุดประจำเดือน"
            invalid={show("title") && !!errors.title}
            maxLength={120}
            data-autofocus
          />
          <FieldError>{show("title") ? errors.title : undefined}</FieldError>
        </div>

        <div>
          <Label htmlFor="an-cat">หมวดหมู่</Label>
          <Select
            id="an-cat"
            value={category}
            onChange={(e) => setCategory(e.target.value as AnnouncementCategory)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {ANNOUNCEMENT_CATEGORY_TH[c]}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <Label htmlFor="an-body" required>
            เนื้อหา
          </Label>
          <Textarea
            id="an-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, body: true }))}
            placeholder="รายละเอียดของประกาศ..."
            className="min-h-32"
            invalid={show("body") && !!errors.body}
            maxLength={800}
          />
          <FieldError>{show("body") ? errors.body : undefined}</FieldError>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] border border-border p-3">
          <input
            type="checkbox"
            checked={pinned}
            onChange={(e) => setPinned(e.target.checked)}
            className="size-4 accent-[var(--color-primary)] cursor-pointer"
          />
          <span className="text-sm text-ink-2">
            ปักหมุดประกาศนี้ไว้ด้านบนสุดของฟีด
          </span>
        </label>

        <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={handleClose}>
            ยกเลิก
          </Button>
          <Button type="submit" loading={submitting}>
            <Send className="size-4" aria-hidden />
            เผยแพร่ประกาศ
          </Button>
        </div>
      </form>
    </Modal>
  );
}
