"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Announcement, AnnouncementCategory } from "@/lib/types";
import { announcements as seed } from "@/lib/data/announcements";
import { uid } from "@/lib/utils";

interface NewAnnouncement {
  title: string;
  body: string;
  category: AnnouncementCategory;
  authorId: string;
  pinned: boolean;
}

interface AnnouncementsState {
  items: Announcement[];
  add: (input: NewAnnouncement) => void;
  remove: (id: string) => void;
  togglePin: (id: string) => void;
  ordered: () => Announcement[];
}

export const useAnnouncements = create<AnnouncementsState>()(
  persist(
    (set, get) => ({
      items: seed,
      add: (input) =>
        set((s) => ({
          items: [
            {
              id: uid("an"),
              title: input.title.trim(),
              body: input.body.trim(),
              category: input.category,
              authorId: input.authorId,
              createdAt: new Date().toISOString(),
              pinned: input.pinned,
            },
            ...s.items,
          ],
        })),
      remove: (id) =>
        set((s) => ({ items: s.items.filter((a) => a.id !== id) })),
      togglePin: (id) =>
        set((s) => ({
          items: s.items.map((a) =>
            a.id === id ? { ...a, pinned: !a.pinned } : a,
          ),
        })),
      ordered: () =>
        [...get().items].sort((a, b) => {
          if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
          return b.createdAt.localeCompare(a.createdAt);
        }),
    }),
    { name: "nkt-announcements", version: 1 },
  ),
);
