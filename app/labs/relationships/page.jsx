"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { Callout } from "@/components/ui/Callout";
import { RelationshipDiagram } from "@/components/diagrams/RelationshipDiagram";

const TABS = [
  {
    key: "one-to-one",
    label: "One-to-One",
    subtitle: "User has one Profile",
    code: `class Profile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='profile',
    )
    bio = models.TextField(blank=True)`,
    when: "Split rarely-used columns; pair entities with the same identity but different change cadence (User/Profile, Account/Settings).",
  },
  {
    key: "one-to-many",
    label: "One-to-Many",
    subtitle: "Customer has many Orders",
    code: `class Order(models.Model):
    customer = models.ForeignKey(
        Customer,
        on_delete=models.PROTECT,
        related_name='orders',
    )`,
    when: "Most relationships in real apps. ForeignKey lives on the 'many' side.",
  },
  {
    key: "many-to-many",
    label: "Many-to-Many",
    subtitle: "Students ↔ Courses through Enrollment",
    code: `class Enrollment(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE)
    course  = models.ForeignKey(Course, on_delete=models.PROTECT)
    grade   = models.CharField(max_length=2, blank=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=['student','course'], name='uniq_enrollment')]`,
    when: "Anything with 'a goes with many b, b goes with many a'. Use a through model the moment the relationship has its own data.",
  },
  {
    key: "through",
    label: "Through model",
    subtitle: "Membership joins Team ↔ User with a role",
    code: `class Membership(models.Model):
    class Role(models.TextChoices):
        OWNER='owner','Owner'; ADMIN='admin','Admin'; MEMBER='member','Member'
    team = models.ForeignKey(Team, on_delete=models.CASCADE)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    role = models.CharField(max_length=20, choices=Role.choices)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['team','user'], name='uniq_member')]`,
    when: "Whenever the relationship needs to remember something (role, date, status). Avoid retrofitting later.",
  },
];

export default function RelationshipVisualizerPage() {
  const [active, setActive] = useState(TABS[0].key);
  const tab = TABS.find((t) => t.key === active);

  return (
    <div>
      <PageHeader
        eyebrow="Lab"
        title="Relationship Visualizer"
        description="Pick a relationship type and see the animated shape, the Django model, and when to use it."
      />

      <div className="flex flex-wrap gap-2 mb-6">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setActive(t.key)}
            className={`px-3 py-2 text-xs rounded-md border transition-colors ${
              active === t.key
                ? "border-brand-500 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300"
                : "border-gray-200 dark:border-[rgb(34,41,50)] text-muted hover:text-gray-900 dark:hover:text-gray-100"
            }`}
          >
            <div className="font-semibold">{t.label}</div>
            <div className="text-[10px] mt-0.5 opacity-80">{t.subtitle}</div>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
        >
          <Card>
            <CardBody>
              <RelationshipDiagram kind={active} />
            </CardBody>
          </Card>
          <div className="mt-4 grid lg:grid-cols-[1fr_360px] gap-4">
            <CodeBlock title="models.py" code={tab.code} />
            <Callout variant="tip" title="When to use">
              {tab.when}
            </Callout>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
