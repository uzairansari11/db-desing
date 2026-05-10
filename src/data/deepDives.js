// Advanced "deep dive" essays per module. These go beyond the lessons —
// they are study reading for engineers preparing for senior-level interviews
// and production design reviews.

export const deepDives = [
  {
    slug: "fk-lifecycle",
    moduleSlug: "relationships",
    title: "The full lifecycle of a foreign key",
    summary:
      "What actually happens in Postgres when you declare a ForeignKey, and how that constraint behaves through inserts, updates, deletes, replication, backups, and migrations.",
    body: `A foreign key isn't a special column — it's an *integrity contract* implemented as a constraint object with a name, a target, and an action rule (CASCADE / RESTRICT / SET NULL / SET DEFAULT / NO ACTION). Understanding how it behaves across the whole system saves you from a class of incidents most engineers never connect to the schema.

**At INSERT.** The DB looks up the referenced row by primary key; if not found, the insert fails with a foreign-key-violation. The lookup uses the target's PK index (very fast) but still costs one extra B-tree probe per insert. On hot tables with many FKs, this adds up.

**At UPDATE.** If you update the FK column to a value that doesn't exist in the target table, you get the same violation. If you update the PK of the referenced row, the FK action triggers (CASCADE means the child's FK is also updated; RESTRICT/NO ACTION refuse).

**At DELETE.** Now the action rule matters. CASCADE deletes children inside the same transaction (and recursively into grandchildren). PROTECT in Django raises ProtectedError before sending DELETE. RESTRICT at the DB raises foreign_key_violation. SET NULL writes NULL into the child column (requires the column to allow NULL).

**At replication.** FKs are replicated as DDL; once a constraint exists, replicas enforce it too. **But** during initial sync, replicas temporarily disable FK checks to load data faster, then re-validate. If your data has FK violations, replication discovers them at re-validation, not before.

**At backup / restore.** pg_dump emits the schema with FKs marked as NOT VALID until data is loaded; then it issues VALIDATE CONSTRAINT. This is why restoring a multi-TB database doesn't take O(N²) time per FK.

**At migration.** Adding a FK on a large existing table can take minutes (it scans the child table to validate every row). The non-blocking pattern is: ALTER TABLE ... ADD CONSTRAINT ... NOT VALID (instant), then ALTER TABLE ... VALIDATE CONSTRAINT (long, but doesn't take an exclusive lock).

**In Django.** \`on_delete=PROTECT\` is enforced by Python; \`on_delete=RESTRICT\` is enforced by the DB. They look alike from the API but differ in failure-mode behavior. PROTECT raises a Django exception you can catch and pretty-print; RESTRICT raises a low-level database error that surfaces as IntegrityError.

**Indexes & FKs.** Django automatically creates an index on the FK column (you can disable via \`db_index=False\`). Why? Because deletes on the *referenced* row need to scan the child table to find/cascade rows — without an index that's a full table scan. Never disable FK indexes unless you've explicitly measured the cost.

**Practical guidance**:
- Audit every FK with intentionality. The default \`on_delete\` in Django (CASCADE) is rarely the right answer.
- When in doubt, PROTECT in OLTP and RESTRICT in financial/audit tables.
- When adding FKs on huge tables, always go through NOT VALID + VALIDATE.
- Periodically run a quick query to detect orphan rows on generic relations (which can't have FK enforcement).`,
  },
  {
    slug: "tx-isolation-deep",
    moduleSlug: "transactions",
    title: "Transaction isolation in Postgres — what the levels actually do",
    summary:
      "READ COMMITTED, REPEATABLE READ, SERIALIZABLE in practice. When each one fails you, and how to choose without dogma.",
    body: `Postgres exposes three usable isolation levels and one (READ UNCOMMITTED) that maps to READ COMMITTED. Each level prevents specific anomalies — and each carries cost. Pick the lowest level that defends the invariants you care about.

**READ COMMITTED** (the default): Each statement sees a fresh snapshot of committed data. Two reads in the same transaction can see different values if another transaction commits between them. Anomalies: lost updates (in naive read-modify-write), non-repeatable reads, phantom reads.

This is fine when:
- You use atomic UPDATEs with WHERE-clauses (e.g., UPDATE ... WHERE balance >= amount). The UPDATE itself sees the latest committed state for the row it locks.
- You use SELECT FOR UPDATE to lock rows you'll modify.

It fails you when:
- You read a value, do logic, then write — without locking the row.
- You compute aggregates across rows ("today's transfer count <= 10") and write based on the result. Another concurrent transaction inserts a row your snapshot didn't see; you both commit; the invariant is violated.

**REPEATABLE READ**: Snapshot at transaction start; all reads see that snapshot. Prevents non-repeatable reads but still allows phantom-write anomalies in some shapes.

**SERIALIZABLE**: Postgres uses *Serializable Snapshot Isolation* (SSI). The DB tracks read/write dependencies between concurrent transactions. If a serializable schedule isn't possible, one transaction is aborted with SQLSTATE 40001 (serialization_failure).

Cost of SERIALIZABLE:
- You **must** retry on 40001. Without retry logic, your users see random 500s.
- The dependency-tracking overhead grows with concurrency. On hot tables it can become a bottleneck.
- Long transactions accumulate more conflicts.

**Decision framework**:
- For 90% of OLTP work: READ COMMITTED + atomic conditional UPDATEs + select_for_update on rows you'll modify.
- For invariants over **multiple** rows (e.g., "no more than N transfers per day per account"): SERIALIZABLE + retry-with-backoff.
- For long-running reports that need a stable view: REPEATABLE READ within an explicit transaction.

**Django interaction**:
- The connection's isolation level applies for the whole transaction.
- You can set it per-block:

\`\`\`python
from django.db import transaction, connection
with transaction.atomic():
    with connection.cursor() as c:
        c.execute('SET TRANSACTION ISOLATION LEVEL SERIALIZABLE')
    # ... do work ...
\`\`\`

**Common mistake**: Setting SERIALIZABLE because "it's safer." It's not safer; it just relocates the safety burden onto your retry logic. If you don't retry, you've made things *less* reliable.`,
  },
  {
    slug: "index-internals",
    moduleSlug: "indexing",
    title: "B-tree internals & what 'index column order matters' really means",
    summary:
      "What a B-tree looks like in memory, why composite indexes have a leftmost-prefix property, and how Postgres decides whether to use an index at all.",
    body: `A B-tree index in Postgres stores keys (and tids — pointers to heap rows) in sorted order across pages organized as a tree. Internal pages hold separator keys; leaf pages hold the actual (key, tid) pairs in sorted order with sibling pointers.

**Lookup**: To find rows WHERE x = $1, the planner walks the tree (log N) to the leaf page containing $1, then scans sibling pages forward as long as keys still match.

**Range scan**: To find WHERE x >= $1 AND x < $2, walk the tree to $1, then read leaf pages forward until you pass $2.

**Composite index** on (a, b, c): Keys are sorted by a, then b within equal a, then c within equal (a, b). The tree understands the tuple as a whole.

**The leftmost-prefix rule**: A query WHERE a = $1 AND b = $2 uses the index. WHERE b = $1 alone does **not** — there's no way to skip ahead by b without first restricting a. Some databases support 'index skip scan' (Oracle, MySQL 8+, Postgres planner has limited support since v17) but you can't rely on it for performance.

**Equality vs range columns**: For a composite (a, b, c), an equality on a, equality on b, and range on c will walk to (a, b) directly, then range-scan c on the leaf pages. Brilliant. But if you put a range (c) **before** an equality (b), the planner walks the range, then has to filter each row by b — much slower.

**Why DESC matters**: A B-tree is naturally ascending. If you query ORDER BY x DESC, the planner can walk leaf pages backward. But if you have an index on (a, b ASC) and query ORDER BY a, b DESC — that requires an explicit Sort step. Specify direction in the index definition to match.

**Selectivity & the planner**: The planner only uses the index when it estimates the cost is lower than a sequential scan. Below ~5-10% of rows matching, indexes win. Above that, the planner may sequentially scan because random-IO is more expensive than streaming. Run ANALYZE regularly so the planner has accurate row counts.

**The 'covered' query**: If every column you need is in the index, Postgres can do an *index-only scan* — no heap fetch at all. Use INCLUDE to add non-key columns:

\`\`\`python
models.Index(
    fields=['customer','-placed_at'],
    include=['total'],   # available in Django 4.2+
)
\`\`\`

**Partial indexes**: Index only the rows matching a WHERE clause. Smaller, faster, lower write cost. The planner uses it when the query predicate implies the index condition.

**When the planner ignores your index**:
1. Predicate uses a function (LOWER(email)) that doesn't match a non-functional index. Solution: create the index on LOWER(email).
2. Type mismatch (\`WHERE id = '123'\` against an integer column triggers a cast that prevents index use).
3. Stale stats — run ANALYZE.
4. Tiny table — sequential scan is genuinely faster.
5. LEADING WILDCARD ('%foo%') — B-trees can't help; need pg_trgm GIN.

**Practical guidance**:
- Look at EXPLAIN ANALYZE for actual planner decisions, not the EXPLAIN cost estimates.
- Drop indexes with zero scans over a month (check pg_stat_user_indexes).
- A composite index covering 3 hot queries is better than 3 single-column indexes for the same queries.`,
  },
  {
    slug: "multi-tenant-isolation",
    moduleSlug: "production-design",
    title: "Multi-tenant isolation strategies — pick the right one",
    summary:
      "Shared schema vs per-tenant schema vs per-tenant database. Tradeoffs in operations, performance, and security.",
    body: `Multi-tenancy is one of the most consequential schema decisions you'll make. Pick poorly and you're stuck for years.

**Strategy A: Shared schema with tenant_id column**
Every business table has a tenant_id column. Indexes lead with tenant_id. Application middleware injects WHERE tenant_id = $1 into every query.

- **Pros**: One DB, one schema, easiest to operate. Cross-tenant analytics is one query.
- **Cons**: One bug = one cross-tenant leak. Backup/restore is all-or-nothing. Noisy-neighbor tenants can starve everyone.
- **Best for**: Most SaaS products, especially in early/mid stage.

**Strategy B: Per-tenant schema (same database, different namespace)**
Each tenant gets a Postgres schema (the namespace, not the structure). Tables are duplicated per schema. Application sets search_path per request.

- **Pros**: Stronger separation; tenant migrations can be independent; easier per-tenant backup.
- **Cons**: Migrations now run N times. Connection pooling complicates search_path. Cross-tenant queries require explicit cross-schema joins.
- **Best for**: SaaS with compliance requirements (HIPAA, SOC 2) where DB-level separation eases audits.

**Strategy C: Per-tenant database**
Each tenant has their own physical database (often their own instance).

- **Pros**: Maximum isolation. Independent scaling. Independent backup/restore. Easy regional placement.
- **Cons**: Operationally heavy. Schema migrations must roll out to N databases. Aggregating data across tenants requires a separate pipeline.
- **Best for**: Enterprise products with very large per-customer footprints.

**The hybrid**: Start at A; carve out the largest 1-2 tenants into B or C when their load justifies it. Most products never need to.

**Pitfalls in shared-schema (Strategy A)**:
1. Forgetting tenant_id in a query → cross-tenant data leak (catastrophic).
2. Putting tenant_id last in composite indexes → query plans miss the index.
3. Slow queries on one tenant lock or starve others; consider per-tenant rate limits at the application layer.
4. Backups are all-or-nothing. To restore one tenant's data, you restore everything and surgically export.

**Defenses in depth for Strategy A**:
- TenantAwareManager that raises if no tenant is set.
- Postgres Row-Level Security policies that filter by current_setting('app.current_tenant').
- Integration tests that verify cross-tenant queries fail.
- A 'tenant_id' assertion in every test fixture.

**Migration from A to B/C**:
- Add a 'database_alias' column to Tenant.
- Add a router that picks the DB by tenant.
- Migrate one tenant at a time: snapshot → restore to new DB → switch alias.
- Eventually drop the moved tenant's rows from the shared DB.`,
  },
  {
    slug: "idempotency-deep",
    moduleSlug: "transactions",
    title: "Idempotency keys — building a payments-grade primitive",
    summary:
      "Designing an idempotency layer that survives crashes, partial writes, retries, and bad clients. The pattern Stripe and AWS popularized — and how to copy it correctly.",
    body: `An idempotency key turns 'try this action once' into 'try this action *at most* once' even if the network/client retries. The principle is simple; the details are subtle.

**The contract**:
- Client supplies a unique key per logical request (commonly via an \`Idempotency-Key\` header).
- Server, on receipt: if no row exists with that key → do the work, record the response. If a row exists with that key and matching request hash → return the cached response. If a row exists with that key but **different** request hash → reject with 409 (Conflict).

**The schema**:
\`\`\`python
class IdempotencyKey(models.Model):
    user           = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    key            = models.CharField(max_length=80, unique=True)
    request_hash   = models.CharField(max_length=64)  # SHA-256 of normalized request body
    response_status = models.PositiveSmallIntegerField()
    response_json  = models.JSONField()
    created_at     = models.DateTimeField(auto_now_add=True, db_index=True)
\`\`\`

**The handler**:
1. Compute \`request_hash = sha256(canonical(body))\`.
2. Try to INSERT an IdempotencyKey row with the supplied key, request_hash, and a placeholder response. UNIQUE catches a duplicate — go to step 4.
3. If insert succeeded, proceed with the actual work. After success, UPDATE the row with the real response. Return it.
4. If duplicate, fetch the existing row.
   - If \`existing.request_hash == request_hash\`: return \`existing.response_json\` (replay).
   - Else: return 409 with a clear error (same key, different request body).

**Why the request_hash?**
Without it, a malicious or buggy client can supply the same key for different bodies and the server returns a stale response that mismatches what they sent. The hash protects you.

**The atomicity question**:
Step 2 (insert the key) and step 3 (do the work + update the row) should be in the same transaction if both fit cleanly. If the actual work hits an external system (Stripe), break it up:
- Step 2 in its own transaction.
- Step 3a: do the external call.
- Step 3b: in a new transaction, UPDATE the row with the response.
- On crash between 3a and 3b: the next retry sees the row in 'pending' state (still no real response). You need a *recovery* path: either re-do the external call (idempotent providers handle it) or wait for the original to land.

**TTL & cleanup**:
Idempotency keys grow forever if you don't expire them. A common policy: keep for 24 hours (typical client retry window), then delete. A nightly job: \`IdempotencyKey.objects.filter(created_at__lt=now() - timedelta(hours=24)).delete()\`.

**What can go wrong**:
- Client generates a new key per retry (defeats the whole point). Server should require a key on every state-changing endpoint and fail fast if missing.
- Server stores the key but not the response. Replays return 'unknown'. The schema *must* store the full response.
- TTL too short → user retries after the key expires, you process the same logical action twice.
- TTL too long → table grows unbounded.

**Production-grade hardening**:
- Sign idempotency keys (HMAC) so clients can't trivially collide with each other.
- Add a 'pending' state with a soft timeout. Concurrent retries within the timeout window get 425 (Too Early); after timeout they re-process.
- For very-high-volume APIs, the IdempotencyKey table itself becomes a hot table — partition by month or hash-shard by key prefix.

**Combine with the Outbox pattern**:
The handler creates an IdempotencyKey row, an Outbox row (the side effect to publish), and the business row — all in one DB transaction. A worker drains the Outbox. The whole thing is now exactly-once from the user's perspective AND from the broker's.`,
  },
  {
    slug: "online-migrations",
    moduleSlug: "production-design",
    title: "Zero-downtime migrations on large tables",
    summary:
      "How to add columns, rename columns, change types, and rewrite data on tens of millions of rows without taking the site down.",
    body: `Migrations on large tables are the single biggest source of unplanned outages I've seen. The principles below cover 95% of cases.

**Principle 1: separate schema changes from data changes**
A schema change (ADD COLUMN, ALTER COLUMN) should be cheap and instant. A data change (UPDATE billions of rows) should be a background job. Never combine them in one migration.

**Principle 2: rolling deploys mean old and new code coexist**
For 30 seconds to 30 minutes, old workers read & write under the old schema while new workers do the same under the new schema. Migrations must be safe in both directions during this window.

**Principle 3: expand-and-contract**
The universal pattern:
1. **Expand**: add the new shape alongside the old (new nullable column, new table, etc.). Both shapes coexist.
2. **Migrate readers/writers**: deploy code that writes to BOTH and reads from the NEW.
3. **Backfill**: in batches, populate the new shape from the old.
4. **Verify**: compare old vs new for parity (sums, counts, sample rows).
5. **Contract**: deploy code that no longer touches the old shape. Then drop it.

**Common operations and their safe patterns**:

**Add a column**:
- Postgres ADD COLUMN with no default is metadata-only (instant).
- ADD COLUMN with default is also metadata-only since Postgres 11 (the default is recorded once; reads return it without rewrites).
- ADD COLUMN ... NOT NULL with no default is a rewrite. Don't do it. Use: ADD COLUMN nullable → UPDATE in batches → ALTER COLUMN SET NOT NULL.

**Drop a column**:
- DROP COLUMN is metadata-only.
- BUT: any code path that still SELECTs the dropped column will crash. Deploy code that no longer reads it FIRST, then drop it.

**Rename a column**:
- ALTER TABLE RENAME COLUMN is metadata-only.
- BUT: old code paths still use the old name. They crash immediately.
- Pattern: add a new column with the new name, dual-write, backfill, switch reads, drop the old column.

**Change a column type**:
- Postgres can change types via USING expression — but it rewrites the table (long lock).
- Pattern: add a new column with the new type, dual-write, backfill, swap reads, drop the old. Then rename if desired.

**Add a FK or CHECK constraint on a populated table**:
- Pattern: ADD CONSTRAINT ... NOT VALID (instant, enforced going forward). Then in a separate migration: VALIDATE CONSTRAINT (scans without locking).

**Add an index**:
- Use CREATE INDEX CONCURRENTLY. Django supports this with AddIndexConcurrently in postgres-only migrations.
- Without CONCURRENTLY, the table is locked for writes during the build.

**Drop an index**:
- DROP INDEX is fast but takes a brief lock. DROP INDEX CONCURRENTLY avoids it.

**Backfill a column**:
- Never UPDATE millions of rows in a single statement (long lock, replication lag, vacuum bloat).
- Batch by PK ranges. Sleep between batches. Commit per batch.
- Make the script idempotent and resumable.

**The 'big rename' playbook**:
1. Add new column nullable.
2. Add a model-level property or trigger that writes the new column whenever the old is written.
3. Deploy.
4. Backfill in batches.
5. Verify parity.
6. Switch app reads to the new column.
7. Deploy.
8. Stop writing to the old column.
9. Deploy.
10. Drop the old column.

**Coordination across services**:
If multiple services share a database, the same expand-and-contract applies across all of them. Coordinate in a checklist; don't trust that 'the other team will deploy at the right time'.

**Tools that help**:
- pg_repack (for live table rebuilds).
- pg_stat_progress_create_index (monitor CONCURRENTLY index builds).
- pgcompacttable (online table compaction).

**Practical guidance**:
- Practice the migration on a staging DB sized close to production.
- Have a rollback script ready BEFORE running the migration.
- Run migrations during low-traffic windows even when the pattern is 'safe'.
- Watch for replication lag, vacuum bloat, and long-running transactions during backfills.`,
  },
  {
    slug: "n-plus-one-deep",
    moduleSlug: "query-performance",
    title: "N+1 — beyond select_related and prefetch_related",
    summary:
      "The patterns that defeat naive select_related fixes. Subqueries, annotations, custom prefetch querysets, and when to denormalize.",
    body: `The standard fix for N+1 is select_related (for forward FK/1-1) and prefetch_related (for reverse and M2M). But many real production N+1s are subtler.

**Pattern 1: Accessing properties that hit the DB**
A model method computes \`self.latest_status\` by querying StatusHistory. Each loop iteration runs a query.

Fix: annotate the latest status at the queryset level using Subquery + OuterRef.

\`\`\`python
latest_status = StatusHistory.objects.filter(
    target=OuterRef('pk')
).order_by('-created_at').values('status')

qs = Item.objects.annotate(latest_status=Subquery(latest_status[:1]))
\`\`\`

**Pattern 2: Filtering inside a related-manager**
\`for p in posts: comments = p.comments.filter(visible=True)\` — that .filter inside the loop is a fresh query each time.

Fix: \`Prefetch('comments', queryset=Comment.objects.filter(visible=True))\`.

**Pattern 3: Counts and aggregates in templates / serializers**
\`p.comments.count()\` in a Django template loop. Each iteration runs a COUNT.

Fix: \`annotate(comment_count=Count('comments'))\` at the queryset level.

**Pattern 4: Cross-relation lookups**
\`order.customer.preferences.theme\` — three forward FKs.

Fix: \`select_related('customer__preferences')\` joins all three in one query.

**Pattern 5: M2M filtered traversal**
\`for tag in post.tags.filter(active=True)\` per post.

Fix: \`prefetch_related(Prefetch('tags', queryset=Tag.objects.filter(active=True)))\`.

**Pattern 6: Listing 'has any of X' across a relation**
\`Order.objects.filter(items__product=p)\` followed by accessing \`order.items.all()\` per order — N+1 again.

Fix: \`prefetch_related('items')\` on the queryset.

**When the fix isn't enough**:
Some queries genuinely need denormalized counters (post.comment_count, etc.). The cost of computing N counts per page becomes prohibitive past a few hundred rows. Cache at write time, reconcile nightly.

**Detection**:
- django-debug-toolbar in dev. The 'SQL' panel shows duplicate query patterns clearly.
- silk (django-silk) records prod-like traces.
- Application APM (Datadog, New Relic) shows query waterfalls.

**Prevention**:
- Use \`assertNumQueries\` in tests for hot endpoints.
- Code review rule: any new model traversal in a template or serializer needs a corresponding prefetch.
- For complex views, write a 'queryset builder' utility that always applies the right prefetches.

**The 'fetch + assemble' pattern**:
When the relationships get complex, fetching multiple querysets and assembling them in Python is sometimes simpler than chained prefetches:

\`\`\`python
posts = list(Post.objects.filter(...).values('id','title','author_id'))
author_ids = {p['author_id'] for p in posts}
authors = {a.id: a for a in User.objects.filter(pk__in=author_ids).only('id','display_name')}
for p in posts:
    p['author'] = authors.get(p['author_id'])
\`\`\`

Two queries, no ORM magic, very explicit. Useful when the relationship graph is wide.`,
  },
  {
    slug: "schema-versioning",
    moduleSlug: "production-design",
    title: "Versioning schemas across services & clients",
    summary:
      "How to manage schema changes when you have mobile apps in the field, microservices reading from the same DB, and rolling deploys.",
    body: `In small projects, the schema is owned by one app. In real systems it's owned by many — backend services, ETL jobs, mobile clients with cached payloads, third-party integrations. Schema changes must respect all of them.

**Backwards-compatible changes (additive, safe)**:
- Adding nullable columns.
- Adding tables.
- Adding indexes.
- Adding non-NULL columns with a default (Postgres 11+ is metadata-only).
- Widening a VARCHAR.

**Backwards-incompatible changes (subtractive, dangerous)**:
- Dropping columns.
- Dropping tables.
- Narrowing types (VARCHAR(200) → VARCHAR(50) — rejects rows over 50 chars).
- Changing types in ways that need conversion.
- Renaming.

**The 'expand and contract' arc**:
- Expand phase: add the new shape. Existing readers/writers unaffected.
- Migrate phase: clients (services, mobile apps) update to use the new shape.
- Contract phase: drop the old shape AFTER you're confident no clients use it.

**Tools for managing 'who still uses the old field'**:
- Query logs: search Postgres logs for the old column name.
- pg_stat_statements: look for queries that reference the old field.
- Application telemetry: count usages of the old field via app-side metrics.
- Strict API versioning: clients pin to a schema version, and you can tell which clients use what.

**Mobile / long-lived clients**:
- A v3 mobile app may live in the wild for years.
- Backward-compatible API responses: don't remove fields; only add. Old apps ignore new fields.
- For breaking changes, use API versioning (/v1 vs /v2) and operate both for a deprecation window.

**The 'schema registry' approach for services**:
- Each service owns the schema of its data.
- Other services consume via APIs (REST/gRPC/GraphQL), not direct DB access.
- The owner controls schema changes, the consumers adapt at their pace.

**Migrations and CI**:
- Migrations should be reviewed like code.
- CI should detect 'unsafe' patterns: dropping columns, renaming, etc. Tools: \`django-migration-linter\`.
- Run migrations in CI against a sample of production data.

**Practical guidance**:
- Make all migrations reversible where possible. Test the reverse on staging.
- When in doubt, add the new thing and don't drop the old until a deprecation period passes.
- Document each migration's risk level in the PR description.
- Schedule risky migrations for low-traffic windows; coordinate with on-call.`,
  },
];

export function getDeepDive(slug) {
  return deepDives.find((d) => d.slug === slug);
}
