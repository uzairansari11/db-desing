"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Database,
  GitBranch,
  Layers,
  Shield,
  Zap,
  ArrowRight,
  CheckCircle2,
  Rocket,
  Compass,
} from "lucide-react";
import { Card, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { modules } from "@/data/modules";
import { ModuleCard } from "@/components/modules/ModuleCard";
import { useEffect, useState } from "react";
import { readProgress } from "@/lib/utils";

const PILLARS = [
  {
    icon: Database,
    label: "Schema fundamentals",
    body: "Tables, keys, FKs, normalization — the durable layer beneath every Django app.",
  },
  {
    icon: GitBranch,
    label: "Relationships in depth",
    body: "1-1, 1-N, N-N — when to reach for each, plus through-models and reverse access.",
  },
  {
    icon: Layers,
    label: "Constraints & indexing",
    body: "Encode invariants in the DB. Pick indexes that match real query patterns.",
  },
  {
    icon: Shield,
    label: "Production patterns",
    body: "Audit, soft delete, RBAC, multi-tenancy, idempotency. The unsexy stuff that saves you.",
  },
];

export default function DashboardPage() {
  const [progress, setProgress] = useState({});
  useEffect(() => setProgress(readProgress()), []);

  const totalLessons = modules.reduce((s, m) => s + (m.lessons?.length || 0), 0);
  const doneLessons = Object.values(progress).reduce(
    (s, m) => s + Object.keys(m?.lessons || {}).length,
    0
  );
  const overallPct = totalLessons ? Math.round((doneLessons / totalLessons) * 100) : 0;

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl border border-gray-200 dark:border-[rgb(34,41,50)] bg-gradient-to-br from-brand-50 via-white to-white dark:from-brand-900/30 dark:via-[rgb(11,15,21)] dark:to-[rgb(11,15,21)] p-8 sm:p-10"
      >
        <div className="text-[10px] uppercase tracking-[0.2em] text-brand-700 dark:text-brand-300 font-semibold">
          Django Database Design Mastery
        </div>
        <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight max-w-3xl">
          Master database design from foundations to production — in Django.
        </h1>
        <p className="mt-4 text-sm sm:text-base text-muted max-w-2xl">
          Real-life examples, animated diagrams, deep Django model code, and a production checklist
          — designed to be your daily study companion.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/modules">
            <Button>
              Start learning <ArrowRight size={14} />
            </Button>
          </Link>
          <Link href="/roadmap">
            <Button variant="outline">View roadmap</Button>
          </Link>
          <Link href="/projects">
            <Button variant="ghost">
              <Rocket size={14} /> Final projects
            </Button>
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Stat label="Modules" value={modules.length} />
          <Stat label="Lessons" value={totalLessons} />
          <Stat label="Completed" value={`${doneLessons}/${totalLessons}`} />
          <Stat label="Progress" value={`${overallPct}%`} />
        </div>
      </motion.div>

      <section className="mt-10">
        <h2 className="text-base font-semibold mb-4">What you&apos;ll learn</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p, i) => (
            <motion.div
              key={p.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
            >
              <Card hover className="h-full">
                <CardBody>
                  <div className="h-9 w-9 rounded-lg bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 grid place-items-center">
                    <p.icon size={16} />
                  </div>
                  <div className="mt-3 text-sm font-semibold">{p.label}</div>
                  <p className="mt-1 text-xs text-muted leading-relaxed">{p.body}</p>
                </CardBody>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <div className="flex items-end justify-between mb-4">
          <h2 className="text-base font-semibold">Continue where you left off</h2>
          <Link
            href="/modules"
            className="text-xs text-brand-700 dark:text-brand-300 font-medium inline-flex items-center gap-1 hover:underline"
          >
            All modules <ArrowRight size={12} />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.slice(0, 6).map((m, i) => (
            <ModuleCard key={m.slug} module={m} index={i} />
          ))}
        </div>
      </section>

      <section className="mt-12 grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <FeatureLink
          href="/labs/relationships"
          icon={GitBranch}
          title="Relationship Visualizer"
          body="See 1-1, 1-N, N-N animated as live diagrams."
        />
        <FeatureLink
          href="/labs/indexing"
          icon={Zap}
          title="Indexing Lab"
          body="Pick a query pattern; see the right composite/partial index."
        />
        <FeatureLink
          href="/deep-dives"
          icon={Compass}
          title="Deep Dives"
          body="Senior-engineer essays: FK lifecycle, isolation, index internals, migrations."
        />
        <FeatureLink
          href="/checklist"
          icon={CheckCircle2}
          title="Production Checklist"
          body="Schema review made simple — the non-negotiables."
        />
      </section>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="surface-muted rounded-lg px-4 py-3">
      <div className="text-[10px] uppercase tracking-wider text-muted">{label}</div>
      <div className="mt-1 text-lg font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function FeatureLink({ href, icon: Icon, title, body }) {
  return (
    <Link href={href}>
      <Card hover className="h-full">
        <CardBody>
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 grid place-items-center">
              <Icon size={16} />
            </div>
            <div>
              <div className="text-sm font-semibold">{title}</div>
              <div className="text-xs text-muted">{body}</div>
            </div>
          </div>
        </CardBody>
      </Card>
    </Link>
  );
}
