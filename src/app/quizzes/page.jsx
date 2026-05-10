"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { modules } from "@/data/modules";
import { quizzes } from "@/data/quizzes";
import { readProgress } from "@/lib/utils";

export default function QuizzesIndexPage() {
  const [progress, setProgress] = useState({});
  useEffect(() => setProgress(readProgress()), []);
  return (
    <div>
      <PageHeader
        eyebrow="Check yourself"
        title="Quizzes"
        description="One quiz per module. Last scores are remembered locally."
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {modules.map((m, i) => {
          const q = quizzes[m.slug] || [];
          const last = progress[m.slug]?.quizzes?.last;
          return (
            <motion.div
              key={m.slug}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: i * 0.03 }}
            >
              <Link href={`/quizzes/${m.slug}`}>
                <Card hover className="h-full">
                  <CardBody>
                    <div className="text-[10px] uppercase tracking-wider text-muted">
                      Module {m.order}
                    </div>
                    <h3 className="mt-1 text-sm font-semibold">{m.title}</h3>
                    <p className="text-xs text-muted mt-1">{q.length} questions</p>
                    <div className="mt-4 flex items-center justify-between">
                      <div>
                        {last ? (
                          <Badge tone="brand">
                            Last score: {last.score}/{last.total}
                          </Badge>
                        ) : (
                          <Badge>New</Badge>
                        )}
                      </div>
                      <span className="text-xs text-brand-700 dark:text-brand-300 font-medium inline-flex items-center gap-1">
                        Start <ArrowRight size={12} />
                      </span>
                    </div>
                  </CardBody>
                </Card>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
