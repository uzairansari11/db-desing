"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { Callout } from "@/components/ui/Callout";

const PATTERNS = [
  {
    id: "email",
    title: "Find user by email (login)",
    sql: "SELECT * FROM user WHERE email = $1;",
    index: `email = models.EmailField(unique=True)
# UNIQUE creates an index.`,
    reason:
      "Equality on a single high-cardinality column. UNIQUE is a B-tree index that does the job.",
  },
  {
    id: "customer-history",
    title: "Last 30 orders for a customer, newest first",
    sql: "SELECT * FROM order WHERE customer_id = $1 ORDER BY placed_at DESC LIMIT 30;",
    index: `models.Index(fields=['customer','-placed_at'], name='order_customer_time_idx')`,
    reason:
      "Equality on customer + range/sort on time. Leading equality column + DESC sort in the index lets us read directly off the leaf pages.",
  },
  {
    id: "open-tasks",
    title: "Open tasks per assignee newest first",
    sql: `SELECT * FROM task WHERE assignee_id=$1 AND status='open' ORDER BY created_at DESC LIMIT 50;`,
    index: `models.Index(
    fields=['assignee','-created_at'],
    name='task_assignee_open_idx',
    condition=models.Q(status='open'),
)`,
    reason:
      "Most tasks are not 'open'. A partial index only stores the active subset — smaller and faster, lower write cost.",
  },
  {
    id: "cashflow-90d",
    title: "90-day cashflow per entity, by type",
    sql: `SELECT * FROM "transaction"
WHERE entity_id=$1 AND type='out' AND occurred_at >= NOW() - INTERVAL '90 days'
ORDER BY occurred_at DESC;`,
    index: `models.Index(
    fields=['entity','type','-occurred_at'],
    name='tx_entity_type_date_idx',
)`,
    reason:
      "Two equality predicates first (entity, type), range/sort last (occurred_at DESC). The planner walks the B-tree without sorting.",
  },
  {
    id: "search-slug",
    title: "Lookup post by slug",
    sql: "SELECT * FROM post WHERE slug=$1;",
    index: `slug = models.SlugField(max_length=240, unique=True)`,
    reason:
      "UNIQUE slug yields an automatic index. Pair with a public_id UUID if you don't want to leak.",
  },
  {
    id: "activity-feed",
    title: "Tenant's recent activity (last 50)",
    sql: "SELECT * FROM activity_log WHERE tenant_id=$1 ORDER BY occurred_at DESC LIMIT 50;",
    index: `models.Index(fields=['tenant','-occurred_at'], name='activity_tenant_time')`,
    reason:
      "Tenant-aware index leading with tenant id. Pair with monthly partitioning if log grows unbounded.",
  },
];

export default function IndexingLabPage() {
  const [active, setActive] = useState(PATTERNS[0].id);
  const p = PATTERNS.find((x) => x.id === active);
  return (
    <div>
      <PageHeader
        eyebrow="Lab"
        title="Indexing Lab"
        description="Pick a real query pattern and see the index the planner wants — with the reasoning."
      />

      <div className="grid md:grid-cols-[260px_1fr] gap-6">
        <div className="space-y-2">
          {PATTERNS.map((pp) => (
            <button
              key={pp.id}
              onClick={() => setActive(pp.id)}
              className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                active === pp.id
                  ? "bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 font-medium"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[rgb(22,27,34)]"
              }`}
            >
              {pp.title}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <Card>
              <CardBody>
                <div className="text-xs uppercase tracking-wider text-muted">Query pattern</div>
                <h3 className="mt-1 text-sm font-semibold">{p.title}</h3>
              </CardBody>
            </Card>
            <CodeBlock title="SQL" code={p.sql} language="sql" />
            <CodeBlock title="Django index" code={p.index} language="python" />
            <Callout variant="good" title="Why this index">
              {p.reason}
            </Callout>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
