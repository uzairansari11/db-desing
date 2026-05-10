"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export function RelationshipDiagram({ kind = "one-to-many" }) {
  if (kind === "one-to-one") {
    return (
      <Frame>
        <EntityBox label="User" detail="id, email" tone="brand" />
        <Connector label="1 — 1" />
        <EntityBox label="Profile" detail="user_id UNIQUE FK" tone="violet" />
      </Frame>
    );
  }
  if (kind === "one-to-many") {
    return (
      <Frame>
        <EntityBox label="Customer" detail="id" tone="brand" />
        <Connector label="1 — N" />
        <Stack>
          <EntityBox label="Order #1" detail="customer_id FK" tone="amber" small />
          <EntityBox label="Order #2" detail="customer_id FK" tone="amber" small />
          <EntityBox label="Order #N" detail="customer_id FK" tone="amber" small />
        </Stack>
      </Frame>
    );
  }
  if (kind === "many-to-many") {
    return (
      <Frame>
        <Stack>
          <EntityBox label="Student A" tone="brand" small />
          <EntityBox label="Student B" tone="brand" small />
        </Stack>
        <Connector label="N — N" />
        <EntityBox label="Enrollment" detail="student_id, course_id, grade" tone="violet" />
        <Connector label="" />
        <Stack>
          <EntityBox label="Course X" tone="amber" small />
          <EntityBox label="Course Y" tone="amber" small />
        </Stack>
      </Frame>
    );
  }
  if (kind === "through") {
    return (
      <Frame>
        <EntityBox label="Team" detail="id, name" tone="brand" />
        <Connector label="" />
        <EntityBox
          label="Membership"
          detail="team_id, user_id, role, joined_at UNIQUE(team,user)"
          tone="violet"
        />
        <Connector label="" />
        <EntityBox label="User" detail="id, email" tone="amber" />
      </Frame>
    );
  }
  return null;
}

function Frame({ children }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 surface-muted rounded-xl p-6 min-h-[180px]">
      {children}
    </div>
  );
}

function Stack({ children }) {
  return <div className="flex flex-col gap-2">{children}</div>;
}

function Connector({ label }) {
  return (
    <motion.div
      initial={{ opacity: 0, scaleX: 0.6 }}
      animate={{ opacity: 1, scaleX: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center text-[10px] uppercase tracking-wider text-muted"
    >
      <span>{label}</span>
      <ArrowRight size={16} className="text-brand-500" />
    </motion.div>
  );
}

const TONES = {
  brand: "bg-brand-50 dark:bg-brand-900/30 text-brand-800 dark:text-brand-200 border-brand-200 dark:border-brand-800",
  amber: "bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-800/60",
  violet: "bg-violet-50 dark:bg-violet-900/20 text-violet-800 dark:text-violet-200 border-violet-200 dark:border-violet-800/60",
};

function EntityBox({ label, detail, tone = "brand", small }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`rounded-lg border px-3 py-2 ${TONES[tone]} ${small ? "min-w-[120px]" : "min-w-[160px]"}`}
    >
      <div className="text-xs font-semibold">{label}</div>
      {detail && <div className="text-[10px] font-mono mt-1 opacity-80">{detail}</div>}
    </motion.div>
  );
}
