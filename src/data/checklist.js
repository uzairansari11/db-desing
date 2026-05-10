// Production-readiness checklist — the items every Django schema review should hit.

export const checklist = [
  {
    category: "Schema fundamentals",
    items: [
      "Every business table has created_at and updated_at",
      "Every FK has a deliberate on_delete decision documented",
      "Surrogate primary keys (BigAutoField) unless there is a strong reason otherwise",
      "Money columns are DecimalField, never FloatField",
      "Choices use TextChoices/IntegerChoices and are pair with a CheckConstraint",
      "Empty text values are '' (blank=True), not NULL",
      "Optional non-text fields use null=True, blank=True only when truly optional",
    ],
  },
  {
    category: "Relationships",
    items: [
      "ForeignKey has related_name set explicitly when reverse access is used",
      "M2M with extra attributes uses an explicit through model",
      "Through models have composite UNIQUE on the two FK columns",
      "Avoid GenericForeignKey for core business relations",
      "Indexes match reverse-traversal patterns (e.g., (user, team) when listing user's teams)",
    ],
  },
  {
    category: "Indexes",
    items: [
      "Every hot query is supported by an index (verified via EXPLAIN)",
      "Composite indexes lead with equality columns, range columns last",
      "Sort direction in composite indexes matches ORDER BY",
      "Partial indexes used when the predicate is selective and stable",
      "Unused indexes audited and dropped",
    ],
  },
  {
    category: "Constraints",
    items: [
      "Globally-unique invariants (email, slug, code) are UNIQUE in the DB",
      "Composite uniqueness uses UniqueConstraint with name",
      "Conditional uniqueness (one-primary, one-active) uses partial unique",
      "Physical invariants (quantity > 0, end > start) encoded as CheckConstraint",
      "Choices enforced at the DB via CheckConstraint(field__in=[...])",
    ],
  },
  {
    category: "Performance",
    items: [
      "No N+1 in the request path — select_related / prefetch_related applied",
      "Counters use F() expressions, not read-modify-write",
      "Aggregates pushed to DB with annotate / aggregate",
      "Cursor pagination on infinite-scroll endpoints",
      "Deterministic ORDER BY (always include a tiebreaker)",
    ],
  },
  {
    category: "Transactions & data integrity",
    items: [
      "Multi-write flows wrapped in transaction.atomic()",
      "External side effects deferred via transaction.on_commit()",
      "Race-sensitive updates use select_for_update or conditional UPDATE",
      "State-changing endpoints accept an Idempotency-Key header",
      "Webhook inbound deduped via UNIQUE on (provider, event_id)",
    ],
  },
  {
    category: "Production",
    items: [
      "Multi-tenant: tenant_id on every business row + middleware enforcement",
      "Soft delete with deleted_at + custom manager for default queries",
      "Audit log writes do not block the user path (async or on_commit)",
      "Migrations are expand-and-contract on tables with > 1M rows",
      "Backup & PITR strategy documented; periodically test restores",
      "EXPLAIN-driven index audit each quarter",
    ],
  },
];
