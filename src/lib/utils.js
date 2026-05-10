import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function difficultyMeta(level) {
  const map = {
    Beginner: {
      label: "Beginner",
      color: "text-emerald-700 dark:text-emerald-300",
      bg: "bg-emerald-100/70 dark:bg-emerald-900/30",
      ring: "ring-emerald-400/40",
    },
    Intermediate: {
      label: "Intermediate",
      color: "text-amber-700 dark:text-amber-300",
      bg: "bg-amber-100/70 dark:bg-amber-900/30",
      ring: "ring-amber-400/40",
    },
    Advanced: {
      label: "Advanced",
      color: "text-rose-700 dark:text-rose-300",
      bg: "bg-rose-100/70 dark:bg-rose-900/30",
      ring: "ring-rose-400/40",
    },
  };
  return map[level] || map.Beginner;
}

export function pluralize(n, singular, plural) {
  return n === 1 ? `${n} ${singular}` : `${n} ${plural || singular + "s"}`;
}

// localStorage helpers (safe on SSR)
const KEY = "ddm:progress:v1";

export function readProgress() {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

export function writeProgress(progress) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(progress));
}

export function markLessonComplete(moduleId, lessonId) {
  const p = readProgress();
  p[moduleId] = p[moduleId] || { lessons: {}, quizzes: {} };
  p[moduleId].lessons[lessonId] = true;
  writeProgress(p);
  return p;
}

export function unmarkLessonComplete(moduleId, lessonId) {
  const p = readProgress();
  if (p[moduleId]?.lessons) {
    delete p[moduleId].lessons[lessonId];
  }
  writeProgress(p);
  return p;
}

export function setQuizScore(moduleId, score, total) {
  const p = readProgress();
  p[moduleId] = p[moduleId] || { lessons: {}, quizzes: {} };
  p[moduleId].quizzes.last = { score, total, at: Date.now() };
  writeProgress(p);
  return p;
}

export function moduleProgressPercent(moduleId, totalLessons) {
  const p = readProgress();
  const done = Object.keys(p[moduleId]?.lessons || {}).length;
  if (!totalLessons) return 0;
  return Math.round((done / totalLessons) * 100);
}
