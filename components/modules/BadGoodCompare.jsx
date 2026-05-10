"use client";

import { motion } from "framer-motion";
import { X, Check } from "lucide-react";
import { Card, CardBody } from "@/components/ui/Card";

export function BadGoodCompare({ items }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((it, i) => (
        <motion.div
          key={it.title}
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3, delay: i * 0.05 }}
          className="md:col-span-2 grid md:grid-cols-2 gap-4"
        >
          <Card className="border-rose-300/40 dark:border-rose-700/30">
            <CardBody>
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-300 text-xs font-semibold uppercase">
                <X size={14} /> Bad
              </div>
              <h3 className="mt-2 text-sm font-semibold">{it.title}</h3>
              <pre className="mt-2 text-xs font-mono bg-rose-50/40 dark:bg-rose-900/15 rounded-md p-3 overflow-x-auto whitespace-pre-wrap">
                {it.bad}
              </pre>
            </CardBody>
          </Card>
          <Card className="border-emerald-300/40 dark:border-emerald-700/30">
            <CardBody>
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-300 text-xs font-semibold uppercase">
                <Check size={14} /> Good
              </div>
              <h3 className="mt-2 text-sm font-semibold">{it.title}</h3>
              <pre className="mt-2 text-xs font-mono bg-emerald-50/40 dark:bg-emerald-900/15 rounded-md p-3 overflow-x-auto whitespace-pre-wrap">
                {it.good}
              </pre>
              <p className="mt-3 text-xs text-muted">{it.why}</p>
            </CardBody>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
