# Django Database Design Mastery

An interactive Next.js learning platform to master database design for Django — from foundations to production-grade patterns. Real-life examples, animated diagrams, deep Django model code, exercises, quizzes, and case studies.

## Highlights

- **12 deep modules** — foundations, ER modeling, fields, relationships, on_delete, normalization, constraints, indexing, query performance, transactions, production design, advanced topics
- **120 exercises** with progressive hints, model answers, and production improvements
- **108 quiz questions** with explanations and locally-persisted scores
- **8 senior-level Deep Dive essays** — FK lifecycle, transaction isolation, B-tree internals, multi-tenant strategies, idempotency design, online migrations, advanced N+1, schema versioning
- **5 worked case studies** — blog, e-commerce, task SaaS, finance/cashflow, multi-tenant CRM
- **5 final projects + 1 master capstone** (production-grade SaaS finance platform)
- **Interactive labs** — Relationship Visualizer, Indexing Lab, Constraint Lab, Normalization Lab
- **Production checklist** — schema review made simple
- **Dark/light mode**, sticky sidebar, search, difficulty filters, copy-to-clipboard code blocks
- **localStorage** progress tracking — lesson completion, quiz scores, checklist progress

## Tech stack

- Next.js 14 (App Router)
- React 18
- JavaScript only (no TypeScript)
- Tailwind CSS
- Framer Motion
- lucide-react

## Quick start

```bash
# from the project root
npm install
npm run dev
# open http://localhost:3000
```

Then jump to the **Dashboard**, browse **Modules**, or open the **Relationship Visualizer** in the Labs section.

## Folder structure

```
src/
  app/                 App Router pages
    page.jsx           Dashboard
    layout.jsx         Root layout
    roadmap/           Learning roadmap
    modules/           Module list + dynamic [slug]
    case-studies/      Case study index + detail
    deep-dives/        Senior-engineer essays (FK lifecycle, isolation, indexes...)
    exercises/         Exercises (filterable)
    quizzes/           Quiz index + per-module quiz
    projects/          Final projects + master capstone
    checklist/         Production checklist
    labs/
      relationships/   1-1, 1-N, N-N, through visualizer
      indexing/        Query → index pattern lab
      constraints/     Invalid data → constraint lab
      normalization/   Stepwise normalization walk-through

  components/
    layout/            ThemeProvider, AppShell, Sidebar, Topbar
    ui/                Card, Button, Badge, CodeBlock, Callout, Collapsible,
                       ProgressBar, Tabs, SearchModules, PageHeader, EmptyState
    modules/           ModuleCard, LessonSection, BadGoodCompare
    diagrams/          RelationshipDiagram

  data/                Static content (no backend needed)
    modules.js         12 modules with full lessons
    exercises.js       120 exercises
    quizzes.js         108 quiz questions
    deepDives.js       8 senior-engineer essays
    caseStudies.js     5 worked case studies
    projects.js        Final projects + master capstone
    djangoExamples.js  Copy-friendly model snippets
    checklist.js       Production checklist

  lib/
    utils.js           cn, slugify, localStorage progress helpers
```

## Documentation

- [ROADMAP.md](ROADMAP.md) — module order and what you learn at each step
- [DATABASE_DESIGN_NOTES.md](DATABASE_DESIGN_NOTES.md) — opinionated notes used throughout the curriculum
- [EXERCISES.md](EXERCISES.md) — exercise index
- [DJANGO_MODEL_EXAMPLES.md](DJANGO_MODEL_EXAMPLES.md) — reusable Django model snippets

## Teaching style

Every lesson follows the same template:

1. Simple explanation
2. Real-life analogy
3. Database-level meaning
4. Django implementation
5. SQL equivalent
6. Common beginner mistakes
7. Production tip
8. Small exercise

No shallow demos. The aim is a study companion you'll come back to daily.

## License

Personal study material — extend, fork, and modify for your own learning.
