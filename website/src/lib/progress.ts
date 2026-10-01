// Tiến độ cá nhân lưu trên trình duyệt (bài đã học, điểm cao nhất mỗi màn) – chỉ để hiển thị
// dấu tích / số sao cho tiện. Đây KHÔNG phải nguồn điểm chính thức: điểm xếp hạng nằm ở server.

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";

// Bọc try/catch: trình duyệt ẩn danh hoặc chặn bộ nhớ có thể ném lỗi.
const safeStorage: StateStorage = {
  getItem: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  setItem: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* bỏ qua */
    }
  },
  removeItem: (k) => {
    try {
      localStorage.removeItem(k);
    } catch {
      /* bỏ qua */
    }
  },
};

interface ProgressState {
  lessonsDone: string[];
  best: Record<string, { score: number; stars: number }>;
  rulesSeen: boolean;
  markLesson: (slug: string) => void;
  recordLevel: (levelId: string, score: number, stars: number) => void;
  markRulesSeen: () => void;
}

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      lessonsDone: [],
      best: {},
      rulesSeen: false,
      markLesson: (slug) =>
        set((s) => (s.lessonsDone.includes(slug) ? s : { lessonsDone: [...s.lessonsDone, slug] })),
      recordLevel: (levelId, score, stars) =>
        set((s) => {
          const prev = s.best[levelId];
          if (prev && prev.score >= score && prev.stars >= stars) return s;
          return {
            best: {
              ...s.best,
              [levelId]: { score: Math.max(score, prev?.score ?? 0), stars: Math.max(stars, prev?.stars ?? 0) },
            },
          };
        }),
      markRulesSeen: () => set({ rulesSeen: true }),
    }),
    { name: "tdm-progress-v1", storage: createJSONStorage(() => safeStorage) },
  ),
);
