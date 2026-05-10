# Django Model Examples

Copy-friendly snippets used across the curriculum. Every example here is also visible inside the app with a copy button.

## TimeStampedModel + Soft Delete base

```python
class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    deleted_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        abstract = True

class ActiveManager(models.Manager):
    def get_queryset(self):
        return super().get_queryset().filter(deleted_at__isnull=True)
```

## Production-ready Product

```python
class Product(models.Model):
    class Status(models.TextChoices):
        ACTIVE = 'active', 'Active'
        ARCHIVED = 'archived', 'Archived'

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
            models.Index(fields=['status', '-created_at']),
            models.Index(fields=['category', 'status']),
        ]
        constraints = [
            models.CheckConstraint(check=models.Q(unit_price__gte=0), name='product_price_nonneg'),
        ]
```

## Multi-tenant Membership + RBAC

```python
class Permission(models.Model):
    codename = models.CharField(max_length=80, unique=True)

class Role(models.Model):
    tenant = models.ForeignKey('Tenant', on_delete=models.CASCADE, related_name='roles')
    name = models.CharField(max_length=60)
    permissions = models.ManyToManyField(Permission, related_name='roles')

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['tenant','name'], name='uniq_role_per_tenant'),
        ]

class Membership(models.Model):
    tenant = models.ForeignKey('Tenant', on_delete=models.CASCADE, related_name='memberships')
    user   = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='memberships')
    role   = models.ForeignKey(Role, on_delete=models.PROTECT)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['tenant','user'], name='uniq_member'),
        ]
        indexes = [
            models.Index(fields=['user','tenant']),
        ]
```

## Audit log

```python
class AuditLog(models.Model):
    tenant      = models.ForeignKey('Tenant', on_delete=models.CASCADE, related_name='audit_logs')
    actor       = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    action      = models.CharField(max_length=80)
    target_type = models.CharField(max_length=80)
    target_id   = models.BigIntegerField()
    metadata    = models.JSONField(default=dict, blank=True)
    occurred_at = models.DateTimeField(auto_now_add=True, db_index=True)
    request_id  = models.CharField(max_length=80, blank=True)

    class Meta:
        indexes = [
            models.Index(fields=['tenant', '-occurred_at']),
            models.Index(fields=['target_type', 'target_id']),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=['request_id'],
                condition=models.Q(request_id__gt=''),
                name='uniq_audit_request',
            ),
        ]
```

## Idempotency key

```python
class IdempotencyKey(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    key = models.CharField(max_length=80, unique=True)
    request_hash = models.CharField(max_length=64)
    response_json = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
```

## Atomic transfer (race-safe)

```python
with transaction.atomic():
    affected = Account.objects.filter(pk=from_id, balance__gte=amount).update(
        balance=F('balance') - amount
    )
    if affected == 0:
        raise InsufficientFunds()
    Account.objects.filter(pk=to_id).update(balance=F('balance') + amount)
    Transfer.objects.create(from_id=from_id, to_id=to_id, amount=amount)
    transaction.on_commit(lambda: send_transfer_email.delay(from_id, to_id, amount))
```

## Conditional UNIQUE: one active subscription per user

```python
class Subscription(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    status = models.CharField(max_length=20)  # 'active' | 'cancelled' | 'past_due'

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['user'],
                condition=models.Q(status='active'),
                name='one_active_sub_per_user',
            ),
        ]
```

## Cursor-style pagination

```python
qs = Post.objects.order_by('-created_at', '-id')
if after:
    qs = qs.filter(
        models.Q(created_at__lt=after['created_at']) |
        models.Q(created_at=after['created_at'], id__lt=after['id'])
    )
page = list(qs[:50])
```

## Conditional partial index

```python
class Order(models.Model):
    customer = models.ForeignKey('Customer', on_delete=models.PROTECT)
    status = models.CharField(max_length=20)
    placed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(
                fields=['customer', '-placed_at'],
                name='order_open_idx',
                condition=models.Q(status__in=['pending', 'paid']),
            ),
        ]
```

## Inventory decrement without explicit locks

```python
affected = Product.objects.filter(pk=pid, inventory__gte=qty).update(
    inventory=F('inventory') - qty
)
if affected == 0:
    raise OutOfStock()
```

## select_for_update for last-seat booking

```python
with transaction.atomic():
    seat = Seat.objects.select_for_update().get(pk=seat_id, status='available')
    seat.status = 'reserved'
    seat.user = user
    seat.save(update_fields=['status', 'user'])
```
