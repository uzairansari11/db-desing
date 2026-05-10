// Reusable, copy-friendly Django model snippets for quick reference.

export const djangoExamples = [
  {
    slug: "timestamped-soft-delete-base",
    title: "Abstract TimeStamped + Soft Delete base model",
    description: "Inherit this on every business model for free audit + soft delete.",
    code: `class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    deleted_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        abstract = True

class ActiveManager(models.Manager):
    def get_queryset(self):
        return super().get_queryset().filter(deleted_at__isnull=True)`,
  },
  {
    slug: "production-product",
    title: "Production-ready Product model",
    description: "Status enum, money column, indexes, check constraints.",
    code: `class Product(models.Model):
    class Status(models.TextChoices):
        ACTIVE='active','Active'; ARCHIVED='archived','Archived'
    category   = models.ForeignKey('Category', on_delete=models.PROTECT, related_name='products')
    title      = models.CharField(max_length=255)
    slug       = models.SlugField(unique=True)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)
    inventory  = models.PositiveIntegerField(default=0)
    status     = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=['status','-created_at']),
            models.Index(fields=['category','status']),
        ]
        constraints = [
            models.CheckConstraint(check=models.Q(unit_price__gte=0), name='product_price_nonneg'),
        ]`,
  },
  {
    slug: "membership-rbac",
    title: "Multi-tenant Membership + RBAC",
    description: "Roles per tenant, permissions global, memberships unique per (tenant, user).",
    code: `class Permission(models.Model):
    codename = models.CharField(max_length=80, unique=True)

class Role(models.Model):
    tenant = models.ForeignKey('Tenant', on_delete=models.CASCADE)
    name = models.CharField(max_length=60)
    permissions = models.ManyToManyField(Permission, related_name='roles')
    class Meta:
        constraints = [models.UniqueConstraint(fields=['tenant','name'], name='uniq_role_per_tenant')]

class Membership(models.Model):
    tenant = models.ForeignKey('Tenant', on_delete=models.CASCADE)
    user   = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    role   = models.ForeignKey(Role, on_delete=models.PROTECT)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['tenant','user'], name='uniq_member')]
        indexes = [models.Index(fields=['user','tenant'])]`,
  },
  {
    slug: "audit-log",
    title: "Audit log table (immutable)",
    description: "Tenant + actor + action + target. JSONB metadata. Conditional UNIQUE on request_id.",
    code: `class AuditLog(models.Model):
    tenant = models.ForeignKey('Tenant', on_delete=models.CASCADE)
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
            models.UniqueConstraint(fields=['request_id'],
                                    condition=models.Q(request_id__gt=''),
                                    name='uniq_audit_request'),
        ]`,
  },
  {
    slug: "idempotency-key",
    title: "Idempotency key table",
    description: "UNIQUE on key. Stored response for safe replays.",
    code: `class IdempotencyKey(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    key = models.CharField(max_length=80, unique=True)
    request_hash = models.CharField(max_length=64)
    response_json = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)`,
  },
  {
    slug: "atomic-transfer",
    title: "Atomic transfer (race-safe)",
    description: "Conditional UPDATE with F() — no explicit locks.",
    code: `with transaction.atomic():
    affected = Account.objects.filter(pk=from_id, balance__gte=amount).update(balance=F('balance')-amount)
    if affected == 0:
        raise InsufficientFunds()
    Account.objects.filter(pk=to_id).update(balance=F('balance')+amount)
    Transfer.objects.create(from_id=from_id, to_id=to_id, amount=amount)
    transaction.on_commit(lambda: send_transfer_email.delay(from_id, to_id, amount))`,
  },
  {
    slug: "conditional-unique-active-sub",
    title: "Conditional UNIQUE: one active subscription per user",
    description: "Partial unique index, enforced at DB.",
    code: `class Subscription(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    status = models.CharField(max_length=20)  # 'active' | 'cancelled' | 'past_due'
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['user'], condition=models.Q(status='active'),
                                    name='one_active_sub_per_user'),
        ]`,
  },
  {
    slug: "cursor-pagination",
    title: "Cursor-style pagination on (created_at, id)",
    description: "Replaces OFFSET-based pagination on hot feeds.",
    code: `qs = Post.objects.order_by('-created_at','-id')
if after:
    qs = qs.filter(
        models.Q(created_at__lt=after['created_at']) |
        models.Q(created_at=after['created_at'], id__lt=after['id'])
    )
page = list(qs[:50])`,
  },
];

export function getDjangoExample(slug) {
  return djangoExamples.find((d) => d.slug === slug);
}
