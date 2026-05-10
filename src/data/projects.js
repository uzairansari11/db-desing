// Final projects — capstone exercises. Each is a complete brief: requirements, entities, models, indexes, queries.

export const projects = [
  {
    slug: "blog-db",
    title: "Project 1 · Design a Blog Database",
    difficulty: "Intermediate",
    estimatedTime: "3-4 hours",
    requirements: [
      "Authors write Posts with categories and tags.",
      "Readers comment and react.",
      "Slugs are unique; drafts are not publicly visible.",
      "Comment moderation is required (status: visible/hidden).",
    ],
    referenceCaseStudy: "blog-platform",
    indexes: [
      "post(status, -published_at), post(author, -created_at)",
      "post_tag(tag, -added_at)",
      "comment(post, -created_at)",
    ],
    constraints: [
      "Post.slug UNIQUE",
      "PostTag UNIQUE (post, tag)",
      "Comment.status CHECK constraint",
    ],
    queryPatterns: [
      "Latest published posts (cursor pagination).",
      "Posts by tag with author + counts.",
      "Comment thread for a single post.",
    ],
    performanceNotes:
      "Cache comment_count and like_count on Post; reconcile nightly. Use cursor pagination on the home feed.",
    improvements: [
      "Add a moderation queue table.",
      "Support content versioning for edited posts.",
      "Search via Postgres full-text or external Elastic/Meili.",
    ],
  },
  {
    slug: "ecommerce-db",
    title: "Project 2 · Design an E-commerce Database",
    difficulty: "Advanced",
    estimatedTime: "5-6 hours",
    requirements: [
      "Catalog with categories & products.",
      "Carts, checkout, orders.",
      "Payments with idempotency.",
      "Inventory must not go negative.",
      "Coupons with usage limits.",
    ],
    referenceCaseStudy: "ecommerce",
    indexes: [
      "product(status, -created_at), product(category, status)",
      "order(customer, -placed_at), order(status, -placed_at)",
      "payment.idempotency_key UNIQUE",
    ],
    constraints: [
      "OrderItem.quantity > 0",
      "Coupon.uses_count <= max_uses",
      "Payment.idempotency_key UNIQUE",
    ],
    queryPatterns: [
      "List active products with filtering by category and price range.",
      "Order detail with items + product snapshots.",
      "Coupon validation at checkout (active, within usage, within date).",
    ],
    performanceNotes:
      "Decrement inventory atomically via conditional UPDATE. Use F() expressions. Snapshot prices and addresses on order to keep history stable.",
    improvements: [
      "Multi-warehouse inventory.",
      "Returns and refunds tables.",
      "Tax engine with per-region rules.",
    ],
  },
  {
    slug: "task-saas-db",
    title: "Project 3 · Design a Task Management SaaS Database",
    difficulty: "Advanced",
    estimatedTime: "5 hours",
    requirements: [
      "Teams with members and roles.",
      "Projects, tasks, subtasks, statuses, priorities.",
      "Comments and attachments.",
      "Activity log per team.",
    ],
    referenceCaseStudy: "task-management",
    indexes: [
      "task(project, status, -created_at) and task(assignee, status, -created_at)",
      "activity_log(team, -occurred_at)",
      "Composite UNIQUE on project(team, slug)",
    ],
    constraints: [
      "Membership UNIQUE (team, user)",
      "Task.priority via IntegerChoices",
      "Project slug per team UNIQUE",
    ],
    queryPatterns: [
      "Kanban board: tasks per project grouped by status.",
      "My open tasks across teams.",
      "Recent activity feed.",
    ],
    performanceNotes:
      "Partition activity_log monthly. Cache per-project task counts. Use prefetch for nested comments → authors.",
    improvements: [
      "Add labels (N-N) with per-team scoping.",
      "Time tracking (TimeEntry) per task.",
      "Webhooks with idempotent delivery table.",
    ],
  },
  {
    slug: "finance-db",
    title: "Project 4 · Design a Finance / Cashflow Database",
    difficulty: "Advanced",
    estimatedTime: "6 hours",
    requirements: [
      "Multi-entity business owners.",
      "Bank accounts, categories, vendors.",
      "Transactions (in/out), recurring transactions.",
      "Payments, receipts attached to transactions.",
      "Forecast snapshots for dashboards.",
    ],
    referenceCaseStudy: "finance-cashflow",
    indexes: [
      "transaction(entity, type, -occurred_at)",
      "transaction(account, -occurred_at)",
      "forecast_snapshot(entity, -day)",
    ],
    constraints: [
      "Transaction.amount >= 0",
      "Category.kind ∈ {income, expense}",
      "One primary BankAccount per Entity (conditional UNIQUE)",
      "UNIQUE forecast snapshot (entity, day, horizon_days)",
    ],
    queryPatterns: [
      "Cashflow over 90 days, in/out aggregated.",
      "Account ledger ordered by date.",
      "Forecast chart from precomputed snapshots.",
    ],
    performanceNotes:
      "Run forecast as a nightly job. Use select_for_update when generating recurring transactions to avoid double generation.",
    improvements: [
      "Multi-currency with FX rates table.",
      "Bank reconciliation (statement_line linked to transaction).",
      "Tax categorization (rules engine table).",
    ],
  },
  {
    slug: "saas-crm-db",
    title: "Project 5 · Design a Multi-Tenant CRM Database",
    difficulty: "Advanced",
    estimatedTime: "6-8 hours",
    requirements: [
      "Tenants with member users and roles.",
      "Permissions catalog and tenant-customisable roles.",
      "Subscriptions + invoices.",
      "Audit log for every state change.",
      "Idempotency keys for write endpoints.",
    ],
    referenceCaseStudy: "saas-multi-tenant",
    indexes: [
      "membership(user, tenant), audit_log(tenant, -occurred_at)",
      "invoice(tenant, -issued_at)",
      "Conditional UNIQUE on active subscription per tenant",
    ],
    constraints: [
      "Composite UNIQUE on Membership(tenant, user), Role(tenant, name), Invoice(tenant, number)",
      "Conditional UNIQUE on subscription(tenant) WHERE status='active'",
      "Conditional UNIQUE on audit_log.request_id (non-empty)",
    ],
    queryPatterns: [
      "Tenant switcher: tenants for current user.",
      "Permission check during request handling.",
      "Recent audit entries per tenant.",
    ],
    performanceNotes:
      "tenant_id is the leading column of most composite indexes. Audit log writes go async or via on_commit. Idempotency keys auto-expire.",
    improvements: [
      "Row-level security (Postgres RLS) for defense in depth.",
      "Per-tenant feature flags table.",
      "Webhook deliveries with retry/idempotency tables.",
    ],
  },
];

export const masterProject = {
  slug: "saas-finance-master",
  title: "Master Project · Production-Grade SaaS Finance Platform",
  difficulty: "Advanced",
  estimatedTime: "1-2 days",
  intro:
    "This is the capstone. You'll design and implement the complete schema for a SaaS Finance product: multi-tenant, RBAC-aware, fully audited, race-safe, with idempotent writes and forecast precomputation.",
  requirements: [
    "Tenant isolation on every business table.",
    "Roles & Permissions; permission codenames stable; tenants assemble roles.",
    "Entities (sub-businesses) per Tenant with bank accounts.",
    "Transactions with strict invariants and high read throughput.",
    "Recurring transactions auto-generated idempotently.",
    "Payments and receipts attached to transactions.",
    "Forecast snapshots feeding dashboards.",
    "AuditLog for every action.",
    "ActivityLog for user-facing notifications.",
    "IdempotencyKey for every state-changing endpoint.",
    "Backward-compatible migrations only.",
  ],
  entities: [
    "Tenant",
    "User (auth)",
    "Membership",
    "Role",
    "Permission",
    "Entity",
    "Vendor",
    "Category",
    "BankAccount",
    "Transaction",
    "RecurringTransaction",
    "Payment",
    "Receipt",
    "ForecastSnapshot",
    "AuditLog",
    "ActivityLog",
    "IdempotencyKey",
  ],
  djangoModels: `# Tenant layer
class Tenant(models.Model):
    name = models.CharField(max_length=120)
    slug = models.SlugField(unique=True)
    base_currency = models.CharField(max_length=3, default='USD')
    created_at = models.DateTimeField(auto_now_add=True)

class Permission(models.Model):
    codename = models.CharField(max_length=80, unique=True)  # 'transaction.create'
    description = models.CharField(max_length=200, blank=True)

class Role(models.Model):
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='roles')
    name = models.CharField(max_length=60)
    permissions = models.ManyToManyField(Permission, related_name='roles')
    class Meta:
        constraints = [models.UniqueConstraint(fields=['tenant','name'], name='uniq_role_per_tenant')]

class Membership(models.Model):
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='memberships')
    user   = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='memberships')
    role   = models.ForeignKey(Role, on_delete=models.PROTECT)
    joined_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['tenant','user'], name='uniq_member')]
        indexes = [models.Index(fields=['user','tenant'])]

# Business layer
class TenantOwnedModel(models.Model):
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='+')
    class Meta:
        abstract = True
        indexes = [models.Index(fields=['tenant'])]

class Entity(TenantOwnedModel):
    name = models.CharField(max_length=120)
    slug = models.SlugField()
    base_currency = models.CharField(max_length=3, default='USD')
    class Meta(TenantOwnedModel.Meta):
        constraints = [models.UniqueConstraint(fields=['tenant','slug'], name='uniq_entity_per_tenant')]

class BankAccount(TenantOwnedModel):
    entity   = models.ForeignKey(Entity, on_delete=models.PROTECT, related_name='bank_accounts')
    name     = models.CharField(max_length=120)
    currency = models.CharField(max_length=3)
    is_primary = models.BooleanField(default=False)
    class Meta(TenantOwnedModel.Meta):
        constraints = [
            models.UniqueConstraint(fields=['entity'], condition=models.Q(is_primary=True),
                                    name='one_primary_bank_per_entity'),
        ]

class Vendor(TenantOwnedModel):
    entity = models.ForeignKey(Entity, on_delete=models.CASCADE, related_name='vendors')
    name = models.CharField(max_length=120)
    class Meta(TenantOwnedModel.Meta):
        constraints = [models.UniqueConstraint(fields=['entity','name'], name='uniq_vendor_per_entity')]

class Category(TenantOwnedModel):
    entity = models.ForeignKey(Entity, on_delete=models.CASCADE, related_name='categories')
    name = models.CharField(max_length=80)
    kind = models.CharField(max_length=10)  # 'income' | 'expense'
    class Meta(TenantOwnedModel.Meta):
        constraints = [
            models.UniqueConstraint(fields=['entity','name'], name='uniq_category_per_entity'),
            models.CheckConstraint(check=models.Q(kind__in=['income','expense']), name='category_kind_valid'),
        ]

class RecurringTransaction(TenantOwnedModel):
    entity   = models.ForeignKey(Entity, on_delete=models.CASCADE, related_name='recurring_tx')
    category = models.ForeignKey(Category, on_delete=models.PROTECT)
    template_amount = models.DecimalField(max_digits=14, decimal_places=2)
    interval = models.CharField(max_length=20)  # 'daily','weekly','monthly'
    starts_at = models.DateField()
    ends_at   = models.DateField(null=True, blank=True)
    last_generated_at = models.DateField(null=True, blank=True)
    class Meta(TenantOwnedModel.Meta):
        indexes = [models.Index(fields=['entity','last_generated_at'])]

class Transaction(TenantOwnedModel):
    class Type(models.TextChoices):
        IN='in','In'; OUT='out','Out'
    entity   = models.ForeignKey(Entity, on_delete=models.PROTECT, related_name='transactions')
    account  = models.ForeignKey(BankAccount, on_delete=models.PROTECT, related_name='transactions')
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='transactions')
    vendor   = models.ForeignKey(Vendor, on_delete=models.SET_NULL, null=True, blank=True)
    source_recurring = models.ForeignKey(RecurringTransaction, on_delete=models.SET_NULL, null=True, blank=True, related_name='generated')
    type     = models.CharField(max_length=4, choices=Type.choices)
    amount   = models.DecimalField(max_digits=14, decimal_places=2)
    occurred_at = models.DateTimeField()
    description = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta(TenantOwnedModel.Meta):
        indexes = [
            models.Index(fields=['entity','type','-occurred_at'], name='tx_entity_type_date'),
            models.Index(fields=['account','-occurred_at']),
            models.Index(fields=['source_recurring'], name='tx_source_recurring'),
        ]
        constraints = [
            models.CheckConstraint(check=models.Q(amount__gte=0), name='tx_amount_nonneg'),
            models.CheckConstraint(check=models.Q(type__in=['in','out']), name='tx_type_valid'),
        ]

class Payment(TenantOwnedModel):
    transaction = models.ForeignKey(Transaction, on_delete=models.PROTECT, related_name='payments')
    amount = models.DecimalField(max_digits=14, decimal_places=2)
    paid_at = models.DateTimeField()
    method = models.CharField(max_length=30)

class Receipt(TenantOwnedModel):
    transaction = models.ForeignKey(Transaction, on_delete=models.CASCADE, related_name='receipts')
    file_url = models.URLField()
    uploaded_at = models.DateTimeField(auto_now_add=True)

class ForecastSnapshot(TenantOwnedModel):
    entity = models.ForeignKey(Entity, on_delete=models.CASCADE, related_name='forecasts')
    day = models.DateField()
    horizon_days = models.PositiveSmallIntegerField()
    projected_balance = models.DecimalField(max_digits=14, decimal_places=2)
    payload = models.JSONField(default=dict, blank=True)
    class Meta(TenantOwnedModel.Meta):
        constraints = [models.UniqueConstraint(fields=['entity','day','horizon_days'], name='uniq_forecast')]
        indexes = [models.Index(fields=['entity','-day'])]

class AuditLog(models.Model):
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='audit_logs')
    actor  = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    action = models.CharField(max_length=80)
    target_type = models.CharField(max_length=80)
    target_id   = models.BigIntegerField()
    metadata    = models.JSONField(default=dict, blank=True)
    occurred_at = models.DateTimeField(auto_now_add=True, db_index=True)
    request_id  = models.CharField(max_length=80, blank=True)
    class Meta:
        indexes = [
            models.Index(fields=['tenant','-occurred_at']),
            models.Index(fields=['target_type','target_id']),
        ]
        constraints = [
            models.UniqueConstraint(fields=['request_id'], condition=models.Q(request_id__gt=''),
                                    name='uniq_audit_request'),
        ]

class ActivityLog(models.Model):
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='activities')
    actor  = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    action = models.CharField(max_length=80)
    target_type = models.CharField(max_length=80)
    target_id   = models.BigIntegerField()
    occurred_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        indexes = [models.Index(fields=['tenant','-occurred_at'])]

class IdempotencyKey(models.Model):
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE)
    user   = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    key    = models.CharField(max_length=80, unique=True)
    request_hash = models.CharField(max_length=64)
    response_json = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)`,
  explanationsByArea: [
    {
      area: "Tenant isolation",
      detail:
        "Every business table inherits TenantOwnedModel, putting tenant_id as the leading index column. Middleware injects tenant_id automatically. TenantAwareManager assists.",
    },
    {
      area: "RBAC",
      detail:
        "Permissions are stable, role-permission is M2M, memberships connect users to a role within a tenant. Roles are tenant-tunable; permission codenames are global.",
    },
    {
      area: "Transactions integrity",
      detail:
        "amount >= 0, type ∈ {in,out}, indexes covering 90-day forecasts. Generation of recurring transactions uses select_for_update on the RecurringTransaction row to avoid duplicate generation.",
    },
    {
      area: "Idempotency",
      detail:
        "IdempotencyKey UNIQUE on key; response cached on first call; duplicates safely replay.",
    },
    {
      area: "Audit vs Activity",
      detail:
        "AuditLog = compliance grade, immutable, request-deduped. ActivityLog = user feed, lighter weight.",
    },
    {
      area: "Forecasts",
      detail:
        "Precomputed snapshots keyed by (entity, day, horizon). Nightly job upserts. Dashboards read directly.",
    },
  ],
  productionChecklist: [
    "Every business table has tenant_id and a (tenant, ...) composite index",
    "Every FK has a deliberate on_delete choice documented in code review",
    "Every state-changing endpoint accepts an idempotency key",
    "All Decimal fields used for money; no FloatField anywhere",
    "TextChoices paired with CheckConstraint for every enum",
    "Audit log writes via on_commit or async (no user-path blocking)",
    "Migrations are expand-and-contract; no single-step renames or NOT NULL on large tables",
    "Indexes confirmed via EXPLAIN before merge; unused indexes pruned",
    "Cursor pagination wherever lists can grow past a few thousand rows",
    "Recurring jobs (forecasts, idempotency cleanup) idempotent and observable",
  ],
};

export function getProject(slug) {
  if (slug === masterProject.slug) return masterProject;
  return projects.find((p) => p.slug === slug);
}
