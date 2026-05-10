"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Compass } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { deepDives } from "@/data/deepDives";
import { modules } from "@/data/modules";

export default function DeepDivesIndex() {
  return (
    <div>
      <PageHeader
        eyebrow="Senior reading"
        title="Deep Dives"
        description="Long-form essays that go beyond the modules — internals, production patterns, and design tradeoffs for advanced engineers."
      />
      <div className="grid sm:grid-cols-2 gap-4">
        {deepDives.map((d, i) => {
          const m = modules.find((mm) => mm.slug === d.moduleSlug);
          return (
            <motion.div
              key={d.slug}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: i * 0.04 }}
            >
              <Link href={`/deep-dives/${d.slug}`}>
                <Card hover className="h-full">
                  <CardBody>
                    <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted">
                      <Compass size={12} />
                      Deep dive
                    </div>
                    <h3 className="mt-1 text-sm font-semibold">{d.title}</h3>
                    <p className="text-xs text-muted mt-2">{d.summary}</p>
                    <div className="mt-3 flex items-center justify-between">
                      {m ? <Badge tone="brand">{m.title}</Badge> : <span />}
                      <span className="text-xs text-brand-700 dark:text-brand-300 font-medium inline-flex items-center gap-1">
                        Read <ArrowRight size={12} />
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
