"use client";

import { useMemo, useState } from "react";
import { Filter, Search } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { ModuleCard } from "@/components/modules/ModuleCard";
import { modules } from "@/data/modules";
import { cn } from "@/lib/utils";

const DIFFS = ["All", "Beginner", "Intermediate", "Advanced"];

export default function ModulesPage() {
  const [q, setQ] = useState("");
  const [diff, setDiff] = useState("All");

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return modules.filter((m) => {
      if (diff !== "All" && m.difficulty !== diff) return false;
      if (!term) return true;
      return (
        m.title.toLowerCase().includes(term) ||
        m.summary.toLowerCase().includes(term) ||
        m.topics.some((t) => t.toLowerCase().includes(term))
      );
    });
  }, [q, diff]);

  return (
    <div>
      <PageHeader
        eyebrow="All modules"
        title="Modules"
        description="Search and filter modules by difficulty. Each module contains deep lessons with theory, Django code, and SQL equivalents."
      />

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex items-center gap-2 h-9 px-3 surface-muted rounded-md w-full max-w-md ring-focus focus-within:ring-2 ring-brand-500/40">
          <Search size={14} className="text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search modules…"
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((m, i) => (
          <ModuleCard key={m.slug} module={m} index={i} />
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="text-center py-12 text-sm text-muted">No modules match your search.</div>
      )}
    </div>
  );
}
