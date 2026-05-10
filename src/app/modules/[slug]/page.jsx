"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { LessonSection } from "@/components/modules/LessonSection";
import { BadGoodCompare } from "@/components/modules/BadGoodCompare";
import { DifficultyBadge, Badge } from "@/components/ui/Badge";
import { Card, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { modules, getModuleBySlug } from "@/data/modules";
import { exercisesByModule } from "@/data/exercises";
import { quizFor } from "@/data/quizzes";

export default function ModuleDetailPage() {
  const { slug } = useParams();
  const mod = getModuleBySlug(slug);
  if (!mod) {
    return <div className="text-sm text-muted">Module not found.</div>;
  }
  const exercises = exercisesByModule[slug] || [];
  const quiz = quizFor(slug);

  const prev = modules[mod.order - 2];
  const next = modules[mod.order];

  return (
    <div>
      <Link
        href="/modules"
        className="text-xs text-muted inline-flex items-center gap-1 hover:text-brand-700 dark:hover:text-brand-300"
      >
        <ArrowLeft size={12} /> All modules
      </Link>
      <PageHeader
        eyebrow={`Module ${mod.order} · ${mod.estimatedTime}`}
        title={mod.title}
        description={mod.summary}
        actions={<DifficultyBadge level={mod.difficulty} />}
      />

      <div className="grid lg:grid-cols-[1fr_280px] gap-8">
        <div className="space-y-6">
          {mod.lessons.map((l, i) => (
            <LessonSection key={l.id} moduleSlug={mod.slug} lesson={l} index={i} />
          ))}

          <section>
            <h3 className="text-base font-semibold mb-3">Bad design vs good design</h3>
            <BadGoodCompare items={mod.badVsGood} />
          </section>

          <section>
            <h3 className="text-base font-semibold mb-3">Real-world examples</h3>
            <Card>
              <CardBody>
                <ul className="list-disc pl-5 text-sm space-y-2 text-gray-800 dark:text-gray-200">
                  {mod.realWorldExamples.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          </section>

          <section className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardBody>
                <div className="text-xs uppercase tracking-wider text-muted">Practice</div>
                <h3 className="mt-1 text-base font-semibold">
                  {exercises.length} exercises for this module
                </h3>
                <p className="text-xs text-muted mt-1">
                  Each comes with hints, a model answer, and a production improvement note.
                </p>
                <Link href={`/exercises#module-${mod.slug}`}>
                  <Button variant="outline" size="sm" className="mt-3">
                    Open exercises <ArrowRight size={12} />
                  </Button>
                </Link>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <div className="text-xs uppercase tracking-wider text-muted">Check yourself</div>
                <h3 className="mt-1 text-base font-semibold">
                  {quiz.length}-question quiz
                </h3>
                <p className="text-xs text-muted mt-1">
                  Multiple choice with explanations. Your last score is saved locally.
                </p>
                <Link href={`/quizzes/${mod.slug}`}>
                  <Button size="sm" className="mt-3">
                    Take quiz <ArrowRight size={12} />
                  </Button>
                </Link>
              </CardBody>
            </Card>
          </section>

          <nav className="flex justify-between gap-3 pt-4">
            {prev ? (
              <Link href={`/modules/${prev.slug}`}>
                <Button variant="outline" size="sm">
                  <ArrowLeft size={14} /> {prev.title}
                </Button>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link href={`/modules/${next.slug}`}>
                <Button size="sm">
                  {next.title} <ArrowRight size={14} />
                </Button>
              </Link>
            ) : (
              <span />
            )}
          </nav>
        </div>

        <aside className="hidden lg:block sticky top-20 self-start">
          <Card>
            <CardBody>
              <div className="text-xs uppercase tracking-wider text-muted">In this module</div>
              <ol className="mt-3 space-y-1 text-sm">
                {mod.lessons.map((l, i) => (
                  <li key={l.id}>
                    <a
                      href={`#${l.id}`}
                      className="block py-1 text-gray-700 dark:text-gray-300 hover:text-brand-700 dark:hover:text-brand-300"
                    >
                      <span className="text-muted text-xs mr-2">{i + 1}.</span>
                      {l.title}
                    </a>
                  </li>
                ))}
              </ol>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {mod.topics.map((t) => (
                  <Badge key={t} tone="default">
                    {t}
                  </Badge>
                ))}
              </div>
              <div className="mt-4 text-xs text-muted inline-flex items-center gap-1">
                <Clock size={12} /> {mod.estimatedTime}
              </div>
            </CardBody>
          </Card>
        </aside>
      </div>
    </div>
  );
}
