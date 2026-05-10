# Learning Roadmap

Follow this sequence to go from data-modeling fundamentals to production-grade Django schemas. Each module builds on the previous.

## Stage 1 · Beginner foundations

1. **Foundations** — data, tables, rows, primary keys, FKs, why design matters. Bad vs good design with a Student Management example.
2. **ER Modeling** — entities, attributes, cardinality, weak entities, identifying vs non-identifying relationships. From requirements to schema.
3. **Django Fields** — CharField, TextField, IntegerField, DecimalField, dates, booleans, EmailField, SlugField, UUIDField; null vs blank; choices, defaults, audit fields.

## Stage 2 · Relationships & deletion semantics

4. **Relationships in Depth** — OneToOneField, ForeignKey, ManyToManyField, through models, GenericForeignKey, select_related vs prefetch_related.
5. **on_delete Behavior** — CASCADE, PROTECT, RESTRICT, SET_NULL, SET_DEFAULT, DO_NOTHING — with real production examples.

## Stage 3 · Normalization & constraints

6. **Normalization** — 1NF/2NF/3NF/BCNF, denormalization tradeoffs, reporting tables.
7. **Constraints** — NOT NULL, UNIQUE, CHECK, composite UNIQUE, conditional UNIQUE, DB-level vs serializer validation.

## Stage 4 · Performance

8. **Indexing** — B-trees, single vs composite, index column order, partial/conditional indexes, when not to index.
9. **Query Performance** — N+1, select_related, prefetch_related, only/defer, annotate/aggregate, F, Subquery, deterministic ordering, cursor pagination.

## Stage 5 · Concurrency & production

10. **Transactions & Data Integrity** — ACID, atomic(), select_for_update, idempotency keys, race conditions.
11. **Production-Grade Schema Design** — audit fields, soft delete, status enums, UUIDs, slugs, multi-tenant ownership, RBAC, migration strategy.
12. **Advanced Topics** — RBAC schema, audit logs, activity logs, idempotency, partial uniqueness, large-table partitioning, race conditions, reporting tables.

## After the curriculum

- Work through the **5 final projects** + the **master SaaS finance capstone**.
- Use the **production checklist** for every schema review at work.
- Revisit the **case studies** before designing similar systems.

## Daily-study cadence (suggested)

- 1 module per 2-3 days
- Every lesson: read theory, copy Django code, write the SQL equivalent by hand, attempt the exercise without peeking.
- After the module: take the quiz, complete at least 2-3 exercises, journal the production tip in your own words.
