"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, Filter } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { DifficultyBadge } from "@/components/ui/Badge";
import { Collapsible } from "@/components/ui/Collapsible";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { Callout } from "@/components/ui/Callout";
import { exercises } from "@/data/exercises";
import { modules } from "@/data/modules";
import { cn } from "@/lib/utils";

const DIFFS = ["All", "Beginner", "Intermediate", "Advanced"];

export default function ExercisesPage() {
  const [q, setQ] = useState("");
  const [diff, setDiff] = useState("All");

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (diff !== "All" && ex.difficulty !== diff) return false;
      if (!term) return true;
      return (
        ex.title.toLowerCase().includes(term) ||
        ex.problem.toLowerCase().includes(term) ||
        ex.moduleSlug.includes(term)
      );
    });
  }, [q, diff]);

  return (
    <div>
      <PageHeader
        eyebrow="Practice"
        title="Exercises"
        description={`${exercises.length} exercises across all modules. Each one ships with hints, a Django model answer, and a production improvement note.`}
      />

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex items-center gap-2 h-9 px-3 surface-muted rounded-md w-full max-w-md ring-focus focus-within:ring-2 ring-brand-500/40">
          <Search size={14} className="text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search exercises…"
            className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted"
          />
        </div>
        <div className="flex items-center gap-1 surface-muted rounded-md p-1">
          <Filter size={12} className="text-muted ml-1 mr-1" />
          {DIFFS.map((d) => (
            <button
              key={d}
              onClick={() => setDiff(d)}
              className={cn(
                "text-xs px-3 py-1 rounded transition-colors",
                diff === d
                  ? "bg-white dark:bg-[rgb(11,15,21)] text-brand-700 dark:text-brand-300 shadow-sm"
                  : "text-muted hover:text-gray-900 dark:hover:text-gray-100"
              )}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {modules.map((m) => {
        const list = filtered.filter((ex) => ex.moduleSlug === m.slug);
        if (list.length === 0) return null;
        return (
          <section id={`module-${m.slug}`} key={m.slug} className="mb-10 scroll-mt-20">
            <h2 className="text-sm font-semibold text-muted uppercase tracking-wider mb-3">
              {m.order}. {m.title}
            </h2>
            <div className="space-y-3">
              {list.map((ex, i) => (
                <ExerciseCard key={ex.id} ex={ex} index={i} />
              ))}
            </div>
          </section>
        );
      })}
      {filtered.length === 0 && (
        <div className="text-center py-12 text-sm text-muted">No exercises match your filters.</div>
      )}
    </div>
  );
}

function ExerciseCard({ ex, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.25, delay: index * 0.03 }}
    >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold">{ex.title}</h3>
            <DifficultyBadge level={ex.difficulty} />
          </div>
        </CardHeader>
        <CardBody>
          <p className="text-sm text-gray-800 dark:text-gray-200">{ex.problem}</p>
          <div className="mt-4 space-y-3">
            <Collapsible title="Hints (progressive)" subtitle="Click to peek when stuck">
              <ol className="list-decimal pl-5 text-sm space-y-1 text-gray-700 dark:text-gray-300">
                {ex.hints.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ol>
            </Collapsible>
            <Collapsible title="Model answer" subtitle="Open after you've tried">
              {typeof ex.solution === "string" && ex.solution.includes("class ") ? (
                <CodeBlock title="models.py" code={ex.solution} />
              ) : (
                <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                  {ex.solution}
                </p>
              )}
              <div className="mt-3">
                <Callout variant="info" title="Why this works">
                  {ex.explanation}
                </Callout>
              </div>
              <div className="mt-3">
                <Callout variant="good" title="Production improvement">
                  {ex.productionImprovement}
                </Callout>
              </div>
            </Collapsible>
          </div>
        </CardBody>
      </Card>
    </motion.div>
  );
}
