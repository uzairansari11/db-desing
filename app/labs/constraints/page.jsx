"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldX, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { CodeBlock } from "@/components/ui/CodeBlock";

const CASES = [
  {
    title: "Duplicate emails",
    bad: "Form validation: if User.objects.filter(email=...).exists(): raise",
    good: `email = models.EmailField(unique=True)`,
    why: "Two concurrent signups can both pass the Python check. The DB UNIQUE always wins.",
    badInputs: ["alice@x.com", "alice@x.com (concurrent submit)"],
  },
  {
    title: "Negative price",
    bad: "Serializer validator: validate(price > 0)",
    good: `models.CheckConstraint(check=models.Q(unit_price__gte=0), name='product_price_nonneg')`,
    why: "Bulk imports or raw SQL bypass Python validators. CheckConstraint is the safety net.",
    badInputs: ["unit_price = -10"],
  },
  {
    title: "Duplicate enrollment",
    bad: "Check in service layer before INSERT",
    good: `models.UniqueConstraint(fields=['student','course'], name='uniq_enrollment')`,
    why: "Composite UNIQUE blocks the second INSERT even if both transactions raced past Python.",
    badInputs: ["(student=42, course=7)", "(student=42, course=7) again"],
  },
  {
    title: "Two active subscriptions",
    bad: "Toggle in a view: subscriptions.update(status='active')",
    good: `models.UniqueConstraint(
    fields=['user'],
    condition=models.Q(status='active'),
    name='one_active_sub_per_user',
)`,
    why: "Partial unique index ensures only one row per user can have status='active'.",
    badInputs: ["status='active' for user 42", "another status='active' for user 42"],
  },
  {
    title: "Booking end before start",
    bad: "if end < start: raise (in serializer only)",
    good: `models.CheckConstraint(
    check=models.Q(end_at__gt=models.F('start_at')),
    name='booking_end_after_start',
)`,
    why: "DB-level invariant; can't be inserted no matter the code path.",
    badInputs: ["start=09:00, end=08:00"],
  },
];

export default function ConstraintLabPage() {
  const [active, setActive] = useState(0);
  const c = CASES[active];
  return (
    <div>
      <PageHeader
        eyebrow="Lab"
        title="Constraint Lab"
        description="See the kinds of invalid data your DB should refuse. App-level checks are a courtesy; constraints are the contract."
      />
      <div className="grid md:grid-cols-[260px_1fr] gap-6">
        <div className="space-y-2">
          {CASES.map((cc, i) => (
            <button
              key={cc.title}
              onClick={() => setActive(i)}
              className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                active === i
                  ? "bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 font-medium"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[rgb(22,27,34)]"
              }`}
            >
              {cc.title}
            </button>
          ))}
        </div>
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <Card>
            <CardBody>
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-rose-600 dark:text-rose-300 font-semibold">
                <ShieldX size={14} /> What gets through without the constraint
              </div>
              <ul className="mt-2 text-sm font-mono space-y-1 text-rose-700 dark:text-rose-300">
                {c.badInputs.map((b) => (
                  <li key={b}>— {b}</li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted">{c.bad}</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-300 font-semibold">
                <ShieldCheck size={14} /> Constraint that blocks it
              </div>
              <div className="mt-3">
                <CodeBlock title="models.py" code={c.good} />
              </div>
              <p className="mt-3 text-xs text-muted">{c.why}</p>
            </CardBody>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
