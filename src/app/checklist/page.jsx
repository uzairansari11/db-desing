"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckSquare, Square } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { checklist } from "@/data/checklist";

const KEY = "ddm:checklist:v1";

function readState() {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}
function writeState(s) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(s));
}

export default function ChecklistPage() {
  const [state, setState] = useState({});
  useEffect(() => setState(readState()), []);

  const toggle = (id) => {
    setState((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      writeState(next);
      return next;
    });
  };

  const total = checklist.reduce((s, c) => s + c.items.length, 0);
  const done = Object.values(state).filter(Boolean).length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <div>
      <PageHeader
        eyebrow="Schema review"
        title="Production Checklist"
        description="The non-negotiables for a Django schema you'd happily ship and oncall."
      />

      <div className="mb-6 flex items-center gap-3">
        <div className="text-sm font-semibold">
          {done}/{total} complete
        </div>
        <div className="flex-1 max-w-md">
          <ProgressBar value={pct} />
        </div>
        <div className="text-sm tabular-nums text-muted">{pct}%</div>
      </div>

      <div className="space-y-5">
        {checklist.map((cat, i) => (
          <motion.div
            key={cat.category}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: i * 0.03 }}
          >
            <Card>
              <CardHeader>
                <div className="text-sm font-semibold">{cat.category}</div>
              </CardHeader>
              <CardBody>
                <ul className="space-y-2">
                  {cat.items.map((it) => {
                    const id = `${cat.category}::${it}`;
                    const checked = !!state[id];
                    return (
                      <li key={id}>
                        <button
                          onClick={() => toggle(id)}
                          className="w-full flex items-start gap-3 text-left text-sm"
                        >
                          {checked ? (
                            <CheckSquare className="mt-0.5 text-brand-600 dark:text-brand-400" size={16} />
                          ) : (
                            <Square className="mt-0.5 text-muted" size={16} />
                          )}
                          <span
                            className={checked ? "text-muted line-through" : "text-gray-800 dark:text-gray-200"}
                          >
                            {it}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </CardBody>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
