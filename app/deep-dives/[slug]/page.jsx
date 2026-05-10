"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { getDeepDive } from "@/data/deepDives";
import { modules } from "@/data/modules";

export default function DeepDiveDetail() {
  const { slug } = useParams();
  const d = getDeepDive(slug);
  if (!d) return <div className="text-sm text-muted">Deep dive not found.</div>;
  const m = modules.find((mm) => mm.slug === d.moduleSlug);

  return (
    <div>
      <Link
        href="/deep-dives"
        className="text-xs text-muted inline-flex items-center gap-1 hover:text-brand-700 dark:hover:text-brand-300"
      >
        <ArrowLeft size={12} /> All deep dives
      </Link>
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-1">
            <Compass size={12} /> Deep dive
          </span>
        }
        title={d.title}
        description={d.summary}
        actions={m ? <Badge tone="brand">{m.title}</Badge> : null}
      />

      <Card>
        <CardBody>
          <article className="prose-doc max-w-none">
            {d.body.split("\n\n").map((para, i) => {
              const isHeading = /^\*\*[^*]+\*\*:?\s*$/.test(para.trim()) || /^\*\*[^*]+\*\*\.?\s*$/.test(para.trim());
              if (isHeading) {
                return (
                  <h3 key={i} className="mt-6 mb-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {para.replace(/^\*\*/, "").replace(/\*\*\.?:?\s*$/, "")}
                  </h3>
                );
              }
              // Render lines starting with - as a list
              if (para.startsWith("- ")) {
                const items = para.split("\n").map((l) => l.replace(/^- /, ""));
                return (
                  <ul key={i} className="mt-2 list-disc pl-5 text-sm space-y-1 text-gray-700 dark:text-gray-300">
                    {items.map((it, j) => (
                      <li key={j} dangerouslySetInnerHTML={{ __html: inline(it) }} />
                    ))}
                  </ul>
                );
              }
              // Render code blocks (```)
              if (para.startsWith("```")) {
                const lines = para.split("\n");
                const lang = lines[0].replace(/^```/, "") || "text";
                const body = lines.slice(1, -1).join("\n");
                return (
                  <pre
                    key={i}
                    className="mt-3 text-[12.5px] leading-6 surface-muted rounded-lg p-4 overflow-x-auto font-mono"
                  >
                    <code className="text-gray-800 dark:text-gray-100">{body}</code>
                  </pre>
                );
              }
              return (
                <p
                  key={i}
                  className="mt-3 text-sm leading-7 text-gray-800 dark:text-gray-200"
                  dangerouslySetInnerHTML={{ __html: inline(para) }}
                />
              );
            })}
          </article>
        </CardBody>
      </Card>
    </div>
  );
}

// Minimal inline formatter: `code` and **bold**.
function inline(s) {
  return s
    .replace(/`([^`]+)`/g, '<code class="font-mono text-[12.5px] px-1 py-0.5 rounded bg-gray-100 dark:bg-[rgb(22,27,34)]">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}
