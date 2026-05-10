import { cn } from "@/lib/utils";

const TONES = {
  default: "bg-gray-100 dark:bg-[rgb(22,27,34)] text-gray-700 dark:text-gray-300",
  brand: "bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300",
  amber: "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300",
  rose: "bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300",
  sky: "bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300",
  emerald: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300",
  violet: "bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300",
};

export function Badge({ tone = "default", className, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider",
        TONES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function DifficultyBadge({ level }) {
  const tone = level === "Beginner" ? "emerald" : level === "Intermediate" ? "amber" : "rose";
  return <Badge tone={tone}>{level}</Badge>;
}
