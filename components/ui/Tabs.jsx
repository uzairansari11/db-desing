"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function Tabs({ tabs, defaultIndex = 0, className }) {
  const [active, setActive] = useState(defaultIndex);
  return (
    <div className={cn("w-full", className)}>
      <div className="flex flex-wrap gap-1 border-b border-gray-200 dark:border-[rgb(34,41,50)]">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            onClick={() => setActive(i)}
            className={cn(
              "relative px-3 py-2 text-xs font-medium transition-colors",
              active === i
                ? "text-brand-700 dark:text-brand-300"
                : "text-muted hover:text-gray-900 dark:hover:text-gray-100"
            )}
          >
            {t.label}
            {active === i && (
              <motion.span
                layoutId="tabs-underline"
                className="absolute -bottom-px left-0 right-0 h-0.5 bg-brand-500"
              />
            )}
          </button>
        ))}
      </div>
      <div className="pt-4">
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {tabs[active]?.content}
        </motion.div>
      </div>
    </div>
  );
}
