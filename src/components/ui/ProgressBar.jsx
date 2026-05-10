"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function ProgressBar({ value = 0, className, showLabel = false }) {
  const safe = Math.max(0, Math.min(100, value));
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex-1 h-1.5 rounded-full bg-gray-200 dark:bg-[rgb(28,34,42)] overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${safe}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="h-full bg-gradient-to-r from-brand-500 to-brand-700"
        />
      </div>
      {showLabel && <span className="text-[10px] tabular-nums text-muted">{safe}%</span>}
    </div>
  );
}
