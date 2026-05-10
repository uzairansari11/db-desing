"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Sparkles, BookOpen } from "lucide-react";
import { Card, CardBody } from "@/components/ui/Card";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { Callout } from "@/components/ui/Callout";
import { Collapsible } from "@/components/ui/Collapsible";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { markLessonComplete, readProgress, unmarkLessonComplete } from "@/lib/utils";

export function LessonSection({ moduleSlug, lesson, index }) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const p = readProgress();
    setDone(Boolean(p[moduleSlug]?.lessons?.[lesson.id]));
  }, [moduleSlug, lesson.id]);

  const toggle = () => {
    if (done) {
      unmarkLessonComplete(moduleSlug, lesson.id);
      setDone(false);
    } else {
      markLessonComplete(moduleSlug, lesson.id);
      setDone(true);
    }
  };

  return (
    <motion.section
      id={lesson.id}
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.3 }}
      className="scroll-mt-20"
    >
      <Card>
        <CardBody>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-brand-600 dark:text-brand-400 font-semibold">
                Lesson {index + 1}
              </div>
              <h2 className="mt-1 text-xl font-semibold">{lesson.title}</h2>
            </div>
            <Button
              variant={done ? "secondary" : "primary"}
              size="sm"
              onClick={toggle}
              className="shrink-0"
            >
              <CheckCircle2 size={14} />
              {done ? "Completed" : "Mark complete"}
            </Button>
          </div>

          <div className="prose-doc mt-5 space-y-4">
            <Section icon={BookOpen} title="Theory">
              <p>{lesson.theory}</p>
            </Section>

            <Collapsible title="Real-life analogy" defaultOpen={false}>
              <p className="text-sm text-gray-800 dark:text-gray-200">{lesson.analogy}</p>
            </Collapsible>

            <Section icon={Sparkles} title="Database meaning">
              <p>{lesson.dbMeaning}</p>
            </Section>

            <Tabs
              tabs={[
                {
                  label: "Django",
                  content: <CodeBlock title="models.py" code={lesson.djangoCode} language="python" />,
                },
                {
                  label: "SQL equivalent",
                  content: <CodeBlock title="schema.sql" code={lesson.sqlEquivalent} language="sql" />,
                },
              ]}
            />

            <Callout variant="warn" title="Common beginner mistakes">
              <ul className="list-disc pl-5 space-y-1">
                {lesson.mistakes.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </Callout>

            <Callout variant="good" title="Production tip">
              {lesson.productionTip}
            </Callout>

            <Callout variant="tip" title="Try it">
              {lesson.exercise}
            </Callout>
          </div>
        </CardBody>
      </Card>
    </motion.section>
  );
}

function Section({ icon: Icon, title, children }) {
  return (
    <div>
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted">
        <Icon size={12} />
        {title}
      </div>
      <div className="mt-1">{children}</div>
    </div>
  );
}
