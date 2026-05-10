"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { caseStudies } from "@/data/caseStudies";

export default function CaseStudiesIndex() {
  return (
    <div>
      <PageHeader
        eyebrow="Real systems"
        title="Case Studies"
        description="Detailed schemas with Django models, indexes, constraints, query patterns, and production tradeoffs."
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {caseStudies.map((c, i) => (
          <motion.div
            key={c.slug}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: i * 0.04 }}
          >
            <Link href={`/case-studies/${c.slug}`}>
              <Card hover className="h-full">
                <CardBody>
                  <div className="text-[10px] uppercase tracking-wider text-muted">Case study</div>
                  <h3 className="mt-1 text-sm font-semibold">{c.title}</h3>
                  <p className="text-xs text-muted mt-1 line-clamp-3">{c.summary}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {c.entities.slice(0, 6).map((e) => (
                      <Badge key={e}>{e}</Badge>
                    ))}
                    {c.entities.length > 6 && (
                      <span className="text-[10px] text-muted">+{c.entities.length - 6}</span>
                    )}
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs text-brand-700 dark:text-brand-300 font-medium">
                    Open <ArrowRight size={12} />
                  </div>
                </CardBody>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
