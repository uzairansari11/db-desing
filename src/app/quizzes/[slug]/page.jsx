"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Check, X, RotateCcw } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Callout } from "@/components/ui/Callout";
import { quizFor } from "@/data/quizzes";
import { getModuleBySlug } from "@/data/modules";
import { setQuizScore } from "@/lib/utils";
import { cn } from "@/lib/utils";

export default function QuizDetailPage() {
  const { slug } = useParams();
  const module = getModuleBySlug(slug);
  const questions = quizFor(slug);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const score = useMemo(() => {
    let s = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.correct) s++;
    });
    return s;
  }, [answers, questions]);

  const submit = () => {
    setSubmitted(true);
    setQuizScore(slug, score, questions.length);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const reset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  if (!module) return <div className="text-sm text-muted">Module not found.</div>;

  return (
    <div>
      <Link
        href="/quizzes"
        className="text-xs text-muted inline-flex items-center gap-1 hover:text-brand-700 dark:hover:text-brand-300"
      >
        <ArrowLeft size={12} /> All quizzes
      </Link>
      <PageHeader
        eyebrow={`Module ${module.order} quiz`}
        title={module.title}
        description={`${questions.length} multiple-choice questions. Try without peeking — explanations appear after submission.`}
        actions={
          submitted ? (
            <div className="surface-muted rounded-lg px-4 py-2 text-sm font-semibold">
              Score: <span className="text-brand-700 dark:text-brand-300">{score}/{questions.length}</span>
            </div>
          ) : null
        }
      />

      <div className="space-y-4">
        {questions.map((q, i) => (
          <motion.div
            key={q.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: i * 0.04 }}
          >
            <Card>
              <CardBody>
                <div className="text-[10px] uppercase tracking-wider text-muted">Question {i + 1}</div>
                <h3 className="mt-1 text-sm font-semibold">{q.question}</h3>
                <div className="mt-3 space-y-2">
                  {q.options.map((opt, oi) => {
                    const selected = answers[q.id] === oi;
                    const isCorrect = submitted && q.correct === oi;
                    const isWrongPick = submitted && selected && q.correct !== oi;
                    return (
                      <button
                        key={oi}
                        disabled={submitted}
                        onClick={() => setAnswers({ ...answers, [q.id]: oi })}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-md border text-sm transition-colors flex items-center gap-2",
                          isCorrect
                            ? "border-emerald-400 bg-emerald-50/60 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-200"
                            : isWrongPick
                            ? "border-rose-400 bg-rose-50/60 dark:bg-rose-900/20 text-rose-800 dark:text-rose-200"
                            : selected
                            ? "border-brand-400 bg-brand-50/60 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300"
                            : "border-gray-200 dark:border-[rgb(34,41,50)] hover:bg-gray-50 dark:hover:bg-[rgb(22,27,34)]"
                        )}
                      >
                        {submitted && isCorrect && <Check size={14} />}
                        {submitted && isWrongPick && <X size={14} />}
                        {opt}
                      </button>
                    );
                  })}
                </div>
                <AnimatePresence>
                  {submitted && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-4"
                    >
                      <Callout variant="info" title="Explanation">
                        {q.explanation}
                      </Callout>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardBody>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 flex gap-3 justify-end">
        {!submitted ? (
          <Button onClick={submit} disabled={Object.keys(answers).length === 0}>
            Submit answers
          </Button>
        ) : (
          <Button variant="outline" onClick={reset}>
            <RotateCcw size={14} /> Try again
          </Button>
        )}
      </div>
    </div>
  );
}
