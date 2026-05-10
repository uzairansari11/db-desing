"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, ArrowRight, BookOpen } from "lucide-react";
import { Card, CardBody } from "@/components/ui/Card";
import { DifficultyBadge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useEffect, useState } from "react";
import { moduleProgressPercent } from "@/lib/utils";

export function ModuleCard({ module, index = 0 }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    setProgress(moduleProgressPercent(module.slug, module.lessons?.length || 0));
  }, [module.slug, module.lessons]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
    >
      <Link href={`/modules/${module.slug}`}>
        <Card hover className="h-full">
          <CardBody>
            <div className="flex items-start justify-between gap-3">
              <div className="text-[10px] uppercase tracking-wider text-muted font-semibold">
                Module {module.order}
              </div>
              <DifficultyBadge level={module.difficulty} />
            </div>
            <h3 className="mt-2 text-lg font-semibold leading-snug">{module.title}</h3>
            <p className="mt-2 text-sm text-muted line-clamp-3">{module.summary}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {module.topics.slice(0, 4).map((t) => (
                <span
                  key={t}
                  className="text-[10px] surface-muted rounded-full px-2 py-0.5 text-muted"
                >
                  {t}
                </span>
              ))}
              {module.topics.length > 4 && (
                <span className="text-[10px] text-muted">+{module.topics.length - 4}</span>
              )}
            </div>
            <div className="mt-5 flex items-center justify-between text-xs text-muted">
              <span className="inline-flex items-center gap-1">
                <Clock size={12} />
                {module.estimatedTime}
              </span>
              <span className="inline-flex items-center gap-1">
                <BookOpen size={12} />
                {module.lessons?.length || 0} lessons
              </span>
              <span className="inline-flex items-center gap-1 text-brand-600 dark:text-brand-400 font-medium">
                Start <ArrowRight size={12} />
              </span>
            </div>
            <div className="mt-4">
              <ProgressBar value={progress} showLabel />
            </div>
          </CardBody>
        </Card>
      </Link>
    </motion.div>
  );
}
