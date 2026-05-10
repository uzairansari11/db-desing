"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { Badge } from "@/components/ui/Badge";
import { Callout } from "@/components/ui/Callout";
import { getCaseStudy } from "@/data/caseStudies";

export default function CaseStudyDetailPage() {
  const { slug } = useParams();
  const c = getCaseStudy(slug);
  if (!c) return <div className="text-sm text-muted">Not found.</div>;

  return (
    <div>
      <Link
        href="/case-studies"
        className="text-xs text-muted inline-flex items-center gap-1 hover:text-brand-700 dark:hover:text-brand-300"
      >
        <ArrowLeft size={12} /> All case studies
      </Link>
      <PageHeader eyebrow="Case study" title={c.title} description={c.summary} />

      <div className="grid lg:grid-cols-[1fr_280px] gap-6">
        <div className="space-y-6">
          <Section title="Requirements">
            <ul className="list-disc pl-5 text-sm space-y-1 text-gray-800 dark:text-gray-200">
              {c.requirements.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </Section>

          <Section title="Entities">
            <div className="flex flex-wrap gap-1.5">
              {c.entities.map((e) => (
                <Badge tone="brand" key={e}>
                  {e}
                </Badge>
              ))}
            </div>
          </Section>

          <Section title="Relationships">
            <ul className="list-disc pl-5 text-sm space-y-1 text-gray-800 dark:text-gray-200">
              {c.relationships.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </Section>

          <Section title="ERD (textual)">
            <pre className="text-[12.5px] leading-6 font-mono surface-muted rounded-lg p-4 overflow-x-auto whitespace-pre">
              {c.erdText}
            </pre>
          </Section>

          <Section title="Django models">
            <CodeBlock title="models.py" code={c.djangoModels} />
          </Section>

          <Section title="Indexes">
            <ul className="list-disc pl-5 text-sm space-y-1 text-gray-800 dark:text-gray-200">
              {c.indexes.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </Section>

          <Section title="Constraints">
            <ul className="list-disc pl-5 text-sm space-y-1 text-gray-800 dark:text-gray-200">
              {c.constraints.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </Section>

          <Section title="Query patterns">
            <div className="space-y-3">
              {c.queryExamples.map((q, i) => (
                <CodeBlock key={i} title={`Query ${i + 1}`} code={q} />
              ))}
            </div>
          </Section>

          <Section title="Production tradeoffs">
            <Callout variant="good" title="What experienced teams do">
              <ul className="list-disc pl-5 space-y-1">
                {c.productionTradeoffs.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </Callout>
          </Section>
        </div>

        <aside className="hidden lg:block sticky top-20 self-start">
          <Card>
            <CardBody>
              <div className="text-xs uppercase tracking-wider text-muted">In this case study</div>
              <ul className="mt-3 space-y-1 text-sm">
                <li><a className="text-muted hover:text-brand-700 dark:hover:text-brand-300" href="#requirements">Requirements</a></li>
                <li><a className="text-muted hover:text-brand-700 dark:hover:text-brand-300" href="#entities">Entities</a></li>
                <li><a className="text-muted hover:text-brand-700 dark:hover:text-brand-300" href="#relationships">Relationships</a></li>
                <li><a className="text-muted hover:text-brand-700 dark:hover:text-brand-300" href="#django-models">Django models</a></li>
                <li><a className="text-muted hover:text-brand-700 dark:hover:text-brand-300" href="#indexes">Indexes</a></li>
                <li><a className="text-muted hover:text-brand-700 dark:hover:text-brand-300" href="#constraints">Constraints</a></li>
                <li><a className="text-muted hover:text-brand-700 dark:hover:text-brand-300" href="#query-patterns">Query patterns</a></li>
                <li><a className="text-muted hover:text-brand-700 dark:hover:text-brand-300" href="#production-tradeoffs">Production tradeoffs</a></li>
              </ul>
            </CardBody>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  const id = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <section id={id} className="scroll-mt-20">
      <h2 className="text-base font-semibold mb-3">{title}</h2>
      {children}
    </section>
  );
}
