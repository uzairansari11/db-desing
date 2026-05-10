"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { Callout } from "@/components/ui/Callout";

const STEPS = [
  {
    key: "denormalized",
    label: "0 · Denormalized mess",
    schema: `invoice(
  invoice_no, customer_name, customer_email,
  product_name, product_price, qty, line_total
)`,
    problems: [
      "Updating customer_email rewrites every invoice line for that customer.",
      "Multiple products per invoice repeat customer data N times.",
      "Renaming a product changes historical invoices.",
    ],
  },
  {
    key: "1nf",
    label: "1 · 1NF (atomic values)",
    schema: `invoice(invoice_no, customer_name, customer_email)
invoice_line(invoice_no, product_name, product_price, qty)`,
    problems: [
      "Customer data still duplicated across invoices.",
      "Product data still duplicated across lines.",
    ],
  },
  {
    key: "2nf-3nf",
    label: "2-3 · Extract entities",
    schema: `customer(id, name, email UNIQUE)
product(id, name, current_price)
invoice(id, no UNIQUE, customer_id FK, issued_at)
invoice_line(id, invoice_id FK, product_id FK, qty,
             unit_price_snapshot)`,
    problems: [
      "Historical orders mutate when product price changes — fixed by snapshotting unit_price.",
      "Customer renames propagate everywhere via a single FK.",
    ],
  },
  {
    key: "production",
    label: "4 · Production-ready",
    schema: `customer(id, name, email UNIQUE, created_at, updated_at)
product(id, name, current_price, status, created_at, updated_at,
        CHECK current_price >= 0)
invoice(id, no UNIQUE, customer_id FK PROTECT, status,
        issued_at, paid_at)
invoice_line(id, invoice_id FK CASCADE, product_id FK PROTECT,
             qty, unit_price_snapshot,
             UNIQUE(invoice_id, product_id),
             CHECK qty > 0)`,
    problems: [],
  },
];

const django = `class Customer(models.Model):
    name  = models.CharField(max_length=120)
    email = models.EmailField(unique=True)

class Product(models.Model):
    name = models.CharField(max_length=120)
    current_price = models.DecimalField(max_digits=12, decimal_places=2)
    class Meta:
        constraints = [models.CheckConstraint(
            check=models.Q(current_price__gte=0), name='product_price_nonneg')]

class Invoice(models.Model):
    no       = models.CharField(max_length=20, unique=True)
    customer = models.ForeignKey(Customer, on_delete=models.PROTECT, related_name='invoices')
    issued_at = models.DateTimeField(auto_now_add=True)

class InvoiceLine(models.Model):
    invoice = models.ForeignKey(Invoice, on_delete=models.CASCADE, related_name='lines')
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    qty     = models.PositiveIntegerField()
    unit_price_snapshot = models.DecimalField(max_digits=12, decimal_places=2)
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['invoice','product'], name='uniq_invoice_line'),
            models.CheckConstraint(check=models.Q(qty__gt=0), name='line_qty_positive'),
        ]`;

export default function NormalizationLabPage() {
  const [active, setActive] = useState(0);
  const s = STEPS[active];
  return (
    <div>
      <PageHeader
        eyebrow="Lab"
        title="Normalization Lab"
        description="Step through normalizing an invoice schema. Watch update anomalies disappear as you go."
      />

      <div className="grid md:grid-cols-[260px_1fr] gap-6">
        <div className="space-y-2">
          {STEPS.map((st, i) => (
            <button
              key={st.key}
              onClick={() => setActive(i)}
              className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                active === i
                  ? "bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 font-medium"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[rgb(22,27,34)]"
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <Card>
              <CardBody>
                <pre className="text-[12.5px] leading-6 font-mono text-gray-800 dark:text-gray-100 whitespace-pre-wrap">
                  {s.schema}
                </pre>
              </CardBody>
            </Card>
            {s.problems.length > 0 && (
              <Callout variant="warn" title="Remaining problems">
                <ul className="list-disc pl-5 space-y-1">
                  {s.problems.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </Callout>
            )}
            {active === STEPS.length - 1 && <CodeBlock title="models.py — production" code={django} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
