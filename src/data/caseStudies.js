// Detailed worked schemas with Django models, indexes, constraints, queries, and tradeoffs.

export const caseStudies = [
  {
    slug: "blog-platform",
    title: "Blog Platform",
    summary:
      "A multi-author blog with categories, tags, comments, likes, and bookmarks. Models the most common building blocks of a content site.",
    requirements: [
      "Users can write multiple posts.",
      "Posts belong to a category and have many tags.",
      "Readers comment on posts; threaded replies allowed.",
      "Readers can like or bookmark posts.",
      "Reading list, popular posts, and tag clouds are hot paths.",
    ],
    entities: ["User", "Profile", "Category", "Post", "Tag", "Comment", "Like", "Bookmark"],
    relationships: [
      "User 1-1 Profile (lazy create)",
      "Category 1-N Post",
      "Post N-N Tag (through PostTag)",
      "Post 1-N Comment (self-referential for replies)",
      "Post 1-N Like (UNIQUE on (post,user))",
      "Post 1-N Bookmark (UNIQUE on (post,user))",
    ],
    erdText: `User ──┬──< Post >── Category
       │       │
       │       ├──< PostTag >── Tag
       │       ├──< Comment (parent self-FK)
       │       ├──< Like (UNIQUE post, user)
       │       └──< Bookmark (UNIQUE post, user)
       └─1─1─ Profile`,
    djangoModels: `from django.conf import settings
from django.db import models

class Profile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='profile')
    bio  = models.TextField(blank=True)
    avatar_url = models.URLField(blank=True)

class Category(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(unique=True)

class Tag(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(unique=True)

class Post(models.Model):
    class Status(models.TextChoices):
        DRAFT = 'draft', 'Draft'
        PUBLISHED = 'published', 'Published'
        ARCHIVED = 'archived', 'Archived'

    author     = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='posts')
    category   = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='posts')
    title      = models.CharField(max_length=200)
    slug       = models.SlugField(max_length=240, unique=True)
    body       = models.TextField()
    status     = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)
    published_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=['status', '-published_at'], name='post_status_pub_idx'),
            models.Index(fields=['author', '-created_at'], name='post_author_time_idx'),
        ]
        constraints = [
            models.CheckConstraint(
                check=models.Q(status__in=[s[0] for s in Status.choices]),
                name='post_status_valid'),
        ]

class PostTag(models.Model):
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='post_tags')
    tag  = models.ForeignKey(Tag, on_delete=models.PROTECT, related_name='post_tags')
    added_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['post','tag'], name='uniq_post_tag')]
        indexes = [models.Index(fields=['tag','-added_at'])]

class Comment(models.Model):
    post   = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='comments')
    parent = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='replies')
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    body   = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        indexes = [models.Index(fields=['post','-created_at'])]

class Like(models.Model):
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='likes')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['post','user'], name='uniq_like')]
        indexes = [models.Index(fields=['user','-created_at'])]

class Bookmark(models.Model):
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='bookmarks')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['post','user'], name='uniq_bookmark')]`,
    indexes: [
      "post(status, -published_at) — for published feeds",
      "post(author, -created_at) — for author archives",
      "post_tag(tag, -added_at) — for tag pages",
      "comment(post, -created_at) — comment threads",
      "like(user, -created_at) — 'my likes' page",
    ],
    constraints: [
      "Unique slug on Post (globally)",
      "Unique (post, user) on Like and Bookmark",
      "CheckConstraint on Post.status",
    ],
    queryExamples: [
      "Post.objects.filter(status='published').select_related('author','category').prefetch_related('tags').order_by('-published_at')",
      "Post.objects.annotate(comment_count=Count('comments'), like_count=Count('likes', distinct=True))",
      "Comment.objects.filter(post=post, parent__isnull=True).select_related('author').prefetch_related('replies__author')",
    ],
    productionTradeoffs: [
      "Counter denormalization (post.like_count) reduces dashboard load — pair with periodic reconciliation.",
      "If reply trees grow deep, cap depth or model with adjacency list + path-style index.",
      "Use cursor pagination on the home feed; OFFSET breaks past page 50.",
    ],
  },

  {
    slug: "ecommerce",
    title: "E-commerce Platform",
    summary:
      "Products, carts, orders, payments, shipments, inventory, coupons. The classic schema where snapshots and idempotency matter the most.",
    requirements: [
      "Customers add products to a cart and check out.",
      "Orders capture line items with prices snapshotted at purchase.",
      "Payments are recorded with idempotency keys.",
      "Inventory must decrement safely under concurrent purchases.",
      "Shipments track delivery.",
      "Coupons can be percentage or fixed amount and have usage limits.",
    ],
    entities: ["Customer", "Product", "Category", "Cart", "CartItem", "Order", "OrderItem", "Payment", "Shipment", "Coupon", "Inventory"],
    relationships: [
      "Category 1-N Product",
      "Customer 1-N Cart, Cart 1-N CartItem",
      "Customer 1-N Order, Order 1-N OrderItem (CASCADE)",
      "Order 1-N Payment (idempotency_key UNIQUE)",
      "Order 1-1 Shipment",
      "Order N-1 Coupon (optional)",
      "Product 1-1 Inventory (or 1-N if warehouse-aware)",
    ],
    erdText: `Customer ──< Order ──< OrderItem >── Product ── Category
                │
                ├─< Cart >── CartItem
                ├─< Payment (idempotency)
                ├─< Shipment
                └─< Coupon (M2M optional)`,
    djangoModels: `class Customer(models.Model):
    user  = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='customer')
    name  = models.CharField(max_length=120)
    created_at = models.DateTimeField(auto_now_add=True)

class Category(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(unique=True)

class Product(models.Model):
    class Status(models.TextChoices):
        ACTIVE='active','Active'; ARCHIVED='archived','Archived'
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='products')
    sku      = models.CharField(max_length=40, unique=True)
    title    = models.CharField(max_length=200)
    slug     = models.SlugField(unique=True)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)
    inventory  = models.PositiveIntegerField(default=0)
    status     = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        indexes = [
            models.Index(fields=['status','-created_at'], name='product_status_time_idx'),
            models.Index(fields=['category','status']),
        ]
        constraints = [
            models.CheckConstraint(check=models.Q(unit_price__gte=0), name='product_price_nonneg'),
        ]

class Cart(models.Model):
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='carts')
    created_at = models.DateTimeField(auto_now_add=True)

class CartItem(models.Model):
    cart     = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    product  = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField(default=1)
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['cart','product'], name='uniq_cart_item'),
            models.CheckConstraint(check=models.Q(quantity__gt=0), name='cart_qty_positive'),
        ]

class Coupon(models.Model):
    class Kind(models.TextChoices):
        PERCENT='percent','Percent'; FIXED='fixed','Fixed'
    code        = models.CharField(max_length=30, unique=True)
    kind        = models.CharField(max_length=10, choices=Kind.choices)
    amount      = models.DecimalField(max_digits=10, decimal_places=2)  # percent OR currency
    max_uses    = models.PositiveIntegerField(default=0)  # 0 = unlimited
    uses_count  = models.PositiveIntegerField(default=0)
    valid_until = models.DateTimeField(null=True, blank=True)

class Order(models.Model):
    class Status(models.TextChoices):
        PENDING='pending','Pending'
        PAID='paid','Paid'
        SHIPPED='shipped','Shipped'
        CANCELLED='cancelled','Cancelled'
    customer  = models.ForeignKey(Customer, on_delete=models.PROTECT, related_name='orders')
    coupon    = models.ForeignKey(Coupon, on_delete=models.SET_NULL, null=True, blank=True)
    status    = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    total     = models.DecimalField(max_digits=14, decimal_places=2)
    shipping_address_snapshot = models.JSONField()
    placed_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        indexes = [
            models.Index(fields=['customer','-placed_at']),
            models.Index(fields=['status','-placed_at']),
        ]

class OrderItem(models.Model):
    order   = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField()
    unit_price_snapshot = models.DecimalField(max_digits=12, decimal_places=2)
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['order','product'], name='uniq_order_item'),
            models.CheckConstraint(check=models.Q(quantity__gt=0), name='order_qty_positive'),
        ]

class Payment(models.Model):
    order            = models.ForeignKey(Order, on_delete=models.PROTECT, related_name='payments')
    idempotency_key  = models.CharField(max_length=80, unique=True)
    amount           = models.DecimalField(max_digits=14, decimal_places=2)
    provider_ref     = models.CharField(max_length=120, blank=True)
    succeeded_at     = models.DateTimeField(null=True, blank=True)
    class Meta:
        indexes = [models.Index(fields=['order','succeeded_at'])]

class Shipment(models.Model):
    order        = models.OneToOneField(Order, on_delete=models.CASCADE, related_name='shipment')
    carrier      = models.CharField(max_length=40)
    tracking_no  = models.CharField(max_length=80, blank=True)
    shipped_at   = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)`,
    indexes: [
      "product(status, -created_at), product(category, status) — listing & filters",
      "order(customer, -placed_at), order(status, -placed_at) — history & ops",
      "payment.idempotency_key UNIQUE — replay safety",
      "shipment(order_id) UNIQUE — 1-1 enforced",
    ],
    constraints: [
      "Coupon.code UNIQUE; uses_count <= max_uses (CheckConstraint)",
      "OrderItem.quantity > 0, price snapshot",
      "Payment.idempotency_key UNIQUE",
    ],
    queryExamples: [
      "Order.objects.select_related('customer').prefetch_related('items__product') — order summary page",
      "Product.objects.filter(status='active').annotate(rev=Sum('orderitem__quantity'))",
      "atomic UPDATE Product SET inventory = inventory - qty WHERE id = ? AND inventory >= qty",
    ],
    productionTradeoffs: [
      "Snapshot price and shipping address on the order — past orders never mutate.",
      "Payments use idempotency keys; retries are safe.",
      "Use F() updates to decrement inventory atomically; fallback to select_for_update for complex flows.",
      "Consider a separate Inventory table per warehouse if multi-warehouse.",
    ],
  },

  {
    slug: "task-management",
    title: "Task Management SaaS",
    summary:
      "Teams, projects, tasks, comments, attachments, activity logs, roles. The schema spine of a tool like Asana/Linear.",
    requirements: [
      "Teams own projects.",
      "Projects contain tasks with assignees, statuses, priorities.",
      "Tasks have comments and attachments.",
      "Every action emits an activity log entry.",
      "Roles (owner/admin/member) control access.",
    ],
    entities: ["User", "Team", "Membership", "Project", "Task", "Comment", "Attachment", "ActivityLog", "Role"],
    relationships: [
      "User N-N Team (through Membership with Role)",
      "Team 1-N Project",
      "Project 1-N Task (CASCADE)",
      "Task 1-N Comment (CASCADE)",
      "Task 1-N Attachment",
      "ActivityLog generic on (Team, Project, Task)",
    ],
    erdText: `Team ──< Membership >── User (Role)
   │
   └─< Project ──< Task ──< Comment
                    └─< Attachment
ActivityLog → references team_id + target_type/target_id`,
    djangoModels: `class Team(models.Model):
    name = models.CharField(max_length=120)
    slug = models.SlugField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

class Membership(models.Model):
    class Role(models.TextChoices):
        OWNER='owner','Owner'; ADMIN='admin','Admin'; MEMBER='member','Member'
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='memberships')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='memberships')
    role = models.CharField(max_length=20, choices=Role.choices)
    joined_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['team','user'], name='uniq_member')]
        indexes = [models.Index(fields=['user','team'])]

class Project(models.Model):
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='projects')
    name = models.CharField(max_length=120)
    slug = models.SlugField()
    archived_at = models.DateTimeField(null=True, blank=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['team','slug'], name='uniq_project_per_team')]

class Task(models.Model):
    class Status(models.TextChoices):
        TODO='todo','To Do'; DOING='doing','Doing'; DONE='done','Done'
    class Priority(models.IntegerChoices):
        LOW=1,'Low'; MED=2,'Med'; HIGH=3,'High'
    project   = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='tasks')
    title     = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    status    = models.CharField(max_length=10, choices=Status.choices, default=Status.TODO)
    priority  = models.PositiveSmallIntegerField(choices=Priority.choices, default=Priority.MED)
    assignee  = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_tasks')
    due_at    = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    class Meta:
        indexes = [
            models.Index(fields=['project','status','-created_at'], name='task_project_status_idx'),
            models.Index(fields=['assignee','status','-created_at']),
        ]

class Comment(models.Model):
    task   = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='comments')
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    body   = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        indexes = [models.Index(fields=['task','-created_at'])]

class Attachment(models.Model):
    task     = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='attachments')
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    url      = models.URLField()
    size_kb  = models.PositiveIntegerField()
    uploaded_at = models.DateTimeField(auto_now_add=True)

class ActivityLog(models.Model):
    team   = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='activity')
    actor  = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    action = models.CharField(max_length=80)
    target_type = models.CharField(max_length=40)
    target_id   = models.BigIntegerField()
    metadata    = models.JSONField(default=dict, blank=True)
    occurred_at = models.DateTimeField(auto_now_add=True, db_index=True)
    class Meta:
        indexes = [
            models.Index(fields=['team','-occurred_at']),
            models.Index(fields=['target_type','target_id']),
        ]`,
    indexes: [
      "task(project, status, -created_at) — kanban board",
      "task(assignee, status, -created_at) — 'my tasks'",
      "activity_log(team, -occurred_at) — recent activity",
      "project(team, slug) UNIQUE — per-team slugs",
    ],
    constraints: [
      "Membership UNIQUE (team, user)",
      "Project UNIQUE (team, slug)",
      "Task.priority via IntegerChoices",
    ],
    queryExamples: [
      "Task.objects.filter(project__team=team, status='todo').select_related('assignee').order_by('-priority','-created_at')",
      "ActivityLog.objects.filter(team=team).order_by('-occurred_at')[:50]",
    ],
    productionTradeoffs: [
      "Soft-archive projects rather than hard delete to keep historical reporting.",
      "ActivityLog grows fast — consider monthly partitioning.",
      "Cache 'open task counts per project' to avoid COUNT(*) on every render.",
    ],
  },

  {
    slug: "finance-cashflow",
    title: "Finance / Cashflow System",
    summary:
      "Entities, vendors, categories, transactions, recurring transactions, payments, receipts, bank accounts, forecast snapshots — production-grade financial schema.",
    requirements: [
      "Each business entity has bank accounts and tracks transactions.",
      "Transactions are categorized (sales, expenses).",
      "Recurring transactions auto-generate transaction rows on a schedule.",
      "Payments and receipts attach to transactions.",
      "Periodic forecast snapshots are stored for dashboards.",
    ],
    entities: ["Entity", "Vendor", "Category", "BankAccount", "Transaction", "RecurringTransaction", "Payment", "Receipt", "ForecastSnapshot"],
    relationships: [
      "Entity 1-N BankAccount",
      "Entity 1-N Transaction",
      "Transaction N-1 Category",
      "Transaction N-1 Vendor (optional)",
      "RecurringTransaction 1-N Transaction (generated)",
      "Transaction 1-N Payment & 1-N Receipt",
      "Entity 1-N ForecastSnapshot",
    ],
    erdText: `Entity ──< BankAccount
   ├──< Category
   ├──< Vendor
   ├──< Transaction ── Category
   │       ├─ Vendor (optional)
   │       ├─< Payment
   │       └─< Receipt
   ├──< RecurringTransaction ─generates─> Transaction
   └──< ForecastSnapshot`,
    djangoModels: `class Entity(models.Model):
    name = models.CharField(max_length=120)
    slug = models.SlugField(unique=True)
    base_currency = models.CharField(max_length=3, default='USD')
    created_at = models.DateTimeField(auto_now_add=True)

class BankAccount(models.Model):
    entity   = models.ForeignKey(Entity, on_delete=models.PROTECT, related_name='bank_accounts')
    name     = models.CharField(max_length=120)
    currency = models.CharField(max_length=3)
    iban     = models.CharField(max_length=34, blank=True)
    is_primary = models.BooleanField(default=False)
    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['entity'], condition=models.Q(is_primary=True),
                name='one_primary_bank_per_entity'),
        ]

class Category(models.Model):
    entity = models.ForeignKey(Entity, on_delete=models.CASCADE, related_name='categories')
    name   = models.CharField(max_length=80)
    kind   = models.CharField(max_length=10)  # 'income' | 'expense'
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['entity','name'], name='uniq_category_per_entity'),
            models.CheckConstraint(check=models.Q(kind__in=['income','expense']), name='category_kind_valid'),
        ]

class Vendor(models.Model):
    entity = models.ForeignKey(Entity, on_delete=models.CASCADE, related_name='vendors')
    name   = models.CharField(max_length=120)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['entity','name'], name='uniq_vendor_per_entity')]

class Transaction(models.Model):
    class Type(models.TextChoices):
        IN='in','In'; OUT='out','Out'
    entity   = models.ForeignKey(Entity, on_delete=models.PROTECT, related_name='transactions')
    account  = models.ForeignKey(BankAccount, on_delete=models.PROTECT, related_name='transactions')
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='transactions')
    vendor   = models.ForeignKey(Vendor, on_delete=models.SET_NULL, null=True, blank=True)
    type     = models.CharField(max_length=4, choices=Type.choices)
    amount   = models.DecimalField(max_digits=14, decimal_places=2)
    occurred_at = models.DateTimeField()
    description = models.CharField(max_length=255, blank=True)
    source_recurring = models.ForeignKey('RecurringTransaction', on_delete=models.SET_NULL, null=True, blank=True, related_name='generated')
    class Meta:
        indexes = [
            models.Index(fields=['entity','type','-occurred_at'], name='tx_entity_type_date_idx'),
            models.Index(fields=['account','-occurred_at']),
        ]
        constraints = [
            models.CheckConstraint(check=models.Q(amount__gte=0), name='tx_amount_nonneg'),
        ]

class RecurringTransaction(models.Model):
    entity   = models.ForeignKey(Entity, on_delete=models.CASCADE, related_name='recurring_tx')
    template_amount = models.DecimalField(max_digits=14, decimal_places=2)
    category = models.ForeignKey(Category, on_delete=models.PROTECT)
    interval = models.CharField(max_length=20)  # 'monthly','weekly','daily'
    starts_at = models.DateField()
    ends_at   = models.DateField(null=True, blank=True)
    last_generated_at = models.DateField(null=True, blank=True)
    class Meta:
        indexes = [models.Index(fields=['entity','last_generated_at'])]

class Payment(models.Model):
    transaction = models.ForeignKey(Transaction, on_delete=models.PROTECT, related_name='payments')
    amount = models.DecimalField(max_digits=14, decimal_places=2)
    paid_at = models.DateTimeField()
    method  = models.CharField(max_length=30)

class Receipt(models.Model):
    transaction = models.ForeignKey(Transaction, on_delete=models.CASCADE, related_name='receipts')
    file_url    = models.URLField()
    uploaded_at = models.DateTimeField(auto_now_add=True)

class ForecastSnapshot(models.Model):
    entity = models.ForeignKey(Entity, on_delete=models.CASCADE, related_name='forecasts')
    day    = models.DateField()
    horizon_days = models.PositiveSmallIntegerField()
    projected_balance = models.DecimalField(max_digits=14, decimal_places=2)
    payload = models.JSONField(default=dict, blank=True)
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['entity','day','horizon_days'], name='uniq_forecast'),
        ]
        indexes = [models.Index(fields=['entity','-day'])]`,
    indexes: [
      "transaction(entity, type, -occurred_at) — 90-day forecast feeds, dashboards",
      "transaction(account, -occurred_at) — account ledgers",
      "forecast_snapshot(entity, -day) — chart loading",
      "Composite UNIQUE forecast key prevents duplicate snapshots",
    ],
    constraints: [
      "Category.kind ∈ {income, expense} (CheckConstraint)",
      "Transaction.amount >= 0 (CheckConstraint)",
      "One primary BankAccount per Entity (conditional UniqueConstraint)",
      "Composite UNIQUE on Category(entity, name) and Vendor(entity, name)",
    ],
    queryExamples: [
      "Transaction.objects.filter(entity=e, occurred_at__gte=since).aggregate(in_total=Sum(Case(When(type='in', then='amount'))), out_total=Sum(Case(When(type='out', then='amount'))))",
      "RecurringTransaction.objects.filter(entity=e, last_generated_at__lt=today).select_for_update()",
      "ForecastSnapshot.objects.filter(entity=e, day__gte=...).order_by('-day')[:30]",
    ],
    productionTradeoffs: [
      "Forecast snapshots are precomputed via a nightly job — instant dashboard loads.",
      "RecurringTransaction generation uses select_for_update to avoid double-generation.",
      "Partition transactions by month if you exceed ~50M rows.",
      "Keep amount non-negative; encode direction via type to keep aggregations symmetric.",
    ],
  },

  {
    slug: "saas-multi-tenant",
    title: "SaaS Multi-Tenant CRM",
    summary:
      "Tenant isolation, RBAC, audit logs, subscriptions, invoices, idempotency keys — the complete production spine of a SaaS product.",
    requirements: [
      "Tenants own all business data.",
      "Memberships link users to tenants with a role.",
      "Permissions are globally stable; roles assemble them per tenant.",
      "Subscriptions and invoices feed the billing system.",
      "Every state change is recorded in an audit log.",
      "External webhook deliveries are deduped via idempotency keys.",
    ],
    entities: ["Tenant", "User", "Membership", "Role", "Permission", "Subscription", "Invoice", "AuditLog", "IdempotencyKey"],
    relationships: [
      "Tenant 1-N Membership; Membership N-1 User, Role",
      "Role N-N Permission",
      "Tenant 1-N Subscription, Invoice",
      "Tenant 1-N AuditLog",
      "IdempotencyKey UNIQUE per request",
    ],
    erdText: `Tenant ──┬──< Membership >── User
         │       └── Role >── Permission (M2M)
         ├──< Subscription
         ├──< Invoice
         └──< AuditLog
IdempotencyKey (key UNIQUE)`,
    djangoModels: `class Tenant(models.Model):
    name = models.CharField(max_length=120)
    slug = models.SlugField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

class Permission(models.Model):
    codename    = models.CharField(max_length=80, unique=True)  # e.g., 'invoice.create'
    description = models.CharField(max_length=200, blank=True)

class Role(models.Model):
    tenant      = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='roles')
    name        = models.CharField(max_length=60)
    permissions = models.ManyToManyField(Permission, related_name='roles')
    class Meta:
        constraints = [models.UniqueConstraint(fields=['tenant','name'], name='uniq_role_per_tenant')]

class Membership(models.Model):
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='memberships')
    user   = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='memberships')
    role   = models.ForeignKey(Role, on_delete=models.PROTECT, related_name='memberships')
    joined_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['tenant','user'], name='uniq_member')]
        indexes = [models.Index(fields=['user','tenant'])]

class Subscription(models.Model):
    class Status(models.TextChoices):
        ACTIVE='active','Active'; CANCELLED='cancelled','Cancelled'; PAST_DUE='past_due','Past Due'
    tenant   = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='subscriptions')
    plan     = models.CharField(max_length=40)
    status   = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)
    started_at = models.DateTimeField(auto_now_add=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)
    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['tenant'], condition=models.Q(status='active'),
                name='one_active_sub_per_tenant'),
        ]

class Invoice(models.Model):
    tenant   = models.ForeignKey(Tenant, on_delete=models.PROTECT, related_name='invoices')
    number   = models.CharField(max_length=30)
    amount   = models.DecimalField(max_digits=14, decimal_places=2)
    status   = models.CharField(max_length=20)  # 'open' | 'paid' | 'void'
    issued_at = models.DateTimeField(auto_now_add=True)
    paid_at   = models.DateTimeField(null=True, blank=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['tenant','number'], name='uniq_invoice_number')]
        indexes = [models.Index(fields=['tenant','-issued_at'])]

class AuditLog(models.Model):
    tenant      = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='audit_logs')
    actor       = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    action      = models.CharField(max_length=80)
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
            models.UniqueConstraint(
                fields=['request_id'], condition=models.Q(request_id__gt=''),
                name='uniq_audit_request'),
        ]

class IdempotencyKey(models.Model):
    tenant      = models.ForeignKey(Tenant, on_delete=models.CASCADE)
    user        = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    key         = models.CharField(max_length=80, unique=True)
    request_hash = models.CharField(max_length=64)
    response_json = models.JSONField()
    created_at  = models.DateTimeField(auto_now_add=True, db_index=True)`,
    indexes: [
      "membership(user, tenant) — reverse lookup 'tenants of user X'",
      "audit_log(tenant, -occurred_at) — recent activity",
      "invoice(tenant, -issued_at) — billing history",
      "Conditional unique on active subscription per tenant",
    ],
    constraints: [
      "Composite UNIQUE on Membership, Invoice number, Role name (per tenant)",
      "Conditional UNIQUE on one active subscription per tenant",
      "Conditional UNIQUE on audit_log.request_id (non-empty)",
    ],
    queryExamples: [
      "Tenant.objects.filter(memberships__user=request.user) — tenant switcher",
      "AuditLog.objects.filter(tenant=t).order_by('-occurred_at')[:50] — recent activity",
      "user.memberships.select_related('tenant','role').prefetch_related('role__permissions')",
    ],
    productionTradeoffs: [
      "tenant_id on every business table; defense via TenantAwareManager.",
      "AuditLog writes happen async or via on_commit hooks so the user path stays fast.",
      "Idempotency keys expire after 24h via a cleanup job.",
      "Permissions are the stable layer; roles can be per-tenant customizable.",
    ],
  },
];

export function getCaseStudy(slug) {
  return caseStudies.find((c) => c.slug === slug);
}
