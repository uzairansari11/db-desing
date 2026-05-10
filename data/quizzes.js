// MCQ banks per module. Each question has options, the correct index, and a teaching explanation.

export const quizzes = {
  foundations: [
    {
      id: "q-found-1",
      question: "Which choice best describes a primary key?",
      options: [
        "A column you use only in the admin panel",
        "A column or set of columns that uniquely identifies each row",
        "Any indexed column",
        "The first column declared in the table",
      ],
      correct: 1,
      explanation:
        "A primary key uniquely identifies each row and is enforced as UNIQUE NOT NULL with an automatic index.",
    },
    {
      id: "q-found-2",
      question: "Why prefer a surrogate key (BigAutoField) over a natural key (email) for primary keys?",
      options: [
        "Surrogate keys are always shorter",
        "Surrogate keys are opaque and stable; natural keys can change",
        "Natural keys cannot be indexed",
        "Django requires it",
      ],
      correct: 1,
      explanation:
        "Surrogate PKs never change; natural attributes (like email) can.",
    },
    {
      id: "q-found-3",
      question: "A FK from Order to Customer with on_delete=PROTECT means…",
      options: [
        "Deleting a customer also deletes their orders",
        "Deleting a customer is refused if any order references it",
        "Orders are cloned to a backup",
        "Orders' customer_id becomes NULL",
      ],
      correct: 1,
      explanation: "PROTECT refuses to delete the parent while children exist.",
    },
    {
      id: "q-found-4",
      question: "Storing comma-separated tags in a TextField is bad because…",
      options: [
        "It's hard to filter, count, and index individual tags",
        "Django doesn't support TextField",
        "It uses too much disk",
        "Tags must always be UUIDs",
      ],
      correct: 0,
      explanation: "First-class rows enable trivial filtering, counting, and indexing.",
    },
    {
      id: "q-found-5",
      question: "Which baseline columns belong on most business tables?",
      options: [
        "Only the business columns",
        "id only",
        "created_at, updated_at (and often deleted_at)",
        "All columns must be unique",
      ],
      correct: 2,
      explanation: "Timestamps deliver free auditability and ordering.",
    },
  ],
  "er-modeling": [
    {
      id: "q-er-1",
      question: "Cardinality for User ↔ Profile in most apps is…",
      options: ["One-to-one", "One-to-many", "Many-to-many", "Self-referential"],
      correct: 0,
      explanation: "Each user has exactly one profile; modeled with OneToOneField (FK + UNIQUE).",
    },
    {
      id: "q-er-2",
      question: "A through model is required when…",
      options: [
        "M2M relationships must store extra attributes",
        "M2M relationships are too small",
        "Two FKs reference the same model",
        "Always",
      ],
      correct: 0,
      explanation:
        "Extra attributes (role, joined_at) live on the through model.",
    },
    {
      id: "q-er-3",
      question: "Which is a weak entity?",
      options: ["Customer", "Product", "OrderItem", "User"],
      correct: 2,
      explanation: "OrderItem cannot exist without Order; lifecycle is tied to the parent.",
    },
    {
      id: "q-er-4",
      question: "A 'snapshot' field on an Order line refers to…",
      options: [
        "A photo of the product",
        "The price/value at the moment of purchase, frozen on the row",
        "An audit log",
        "A back-up of the row",
      ],
      correct: 1,
      explanation: "Snapshots prevent historical orders from mutating as the master Product changes.",
    },
    {
      id: "q-er-5",
      question: "Two FKs to User on the same model need…",
      options: [
        "Different related_name values",
        "Different on_delete values",
        "Different field types",
        "A through model",
      ],
      correct: 0,
      explanation: "Django requires distinct related_name to avoid clashes.",
    },
  ],
  "django-fields": [
    {
      id: "q-fields-1",
      question: "Best field type for money?",
      options: ["FloatField", "DecimalField", "IntegerField", "CharField"],
      correct: 1,
      explanation: "DecimalField is exact and avoids float rounding.",
    },
    {
      id: "q-fields-2",
      question: "What does blank=True (without null=True) mean for a CharField?",
      options: [
        "The DB column allows NULL",
        "The form allows leaving the field empty (stored as '')",
        "Both NULL and ''",
        "Nothing",
      ],
      correct: 1,
      explanation: "blank is a form concept; the DB still stores empty string.",
    },
    {
      id: "q-fields-3",
      question: "What does auto_now=True do?",
      options: [
        "Sets the field at creation only",
        "Sets the field every time .save() is called",
        "Disables the field",
        "Auto-generates a UUID",
      ],
      correct: 1,
      explanation: "auto_now stamps on every save; auto_now_add only on first save.",
    },
    {
      id: "q-fields-4",
      question: "Choices alone are enforced where?",
      options: [
        "At the database with CHECK",
        "At the form/validation layer in Python",
        "Both",
        "Nowhere",
      ],
      correct: 1,
      explanation: "You must add CheckConstraint for DB-level enforcement.",
    },
    {
      id: "q-fields-5",
      question: "What's the right pattern for an enum status?",
      options: [
        "Plain CharField",
        "TextChoices + CheckConstraint",
        "IntegerField",
        "BooleanField",
      ],
      correct: 1,
      explanation: "TextChoices for clarity + CheckConstraint for DB safety.",
    },
  ],
  relationships: [
    {
      id: "q-rel-1",
      question: "select_related is best for…",
      options: [
        "Reverse FK and M2M",
        "Forward FK (and one-to-one)",
        "Annotations",
        "Aggregates",
      ],
      correct: 1,
      explanation: "select_related issues a SQL JOIN — works on forward FK / OneToOne.",
    },
    {
      id: "q-rel-2",
      question: "prefetch_related works by…",
      options: [
        "JOIN",
        "Issuing a second query that fetches related rows for the parent IDs",
        "Caching all rows in Redis",
        "Disabling the ORM",
      ],
      correct: 1,
      explanation: "Batched secondary queries; correct for reverse FK / M2M.",
    },
    {
      id: "q-rel-3",
      question: "Why prefer an explicit through model from day one?",
      options: [
        "Performance is always better",
        "It allows storing relationship metadata without painful migrations later",
        "Django requires it",
        "It's pretty",
      ],
      correct: 1,
      explanation: "Refactoring an implicit M2M into a through model later is painful.",
    },
    {
      id: "q-rel-4",
      question: "OneToOneField is equivalent to…",
      options: [
        "ForeignKey + UNIQUE on FK column",
        "ManyToManyField",
        "A computed property",
        "An IntegerField",
      ],
      correct: 0,
      explanation: "It's a FK whose backing column has UNIQUE.",
    },
    {
      id: "q-rel-5",
      question: "Generic relations cost you…",
      options: [
        "Nothing",
        "DB-level FK integrity and query simplicity",
        "Migration support",
        "Authentication",
      ],
      correct: 1,
      explanation: "GenericForeignKey can't be enforced by FK constraints.",
    },
  ],
  "on-delete": [
    {
      id: "q-od-1",
      question: "CASCADE is best for…",
      options: [
        "Financial records",
        "Clearly-owned child rows (e.g., OrderItem inside Order)",
        "User accounts",
        "Audit logs",
      ],
      correct: 1,
      explanation: "Weak entities live and die with their parent.",
    },
    {
      id: "q-od-2",
      question: "PROTECT is enforced by…",
      options: [
        "The database",
        "Django (raises ProtectedError)",
        "The web server",
        "The browser",
      ],
      correct: 1,
      explanation: "RESTRICT is the DB-level equivalent.",
    },
    {
      id: "q-od-3",
      question: "SET_NULL requires…",
      options: [
        "null=True on the FK",
        "A default value",
        "GenericFK",
        "Soft delete",
      ],
      correct: 0,
      explanation: "Setting NULL needs the column to permit NULL.",
    },
    {
      id: "q-od-4",
      question: "Pick on_delete for FK 'author' on an Article whose user might deactivate.",
      options: ["CASCADE", "PROTECT", "SET_NULL", "DO_NOTHING"],
      correct: 2,
      explanation: "Articles survive author deactivation; FK becomes NULL.",
    },
    {
      id: "q-od-5",
      question: "RESTRICT vs PROTECT — the safer DB-level guarantee is…",
      options: ["PROTECT", "RESTRICT", "Both are identical", "Neither"],
      correct: 1,
      explanation: "RESTRICT is enforced by the DB; PROTECT is enforced by Django.",
    },
  ],
  normalization: [
    {
      id: "q-norm-1",
      question: "1NF requires…",
      options: [
        "No NULLs",
        "Atomic values in each column",
        "No FKs",
        "Snapshots",
      ],
      correct: 1,
      explanation: "1NF: one value per cell, no repeating groups.",
    },
    {
      id: "q-norm-2",
      question: "A transitive dependency violates which NF?",
      options: ["1NF", "2NF", "3NF", "BCNF"],
      correct: 2,
      explanation: "3NF forbids non-key columns depending on other non-key columns.",
    },
    {
      id: "q-norm-3",
      question: "Denormalization is acceptable when…",
      options: [
        "You don't feel like joining",
        "You measured a real performance need AND have a reconciliation strategy",
        "Always",
        "Never",
      ],
      correct: 1,
      explanation: "Measure first, then denormalize with care.",
    },
    {
      id: "q-norm-4",
      question: "A reporting table is typically updated by…",
      options: [
        "Every API request",
        "A nightly (or near-real-time) batch job",
        "Manual SQL",
        "The user",
      ],
      correct: 1,
      explanation: "Reporting tables are precomputed aggregates fed by ETL.",
    },
    {
      id: "q-norm-5",
      question: "Why snapshot price on OrderItem instead of joining Product?",
      options: [
        "It saves disk space",
        "Historical orders shouldn't change when Product price changes",
        "Joins are slow",
        "Django requires it",
      ],
      correct: 1,
      explanation: "Snapshots freeze the moment-in-time truth.",
    },
  ],
  constraints: [
    {
      id: "q-c-1",
      question: "UniqueConstraint vs unique=True on a single field?",
      options: [
        "Functionally identical for single fields, but UniqueConstraint can also span multiple fields and add a condition",
        "Different DB engines support each",
        "UniqueConstraint is faster",
        "unique=True is deprecated",
      ],
      correct: 0,
      explanation: "Use UniqueConstraint for composite/conditional uniqueness.",
    },
    {
      id: "q-c-2",
      question: "Where should 'quantity > 0' invariant live?",
      options: [
        "Only in the serializer",
        "Only in JavaScript",
        "As a CheckConstraint on the DB",
        "As a print statement",
      ],
      correct: 2,
      explanation: "CheckConstraint can't be bypassed by raw SQL or imports.",
    },
    {
      id: "q-c-3",
      question: "Adding NOT NULL to a populated column without a default…",
      options: [
        "Just works",
        "Locks the table",
        "Migration fails",
        "Silently sets values to 0",
      ],
      correct: 2,
      explanation: "Default to nullable, backfill, then enforce NOT NULL.",
    },
    {
      id: "q-c-4",
      question: "Conditional unique 'one primary address per customer' is implemented as…",
      options: [
        "App-level check",
        "UniqueConstraint(fields=['customer'], condition=Q(is_primary=True))",
        "An index on is_primary",
        "Soft delete",
      ],
      correct: 1,
      explanation: "Partial unique index handles the rule even under concurrency.",
    },
    {
      id: "q-c-5",
      question: "Composite UNIQUE on (tenant, slug) means…",
      options: [
        "Slugs globally unique",
        "Slugs unique only when tenant is the same",
        "Slugs forbidden",
        "Tenants forbidden",
      ],
      correct: 1,
      explanation: "Multi-tenant slug uniqueness is per-tenant.",
    },
  ],
  indexing: [
    {
      id: "q-i-1",
      question: "Indexes generally…",
      options: [
        "Speed up reads and writes",
        "Speed up reads, slow writes",
        "Speed up writes, slow reads",
        "Have no effect",
      ],
      correct: 1,
      explanation: "Every write must keep each index updated.",
    },
    {
      id: "q-i-2",
      question: "For 'last 30 orders of customer X newest first', best index is…",
      options: [
        "Index(['placed_at'])",
        "Index(['customer'])",
        "Index(['customer','-placed_at'])",
        "Index(['placed_at','customer'])",
      ],
      correct: 2,
      explanation: "Equality column first, range column last (with sort direction).",
    },
    {
      id: "q-i-3",
      question: "Partial index advantage?",
      options: [
        "Always faster",
        "Smaller, faster, lower write cost when the predicate is selective",
        "Cleaner code",
        "Mandatory",
      ],
      correct: 1,
      explanation: "Predicate must match query predicates for the planner to use it.",
    },
    {
      id: "q-i-4",
      question: "Indexing a BooleanField alone is usually…",
      options: [
        "A great idea",
        "Unhelpful — low cardinality",
        "Required by Django",
        "Free",
      ],
      correct: 1,
      explanation: "Use it as the leading column only when paired with other selective filters.",
    },
    {
      id: "q-i-5",
      question: "How do you confirm an index is used?",
      options: [
        "Faith",
        "EXPLAIN ANALYZE the actual query",
        "Counting rows",
        "Running ORM .count()",
      ],
      correct: 1,
      explanation: "EXPLAIN shows the planner's choice and cost.",
    },
  ],
  "query-performance": [
    {
      id: "q-qp-1",
      question: "N+1 happens when…",
      options: [
        "You annotate a queryset",
        "You access a related object per row in a loop without prefetching",
        "You add an index",
        "You use values()",
      ],
      correct: 1,
      explanation: "One parent query + N related queries.",
    },
    {
      id: "q-qp-2",
      question: "Atomic counter increment is best with…",
      options: [
        "obj.count += 1; obj.save()",
        "F('count') + 1 in an UPDATE",
        "Locking the table",
        "Redis only",
      ],
      correct: 1,
      explanation: "F() makes the write atomic and race-free.",
    },
    {
      id: "q-qp-3",
      question: "OFFSET 100000 in pagination is…",
      options: [
        "Free",
        "Linear in N — slow as data grows",
        "Cached automatically",
        "Faster than LIMIT",
      ],
      correct: 1,
      explanation: "Use keyset pagination for large datasets.",
    },
    {
      id: "q-qp-4",
      question: "Prefetch with a customized queryset is done via…",
      options: [
        "select_related",
        "Prefetch('field', queryset=...)",
        "raw SQL",
        "only()",
      ],
      correct: 1,
      explanation: "Prefetch object lets you filter prefetched rows server-side.",
    },
    {
      id: "q-qp-5",
      question: "To stop a result set from dancing under repeated reads, your ORDER BY needs…",
      options: [
        "A deterministic tiebreaker (e.g., id) when the primary ORDER BY column can repeat",
        "More indexes",
        "OFFSET 0",
        "select_for_update",
      ],
      correct: 0,
      explanation: "Pagination cursors require stable ordering.",
    },
  ],
  transactions: [
    {
      id: "q-tx-1",
      question: "Which property guarantees 'all-or-nothing'?",
      options: ["Atomicity", "Consistency", "Isolation", "Durability"],
      correct: 0,
      explanation: "Atomicity ensures partial work never commits.",
    },
    {
      id: "q-tx-2",
      question: "select_for_update without transaction.atomic() will…",
      options: [
        "Silently fail",
        "Work fine",
        "Raise an error",
        "Lock forever",
      ],
      correct: 2,
      explanation: "Django enforces that locks must live inside a transaction.",
    },
    {
      id: "q-tx-3",
      question: "Side effects inside atomic() should be deferred via…",
      options: [
        "transaction.on_commit",
        "transaction.savepoint",
        "transaction.commit_now",
        "transaction.abort",
      ],
      correct: 0,
      explanation: "on_commit fires after a successful COMMIT.",
    },
    {
      id: "q-tx-4",
      question: "Idempotency keys are supplied by…",
      options: [
        "The server",
        "The client",
        "The database",
        "The browser cache",
      ],
      correct: 1,
      explanation: "Clients send a unique key per logical request.",
    },
    {
      id: "q-tx-5",
      question: "Race-safe inventory decrement is…",
      options: [
        "model.inventory -= qty; model.save()",
        "Model.objects.filter(pk=pk, inventory__gte=qty).update(inventory=F('inventory') - qty)",
        "Redis cache",
        "Background task",
      ],
      correct: 1,
      explanation: "Conditional atomic UPDATE returns 0 rows if stock is insufficient.",
    },
  ],
  "production-design": [
    {
      id: "q-pd-1",
      question: "Soft delete is implemented via…",
      options: [
        "Truncate",
        "deleted_at column + manager that filters NULL",
        "Disabling the model",
        "Just removing the row",
      ],
      correct: 1,
      explanation: "Manager hides soft-deleted rows from default queries.",
    },
    {
      id: "q-pd-2",
      question: "Multi-tenant data isolation requires…",
      options: [
        "Trust",
        "tenant_id on every business table + middleware enforcement",
        "Frontend filtering",
        "Different databases per row",
      ],
      correct: 1,
      explanation: "Defense in depth: schema + middleware + tests.",
    },
    {
      id: "q-pd-3",
      question: "UUID public_id with int PK gives you…",
      options: [
        "Slow joins",
        "Fast joins (int PK) + non-enumerable URLs (UUID public_id)",
        "Cleaner JSON",
        "Smaller DB size",
      ],
      correct: 1,
      explanation: "Best of both.",
    },
    {
      id: "q-pd-4",
      question: "Safe migration to NOT NULL on a large table is…",
      options: [
        "Single migration with NOT NULL + default",
        "Add nullable → backfill → enforce NOT NULL",
        "Delete the table",
        "Rename the column",
      ],
      correct: 1,
      explanation: "Three-step migration avoids long locks and rolling-deploy errors.",
    },
    {
      id: "q-pd-5",
      question: "RBAC's stable layer is…",
      options: [
        "Roles",
        "Permissions",
        "Tenants",
        "Users",
      ],
      correct: 1,
      explanation: "Permissions don't change; roles assemble them per tenant.",
    },
  ],
  "advanced-topics": [
    {
      id: "q-adv-1",
      question: "Partial unique 'one active subscription per user' protects against…",
      options: [
        "Stale caches",
        "Two concurrent requests both creating an active subscription",
        "Slow reads",
        "Soft delete",
      ],
      correct: 1,
      explanation: "DB-level constraint rejects the second insert.",
    },
    {
      id: "q-adv-2",
      question: "An audit log must…",
      options: [
        "Never block the user path",
        "Be deleted weekly",
        "Be in the same row as the action",
        "Be in localStorage",
      ],
      correct: 0,
      explanation: "Audit writes are best-effort & async; the user must not feel them.",
    },
    {
      id: "q-adv-3",
      question: "Partitioning is appropriate when…",
      options: [
        "Tables are small",
        "Tables grow unbounded with time-based query patterns",
        "You like complexity",
        "You're using SQLite",
      ],
      correct: 1,
      explanation: "Time-series workloads benefit from range partitioning.",
    },
    {
      id: "q-adv-4",
      question: "Webhook dedup relies on…",
      options: [
        "Trust",
        "UNIQUE constraint on (provider, event_id)",
        "Random sleep",
        "Timezone",
      ],
      correct: 1,
      explanation: "Duplicate deliveries fail at INSERT.",
    },
    {
      id: "q-adv-5",
      question: "Reporting tables vs OLTP tables — main difference?",
      options: [
        "Reporting is for inserts; OLTP is for reads",
        "Reporting tables are precomputed aggregates optimized for reads",
        "Reporting tables don't allow indexes",
        "They are the same",
      ],
      correct: 1,
      explanation: "Different optimization targets — write-side vs read-side.",
    },
  ],
};

// =========================================================
// Extra advanced quiz questions — appended per module
// =========================================================
const extra = {
  foundations: [
    {
      id: "q-found-6",
      question: "For a 'page_views' table with 10k inserts/sec, what's the safest PK choice?",
      options: [
        "Random UUID PK",
        "BigAutoField PK (+ UUID public_id if needed for URLs)",
        "Composite (user_id, view_id)",
        "Natural key (url + timestamp)",
      ],
      correct: 1,
      explanation:
        "Sequential ids keep the B-tree hot page cached. Random UUIDs scatter writes and cause page splits.",
    },
    {
      id: "q-found-7",
      question: "Which fact belongs as a UNIQUE constraint rather than a primary key?",
      options: [
        "Email on User",
        "Auto-incrementing id",
        "Composite (tenant_id, slug) on Project",
        "ContentType id",
      ],
      correct: 0,
      explanation:
        "Email is a natural key; users may change it. Keep BigAutoField PK and UNIQUE the email.",
    },
    {
      id: "q-found-8",
      question: "When you write `name = CharField(null=True)`, what semantics do you really mean?",
      options: [
        "The form is optional",
        "Two flavors of empty: '' AND NULL — usually a bug",
        "The column is required",
        "The column allows only NULL",
      ],
      correct: 1,
      explanation:
        "Two empty values split filter logic in two and cause subtle bugs. Use blank=True + default='' for text.",
    },
    {
      id: "q-found-9",
      question: "Which addition would protect against accidentally allowing two students with the same school_external_id from different schools to collide?",
      options: [
        "external_id UNIQUE globally",
        "UniqueConstraint(['school','external_id'])",
        "Soft delete",
        "Drop the external_id column",
      ],
      correct: 1,
      explanation:
        "Composite uniqueness ensures uniqueness per school while allowing the same id across schools.",
    },
  ],
  "er-modeling": [
    {
      id: "q-er-6",
      question: "You're tempted to use GenericForeignKey for Attachment that can belong to Task or Comment. The strongest reason to push back:",
      options: [
        "It uses more disk space",
        "DB-level FK integrity is lost; orphans become possible",
        "Django can't render it in the admin",
        "It's slower to import",
      ],
      correct: 1,
      explanation: "Generic relations sacrifice referential integrity. Per-target tables are usually better.",
    },
    {
      id: "q-er-7",
      question: "The right reason to denormalize tenant_id on every business table in a multi-tenant SaaS:",
      options: [
        "Saves disk",
        "Defense in depth — every query can filter by tenant_id without a join",
        "Django requires it",
        "Reduces RAM",
      ],
      correct: 1,
      explanation:
        "Leading composite indexes by tenant_id and middleware-enforced filtering reduce the risk of cross-tenant leaks.",
    },
    {
      id: "q-er-8",
      question: "Self-FK trees (Comment.parent → Comment) need protection from:",
      options: [
        "Renames",
        "Cycles (A → B → A)",
        "Casing differences",
        "Time zones",
      ],
      correct: 1,
      explanation:
        "Enforce in app logic, with a depth limit, or with a materialized path (LTREE).",
    },
    {
      id: "q-er-9",
      question: "You discover both 'follow' and 'block' will exist between User and User. The cleanest model:",
      options: [
        "One generic 'relation' table with a 'kind' column",
        "Two through models (Follow, Block) with distinct related_names",
        "Add follower_ids ArrayField to each user",
        "Store as JSON on User",
      ],
      correct: 1,
      explanation:
        "Two through models eliminate ambiguity and let each have its own constraints and indexes.",
    },
  ],
  "django-fields": [
    {
      id: "q-fields-6",
      question: "Best field for an internationally-formatted phone number?",
      options: [
        "CharField(max_length=10)",
        "CharField(max_length=16) + canonical normalization on save",
        "IntegerField",
        "URLField",
      ],
      correct: 1,
      explanation: "E.164 max is 15 digits + '+'. Normalize on save to dedupe formatting.",
    },
    {
      id: "q-fields-7",
      question: "When is JSONField the wrong choice for a 'preferences' column?",
      options: [
        "Always",
        "When the app filters/groups by specific keys inside it",
        "When the JSON is huge",
        "When you don't have Postgres",
      ],
      correct: 1,
      explanation:
        "Promote frequently-queried keys to real columns; JSONField is best for opaque blobs.",
    },
    {
      id: "q-fields-8",
      question: "Best practice for storing money across multiple currencies?",
      options: [
        "Store amount_usd only",
        "Store (amount, currency_code) as a pair, and snapshot FX rates on transactions",
        "Use FloatField with currency name in the column",
        "Use IntegerField with cents and another column for currency",
      ],
      correct: 1,
      explanation:
        "Always store (amount, currency). Snapshot the FX rate used for audits.",
    },
    {
      id: "q-fields-9",
      question: "Adding NOT NULL to an existing column on a 10M-row table is best done by:",
      options: [
        "Single migration with NOT NULL + default",
        "Add nullable → backfill in batches → flip to NOT NULL",
        "DROP and recreate the column",
        "Use a TRIGGER",
      ],
      correct: 1,
      explanation:
        "Three-step migrations avoid table-rewrite locks and rolling-deploy failures.",
    },
  ],
  relationships: [
    {
      id: "q-rel-6",
      question: "A clean way to expose 'published posts by user' as user.published_posts is:",
      options: [
        "Generic FK",
        "Custom Manager on Post + a property on User",
        "ArrayField",
        "raw() SQL",
      ],
      correct: 1,
      explanation: "Encapsulate the filter in a manager; expose ergonomic access on User.",
    },
    {
      id: "q-rel-7",
      question: "Reverse-relation N+1 is solved with:",
      options: [
        "select_related",
        "prefetch_related",
        "annotate",
        "raw() SQL",
      ],
      correct: 1,
      explanation: "prefetch_related issues a batched second query for related rows.",
    },
    {
      id: "q-rel-8",
      question: "A through model is best introduced...",
      options: [
        "After the M2M becomes painful",
        "From day one if the relationship has any chance of carrying extra data",
        "Only when Django requires it",
        "Never",
      ],
      correct: 1,
      explanation: "Migrating implicit M2M to a through model under load is painful but doable.",
    },
    {
      id: "q-rel-9",
      question: "Per-target Reaction tables (PostReaction, CommentReaction) vs generic Reaction. Per-target wins when:",
      options: [
        "Types are stable; integrity matters",
        "Types appear monthly",
        "You need cross-type lookups constantly",
        "You hate writing code",
      ],
      correct: 0,
      explanation:
        "Per-target keeps FK integrity and clean indexes; generic FK trades them for flexibility.",
    },
  ],
  "on-delete": [
    {
      id: "q-od-6",
      question: "GDPR right-to-erasure for a user with PROTECT'd orders is typically:",
      options: [
        "Delete the user row (impossible due to PROTECT)",
        "Anonymize personal columns; keep the row; audit log the action",
        "Cascade-delete everything",
        "Set deleted_at on every related row",
      ],
      correct: 1,
      explanation: "Severs PII while preserving financial/audit obligations.",
    },
    {
      id: "q-od-7",
      question: "Best practice for swapping CASCADE → SET_NULL on a 200M-row table:",
      options: [
        "Single ALTER TABLE — Postgres handles it",
        "Drop FK; recreate with NOT VALID; VALIDATE in a separate migration",
        "Take a downtime window",
        "Migrate to a new table",
      ],
      correct: 1,
      explanation: "NOT VALID + VALIDATE avoids long exclusive locks.",
    },
    {
      id: "q-od-8",
      question: "PROTECT vs RESTRICT — the difference is:",
      options: [
        "They're identical",
        "PROTECT is enforced by Django (raises ProtectedError); RESTRICT is enforced by the DB",
        "RESTRICT cascades; PROTECT doesn't",
        "PROTECT works only on PostgreSQL",
      ],
      correct: 1,
      explanation: "RESTRICT survives raw SQL; PROTECT only survives Django-mediated deletes.",
    },
    {
      id: "q-od-9",
      question: "When does DO_NOTHING make sense?",
      options: [
        "Always",
        "Never",
        "When you have custom DB triggers or foreign tables handling integrity",
        "When you're new to Django",
      ],
      correct: 2,
      explanation:
        "DO_NOTHING is advanced — use only when something else (triggers, partitions, FDW) handles integrity.",
    },
  ],
  normalization: [
    {
      id: "q-norm-6",
      question: "EAV (entity-attribute-value) is almost always:",
      options: [
        "The right call",
        "A trap that loses type-safety and breaks query planners",
        "Required for flexibility",
        "The Django default",
      ],
      correct: 1,
      explanation:
        "Use real columns for stable attributes; JSONField for opaque metadata; reach for EAV only if your domain truly needs unbounded schema.",
    },
    {
      id: "q-norm-7",
      question: "SCD2 (slowly-changing dimensions type 2) is appropriate when:",
      options: [
        "You always overwrite history",
        "You need to report 'attributes as they were at the time of each event'",
        "Schema is small",
        "Storage is unlimited",
      ],
      correct: 1,
      explanation:
        "Versioned rows with valid_from / valid_to preserve historical attribute state.",
    },
    {
      id: "q-norm-8",
      question: "A reconcile job for a denormalized counter:",
      options: [
        "Is optional",
        "Catches drift; should alert above a threshold",
        "Means the schema is broken",
        "Can be removed in production",
      ],
      correct: 1,
      explanation:
        "Drift is expected; surprise drift is a bug. Reconcile, alert above threshold.",
    },
    {
      id: "q-norm-9",
      question: "Reporting tables are typically:",
      options: [
        "Updated in the user request path",
        "Precomputed via ETL / nightly jobs; read-only at request time",
        "Stored in Redis",
        "Generated by AI",
      ],
      correct: 1,
      explanation: "Precompute the aggregate; serve reads instantly; reconcile periodically.",
    },
  ],
  constraints: [
    {
      id: "q-c-6",
      question: "Best way to enforce 'either email OR phone is filled' at the DB:",
      options: [
        "Two CheckConstraints",
        "Single CheckConstraint with OR on negations",
        "App-level validator only",
        "It's not possible",
      ],
      correct: 1,
      explanation: "CheckConstraint(~Q(email='') | ~Q(phone='')) rejects rows with neither.",
    },
    {
      id: "q-c-7",
      question: "Postgres exclusion constraints (e.g., no overlapping room bookings) use:",
      options: [
        "B-tree indexes",
        "GIST indexes with EXCLUDE USING",
        "Soft delete",
        "Foreign keys",
      ],
      correct: 1,
      explanation: "EXCLUDE USING GIST evaluates range overlap per resource.",
    },
    {
      id: "q-c-8",
      question: "Adding CheckConstraint(price >= 0) to a populated table with potential violators is safest as:",
      options: [
        "Single migration",
        "Find violators → fix → ADD NOT VALID → VALIDATE in a separate migration",
        "DROP and recreate the table",
        "Disable then re-enable later",
      ],
      correct: 1,
      explanation: "NOT VALID + VALIDATE avoids long exclusive locks on large tables.",
    },
    {
      id: "q-c-9",
      question: "Deferrable constraints let you:",
      options: [
        "Skip integrity checks",
        "Postpone the check until COMMIT — useful for in-transaction multi-row swaps",
        "Disable the constraint",
        "Speed up writes",
      ],
      correct: 1,
      explanation: "DEFERRABLE INITIALLY DEFERRED checks at COMMIT; great for swap operations.",
    },
  ],
  indexing: [
    {
      id: "q-i-6",
      question: "Index-only scans require:",
      options: [
        "A B-tree index",
        "Every column in the SELECT to be present in the index (key + INCLUDE)",
        "PostgreSQL 15+",
        "An ORM",
      ],
      correct: 1,
      explanation:
        "Postgres reads from leaf nodes only if it has all selected columns there; INCLUDE adds non-key columns.",
    },
    {
      id: "q-i-7",
      question: "BRIN indexes are great for:",
      options: [
        "Small lookup tables",
        "Append-only time-series data correlated with insertion order",
        "Random-access partial-string search",
        "JSON queries",
      ],
      correct: 1,
      explanation: "BRIN stores one range per block group — tiny on disk, ideal for ordered data.",
    },
    {
      id: "q-i-8",
      question: "An index isn't used in production though it exists. The first thing to check is:",
      options: [
        "Restart Postgres",
        "EXPLAIN ANALYZE the actual query; check for casts, function calls, or stale stats",
        "Drop the index",
        "Increase RAM",
      ],
      correct: 1,
      explanation:
        "Function calls (LOWER), type casts, and stale statistics commonly prevent index use.",
    },
    {
      id: "q-i-9",
      question: "For LIKE '%foo%' lookups, the right index is:",
      options: [
        "B-tree",
        "GIN with pg_trgm (trigram)",
        "Hash",
        "None — must Seq Scan",
      ],
      correct: 1,
      explanation: "GIN + trigrams turns substring search from O(N) to near O(log N).",
    },
  ],
  "query-performance": [
    {
      id: "q-qp-6",
      question: "`if qs.count() > 0` is usually a code smell because:",
      options: [
        ".count() returns wrong values",
        ".exists() short-circuits at the first match",
        "QuerySets don't have .count()",
        "Django requires .exists()",
      ],
      correct: 1,
      explanation: ".exists() compiles to SELECT 1 ... LIMIT 1 and returns immediately.",
    },
    {
      id: "q-qp-7",
      question: "Bulk UPDATE of 5M rows is safest done by:",
      options: [
        "Single UPDATE statement",
        "PK-range batches with commits between and a sleep",
        "OFFSET pagination",
        "Subquery in WHERE",
      ],
      correct: 1,
      explanation: "Long transactions hold locks, increase replication lag, and bloat vacuum.",
    },
    {
      id: "q-qp-8",
      question: "Top-N rows per group in SQL is best computed with:",
      options: [
        "GROUP BY",
        "Window function: ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)",
        "JOIN on self",
        "Subquery in SELECT",
      ],
      correct: 1,
      explanation: "Window functions are designed for ranking within groups.",
    },
    {
      id: "q-qp-9",
      question: "Cursor pagination over (priority, created_at, id) requires:",
      options: [
        "OFFSET",
        "Tuple comparison and an index in the same direction",
        "Stored procedure",
        "Redis",
      ],
      correct: 1,
      explanation:
        "Comparison expands to (a<x) OR (a=x AND b<y) OR (a=x AND b=y AND c<z), supported by a composite index.",
    },
  ],
  transactions: [
    {
      id: "q-tx-6",
      question: "Nested transaction.atomic() blocks create:",
      options: [
        "An error",
        "A savepoint inside the outer transaction",
        "A new connection",
        "A read replica",
      ],
      correct: 1,
      explanation: "Savepoints let inner failures roll back partially without aborting the outer transaction.",
    },
    {
      id: "q-tx-7",
      question: "Deadlock recovery in app code typically uses:",
      options: [
        "A retry with exponential backoff after catching OperationalError",
        "Wait forever",
        "Restart the server",
        "Disable transactions",
      ],
      correct: 0,
      explanation: "Postgres aborts one transaction on deadlock; retry with backoff and consistent lock ordering.",
    },
    {
      id: "q-tx-8",
      question: "Outbox pattern guarantees:",
      options: [
        "Faster writes",
        "Exactly-once event publication relative to a DB transaction",
        "Lower memory",
        "Stronger isolation",
      ],
      correct: 1,
      explanation: "Store the event in the same transaction; a worker drains it durably even if brokers are down.",
    },
    {
      id: "q-tx-9",
      question: "SERIALIZABLE in Postgres is appropriate when:",
      options: [
        "Always — it's the safest",
        "Transactions enforce invariants across multiple rows and aggregates that READ COMMITTED could miss",
        "Reads are read-only",
        "You're using SQLite",
      ],
      correct: 1,
      explanation:
        "READ COMMITTED + atomic UPDATEs handles most invariants; SERIALIZABLE shines for aggregate-spanning rules.",
    },
  ],
  "production-design": [
    {
      id: "q-pd-6",
      question: "Postgres ADD COLUMN with a DEFAULT value (PG 11+) is:",
      options: [
        "A full table rewrite",
        "Metadata-only — instant",
        "Only safe with DOWNTIME",
        "Forbidden",
      ],
      correct: 1,
      explanation:
        "Since PG 11, non-volatile defaults are stored as metadata and applied on read; no rewrite.",
    },
    {
      id: "q-pd-7",
      question: "Online add of a FK on a 100M-row table:",
      options: [
        "Single ALTER TABLE",
        "ADD CONSTRAINT ... NOT VALID then VALIDATE CONSTRAINT in a separate migration",
        "DROP and re-create the table",
        "Use SET CONSTRAINTS DEFERRED",
      ],
      correct: 1,
      explanation: "NOT VALID is instant; VALIDATE scans without exclusive locks.",
    },
    {
      id: "q-pd-8",
      question: "Soft-delete-aware UNIQUE on (team, slug) is implemented as:",
      options: [
        "UNIQUE(team, slug)",
        "UNIQUE(team, slug) with condition deleted_at IS NULL (partial unique)",
        "Soft delete blocks UNIQUE altogether",
        "UNIQUE(team, slug, deleted_at)",
      ],
      correct: 1,
      explanation: "Partial unique enforces uniqueness only on active rows.",
    },
    {
      id: "q-pd-9",
      question: "Row-Level Security (Postgres) in multi-tenant SaaS provides:",
      options: [
        "Faster reads",
        "DB-enforced tenant isolation — defense in depth even when app code forgets a filter",
        "Encryption",
        "Backup integrity",
      ],
      correct: 1,
      explanation: "RLS policies filter rows at the DB based on session settings.",
    },
  ],
  "advanced-topics": [
    {
      id: "q-adv-6",
      question: "Event sourcing makes current state:",
      options: [
        "Stored as the latest row",
        "Derived from immutable events, optionally with snapshots",
        "Always cached in Redis",
        "Computed once a day",
      ],
      correct: 1,
      explanation: "Replay events to compute state; snapshot periodically for performance.",
    },
    {
      id: "q-adv-7",
      question: "Postgres FOR UPDATE SKIP LOCKED enables:",
      options: [
        "Higher write throughput",
        "Safe multi-worker dequeue from a job queue table",
        "Disabling FK checks",
        "Disabling indexes",
      ],
      correct: 1,
      explanation: "Each worker grabs unlocked rows; the broker is the DB itself.",
    },
    {
      id: "q-adv-8",
      question: "A saga handles failures across multiple steps via:",
      options: [
        "Bigger transactions",
        "Compensating actions per step",
        "Optimistic locking",
        "Stronger isolation",
      ],
      correct: 1,
      explanation:
        "If step 2 of 3 fails, run a compensation that undoes the effect of step 1.",
    },
    {
      id: "q-adv-9",
      question: "Idempotency keys store the response so that:",
      options: [
        "Replays return the same answer the first call did",
        "Storage is reduced",
        "Constraints are enforced",
        "Auth tokens rotate",
      ],
      correct: 0,
      explanation: "Without storing the response, replays would re-execute or return undefined.",
    },
  ],
};

for (const slug of Object.keys(extra)) {
  if (quizzes[slug]) {
    quizzes[slug] = [...quizzes[slug], ...extra[slug]];
  }
}

export function quizFor(slug) {
  return quizzes[slug] || [];
}
