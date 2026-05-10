"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Rocket, Crown } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { DifficultyBadge, Badge } from "@/components/ui/Badge";
import { projects, masterProject } from "@/data/projects";

export default function ProjectsIndex() {
  return (
    <div>
      <PageHeader
        eyebrow="Capstone"
        title="Final Projects"
        description="Apply everything: design complete schemas for real-world systems, with indexes, constraints, queries, and tradeoffs."
      />

      <section className="mb-10">
        <h2 className="text-sm font-semibold mb-3 uppercase tracking-wider text-muted">
          Foundation projects
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {projects.map((p, i) => (
            <motion.div
              key={p.slug}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: i * 0.04 }}
            >
              <Link href={`/projects/${p.slug}`}>
                <Card hover>
                  <CardBody>
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-sm font-semibold">{p.title}</h3>
                      <DifficultyBadge level={p.difficulty} />
                    </div>
                    <p className="text-xs text-muted mt-2">{p.requirements[0]}</p>
                    <div className="mt-3 flex items-center gap-2 text-xs text-muted">
                      <Rocket size={12} />
                      {p.estimatedTime}
                      <Badge tone="default">Open brief</Badge>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1 text-xs text-brand-700 dark:text-brand-300 font-medium">
                      Read brief <ArrowRight size={12} />
                    </div>
                  </CardBody>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold mb-3 uppercase tracking-wider text-muted">
          Master capstone
        </h2>
        <Link href={`/projects/${masterProject.slug}`}>
          <Card hover className="border-brand-300/40">
            <CardBody>
              <div className="flex items-center gap-2 text-xs text-brand-600 dark:text-brand-300 font-semibold">
                <Crown size={14} /> Master project
              </div>
              <h3 className="mt-1 text-lg font-semibold">{masterProject.title}</h3>
              <p className="text-sm text-muted mt-2">{masterProject.intro}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {masterProject.entities.map((e) => (
                  <Badge tone="brand" key={e}>
                    {e}
                  </Badge>
                ))}
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs text-brand-700 dark:text-brand-300 font-medium">
                Open master project <ArrowRight size={12} />
              </div>
            </CardBody>
          </Card>
        </Link>
      </section>
    </div>
  );
}
