import { AlertTriangle, Info, Lightbulb, ShieldCheck, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const VARIANTS = {
  info: {
    icon: Info,
    cls: "border-sky-300/60 bg-sky-50/50 dark:bg-sky-900/15 dark:border-sky-700/40",
    label: "text-sky-700 dark:text-sky-300",
  },
  warn: {
    icon: AlertTriangle,
    cls: "border-amber-300/60 bg-amber-50/50 dark:bg-amber-900/15 dark:border-amber-700/40",
    label: "text-amber-700 dark:text-amber-300",
  },
  tip: {
    icon: Lightbulb,
    cls: "border-violet-300/60 bg-violet-50/50 dark:bg-violet-900/15 dark:border-violet-700/40",
    label: "text-violet-700 dark:text-violet-300",
  },
  good: {
    icon: ShieldCheck,
    cls: "border-emerald-300/60 bg-emerald-50/50 dark:bg-emerald-900/15 dark:border-emerald-700/40",
    label: "text-emerald-700 dark:text-emerald-300",
  },
  perf: {
    icon: Zap,
    cls: "border-rose-300/60 bg-rose-50/50 dark:bg-rose-900/15 dark:border-rose-700/40",
    label: "text-rose-700 dark:text-rose-300",
  },
};

export function Callout({ variant = "info", title, children, className }) {
  const v = VARIANTS[variant] || VARIANTS.info;
  const Icon = v.icon;
  return (
    <div className={cn("rounded-lg border p-4 text-sm", v.cls, className)}>
      <div className={cn("flex items-center gap-2 text-xs font-semibold uppercase tracking-wider", v.label)}>
        <Icon size={14} />
        {title}
      </div>
      <div className="mt-2 text-gray-800 dark:text-gray-200 leading-relaxed">{children}</div>
    </div>
  );
}
