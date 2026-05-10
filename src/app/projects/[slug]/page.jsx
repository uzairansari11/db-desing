"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Crown } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { Badge, DifficultyBadge } from "@/components/ui/Badge";
import { Callout } from "@/components/ui/Callout";
import { Button } from "@/components/ui/Button";
import { getProject, masterProject } from "@/data/projects";

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const p = getProject(slug);
  if (!p) return <div className="text-sm text-muted">Not found.</div>;

  const isMaster = slug === masterProject.slug;

  return (
    <div>
      <Link
        href="/projects"
        className="text-xs text-muted inline-flex items-center gap-1 hover:text-brand-700 dark:hover:text-brand-300"
      >
        <ArrowLeft size={12} /> All projects
      </Link>
      <PageHeader
        eyebrow={isMaster ? "Master capstone" : "Project"}
        title={p.title}
        description={p.intro || "Design the full schema. Justify every index, FK, and constraint."}
        actions={p.difficulty ? <DifficultyBadge level={p.difficulty} /> : null}
      />

      {isMaster ? <MasterContent /> : <RegularContent project={p} />}
    </div>
  );
}

function RegularContent({ project: p }) {
  return (
    <div className="space-y-6">
      <Section title="Requirements">
        <ul className="list-disc pl-5 text-sm space-y-1">
          {p.requirements.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </Section>

      {p.referenceCaseStudy && (
        <Callout variant="tip" title="Reference">
          See the full worked schema in the case study —{" "}
          <Link
            href={`/case-studies/${p.referenceCaseStudy}`}
            className="underline text-brand-700 dark:text-brand-300"
          >
            open it
          </Link>
          .
        </Callout>
      )}

      <Section title="Indexes">
        <ul className="list-disc pl-5 text-sm space-y-1">
          {p.indexes.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      </Section>

      <Section title="Constraints">
        <ul className="list-disc pl-5 text-sm space-y-1">
          {p.constraints.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </Section>

      <Section title="Query patterns">
        <ul className="list-disc pl-5 text-sm space-y-1">
          {p.queryPatterns.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
      </Section>

      <Callout variant="perf" title="Performance notes">
        {p.performanceNotes}
      </Callout>

      <Section title="Possible improvements">
        <ul className="list-disc pl-5 text-sm space-y-1">
          {p.improvements.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      </Section>
    </div>
  );
}

function MasterContent() {
  const p = masterProject;
  return (
    <div className="space-y-6">
      <Card className="border-brand-300/40">
        <CardBody>
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-brand-600 dark:text-brand-300 font-semibold">
            <Crown size={14} /> Master capstone
          </div>
          <p className="mt-2 text-sm text-gray-800 dark:text-gray-200">{p.intro}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {p.entities.map((e) => (
              <Badge tone="brand" key={e}>
                {e}
              </Badge>
            ))}
          </div>
        </CardBody>
      </Card>

      <Section title="Requirements">
        <ul className="list-disc pl-5 text-sm space-y-1">
          {p.requirements.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </Section>

      <Section title="Django models (full schema)">
        <CodeBlock title="models.py" code={p.djangoModels} />
      </Section>

      <Section title="Design notes by area">
        <div className="grid md:grid-cols-2 gap-3">
          {p.explanationsByArea.map((area) => (
            <Card key={area.area}>
              <CardBody>
                <div className="text-xs uppercase tracking-wider text-muted">{area.area}</div>
                <p className="mt-1 text-sm">{area.detail}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="Production checklist">
        <Card>
          <CardBody>
            <ul className="list-disc pl-5 text-sm space-y-1 text-gray-800 dark:text-gray-200">
              {p.productionChecklist.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </Section>

      <div className="flex justify-end">
        <Link href="/checklist">
          <Button variant="outline">Open full production checklist</Button>
        </Link>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section>
      <h2 className="text-base font-semibold mb-3">{title}</h2>
      {children}
    </section>
  );
}
