"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { DifficultyBadge } from "@/components/ui/Badge";
import { modules } from "@/data/modules";

export default function RoadmapPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Curriculum"
        title="Learning Roadmap"
        description="Follow this sequence to go from data-modeling fundamentals to production-grade Django schemas. Each module builds on the previous."
      />

      <div className="relative">
        <div className="absolute left-4 top-2 bottom-2 w-px bg-gradient-to-b from-brand-300 to-transparent dark:from-brand-700" />
        <div className="space-y-5">
          {modules.map((m, i) => (
            <motion.div
              key={m.slug}
              initial={{ opacity: 0, x: -8 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: i * 0.03 }}
              className="relative pl-12"
            >
              <div className="absolute left-1 top-3 h-7 w-7 rounded-full bg-brand-50 dark:bg-brand-900/40 border border-brand-200 dark:border-brand-700 grid place-items-center text-[11px] font-semibold text-brand-700 dark:text-brand-300">
                {m.order}
              </div>
              <Card hover>
                <CardBody>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold">{m.title}</div>
                      <p className="text-xs text-muted mt-1 max-w-2xl">{m.summary}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {m.topics.map((t) => (
                          <span
                            key={t}
                            className="text-[10px] surface-muted rounded-full px-2 py-0.5 text-muted"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <DifficultyBadge level={m.difficulty} />
                      <span className="text-xs text-muted">{m.estimatedTime}</span>
                      <Link
                        href={`/modules/${m.slug}`}
                        className="text-xs font-medium text-brand-700 dark:text-brand-300 inline-flex items-center gap-1 hover:underline"
                      >
                        Open <ArrowRight size={12} />
                      </Link>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
