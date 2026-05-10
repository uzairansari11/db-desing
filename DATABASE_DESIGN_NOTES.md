# Database Design Notes

These are the opinionated rules used throughout the curriculum. Bookmark this file — it's the cheat sheet.

## Identity & keys

- **Default to BigAutoField primary keys.** Opaque, stable, cheap join cost.
- **Reach for UUIDs** when IDs leak (public URLs) or you need distributed generation. Use a UUID `public_id` column alongside int PK to get both.
- **Natural keys** (email, ISBN, code) belong as `unique=True` constraints, not as the PK.

## Field choices

- **Money** = `DecimalField(max_digits=14, decimal_places=2)`. Never `FloatField`.
- **Counts** = `PositiveIntegerField` / `PositiveSmallIntegerField` when negatives are nonsense.
- **Enums** = `TextChoices` + `CheckConstraint(field__in=[...])`.
- **Text** = `blank=True, default=''` (avoid `null=True` on text fields).
- **Optional non-text** = `null=True, blank=True`.

## Audit baseline

Every business table should have:

```python
created_at = models.DateTimeField(auto_now_add=True, db_index=True)
updated_at = models.DateTimeField(auto_now=True)
deleted_at = models.DateTimeField(null=True, blank=True)  # optional soft delete
```

## Relationships

- `ForeignKey` lives on the **many** side.
- `related_name` set explicitly when reverse access is used.
- `OneToOneField` = FK + UNIQUE.
- M2M with extra data → **explicit through model from day one**.
- Multiple FKs to the same target → distinct `related_name`.

## on_delete decision tree

- Clearly-owned child (OrderItem inside Order) → **CASCADE**.
- Business-critical reference (Order → Customer, Invoice → Customer) → **PROTECT** (or **RESTRICT** for DB-level guarantee).
- Survivable orphan (Article → Author) → **SET_NULL** (requires `null=True`).
- Rare/managed-by-trigger → **DO_NOTHING**.

## Constraints — encode invariants in the DB

- Globally unique values → `unique=True`.
- Composite uniqueness → `UniqueConstraint(fields=[...])`.
- Conditional uniqueness → `UniqueConstraint(fields=[...], condition=Q(...))` (partial unique index).
- Physical invariants (qty > 0, end > start) → `CheckConstraint`.
- Enums → `CheckConstraint(field__in=[...])` paired with TextChoices.

## Indexes — match real queries

- **Leading column is the most selective equality predicate.**
- Range/order column comes **last** (with `-` for DESC if you sort that way).
- Two single-column indexes are often worse than one composite covering both queries.
- Partial indexes shine when the predicate is selective and stable (`WHERE status='active'`).
- Confirm every new index with `EXPLAIN ANALYZE`. Prune indexes with zero scans.

## Query performance

- **No N+1**: `select_related` for forward FKs, `prefetch_related` for reverse / M2M.
- **Push aggregates to the DB**: `annotate`, `aggregate`, `Sum`, `Count`.
- **Race-free counters**: `Model.objects.filter(pk=x).update(count=F('count') + 1)`.
- **Cursor pagination** on hot feeds; never OFFSET past a few hundred rows in production.

## Transactions

- Wrap multi-write flows in `transaction.atomic()`.
- External side effects (email, queue, HTTP) go after commit via `transaction.on_commit()`.
- Race-sensitive updates: `select_for_update()` inside `atomic()`, or conditional UPDATE with `F()`.
- State-changing endpoints accept an `Idempotency-Key` header backed by a UNIQUE column.

## Production-grade design

- **Multi-tenant**: `tenant_id` on every business row, leading composite indexes, middleware-injected filters, tests for cross-tenant leak.
- **Soft delete**: `deleted_at` + manager filtering NULL by default. Partial indexes filter `WHERE deleted_at IS NULL`.
- **Audit log**: tenant + actor + action + target + JSONB metadata + occurred_at. Write via `on_commit` or queue. Partial UNIQUE on `request_id` for retry dedup.
- **Migrations**: expand-and-contract on tables > 1M rows. Never `ADD COLUMN NOT NULL DEFAULT 'X'` on a hot table in one step.

## Money & history

- **Snapshot** prices, addresses, and any 'truth at the time of the event' onto the line/transaction.
- **Reference** current truth via FK; **snapshot** historical truth on the row.

## When to denormalize

- After measurement, not before.
- With a reconciliation job that reports drift.
- For aggregates on hot read paths (counters, totals).

## What goes where

| Concern | Where it lives |
|---|---|
| Globally unique | DB (`unique=True`) |
| Type & shape | DB (column types) |
| Physical invariants | DB (`CheckConstraint`) |
| Domain rules that may change | App layer |
| Permission policy | RBAC tables + middleware |
| User-visible activity feed | `ActivityLog` table |
| Compliance trail | `AuditLog` table |
| Retry safety | `IdempotencyKey` table |
| Read-time aggregates | Reporting tables / materialized views |
