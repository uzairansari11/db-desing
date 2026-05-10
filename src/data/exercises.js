// Practical exercises grouped by module. Each carries hints, a model answer, and a production improvement note.

export const exercises = [
  // ---- Foundations ----
  {
    id: "ex-foundations-1",
    moduleSlug: "foundations",
    difficulty: "Beginner",
    title: "Sketch a Student model",
    problem:
      "Design a Student table for a school. Capture identity, contact, and enrollment status. Add audit fields.",
    hints: [
      "Start with first_name, last_name, email.",
      "What value should be unique? What does the DB need to enforce it?",
      "Always include created_at and updated_at on user-facing tables.",
    ],
    solution: `class Student(models.Model):
    first_name = models.CharField(max_length=80)
    last_name  = models.CharField(max_length=80)
    email      = models.EmailField(unique=True)
    enrolled   = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [models.Index(fields=['last_name', 'first_name'])]`,
    explanation:
      "Unique email is a DB-level guarantee, not just a form check. The composite index on names accelerates 'find student by name' searches.",
    productionImprovement:
      "Add a public_id UUIDField for external URLs to avoid leaking row counts.",
  },
  {
    id: "ex-foundations-2",
    moduleSlug: "foundations",
    difficulty: "Beginner",
    title: "Choose between natural and surrogate keys",
    problem:
      "You're building a Country reference table. Should you use ISO 'code' (US, IN) as the primary key, or BigAutoField?",
    hints: [
      "What if a country merges, splits, or changes code?",
      "Surrogate keys are stable; natural keys carry meaning.",
      "Indexes on small VARCHARs are still fast.",
    ],
    solution: `class Country(models.Model):
    code = models.CharField(max_length=2, unique=True)
    name = models.CharField(max_length=120)`,
    explanation:
      "Keep BigAutoField for PK, UNIQUE the natural code. FKs target the stable PK. Code can change someday; FKs stay intact.",
    productionImprovement:
      "Track 'historic_codes' in a sibling table if code changes need history.",
  },
  {
    id: "ex-foundations-3",
    moduleSlug: "foundations",
    difficulty: "Beginner",
    title: "Fix a denormalized Enrollment table",
    problem:
      "Refactor Enrollment_BAD (student_name, courses CSV, teacher_name) into normalized tables. Add constraints to prevent duplicate enrollments.",
    hints: [
      "Split into Student, Course, Teacher, Enrollment.",
      "UNIQUE on (student, course).",
      "Use ForeignKey with appropriate on_delete.",
    ],
    solution: `class Student(models.Model):
    name  = models.CharField(max_length=120)
    email = models.EmailField(unique=True)

class Teacher(models.Model):
    name  = models.CharField(max_length=120)
    email = models.EmailField(unique=True)

class Course(models.Model):
    code    = models.CharField(max_length=10, unique=True)
    title   = models.CharField(max_length=120)
    teacher = models.ForeignKey(Teacher, on_delete=models.PROTECT, related_name='courses')

class Enrollment(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='enrollments')
    course  = models.ForeignKey(Course, on_delete=models.PROTECT, related_name='enrollments')
    enrolled_at = models.DateTimeField(auto_now_add=True)
    grade   = models.CharField(max_length=2, blank=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['student', 'course'], name='uniq_enrollment')]`,
    explanation:
      "Real FKs let you join, filter, and protect. UniqueConstraint blocks duplicate enrollment even under concurrency.",
    productionImprovement:
      "Add an index on (course, enrolled_at) to support 'roster of course X'. Consider soft delete for historical enrollments.",
  },
  {
    id: "ex-foundations-4",
    moduleSlug: "foundations",
    difficulty: "Beginner",
    title: "List candidate keys of a User table",
    problem:
      "A User table has id, email, phone, username. Identify candidate keys. Which would you pick as PK and why?",
    hints: [
      "Candidate = uniquely identifies a row by itself.",
      "Will the value change over the user's lifetime?",
      "Stability and join cost matter for FKs.",
    ],
    solution:
      "Candidates: id, email, phone, username. Choose id (BigAutoField) as PK; UNIQUE the others. Reasons: opaque, stable, cheap join cost.",
    explanation:
      "Users change emails/phones/usernames. FKs to a natural key cascade complex updates downstream.",
    productionImprovement:
      "Add a UUID public_id for external URLs, separate from internal PK.",
  },
  {
    id: "ex-foundations-5",
    moduleSlug: "foundations",
    difficulty: "Beginner",
    title: "Migrate a CharField CSV to a related table",
    problem:
      "Post.tags is stored as CSV 'django, db, indexes'. Migrate to a real Tag table and M2M.",
    hints: [
      "Create Tag with unique slug.",
      "Use a through model to capture 'added_at'.",
      "Backfill by parsing existing CSV.",
    ],
    solution: `class Tag(models.Model):
    slug = models.SlugField(unique=True)

class PostTag(models.Model):
    post = models.ForeignKey('Post', on_delete=models.CASCADE)
    tag  = models.ForeignKey(Tag, on_delete=models.PROTECT)
    added_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['post', 'tag'], name='uniq_post_tag')]`,
    explanation:
      "Real tags enable counts, tag clouds, search, and analytics.",
    productionImprovement:
      "Index (tag, post) for 'all posts under tag X' queries.",
  },

  // ---- ER Modeling ----
  {
    id: "ex-er-1",
    moduleSlug: "er-modeling",
    difficulty: "Beginner",
    title: "Model a hotel booking system",
    problem:
      "A hotel has rooms; guests make bookings on rooms with start/end dates. Identify entities & relationships.",
    hints: [
      "Hotel → Rooms (1-N).",
      "Booking links Guest and Room with timeframes.",
      "Booking is the weak entity here.",
    ],
    solution: `class Hotel(models.Model):
    name = models.CharField(max_length=120)

class Room(models.Model):
    hotel  = models.ForeignKey(Hotel, on_delete=models.PROTECT, related_name='rooms')
    number = models.CharField(max_length=10)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['hotel', 'number'], name='uniq_room_per_hotel')]

class Guest(models.Model):
    name  = models.CharField(max_length=120)
    email = models.EmailField()

class Booking(models.Model):
    room   = models.ForeignKey(Room,  on_delete=models.PROTECT, related_name='bookings')
    guest  = models.ForeignKey(Guest, on_delete=models.PROTECT, related_name='bookings')
    start_at = models.DateTimeField()
    end_at   = models.DateTimeField()
    class Meta:
        constraints = [models.CheckConstraint(check=models.Q(end_at__gt=models.F('start_at')), name='booking_dates_valid')]`,
    explanation:
      "PROTECT on FKs keeps history intact; check constraint guarantees logical date ordering.",
    productionImprovement:
      "Add an exclusion constraint to prevent overlapping bookings on the same room (Postgres EXCLUDE USING gist).",
  },
  {
    id: "ex-er-2",
    moduleSlug: "er-modeling",
    difficulty: "Beginner",
    title: "Choose cardinalities",
    problem:
      "Map User ↔ Notification, Customer ↔ Subscription (one active at a time), Product ↔ Tag.",
    hints: [
      "Notifications belong to one user.",
      "Active subscription is conditional uniqueness.",
      "Tags are N-N.",
    ],
    solution:
      "User 1-N Notification. Customer 1-N Subscription but with conditional UNIQUE(customer) WHERE status='active'. Product N-N Tag.",
    explanation:
      "Cardinality + uniqueness together specify the real-world rule.",
    productionImprovement: "Index (user, -created_at) for notification feeds; partial unique for the active subscription rule.",
  },
  {
    id: "ex-er-3",
    moduleSlug: "er-modeling",
    difficulty: "Intermediate",
    title: "Identify weak entities",
    problem:
      "Given Customer, Order, OrderItem, Address — classify weak vs strong and pick on_delete for each FK.",
    hints: [
      "Customer is strong.",
      "OrderItem cannot exist without Order.",
      "Address might survive a cascading delete.",
    ],
    solution:
      "Order.customer → PROTECT. OrderItem.order → CASCADE. OrderItem.product → PROTECT. Address.customer → PROTECT or CASCADE depending on whether addresses survive customer deletion.",
    explanation: "Weak entities use CASCADE; strong references use PROTECT.",
    productionImprovement: "Snapshot price/address on OrderItem at purchase time.",
  },
  {
    id: "ex-er-4",
    moduleSlug: "er-modeling",
    difficulty: "Intermediate",
    title: "Translate a spec into a schema",
    problem:
      "Spec: 'A SaaS lets teams manage projects. Each project has tasks. Tasks have comments by users. Each task has a status.'",
    hints: [
      "Entities first, then relationships.",
      "Status is an enum (TextChoices + CheckConstraint).",
      "Multi-tenant? Add tenant FK on top.",
    ],
    solution: `class Team(models.Model):
    name = models.CharField(max_length=120)

class Project(models.Model):
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='projects')
    name = models.CharField(max_length=120)

class Task(models.Model):
    class Status(models.TextChoices):
        TODO='todo','To Do'; DOING='doing','Doing'; DONE='done','Done'
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='tasks')
    title   = models.CharField(max_length=200)
    status  = models.CharField(max_length=10, choices=Status.choices, default=Status.TODO)
    assignee = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='tasks')
    created_at = models.DateTimeField(auto_now_add=True)

class Comment(models.Model):
    task   = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='comments')
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='comments')
    body   = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)`,
    explanation: "Cascades follow ownership; assignee/author SET_NULL preserves history.",
    productionImprovement: "Add CheckConstraint on status; index (project, status, -created_at) for the kanban board.",
  },
  {
    id: "ex-er-5",
    moduleSlug: "er-modeling",
    difficulty: "Intermediate",
    title: "Detect a hidden many-to-many",
    problem:
      "A blog has Posts with authors (CharField). Editors complain that author renames don't propagate. Refactor.",
    hints: [
      "An author is a user.",
      "A post can have multiple authors? Or one?",
    ],
    solution: `class Author(models.Model):
    display_name = models.CharField(max_length=120)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)

class Post(models.Model):
    title   = models.CharField(max_length=200)
    authors = models.ManyToManyField(Author, through='PostAuthor', related_name='posts')

class PostAuthor(models.Model):
    post   = models.ForeignKey(Post, on_delete=models.CASCADE)
    author = models.ForeignKey(Author, on_delete=models.PROTECT)
    role   = models.CharField(max_length=20, blank=True)  # 'primary', 'editor', etc.
    class Meta:
        constraints = [models.UniqueConstraint(fields=['post', 'author'], name='uniq_post_author')]`,
    explanation:
      "M2M via through enables multiple authors and role per relationship.",
    productionImprovement: "Index (author, post) for 'all posts by author X'.",
  },

  // ---- Django Fields ----
  {
    id: "ex-fields-1",
    moduleSlug: "django-fields",
    difficulty: "Beginner",
    title: "Money column done right",
    problem: "Define a Product.unit_price field. What field type, parameters, and constraints?",
    hints: ["Never FloatField.", "DecimalField with max_digits, decimal_places.", "CheckConstraint for non-negative."],
    solution: `unit_price = models.DecimalField(max_digits=14, decimal_places=2)
# Meta:
constraints = [models.CheckConstraint(check=models.Q(unit_price__gte=0), name='price_non_negative')]`,
    explanation: "Decimal is exact; check constraint enforces logical non-negativity.",
    productionImprovement: "Store currency code separately or use a related Money type.",
  },
  {
    id: "ex-fields-2",
    moduleSlug: "django-fields",
    difficulty: "Beginner",
    title: "null vs blank decision",
    problem: "A 'bio' field on Profile — should it be null=True or blank=True?",
    hints: ["Text fields prefer empty string.", "null=True splits filtering."],
    solution: `bio = models.TextField(blank=True, default='')`,
    explanation: "Use empty string by convention; only use null for genuinely-absent non-text values.",
    productionImprovement: "Document the convention in CODING.md so the team is consistent.",
  },
  {
    id: "ex-fields-3",
    moduleSlug: "django-fields",
    difficulty: "Intermediate",
    title: "TextChoices + CheckConstraint",
    problem: "Add an Order.status field with values pending/paid/shipped/cancelled and DB-level enforcement.",
    hints: ["TextChoices for the enum.", "CheckConstraint(status__in=[...])."],
    solution: `class Order(models.Model):
    class Status(models.TextChoices):
        PENDING='pending','Pending'
        PAID='paid','Paid'
        SHIPPED='shipped','Shipped'
        CANCELLED='cancelled','Cancelled'
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    class Meta:
        constraints = [models.CheckConstraint(
            check=models.Q(status__in=[s[0] for s in Status.choices]),
            name='order_status_valid',
        )]`,
    explanation: "Python validation isn't enough — bulk inserts can bypass it.",
    productionImprovement: "Use a single source of truth for the enum (e.g., share with frontend via API schema).",
  },
  {
    id: "ex-fields-4",
    moduleSlug: "django-fields",
    difficulty: "Intermediate",
    title: "Add a UUID public_id",
    problem: "An existing Article table has 5M rows. Add a public_id UUIDField without downtime.",
    hints: ["Multi-step migration.", "Batch backfill.", "Add unique constraint last."],
    solution: `# Step 1
public_id = models.UUIDField(null=True, default=uuid.uuid4)  # add nullable
# Step 2 (data migration)
# Loop in batches: Article.objects.filter(public_id__isnull=True).order_by('id')[:5000]
# Step 3
public_id = models.UUIDField(unique=True, default=uuid.uuid4, editable=False)`,
    explanation: "Online migrations avoid table-level locks.",
    productionImprovement: "Use NEWID()-style functions or generate UUIDs in the DB to skip Python overhead.",
  },
  {
    id: "ex-fields-5",
    moduleSlug: "django-fields",
    difficulty: "Intermediate",
    title: "Audit fields baseline",
    problem: "Design an abstract base model that every business model inherits from.",
    hints: ["created_at, updated_at.", "Optional soft delete.", "Abstract = True."],
    solution: `class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    deleted_at = models.DateTimeField(null=True, blank=True)
    class Meta:
        abstract = True`,
    explanation: "Inheriting models pay zero runtime cost; you get baseline columns everywhere.",
    productionImprovement: "Add created_by/updated_by FK for user-attribution.",
  },

  // ---- Relationships ----
  {
    id: "ex-rel-1",
    moduleSlug: "relationships",
    difficulty: "Beginner",
    title: "User → Profile (1-1)",
    problem: "Split rarely-used profile data off User into Profile.",
    hints: ["OneToOneField.", "Create lazily via get_or_create or signal."],
    solution: `class Profile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='profile')
    bio  = models.TextField(blank=True)
    avatar_url = models.URLField(blank=True)`,
    explanation: "OneToOneField is FK + UNIQUE.",
    productionImprovement: "Add updated_at to profile to detect last edit.",
  },
  {
    id: "ex-rel-2",
    moduleSlug: "relationships",
    difficulty: "Intermediate",
    title: "Through model with extra fields",
    problem: "Convert Post ↔ Tag M2M into PostTag with added_by user and added_at.",
    hints: ["Use through.", "Index for reverse lookup."],
    solution: `class PostTag(models.Model):
    post = models.ForeignKey('Post', on_delete=models.CASCADE)
    tag  = models.ForeignKey('Tag', on_delete=models.PROTECT)
    added_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    added_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['post','tag'], name='uniq_post_tag')]
        indexes = [models.Index(fields=['tag','-added_at'])]`,
    explanation: "Through model unlocks richer data with the relationship.",
    productionImprovement: "Soft delete instead of hard delete if you need to audit tag history.",
  },
  {
    id: "ex-rel-3",
    moduleSlug: "relationships",
    difficulty: "Intermediate",
    title: "Two FKs to the same target",
    problem: "A Review model has 'author' and 'reviewer' both pointing to User. Avoid related_name clash.",
    hints: ["Use related_name explicitly."],
    solution: `class Review(models.Model):
    author   = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reviews_written')
    reviewer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='reviews_received')`,
    explanation: "Reverse access is unambiguous: user.reviews_written, user.reviews_received.",
    productionImprovement: "Constrain that author ≠ reviewer with a CheckConstraint.",
  },
  {
    id: "ex-rel-4",
    moduleSlug: "relationships",
    difficulty: "Intermediate",
    title: "Generic comments — yes or no?",
    problem: "Should Comment be polymorphic (GenericFK) across Post/Photo/Product, or one table per target?",
    hints: ["Integrity vs flexibility.", "How often do you query 'all comments on X'?", "How often across types?"],
    solution:
      "Default to per-type (PostComment, ProductComment). Use generic only if cross-type listing is a primary use case and integrity loss is acceptable.",
    explanation: "Generic FK costs you ON DELETE and easy joins.",
    productionImprovement: "Even with generic, always index (content_type, object_id).",
  },
  {
    id: "ex-rel-5",
    moduleSlug: "relationships",
    difficulty: "Advanced",
    title: "Self-referential FK (replies)",
    problem: "Comment can reply to another Comment. Add a parent FK and constraints.",
    hints: ["Self FK with related_name='replies'.", "Avoid cycles via app logic or trigger."],
    solution: `class Comment(models.Model):
    post   = models.ForeignKey('Post', on_delete=models.CASCADE, related_name='comments')
    parent = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='replies')
    body   = models.TextField()`,
    explanation: "Self-FK lets you build threaded conversations.",
    productionImprovement: "Add a depth column and limit max depth to prevent runaway trees.",
  },

  // ---- on_delete ----
  {
    id: "ex-ondel-1",
    moduleSlug: "on-delete",
    difficulty: "Beginner",
    title: "Pick on_delete for Order.customer",
    problem: "Customers may leave. What happens to their orders?",
    hints: ["History matters.", "Compliance, refunds, financial audits."],
    solution: "Use PROTECT (or RESTRICT). Implement a separate 'anonymize customer' flow rather than deleting.",
    explanation: "Cascading wipes years of financial data.",
    productionImprovement: "Add an 'is_anonymized' flag for GDPR erasure.",
  },
  {
    id: "ex-ondel-2",
    moduleSlug: "on-delete",
    difficulty: "Intermediate",
    title: "SET_NULL on Article.author",
    problem: "When a user is removed, articles should remain visible as 'Anonymous'. Update the FK.",
    hints: ["null=True is required.", "Update templates to handle None."],
    solution: `author = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name='articles')`,
    explanation: "SET_NULL preserves the article record but clears authorship.",
    productionImprovement: "Snapshot author display_name into article to keep attribution even after null.",
  },
  {
    id: "ex-ondel-3",
    moduleSlug: "on-delete",
    difficulty: "Intermediate",
    title: "Cart vs Order — different deletion semantics",
    problem: "Cart can be emptied; Order must survive deletion of customer. Compare on_delete decisions.",
    hints: ["CartItem.cart = CASCADE.", "Order.customer = PROTECT/RESTRICT."],
    solution: "Cart→Items CASCADE because cart is a session-scoped container. Order→Customer PROTECT because Orders are financial records.",
    explanation: "Cascades are for ownership; protect is for references that must outlive the parent.",
    productionImprovement: "Run nightly cleanup of abandoned carts older than N days.",
  },
  {
    id: "ex-ondel-4",
    moduleSlug: "on-delete",
    difficulty: "Advanced",
    title: "RESTRICT vs PROTECT",
    problem: "When should you reach for RESTRICT vs PROTECT?",
    hints: ["DB-level guarantee.", "Multi-row deletes."],
    solution:
      "RESTRICT is DB-enforced and blocks deletes even from raw SQL; PROTECT is Django-enforced and raises a nicer error. For critical references use RESTRICT.",
    explanation: "RESTRICT is the harder guarantee.",
    productionImprovement: "Periodically test that on_delete reflects business policy by writing migration tests.",
  },
  {
    id: "ex-ondel-5",
    moduleSlug: "on-delete",
    difficulty: "Advanced",
    title: "DO_NOTHING with triggers",
    problem: "When is DO_NOTHING the right call?",
    hints: ["Custom triggers in the DB.", "Replicated tables."],
    solution:
      "DO_NOTHING is for advanced cases where you've installed DB triggers that handle integrity, or you're working with a foreign table.",
    explanation: "Default to safer options unless you fully control the deletion logic.",
    productionImprovement: "Document DO_NOTHING uses in your runbook.",
  },

  // ---- Normalization ----
  {
    id: "ex-norm-1",
    moduleSlug: "normalization",
    difficulty: "Intermediate",
    title: "Normalize Invoice table",
    problem: "Invoice (invoice_no, customer_name, customer_email, product_name, qty, unit_price). Normalize to 3NF.",
    hints: ["Split into Invoice, Customer, Product, InvoiceLine.", "Snapshot unit_price on the line."],
    solution: `class Customer(models.Model):
    name = models.CharField(max_length=120)
    email = models.EmailField(unique=True)
class Product(models.Model):
    name = models.CharField(max_length=120)
    current_price = models.DecimalField(max_digits=10, decimal_places=2)
class Invoice(models.Model):
    invoice_no = models.CharField(max_length=20, unique=True)
    customer   = models.ForeignKey(Customer, on_delete=models.PROTECT, related_name='invoices')
    issued_at  = models.DateTimeField(auto_now_add=True)
class InvoiceLine(models.Model):
    invoice = models.ForeignKey(Invoice, on_delete=models.CASCADE, related_name='lines')
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    qty     = models.PositiveIntegerField()
    unit_price_snapshot = models.DecimalField(max_digits=10, decimal_places=2)`,
    explanation: "Snapshots freeze 'truth at the time of invoice'.",
    productionImprovement: "Add line_total = qty * unit_price_snapshot as a computed column (or check via constraint).",
  },
  {
    id: "ex-norm-2",
    moduleSlug: "normalization",
    difficulty: "Intermediate",
    title: "Denormalize a counter safely",
    problem: "Add Post.comment_count as a denormalized counter. Keep it correct.",
    hints: ["Signals.", "F() expressions.", "Atomic transactions."],
    solution: `# In a signal or service:
with transaction.atomic():
    Comment.objects.create(post=post, body=body, author=author)
    Post.objects.filter(pk=post.pk).update(comment_count=F('comment_count') + 1)`,
    explanation: "F() prevents race conditions; transaction.atomic ties create + counter increment.",
    productionImprovement: "Nightly job reconciles drift: comment_count = Comment.objects.filter(post=p).count().",
  },
  {
    id: "ex-norm-3",
    moduleSlug: "normalization",
    difficulty: "Advanced",
    title: "Reporting table",
    problem: "Design a daily_sales_summary table fed by a nightly ETL job.",
    hints: ["Aggregate by day and tenant.", "Drop & rebuild or upsert.", "Index by (tenant, day)."],
    solution: `class DailySalesSummary(models.Model):
    tenant = models.ForeignKey('Tenant', on_delete=models.CASCADE, related_name='daily_sales')
    day    = models.DateField()
    total_orders   = models.PositiveIntegerField()
    gross_revenue  = models.DecimalField(max_digits=14, decimal_places=2)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['tenant','day'], name='uniq_daily_sales')]
        indexes     = [models.Index(fields=['tenant','-day'])]`,
    explanation: "Upsert on (tenant, day). Read-side is instant.",
    productionImprovement: "Backfill last 90 days on first deploy; keep job idempotent.",
  },
  {
    id: "ex-norm-4",
    moduleSlug: "normalization",
    difficulty: "Intermediate",
    title: "Detect 3NF violation",
    problem: "Employee(id, name, department_id, department_name) — what NF violation, fix it.",
    hints: ["Transitive dependency.", "Move department_name to Department."],
    solution: "department_name depends on department_id, not on the PK. Remove it; join Department when needed.",
    explanation: "Classic 3NF fix.",
    productionImprovement: "If the join becomes hot, add a covering composite index (department_id INCLUDE name).",
  },
  {
    id: "ex-norm-5",
    moduleSlug: "normalization",
    difficulty: "Advanced",
    title: "When to denormalize",
    problem: "Defend a denormalization choice with concrete numbers (latency, write load).",
    hints: ["EXPLAIN ANALYZE.", "Read:write ratio.", "Drift tolerance."],
    solution:
      "Denormalize if (a) the normalized query is too slow under target load and (b) you have a reconciliation mechanism. Example: cache top-level summaries when reads are 1000x writes.",
    explanation: "Denormalization is a tradeoff, not a default.",
    productionImprovement: "Always pair denormalization with a reconciliation job and drift alerts.",
  },

  // ---- Constraints ----
  {
    id: "ex-con-1",
    moduleSlug: "constraints",
    difficulty: "Beginner",
    title: "Prevent duplicate emails",
    problem: "Force email uniqueness on User without relying on the form.",
    hints: ["unique=True.", "Migrate existing dups first."],
    solution: `email = models.EmailField(unique=True)`,
    explanation: "DB-level guarantee; concurrent signups can't both succeed.",
    productionImprovement: "Index also supports the login query.",
  },
  {
    id: "ex-con-2",
    moduleSlug: "constraints",
    difficulty: "Intermediate",
    title: "One primary address per customer",
    problem: "Encode 'at most one primary address per customer' as a constraint.",
    hints: ["UniqueConstraint with condition."],
    solution: `class Meta:
    constraints = [
        models.UniqueConstraint(
            fields=['customer'],
            condition=models.Q(is_primary=True),
            name='one_primary_address_per_customer',
        ),
    ]`,
    explanation: "Backed by a partial unique index.",
    productionImprovement: "When toggling primary, do it inside a transaction and demote the previous primary in the same statement.",
  },
  {
    id: "ex-con-3",
    moduleSlug: "constraints",
    difficulty: "Intermediate",
    title: "Quantity > 0",
    problem: "OrderItem.quantity must be > 0. Encode via CheckConstraint.",
    hints: ["models.Q + check."],
    solution: `class Meta:
    constraints = [models.CheckConstraint(check=models.Q(quantity__gt=0), name='qty_positive')]`,
    explanation: "DB refuses invalid quantities regardless of API path.",
    productionImprovement: "Combine with UniqueConstraint(['order','product']) to avoid duplicate lines per order.",
  },
  {
    id: "ex-con-4",
    moduleSlug: "constraints",
    difficulty: "Intermediate",
    title: "End-after-start booking",
    problem: "Booking.end_at must be > start_at.",
    hints: ["CheckConstraint with F()."],
    solution: `models.CheckConstraint(
    check=models.Q(end_at__gt=models.F('start_at')),
    name='booking_end_after_start',
)`,
    explanation: "F() lets you compare columns inside a check.",
    productionImprovement: "Postgres EXCLUDE constraint with GIST can also prevent overlapping bookings per resource.",
  },
  {
    id: "ex-con-5",
    moduleSlug: "constraints",
    difficulty: "Advanced",
    title: "Composite unique per tenant",
    problem: "In a multi-tenant SaaS, Project.slug should be unique per tenant.",
    hints: ["UniqueConstraint with both fields."],
    solution: `class Meta:
    constraints = [models.UniqueConstraint(fields=['tenant','slug'], name='uniq_project_per_tenant')]`,
    explanation: "Same slug allowed across tenants, not within one.",
    productionImprovement: "Include tenant_id as the leading column of frequently-used indexes too.",
  },

  // ---- Indexing ----
  {
    id: "ex-idx-1",
    moduleSlug: "indexing",
    difficulty: "Intermediate",
    title: "Email login index",
    problem: "Optimize SELECT * FROM user WHERE email = ?",
    hints: ["UNIQUE creates an index by default.", "Avoid LOWER() functions if you want index use."],
    solution: `email = models.EmailField(unique=True)`,
    explanation: "Unique constraint includes a B-tree index.",
    productionImprovement: "Store emails in canonical lowercase to avoid functional index needs.",
  },
  {
    id: "ex-idx-2",
    moduleSlug: "indexing",
    difficulty: "Intermediate",
    title: "Composite index for customer history",
    problem: "Optimize 'last 30 orders for customer X newest first'.",
    hints: ["Composite index.", "DESC ordering."],
    solution: `class Meta:
    indexes = [models.Index(fields=['customer','-placed_at'], name='order_customer_time_idx')]`,
    explanation: "Index leads with equality (customer), then range-ordered column.",
    productionImprovement: "If filtering by status too, expand to (customer, status, -placed_at) — but only if that query is hot.",
  },
  {
    id: "ex-idx-3",
    moduleSlug: "indexing",
    difficulty: "Advanced",
    title: "Partial index for active rows",
    problem: "Most orders are completed. Hot query is open orders. Optimize.",
    hints: ["Partial index with condition.", "Match the query exactly."],
    solution: `models.Index(
    fields=['customer','-placed_at'],
    name='order_open_idx',
    condition=models.Q(status__in=['pending','paid']),
)`,
    explanation: "Smaller index, faster scans, less write overhead.",
    productionImprovement: "Confirm the planner picks it via EXPLAIN.",
  },
  {
    id: "ex-idx-4",
    moduleSlug: "indexing",
    difficulty: "Advanced",
    title: "Order matters",
    problem: "Two queries: filter by entity then date, and date alone. What indexes?",
    hints: ["Two indexes might be needed.", "Or one with the right leading column."],
    solution:
      "Add (entity_id, -occurred_at) for the first query; a separate (-occurred_at) only if 'all entities by date' is hot.",
    explanation: "Avoid building indexes you never use.",
    productionImprovement: "Drop the second index if pg_stat_user_indexes shows zero scans.",
  },
  {
    id: "ex-idx-5",
    moduleSlug: "indexing",
    difficulty: "Advanced",
    title: "Cleaning up indexes",
    problem: "Query pg_stat_user_indexes and propose which indexes to drop.",
    hints: ["idx_scan = 0 over 30 days is suspicious.", "Confirm with stakeholders."],
    solution:
      "SELECT relname, indexrelname, idx_scan FROM pg_stat_user_indexes WHERE idx_scan = 0 ORDER BY relname;",
    explanation: "Unused indexes hurt writes and storage.",
    productionImprovement: "Set up a quarterly index audit job.",
  },

  // ---- Query Performance ----
  {
    id: "ex-qp-1",
    moduleSlug: "query-performance",
    difficulty: "Intermediate",
    title: "Kill N+1 on Order list",
    problem: "Order list shows customer.name and item count per order. Fix to ≤2 queries.",
    hints: ["select_related for FK forward.", "annotate for counts."],
    solution: `Order.objects.select_related('customer').annotate(item_count=Count('items'))`,
    explanation: "One JOIN + one COUNT inside a single SQL statement.",
    productionImprovement: "Cache item_count in Order if reads dominate.",
  },
  {
    id: "ex-qp-2",
    moduleSlug: "query-performance",
    difficulty: "Intermediate",
    title: "Prefetch nested relations",
    problem: "Show posts with tags and comments-with-authors. One DB round?",
    hints: ["prefetch_related with Prefetch and __ traversal."],
    solution: `Post.objects.prefetch_related('tags', 'comments__author')`,
    explanation: "Django batches the related queries; total = O(N levels), not O(N rows).",
    productionImprovement: "Use Prefetch(...) with a queryset to filter prefetched rows server-side.",
  },
  {
    id: "ex-qp-3",
    moduleSlug: "query-performance",
    difficulty: "Advanced",
    title: "Race-free view counter",
    problem: "Article.views must increment safely under concurrent traffic.",
    hints: ["F() expression.", "Atomic UPDATE."],
    solution: `Article.objects.filter(pk=pk).update(views=F('views') + 1)`,
    explanation: "Single atomic SQL UPDATE, no read-modify-write race.",
    productionImprovement: "Batch view increments via a queue if traffic is huge.",
  },
  {
    id: "ex-qp-4",
    moduleSlug: "query-performance",
    difficulty: "Advanced",
    title: "Cursor pagination",
    problem: "Convert /posts offset pagination to cursor on (created_at, id).",
    hints: ["Tuple comparison.", "Composite index."],
    solution: `qs = Post.objects.order_by('-created_at','-id')
if cursor:
    qs = qs.filter(Q(created_at__lt=cursor[0]) | Q(created_at=cursor[0], id__lt=cursor[1]))
qs = qs[:50]`,
    explanation: "Keyset pagination scales to billions of rows.",
    productionImprovement: "Encode the cursor as an opaque token; expose only that to clients.",
  },
  {
    id: "ex-qp-5",
    moduleSlug: "query-performance",
    difficulty: "Advanced",
    title: "Subquery for latest child",
    problem: "Annotate each Customer with their latest Order amount.",
    hints: ["Subquery + OuterRef."],
    solution: `latest = Order.objects.filter(customer=OuterRef('pk')).order_by('-placed_at').values('total_amount')[:1]
Customer.objects.annotate(latest_amount=Subquery(latest))`,
    explanation: "Single query annotates the latest amount per customer.",
    productionImprovement: "Index (customer_id, -placed_at) to make the subquery sub-millisecond.",
  },

  // ---- Transactions ----
  {
    id: "ex-tx-1",
    moduleSlug: "transactions",
    difficulty: "Intermediate",
    title: "Atomic transfer",
    problem: "Write a safe transfer(from, to, amount).",
    hints: ["atomic().", "F() for atomic balance update."],
    solution: `with transaction.atomic():
    Account.objects.filter(pk=from_id, balance__gte=amount).update(balance=F('balance')-amount)
    Account.objects.filter(pk=to_id).update(balance=F('balance')+amount)
    Transfer.objects.create(from_id=from_id, to_id=to_id, amount=amount)`,
    explanation: "Conditional UPDATE refuses overdraft atomically.",
    productionImprovement: "Detect a 0-row UPDATE and raise InsufficientFunds.",
  },
  {
    id: "ex-tx-2",
    moduleSlug: "transactions",
    difficulty: "Advanced",
    title: "Book the last seat",
    problem: "Implement seat reservation safely under concurrency.",
    hints: ["select_for_update.", "Or conditional UPDATE on seat row."],
    solution: `with transaction.atomic():
    seat = Seat.objects.select_for_update().get(pk=seat_id, status='available')
    seat.status = 'reserved'; seat.user = user; seat.save(update_fields=['status','user'])`,
    explanation: "Row lock ensures only one transaction reserves a given seat.",
    productionImprovement: "Add a unique constraint on (event, seat_number) so business invariants hold even outside the lock.",
  },
  {
    id: "ex-tx-3",
    moduleSlug: "transactions",
    difficulty: "Advanced",
    title: "Send email after commit",
    problem: "Create an Order then send a confirmation email. Don't send if commit fails.",
    hints: ["transaction.on_commit."],
    solution: `with transaction.atomic():
    order = Order.objects.create(...)
    transaction.on_commit(lambda: send_order_email.delay(order.pk))`,
    explanation: "on_commit fires only after a successful COMMIT.",
    productionImprovement: "Use a task queue (Celery, Dramatiq) so the email retry is durable.",
  },
  {
    id: "ex-tx-4",
    moduleSlug: "transactions",
    difficulty: "Advanced",
    title: "Idempotency key for /charge",
    problem: "Add idempotency to a charge endpoint.",
    hints: ["UNIQUE key.", "Store cached response."],
    solution: `existing, created = IdempotencyKey.objects.get_or_create(
    key=req_key, defaults={'user':user,'request_hash':rh,'response_json':{}})
if not created:
    return existing.response_json
# ... do charge, save response_json ...`,
    explanation: "Duplicate POSTs return the cached answer.",
    productionImprovement: "TTL on the key (e.g., 24h) via a periodic cleanup.",
  },
  {
    id: "ex-tx-5",
    moduleSlug: "transactions",
    difficulty: "Advanced",
    title: "Inventory decrement without locks",
    problem: "Decrement product.inventory without taking explicit locks.",
    hints: ["WHERE clause with inventory >= qty."],
    solution: `Product.objects.filter(pk=pid, inventory__gte=qty).update(inventory=F('inventory') - qty)`,
    explanation: "Atomic conditional UPDATE returns affected row count; act based on it.",
    productionImprovement: "Add an index on (pk) — but that exists already since it's the PK.",
  },

  // ---- Production Design ----
  {
    id: "ex-prod-1",
    moduleSlug: "production-design",
    difficulty: "Advanced",
    title: "Add soft delete",
    problem: "Add deleted_at to Project + a manager that excludes soft-deleted by default.",
    hints: ["Custom manager.", "Partial index for active rows."],
    solution: `class ActiveManager(models.Manager):
    def get_queryset(self):
        return super().get_queryset().filter(deleted_at__isnull=True)
# In Project model:
deleted_at = models.DateTimeField(null=True, blank=True)
objects = ActiveManager()
all_objects = models.Manager()`,
    explanation: "Default code path sees only active rows; admin uses all_objects.",
    productionImprovement: "Partial unique constraints must include deleted_at IS NULL.",
  },
  {
    id: "ex-prod-2",
    moduleSlug: "production-design",
    difficulty: "Advanced",
    title: "Make a model tenant-aware",
    problem: "Add tenant_id to Project and migrate existing data into a default tenant.",
    hints: ["Add nullable FK.", "Backfill default tenant.", "Make NOT NULL."],
    solution: `# Step 1: tenant = FK(Tenant, null=True)
# Step 2 (data migration): default_tenant = Tenant.objects.get_or_create(slug='default')[0]
#                          Project.objects.filter(tenant__isnull=True).update(tenant=default_tenant)
# Step 3: tenant = FK(Tenant, on_delete=CASCADE)`,
    explanation: "Three-step migration is safe under rolling deploys.",
    productionImprovement: "Wrap queries in a TenantAwareManager to auto-inject tenant_id.",
  },
  {
    id: "ex-prod-3",
    moduleSlug: "production-design",
    difficulty: "Advanced",
    title: "RBAC tables",
    problem: "Design Tenant, Role, Permission, Membership.",
    hints: ["Permissions globally unique by codename.", "Roles per tenant."],
    solution: `class Permission(models.Model):
    codename = models.CharField(max_length=80, unique=True)
class Role(models.Model):
    tenant = models.ForeignKey('Tenant', on_delete=models.CASCADE)
    name   = models.CharField(max_length=60)
    permissions = models.ManyToManyField(Permission)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['tenant','name'], name='uniq_role')]
class Membership(models.Model):
    tenant = models.ForeignKey('Tenant', on_delete=models.CASCADE)
    user   = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    role   = models.ForeignKey(Role, on_delete=models.PROTECT)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['tenant','user'], name='uniq_member')]`,
    explanation: "Permissions are the stable layer; roles can be customized per tenant.",
    productionImprovement: "Add a permission_check decorator that asserts membership.role.permissions covers the action.",
  },
  {
    id: "ex-prod-4",
    moduleSlug: "production-design",
    difficulty: "Advanced",
    title: "Audit log schema",
    problem: "Design a non-blocking AuditLog table with partial unique on request_id.",
    hints: ["JSONB for metadata.", "Index by tenant and time."],
    solution: `class AuditLog(models.Model):
    tenant = models.ForeignKey('Tenant', on_delete=models.CASCADE)
    actor  = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    action = models.CharField(max_length=80)
    target_type = models.CharField(max_length=80)
    target_id   = models.BigIntegerField()
    metadata    = models.JSONField(default=dict, blank=True)
    occurred_at = models.DateTimeField(auto_now_add=True, db_index=True)
    request_id  = models.CharField(max_length=80, blank=True)
    class Meta:
        indexes = [models.Index(fields=['tenant','-occurred_at'])]
        constraints = [models.UniqueConstraint(fields=['request_id'], condition=Q(request_id__gt=''), name='uniq_request')]`,
    explanation: "Dedup retries by request_id; index for tenant + time queries.",
    productionImprovement: "Partition by month for archival of old logs.",
  },
  {
    id: "ex-prod-5",
    moduleSlug: "production-design",
    difficulty: "Advanced",
    title: "Online rename of a column",
    problem: "Rename Customer.fullname to display_name on a 50M-row table without downtime.",
    hints: ["Expand → migrate → contract.", "Dual-write."],
    solution:
      "1) Add display_name nullable. 2) App writes to both. 3) Backfill display_name from fullname in batches. 4) Switch readers to display_name. 5) Drop fullname.",
    explanation: "Classic expand-and-contract migration pattern.",
    productionImprovement: "Use a feature flag to flip read paths once backfill verifies parity.",
  },

  // ---- Advanced Topics ----
  {
    id: "ex-adv-1",
    moduleSlug: "advanced-topics",
    difficulty: "Advanced",
    title: "One active subscription per user",
    problem: "Enforce 'at most one active subscription per user' at the DB level.",
    hints: ["Conditional UniqueConstraint."],
    solution: `class Meta:
    constraints = [
        models.UniqueConstraint(
            fields=['user'],
            condition=models.Q(status='active'),
            name='one_active_sub_per_user',
        ),
    ]`,
    explanation: "Partial unique index allows historical (non-active) subscriptions to remain.",
    productionImprovement: "Clean up duplicates before adding the constraint.",
  },
  {
    id: "ex-adv-2",
    moduleSlug: "advanced-topics",
    difficulty: "Advanced",
    title: "Idempotency table",
    problem: "Design an IdempotencyKey table that supports replay-safety on payments.",
    hints: ["UNIQUE key.", "Store cached response and request hash."],
    solution: `class IdempotencyKey(models.Model):
    key = models.CharField(max_length=80, unique=True)
    request_hash = models.CharField(max_length=64)
    response_json = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)`,
    explanation: "Cached response makes replays safe.",
    productionImprovement: "Add a cleanup job to delete keys older than TTL.",
  },
  {
    id: "ex-adv-3",
    moduleSlug: "advanced-topics",
    difficulty: "Advanced",
    title: "Partition a large event table",
    problem: "Plan monthly partitioning for an event table that grows by 50M rows/month.",
    hints: ["Range partition by occurred_at.", "Default partition for safety."],
    solution: `CREATE TABLE event (..., occurred_at TIMESTAMPTZ NOT NULL)
    PARTITION BY RANGE (occurred_at);
CREATE TABLE event_2026_05 PARTITION OF event
    FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');
CREATE TABLE event_default PARTITION OF event DEFAULT;`,
    explanation: "Partitioning trims index sizes and speeds 'last N days' queries dramatically.",
    productionImprovement: "Automate partition creation/dropping via a scheduled job.",
  },
  {
    id: "ex-adv-4",
    moduleSlug: "advanced-topics",
    difficulty: "Advanced",
    title: "Soft-delete + partial unique",
    problem: "Project.slug must be unique per tenant. But soft-deleted projects should not block reusing a slug.",
    hints: ["Conditional UniqueConstraint including deleted_at IS NULL."],
    solution: `class Meta:
    constraints = [
        models.UniqueConstraint(
            fields=['tenant','slug'],
            condition=models.Q(deleted_at__isnull=True),
            name='uniq_active_project_slug',
        ),
    ]`,
    explanation: "Partial unique index lets historical rows keep their slug while allowing reuse.",
    productionImprovement: "Document the rule clearly so admins understand slug reuse.",
  },
  {
    id: "ex-adv-5",
    moduleSlug: "advanced-topics",
    difficulty: "Advanced",
    title: "Webhook dedup",
    problem: "External webhooks may retry. Make ingestion idempotent.",
    hints: ["UNIQUE on provider event_id.", "Upsert."],
    solution: `class WebhookEvent(models.Model):
    provider = models.CharField(max_length=40)
    event_id = models.CharField(max_length=80)
    payload  = models.JSONField()
    processed_at = models.DateTimeField(null=True, blank=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['provider','event_id'], name='uniq_webhook_event')]`,
    explanation: "Duplicate deliveries are rejected at the DB; processing is exactly-once.",
    productionImprovement: "Process in background; mark processed_at to detect stuck events.",
  },

  // =========================================================
  // ADDITIONAL DEPTH — extra exercises per module (deep dive)
  // =========================================================

  // ---- Foundations (extra) ----
  {
    id: "ex-foundations-6",
    moduleSlug: "foundations",
    difficulty: "Beginner",
    title: "Identify update anomalies in a flat CSV-shaped table",
    problem:
      "A flat table holds `student_name, course_name, teacher_name, teacher_email, grade`. List three concrete update anomalies this shape causes.",
    hints: [
      "Think 'who is the source of truth for each fact?'",
      "What happens when a teacher's email changes?",
      "Can the same teacher exist with two different spellings?",
    ],
    solution:
      "1) Updating a teacher's email requires editing every row containing them. 2) Two rows with slightly different teacher_name spellings ('John D.' vs 'John Doe') silently become different teachers. 3) Removing the last student of a teacher loses the teacher entirely.",
    explanation:
      "Each fact must live in one place. Splitting into Student/Course/Teacher and using FKs in Enrollment eliminates all three anomalies.",
    productionImprovement:
      "When migrating CSV-shaped data, canonicalize whitespace/case before deduping or you'll create phantom entities.",
  },
  {
    id: "ex-foundations-7",
    moduleSlug: "foundations",
    difficulty: "Beginner",
    title: "BigAutoField vs UUID PK for a write-heavy table",
    problem:
      "You're building a 'page_views' table with 10k inserts/second. PK choice: BigAutoField or UUIDField? Justify.",
    hints: [
      "Sequential ID inserts keep the B-tree's hot page in cache.",
      "Random UUIDs scatter inserts; page splits multiply.",
      "If external exposure is the only need, use UUID public_id alongside int PK.",
    ],
    solution:
      "Prefer BigAutoField. Sequential IDs append to the right of the B-tree (hot page stays cached). Random UUIDs scatter writes across the index, causing page splits and write amplification. Keep BigAutoField PK; add a UUID public_id column for URLs.",
    explanation:
      "PK choice is a write-performance decision. UUIDv7 (time-ordered) narrows the gap but storage cost remains.",
    productionImprovement:
      "If you must use UUIDs at scale, prefer UUIDv7 and store as native UUID type to recover most of the locality.",
  },
  {
    id: "ex-foundations-8",
    moduleSlug: "foundations",
    difficulty: "Intermediate",
    title: "Defensive Student model that survives messy real-world input",
    problem:
      "Onboarding pulls student data from 5 different schools (mixed case emails, trailing spaces, duplicate IDs across schools). Design a Student model that defends against this.",
    hints: [
      "Normalize email on save (lowercase, trim).",
      "Composite uniqueness (school + external_id).",
      "Constrain on the DB, not just the form.",
    ],
    solution: `class Student(models.Model):
    school        = models.ForeignKey('School', on_delete=models.PROTECT, related_name='students')
    external_id   = models.CharField(max_length=40)
    email         = models.EmailField()
    first_name    = models.CharField(max_length=80)
    last_name     = models.CharField(max_length=80)
    created_at    = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        self.email = (self.email or '').strip().lower()
        self.first_name = self.first_name.strip()
        self.last_name = self.last_name.strip()
        return super().save(*args, **kwargs)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['school','external_id'], name='uniq_student_per_school'),
            models.UniqueConstraint(fields=['school','email'],       name='uniq_student_email_per_school'),
        ]
        indexes = [models.Index(fields=['email'])]`,
    explanation:
      "Per-school composite uniqueness handles 'duplicate IDs across schools'. Lowercasing email at save normalizes representation. DB constraints catch bypassed save() (raw SQL, bulk_create).",
    productionImprovement:
      "Run a one-time canonicalization script before enabling the constraint in a follow-up migration.",
  },
  {
    id: "ex-foundations-9",
    moduleSlug: "foundations",
    difficulty: "Intermediate",
    title: "Defend 'BigAutoField PK + UUID public_id' in code review",
    problem:
      "A teammate proposes UUID as the primary key everywhere. Write the 3 strongest counterarguments and the cases where they're right.",
    hints: [
      "Join cost and index size.",
      "Write-time B-tree locality.",
      "External enumeration risk.",
    ],
    solution:
      "Counterarguments: (1) UUID PK costs ~2x the index size, slowing FK-heavy joins; (2) random UUIDs destroy B-tree write locality; (3) UUIDs are useless in logs/debugging vs sequential ids. UUID-as-PK is right for distributed writers, offline mobile clients that pre-generate IDs, and database merges. Compromise: BigAutoField PK + UUID public_id for URLs.",
    explanation:
      "The 'right' answer depends on workload. Pick the cheapest option that satisfies constraints.",
    productionImprovement:
      "When you must use UUID PKs, use UUIDv7 (time-ordered) to recover most of the locality benefit.",
  },
  {
    id: "ex-foundations-10",
    moduleSlug: "foundations",
    difficulty: "Intermediate",
    title: "Spot every missing baseline column",
    problem:
      "Given `class Post(models.Model): title = CharField(max_length=200); body = TextField()` — list every baseline column you'd add before merging.",
    hints: [
      "Audit fields.",
      "Soft delete (if applicable).",
      "Public-facing id.",
      "Author / ownership.",
    ],
    solution:
      "Add: author FK with on_delete decision, created_at, updated_at, deleted_at, public_id (UUID for URLs), slug, status (TextChoices + CheckConstraint), published_at (nullable). Plus an index on (status, -published_at).",
    explanation:
      "A 'minimal model' usually means undocumented columns the team adds later under pressure. Bake in the baseline early.",
    productionImprovement:
      "Make TimeStampedModel an abstract base; every new model inherits it. No more drift.",
  },

  // ---- ER Modeling (extra) ----
  {
    id: "ex-er-6",
    moduleSlug: "er-modeling",
    difficulty: "Intermediate",
    title: "Disambiguate ownership vs association",
    problem:
      "Document belongs to Project. Project belongs to Team. Should Document also FK Team? Defend either side.",
    hints: [
      "Denormalization vs join cost.",
      "Cross-team document moves.",
      "Multi-tenant isolation.",
    ],
    solution:
      "Default: no. Document → Project → Team is the natural chain. Exception: in multi-tenant SaaS, denormalize tenant_id onto every business table so every query filters by tenant_id without a join — defense in depth against accidentally cross-tenant queries.",
    explanation:
      "For arbitrary parents, keep the chain. For tenant_id, the safety win outweighs drift risk.",
    productionImprovement:
      "When you denormalize tenant_id, add a test that detects drift between Document.tenant and Document.project.team.",
  },
  {
    id: "ex-er-7",
    moduleSlug: "er-modeling",
    difficulty: "Intermediate",
    title: "Model an event with multiple ticket types — prevent overselling",
    problem:
      "An Event has multiple TicketTypes (VIP $200, General $50). Buyers purchase Tickets at a specific TicketType. Prevent overselling at the DB level.",
    hints: [
      "TicketType is owned by Event.",
      "Add quota + sold_count on TicketType.",
      "CheckConstraint sold_count <= quota.",
    ],
    solution: `class Event(models.Model):
    name = models.CharField(max_length=200)
    starts_at = models.DateTimeField()

class TicketType(models.Model):
    event       = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='ticket_types')
    name        = models.CharField(max_length=80)
    price       = models.DecimalField(max_digits=10, decimal_places=2)
    quota       = models.PositiveIntegerField()
    sold_count  = models.PositiveIntegerField(default=0)
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['event','name'], name='uniq_ticket_type_per_event'),
            models.CheckConstraint(check=models.Q(sold_count__lte=models.F('quota')), name='not_oversold'),
        ]

class Ticket(models.Model):
    ticket_type = models.ForeignKey(TicketType, on_delete=models.PROTECT, related_name='tickets')
    buyer       = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    issued_at   = models.DateTimeField(auto_now_add=True)`,
    explanation:
      "CheckConstraint guards the invariant. Increment sold_count via a conditional UPDATE inside a transaction.",
    productionImprovement:
      "Reconcile sold_count vs COUNT(tickets) nightly to detect drift.",
  },
  {
    id: "ex-er-8",
    moduleSlug: "er-modeling",
    difficulty: "Advanced",
    title: "Address book vs order shipping snapshot",
    problem:
      "Customers have multiple Addresses; Orders have one shipping address. Option A: Order FK Address. Option B: Order stores address_snapshot JSON. Which, when?",
    hints: [
      "What if the customer edits the address after placing the order?",
      "Reference current truth vs snapshot historical truth.",
    ],
    solution:
      "Use BOTH. Keep Address FK'd to Customer for the editable address book. On Order, store BOTH shipping_address FK AND shipping_address_snapshot JSON. The snapshot is authoritative for shipping; the FK helps 'reorder to same address'.",
    explanation:
      "Reference current truth via FK; snapshot historical truth on the transactional row.",
    productionImprovement:
      "Index Address(customer, -updated_at) for the 'most recently used' picker in checkout.",
  },
  {
    id: "ex-er-9",
    moduleSlug: "er-modeling",
    difficulty: "Advanced",
    title: "When polymorphic ownership goes wrong",
    problem:
      "You're tempted to use GenericForeignKey to let Attachment belong to Tasks, Comments, or Wikis. List 3 failure modes; propose an alternative.",
    hints: [
      "FK integrity is lost.",
      "Planner can't push down predicates.",
      "Migrations across parent types are painful.",
    ],
    solution:
      "Failure modes: (1) no DB-level integrity — deleted parents leave orphan attachments; (2) planner can't push predicates across content types; (3) 'attachment moves to a new parent type' is painful. Alternative: per-parent tables (TaskAttachment, CommentAttachment, WikiAttachment).",
    explanation:
      "Generic relations are great for cross-cutting metadata (tagging, activity logs), bad for primary ownership.",
    productionImprovement:
      "If polymorphism is unavoidable, index (content_type, object_id) and run a daily orphan-finder job.",
  },
  {
    id: "ex-er-10",
    moduleSlug: "er-modeling",
    difficulty: "Advanced",
    title: "Two M2M relationships between the same pair",
    problem:
      "Users can both 'follow' and 'block' other Users. Model both without ambiguity.",
    hints: [
      "Two through models: Follow and Block.",
      "Distinct related_names.",
      "Indexes for reverse lookups.",
    ],
    solution: `class Follow(models.Model):
    follower = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='following_set')
    followee = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='follower_set')
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['follower','followee'], name='uniq_follow'),
            models.CheckConstraint(check=~models.Q(follower=models.F('followee')), name='no_self_follow'),
        ]
        indexes = [
            models.Index(fields=['followee','-created_at']),
            models.Index(fields=['follower','-created_at']),
        ]

class Block(models.Model):
    blocker = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='blocking_set')
    blocked = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='blocked_by_set')
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['blocker','blocked'], name='uniq_block'),
            models.CheckConstraint(check=~models.Q(blocker=models.F('blocked')), name='no_self_block'),
        ]`,
    explanation:
      "Two through models with distinct related_names eliminate ambiguity. CheckConstraints prevent self-follow/block.",
    productionImprovement:
      "Add a partial index for fast 'recent followers' (created_at > NOW() - INTERVAL '30 days').",
  },

  // ---- Django Fields (extra) ----
  {
    id: "ex-fields-6",
    moduleSlug: "django-fields",
    difficulty: "Beginner",
    title: "Field for an international phone number",
    problem: "Pick the field type and length for an E.164-compliant phone column.",
    hints: [
      "E.164: max 15 digits plus '+'.",
      "Validation at form vs DB.",
      "Index for lookups by phone.",
    ],
    solution: `phone = models.CharField(max_length=16, blank=True, default='')
# Validator at form: RegexValidator(r'^\\+?[1-9]\\d{1,14}$').
# If lookups are common: unique=True or models.Index(fields=['phone']).`,
    explanation:
      "CharField(16) covers '+' + 15 digits. Empty string by convention; validators at the form layer.",
    productionImprovement:
      "Strip whitespace/dashes at save() so '+1 (555) 123-4567' and '+15551234567' don't both exist as distinct numbers.",
  },
  {
    id: "ex-fields-7",
    moduleSlug: "django-fields",
    difficulty: "Intermediate",
    title: "JSONField — when, and when not",
    problem:
      "A teammate wants 'preferences' as JSONField on User. Defend or push back.",
    hints: [
      "What queries hit those keys?",
      "Schema evolution.",
      "Indexing JSON keys is costly.",
    ],
    solution:
      "Push back IF preferences contain keys you'll filter/group by — model those as columns. Accept IF preferences are opaque blobs the app never queries inside. Compromise: hot keys as columns, the rest as JSONField.",
    explanation:
      "JSONField is great for flexibility, bad for indexing and integrity. Decide based on access pattern.",
    productionImprovement:
      "If you do query JSON keys, add a GIN index with jsonb_path_ops. Better yet: promote hot keys to real columns over time.",
  },
  {
    id: "ex-fields-8",
    moduleSlug: "django-fields",
    difficulty: "Intermediate",
    title: "Date vs DateTime — pick the right type for each",
    problem:
      "Choose the right field for: (a) birthday, (b) paid_at, (c) shift_starts_at, (d) day_summary.",
    hints: [
      "Does time-of-day matter?",
      "Does timezone matter?",
      "Does the natural unit equal a day?",
    ],
    solution:
      "(a) DateField (timezones irrelevant for a birthday); (b) DateTimeField + USE_TZ=True (an instant); (c) DateTimeField (specific moment); (d) DateField (natural unit is a calendar day).",
    explanation:
      "Pick the precision that matches the business concept, not the most precise.",
    productionImprovement:
      "USE_TZ=True with TIME_ZONE='UTC'. Display in the user's local TZ; never store local times.",
  },
  {
    id: "ex-fields-9",
    moduleSlug: "django-fields",
    difficulty: "Advanced",
    title: "Migrate FloatField money to DecimalField (5M rows, rounding policy)",
    problem:
      "Order.total is FloatField on a 5M-row table. Migrate to DecimalField(14,2) without losing precision.",
    hints: [
      "Expand → backfill → contract.",
      "Decide a rounding rule.",
      "Reconcile sums before & after.",
    ],
    solution:
      "1) Add total_dec = DecimalField(14,2, null=True). 2) Backfill in batches: ROUND(total::numeric, 2). 3) Compare SUM(total) vs SUM(total_dec) within tolerance. 4) App writes both columns (dual-write). 5) Switch reads to total_dec. 6) Drop total. 7) Rename total_dec → total.",
    explanation:
      "Money migrations require a documented rounding policy and a reconciliation check.",
    productionImprovement:
      "Use banker's rounding (ROUND_HALF_EVEN) as the accounting default; document the choice in CHANGELOG.",
  },
  {
    id: "ex-fields-10",
    moduleSlug: "django-fields",
    difficulty: "Advanced",
    title: "Multi-currency price with FX snapshots",
    problem:
      "Products are sold in multiple currencies. Design for FX conversion and reporting.",
    hints: [
      "Money is (amount, currency).",
      "Single 'price_usd' breaks for non-USD sellers.",
      "FX rates change; snapshots matter.",
    ],
    solution: `class Product(models.Model):
    list_price_amount   = models.DecimalField(max_digits=14, decimal_places=2)
    list_price_currency = models.CharField(max_length=3)
    class Meta:
        constraints = [models.CheckConstraint(check=models.Q(list_price_amount__gte=0), name='list_price_nonneg')]

class OrderItem(models.Model):
    order   = models.ForeignKey('Order', on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    unit_price_amount   = models.DecimalField(max_digits=14, decimal_places=2)
    unit_price_currency = models.CharField(max_length=3)
    fx_rate_to_order    = models.DecimalField(max_digits=18, decimal_places=8)
    unit_price_order_currency = models.DecimalField(max_digits=14, decimal_places=2)`,
    explanation:
      "Always store (amount, currency) as a pair. Snapshot the FX rate so reports can be audited.",
    productionImprovement:
      "Maintain ExchangeRate(currency_from, currency_to, day, rate); never query a live API at report time.",
  },

  // ---- Relationships (extra) ----
  {
    id: "ex-rel-6",
    moduleSlug: "relationships",
    difficulty: "Intermediate",
    title: "Five hot reverse queries on a User-centric graph",
    problem:
      "User has orders, comments, reviews, sessions, posts. List the 5 hot reverse queries and the indexes that support each.",
    hints: [
      "Each reverse query needs an index on FK + sort column.",
      "related_name affects ergonomics, not performance.",
    ],
    solution:
      "(1) user.orders.order_by('-placed_at')[:N] → Index(['customer','-placed_at']). (2) user.comments.filter(post=...) → Index(['author','post']) or with -created_at. (3) user.reviews.order_by('-rating') → Index(['author','-rating']). (4) user.sessions.filter(active=True) → partial index. (5) user.posts.filter(status='published') → Index(['author','status','-published_at']) or partial.",
    explanation:
      "Every reverse-traversal pattern is a query you must support with an index. List them up front.",
    productionImprovement:
      "Name related_names so reverse traversal reads naturally: user.orders, user.published_posts.",
  },
  {
    id: "ex-rel-7",
    moduleSlug: "relationships",
    difficulty: "Intermediate",
    title: "'last_message' shortcut on Conversation",
    problem:
      "Conversation has many Messages. Hot query: list conversations ordered by last message. Avoid N+1.",
    hints: [
      "Subquery + OuterRef.",
      "Or denormalize 'last_message_at' on Conversation.",
      "Compare read amplification vs write amplification.",
    ],
    solution: `# Option A — Subquery
latest = Message.objects.filter(conversation=OuterRef('pk')).order_by('-created_at')
qs = Conversation.objects.annotate(
    last_at=Subquery(latest.values('created_at')[:1]),
    last_body=Subquery(latest.values('body')[:1]),
).order_by(F('last_at').desc(nulls_last=True))

# Option B — Denormalize for very hot pages
class Conversation(models.Model):
    last_message_at = models.DateTimeField(null=True, blank=True, db_index=True)
    last_message_body_snippet = models.CharField(max_length=140, blank=True)`,
    explanation:
      "Subqueries are fine to a few thousand rows; denormalize for 100k+ active conversations.",
    productionImprovement:
      "If denormalized, reconcile nightly: MAX(message.created_at) per conversation_id.",
  },
  {
    id: "ex-rel-8",
    moduleSlug: "relationships",
    difficulty: "Advanced",
    title: "Migrate implicit M2M to through model (50M join rows)",
    problem:
      "Post.tags = ManyToManyField(Tag) has 50M join rows. Add 'added_by' and 'added_at' without moving data.",
    hints: [
      "Map a Django model to the EXISTING implicit join table via db_table.",
      "Add new columns nullable; dual-write; tighten later.",
    ],
    solution:
      "Define PostTag with class Meta: db_table = 'app_post_tags'. Add through=PostTag on the M2M — Django won't recreate the table. Add nullable columns; dual-write from app; backfill (added_at=post.created_at; added_by=author); tighten NOT NULLs.",
    explanation:
      "Reusing the implicit join table by setting db_table avoids moving 50M rows.",
    productionImprovement:
      "Take a backup snapshot before the migration; have a rollback that drops the new columns.",
  },
  {
    id: "ex-rel-9",
    moduleSlug: "relationships",
    difficulty: "Advanced",
    title: "Prevent cycles in a self-FK parent",
    problem:
      "Comment.parent → Comment (self FK) allows trees, but A→B→A would be a cycle. Prevent it.",
    hints: [
      "App-level walk-up.",
      "DB trigger walking the chain.",
      "Materialized path with LTREE (Postgres).",
    ],
    solution:
      "(a) On save, walk up the parent chain in Python; reject if you reach self. (b) Track 'depth' int; reject if > N. (c) Postgres LTREE 'path' column; require new path STARTS WITH parent path — fast cycle prevention.",
    explanation:
      "Trees don't fit relational DBs naturally. Pick one strategy and enforce it everywhere.",
    productionImprovement:
      "For most blog/comment systems, a max depth of 5 is enough. Anything deeper needs LTREE.",
  },
  {
    id: "ex-rel-10",
    moduleSlug: "relationships",
    difficulty: "Advanced",
    title: "Reaction feature — polymorphic vs per-target",
    problem:
      "Users react with emojis to Posts, Comments, and Photos. Pick: (A) polymorphic Reaction, (B) per-target tables, (C) separate Reaction table per target.",
    hints: [
      "How often do you query reactions across types?",
      "FK integrity.",
      "Future-proofing for new types.",
    ],
    solution:
      "Per-target reaction tables (PostReaction, CommentReaction, PhotoReaction) when types are stable. Each has UNIQUE(target, user), clean FK CASCADE, and tight indexes. Use generic only if new target types appear monthly AND you can accept integrity loss.",
    explanation:
      "Polymorphism is appealing but costs DB integrity. Pay that cost only when polymorphism is your primary design axis.",
    productionImprovement:
      "Add a 'top reactions' materialized view per target if reactions reads dominate writes.",
  },

  // ---- on_delete (extra) ----
  {
    id: "ex-ondel-6",
    moduleSlug: "on-delete",
    difficulty: "Intermediate",
    title: "Product references in OrderItem — defend your on_delete",
    problem:
      "OrderItem.product references Product. Pick on_delete; explain production consequences.",
    hints: [
      "Historical orders mustn't change.",
      "Hard-deleting a product breaks reports.",
      "Soft-archive instead.",
    ],
    solution:
      "PROTECT. Never hard-delete a product — set status='archived'. PROTECT catches bad attempts in CI/tests. OrderItem.unit_price_snapshot preserves the price; the FK is still useful for display joins.",
    explanation:
      "Products are referenced by financial history. Hard-delete = data corruption.",
    productionImprovement:
      "Lint Product.objects.delete() out of the codebase; document the soft-archive flow in the product runbook.",
  },
  {
    id: "ex-ondel-7",
    moduleSlug: "on-delete",
    difficulty: "Advanced",
    title: "GDPR right-to-erasure across mixed on_delete strategies",
    problem:
      "A user requests deletion. They have Orders (PROTECT), Comments (SET_NULL), Reviews (SET_NULL), Sessions (CASCADE). Implement the erasure.",
    hints: [
      "Anonymize where you cannot delete.",
      "Cascade what's truly owned.",
      "Audit log the action.",
    ],
    solution:
      "transaction.atomic(): (1) NULL out personal columns on User (placeholder email, clear name, is_active=False). (2) Comments/Reviews already SET_NULL on author. (3) Sessions cascade. (4) Write AuditLog. (5) Notify via on_commit. Keep the User row (PROTECT'd by Orders) but stripped of PII.",
    explanation:
      "Right-to-erasure rarely means literal row deletion; it means severing identifying data while preserving financial / audit obligations.",
    productionImprovement:
      "Centralize in erase_user(user, reason) so it's testable and auditable.",
  },
  {
    id: "ex-ondel-8",
    moduleSlug: "on-delete",
    difficulty: "Advanced",
    title: "Diagnose 'cannot delete' caused by deep PROTECT chains",
    problem:
      "Tests fail with ProtectedError when deleting a test Customer. Map the chain that blocks the delete.",
    hints: [
      "Walk every reverse FK with PROTECT.",
      "Test fixtures often create dependent rows you forgot.",
      "Use factories that clean up.",
    ],
    solution:
      "Use Customer._meta.get_fields() to enumerate reverse FKs. Common chain: Customer → Order (PROTECT) → Payment (PROTECT). Either delete in reverse order in test cleanup, soft-delete instead, or use CASCADE on truly-owned children.",
    explanation:
      "ProtectedError is your safety net working correctly. Treat it as a design signal.",
    productionImprovement:
      "Add a safe_delete service that knows cascade order, plus a tests-only hard-delete utility.",
  },
  {
    id: "ex-ondel-9",
    moduleSlug: "on-delete",
    difficulty: "Advanced",
    title: "Swap CASCADE → SET_NULL on 200M-row child table without downtime",
    problem:
      "Article.author is FK(User, CASCADE). Change to SET_NULL.",
    hints: [
      "Postgres ALTER TABLE on 200M rows is dangerous.",
      "NOT VALID + VALIDATE pattern.",
      "Stage column-NULL allowance first.",
    ],
    solution:
      "1) Make author nullable in Django (null=True) — Postgres ALLOW NULL doesn't rewrite rows. 2) Drop the FK constraint and recreate with ON DELETE SET NULL using ALTER TABLE ... ADD CONSTRAINT ... NOT VALID. 3) Run VALIDATE CONSTRAINT in a separate transaction — no full scan, no long lock.",
    explanation:
      "NOT VALID + VALIDATE is the standard pattern for FK changes on large tables.",
    productionImprovement:
      "Run DDL during low-traffic windows; prepare a rollback that swaps the constraint back.",
  },
  {
    id: "ex-ondel-10",
    moduleSlug: "on-delete",
    difficulty: "Advanced",
    title: "Archive vs destroy semantics with a single on_delete",
    problem:
      "A Workspace can be 'archived' (preserve, hide) or 'destroyed' (remove). on_delete has one value. How do you express both?",
    hints: [
      "PROTECT + soft-delete archive.",
      "Hard-delete via a service that handles deps.",
    ],
    solution:
      "Use PROTECT. Build two services: archive_workspace(ws) sets ws.archived_at and updates child managers to hide. destroy_workspace(ws) walks deps in order (artifacts → audit → ws), often after an archive window.",
    explanation:
      "on_delete is a single answer; richer business semantics belong in services.",
    productionImprovement:
      "destroy_workspace requires a recent archive AND a confirmation token; logs the full plan to AuditLog before executing.",
  },

  // ---- Normalization (extra) ----
  {
    id: "ex-norm-6",
    moduleSlug: "normalization",
    difficulty: "Intermediate",
    title: "Refactor a 100-column 'wide events' table",
    problem:
      "Marketing dumped 100 columns of metadata onto an Event table. Sketch the normalized split.",
    hints: [
      "Identify clusters (campaign, device, user).",
      "Extract dimensions; keep facts narrow.",
      "Star-schema thinking applies even in OLTP.",
    ],
    solution:
      "Extract Campaign(name, channel, created_at), Device(user_agent, os, browser), User as is. Event references campaign_id, device_id, user_id and stores narrow facts (timestamp, type, value). Reports join in O(1) per dimension.",
    explanation:
      "Wide tables look convenient but kill writes, blow up storage, and make reports brittle.",
    productionImprovement:
      "Where a denormalized 'event_with_dims' view helps reports, build it as a materialized view refreshed nightly.",
  },
  {
    id: "ex-norm-7",
    moduleSlug: "normalization",
    difficulty: "Advanced",
    title: "Rollup: monthly revenue per product",
    problem:
      "Reporting page needs monthly revenue per product, fast. Live aggregation is too slow. Design the rollup.",
    hints: [
      "Key by (product_id, month).",
      "Upsert from OrderItem changes.",
      "Index for the read patterns.",
    ],
    solution: `class ProductMonthlyRevenue(models.Model):
    product = models.ForeignKey('Product', on_delete=models.CASCADE, related_name='monthly_revenue')
    month   = models.DateField()
    revenue = models.DecimalField(max_digits=16, decimal_places=2)
    units_sold = models.PositiveIntegerField(default=0)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['product','month'], name='uniq_product_month')]
        indexes = [models.Index(fields=['month','-revenue'])]`,
    explanation:
      "Upsert this table from OrderItem.create transactions (or via nightly ETL). Reads become instant.",
    productionImprovement:
      "Weekly recompute: SELECT product_id, date_trunc('month', placed_at), SUM(...) — reconcile drift.",
  },
  {
    id: "ex-norm-8",
    moduleSlug: "normalization",
    difficulty: "Advanced",
    title: "EAV vs columns vs JSON — pick the right shape",
    problem:
      "A Product has variable attributes (size, color, material). Compare three options.",
    hints: [
      "EAV (attribute_name, attribute_value).",
      "Per-attribute columns.",
      "JSONField.",
    ],
    solution:
      "(a) Per-column wins for stable attributes the app queries. (b) JSONField wins for opaque, rarely-queried attributes. (c) EAV is almost always a trap — loses types, breaks query planners. Hybrid: stable hot attributes as columns, long-tail in JSONField.",
    explanation:
      "EAV is the classic 'flexible' design that bites teams 6 months in.",
    productionImprovement:
      "Periodically promote frequently-accessed JSON keys to real columns.",
  },
  {
    id: "ex-norm-9",
    moduleSlug: "normalization",
    difficulty: "Advanced",
    title: "Slowly-changing dimensions (SCD2) for Customer",
    problem:
      "Marketing wants 'customer attributes as they were at the time of each order' so segment changes don't rewrite history.",
    hints: [
      "Version rows with valid_from / valid_to.",
      "Orders reference the version.",
      "UNIQUE only the current version.",
    ],
    solution: `class CustomerVersion(models.Model):
    customer    = models.ForeignKey('Customer', on_delete=models.CASCADE, related_name='versions')
    segment     = models.CharField(max_length=40)
    plan        = models.CharField(max_length=40)
    valid_from  = models.DateTimeField()
    valid_to    = models.DateTimeField(null=True, blank=True)
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['customer'], condition=models.Q(valid_to__isnull=True),
                                    name='one_current_version_per_customer'),
        ]
        indexes = [models.Index(fields=['customer','-valid_from'])]

class Order(models.Model):
    customer = models.ForeignKey('Customer', on_delete=models.PROTECT)
    customer_version_at_purchase = models.ForeignKey(CustomerVersion, on_delete=models.PROTECT)
    placed_at = models.DateTimeField()`,
    explanation:
      "End the current version (set valid_to) and create a new one when attributes change. Orders point to the version they were placed under.",
    productionImprovement:
      "Make version-creation atomic with attribute changes via transaction.atomic(); never have two 'current' versions.",
  },
  {
    id: "ex-norm-10",
    moduleSlug: "normalization",
    difficulty: "Advanced",
    title: "Reconcile job for denormalized counter",
    problem:
      "post.comment_count is denormalized. Write the daily reconcile job that detects drift.",
    hints: [
      "SELECT post_id, COUNT(*) FROM comment GROUP BY post_id.",
      "Compare to post.comment_count.",
      "Update wrong rows; alert above threshold.",
    ],
    solution: `from django.db.models import Count
def reconcile_comment_counts():
    real = dict(Comment.objects.values('post_id').annotate(c=Count('id')).values_list('post_id','c'))
    drift = []
    for post in Post.objects.only('id','comment_count').iterator(chunk_size=5000):
        actual = real.get(post.id, 0)
        if post.comment_count != actual:
            drift.append((post.id, post.comment_count, actual))
            Post.objects.filter(pk=post.id).update(comment_count=actual)
    if len(drift) > 1000:
        alert('comment_count drift exceeds threshold', drift[:50])`,
    explanation:
      "Drift is expected; surprise drift is a bug. Reconcile + alert keeps you honest.",
    productionImprovement:
      "Persist diffs to a 'drift_audit' table for investigation; throttle to avoid replication lag.",
  },

  // ---- Constraints (extra) ----
  {
    id: "ex-con-6",
    moduleSlug: "constraints",
    difficulty: "Intermediate",
    title: "'At least one of email/phone' invariant",
    problem:
      "On Contact: email OR phone must be filled. Encode at the DB level.",
    hints: [
      "CheckConstraint with OR.",
      "F + Q operators.",
      "Treat NULL and '' as 'absent'.",
    ],
    solution: `class Contact(models.Model):
    email = models.EmailField(blank=True, default='')
    phone = models.CharField(max_length=20, blank=True, default='')
    class Meta:
        constraints = [
            models.CheckConstraint(
                check=~models.Q(email='') | ~models.Q(phone=''),
                name='contact_email_or_phone',
            ),
        ]`,
    explanation:
      "Negate the empty cases and OR them. The DB rejects rows with neither value.",
    productionImprovement:
      "Document the 'blank means absent' convention so future devs don't accidentally add null=True.",
  },
  {
    id: "ex-con-7",
    moduleSlug: "constraints",
    difficulty: "Advanced",
    title: "Prevent overlapping date ranges per room (Postgres)",
    problem:
      "Room bookings must not overlap for the same room. Encode at the DB level.",
    hints: [
      "EXCLUDE constraint with GIST.",
      "models.ExclusionConstraint.",
      "DateTimeRangeField or tstzrange().",
    ],
    solution: `from django.contrib.postgres.constraints import ExclusionConstraint
from django.contrib.postgres.fields import DateTimeRangeField

class Booking(models.Model):
    room = models.ForeignKey('Room', on_delete=models.PROTECT)
    period = DateTimeRangeField()
    class Meta:
        constraints = [
            ExclusionConstraint(
                name='no_room_overlap',
                expressions=[('room', '='), ('period', '&&')],
            ),
        ]`,
    explanation:
      "GIST exclusion constraints reject overlapping ranges per resource.",
    productionImprovement:
      "Pair with CheckConstraint(lower(period) < upper(period)) to reject zero-length bookings.",
  },
  {
    id: "ex-con-8",
    moduleSlug: "constraints",
    difficulty: "Advanced",
    title: "'Sum of children ≤ parent quota' at the DB",
    problem:
      "Event has quota=100 attendees. Tickets count toward quota. Prevent overselling at the DB.",
    hints: [
      "Cross-row aggregate can't be a CHECK directly.",
      "Counter column + CheckConstraint + conditional UPDATE.",
    ],
    solution: `class Event(models.Model):
    quota = models.PositiveIntegerField()
    sold_count = models.PositiveIntegerField(default=0)
    class Meta:
        constraints = [
            models.CheckConstraint(check=models.Q(sold_count__lte=models.F('quota')), name='not_oversold'),
        ]

# Atomic decrement:
affected = Event.objects.filter(pk=event_id, sold_count__lt=F('quota')).update(sold_count=F('sold_count') + 1)
if affected == 0:
    raise SoldOut()
Ticket.objects.create(event_id=event_id, buyer=user)`,
    explanation:
      "Counter + conditional UPDATE is the standard pattern for cross-row invariants.",
    productionImprovement:
      "Reconcile sold_count to COUNT(tickets) nightly.",
  },
  {
    id: "ex-con-9",
    moduleSlug: "constraints",
    difficulty: "Advanced",
    title: "Add CheckConstraint to a 10M-row populated table",
    problem:
      "Add CheckConstraint(price >= 0) to Product (10M rows). Some existing rows might violate it.",
    hints: [
      "Find violators first.",
      "Fix the data.",
      "Use NOT VALID + VALIDATE for non-blocking.",
    ],
    solution:
      "1) SELECT id, price FROM product WHERE price < 0. 2) Fix them (set to 0 or invalid status). 3) Add constraint as NOT VALID (no scan, enforced from now on). 4) Separate migration: VALIDATE CONSTRAINT (no lock, scans).",
    explanation:
      "NOT VALID + VALIDATE keeps locks short.",
    productionImprovement:
      "Log fixes via a data migration so you have an audit trail.",
  },
  {
    id: "ex-con-10",
    moduleSlug: "constraints",
    difficulty: "Advanced",
    title: "Use DEFERRABLE constraints for safe row swaps",
    problem:
      "Two Tasks must swap their UNIQUE 'position' value. The UPDATE breaks UNIQUE momentarily.",
    hints: [
      "Postgres DEFERRABLE constraint.",
      "Or temp-negative-value trick.",
    ],
    solution:
      "Option A (Postgres): declare UNIQUE as DEFERRABLE INITIALLY DEFERRED; within transaction.atomic() perform both UPDATEs; constraint check happens at COMMIT. Option B (portable): UPDATE row1 to -1, UPDATE row2 to its target, UPDATE row1 to its target.",
    explanation:
      "Deferrable constraints are an underused Postgres superpower for multi-row swaps.",
    productionImprovement:
      "Document which constraints are deferrable; mismatched expectations cause subtle bugs.",
  },

  // ---- Indexing (extra) ----
  {
    id: "ex-idx-6",
    moduleSlug: "indexing",
    difficulty: "Intermediate",
    title: "Read EXPLAIN ANALYZE and find the slow part",
    problem:
      "EXPLAIN ANALYZE shows 'Seq Scan on order (cost=0..150000 rows=5000000)' on a query filtered by customer_id. What's wrong, how do you fix it?",
    hints: [
      "Seq Scan = full table scan.",
      "Predicate may have no matching index.",
      "Or stats are stale (need ANALYZE).",
    ],
    solution:
      "Add Index(['customer','-placed_at']) if you also sort by placed_at. If an index exists but isn't used: (a) check LOWER()/casts that break index use; (b) run ANALYZE to refresh stats; (c) check type mismatches.",
    explanation:
      "Seq Scan is fine on small tables; deadly on big ones. Investigate why the planner picked it.",
    productionImprovement:
      "Make ANALYZE part of your migration runbook; stale stats cause surprising Seq Scans after big data loads.",
  },
  {
    id: "ex-idx-7",
    moduleSlug: "indexing",
    difficulty: "Advanced",
    title: "Covering (INCLUDE) index for a hot summary endpoint",
    problem:
      "GET /orders?customer=X returns id, total, placed_at — hottest read endpoint. Reduce table fetches.",
    hints: [
      "Postgres INCLUDE adds non-key cols to leaf nodes.",
      "Enables 'index-only scan'.",
      "Bigger index size = tradeoff.",
    ],
    solution: `models.Index(
    fields=['customer','-placed_at'],
    include=['total'],
    name='order_customer_time_covering',
)`,
    explanation:
      "Index-only scans skip the heap entirely if every selected column is in the index.",
    productionImprovement:
      "Measure size growth; drop if write amplification outweighs read gain.",
  },
  {
    id: "ex-idx-8",
    moduleSlug: "indexing",
    difficulty: "Advanced",
    title: "Pick between two competing composite indexes",
    problem:
      "Two hot queries: Q1 WHERE customer=X ORDER BY placed_at DESC; Q2 WHERE status='paid' ORDER BY placed_at DESC. Two indexes or one?",
    hints: [
      "Indexes aren't free.",
      "Look at frequency.",
      "Partial indexes can combine signals.",
    ],
    solution:
      "Two indexes if both queries are hot and slice disjoint data. If status='paid' is rare, a partial index on (placed_at DESC) WHERE status='paid' is small and cheap. If customer queries dominate, only (customer, -placed_at) — let the rarer query Seq Scan.",
    explanation:
      "Indexing is a portfolio decision; each costs writes, memory, and backups.",
    productionImprovement:
      "Inspect pg_stat_user_indexes monthly; drop indexes with zero scans over 30 days.",
  },
  {
    id: "ex-idx-9",
    moduleSlug: "indexing",
    difficulty: "Advanced",
    title: "Trigram / GIN index for partial-string search",
    problem:
      "Users search Products by 'LIKE %widget%'. B-tree doesn't help. Solve.",
    hints: [
      "pg_trgm extension.",
      "GIN index with gin_trgm_ops.",
      "Or full-text search.",
    ],
    solution: `-- In a migration:
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX product_name_trgm ON product USING gin (name gin_trgm_ops);
-- Now: Product.objects.filter(name__icontains='widget') uses GIN.`,
    explanation:
      "GIN + pg_trgm turns substring search from O(N) to near O(log N).",
    productionImprovement:
      "Require >=3 chars in user input to avoid scanning the GIN for tiny queries.",
  },
  {
    id: "ex-idx-10",
    moduleSlug: "indexing",
    difficulty: "Advanced",
    title: "BRIN index for an append-only time-series table",
    problem:
      "Events table is append-only and time-ordered. B-tree on occurred_at is large. Optimize storage.",
    hints: [
      "BRIN = block range index.",
      "Much smaller than B-tree.",
      "Best when data is naturally sorted on insert.",
    ],
    solution: `CREATE INDEX events_occurred_at_brin ON events USING brin (occurred_at);`,
    explanation:
      "BRIN stores one range per block group — tiny on disk, ideal when column correlates with insert order.",
    productionImprovement:
      "EXPLAIN ANALYZE before/after; swap back to B-tree if the planner ignores BRIN for your queries.",
  },

  // ---- Query Performance (extra) ----
  {
    id: "ex-qp-6",
    moduleSlug: "query-performance",
    difficulty: "Intermediate",
    title: ".count() vs .exists()",
    problem:
      "Code: `if qs.count() > 0:`. Make it cheap.",
    hints: [
      ".exists() short-circuits at the first match.",
      ".count() scans all matching rows.",
    ],
    solution: `if qs.exists():  # SELECT 1 ... LIMIT 1`,
    explanation:
      "Counting is wasteful when you only need 'is there anything'.",
    productionImprovement:
      "Lint pattern: 'if X.count() > 0' → '.exists()' candidate.",
  },
  {
    id: "ex-qp-7",
    moduleSlug: "query-performance",
    difficulty: "Advanced",
    title: "Bulk update 5M rows without locking the table",
    problem:
      "Set archived_at=NOW() on 5M old orders. A single UPDATE locks the table for the whole duration.",
    hints: [
      "Batch by PK ranges.",
      "Commit between batches.",
      "Throttle to keep replication healthy.",
    ],
    solution: `batch_size = 10_000
last_id = 0
while True:
    with transaction.atomic():
        ids = list(Order.objects.filter(id__gt=last_id, status='old')
                          .order_by('id').values_list('id', flat=True)[:batch_size])
        if not ids: break
        Order.objects.filter(id__in=ids).update(archived_at=Now())
        last_id = ids[-1]
    time.sleep(0.05)`,
    explanation:
      "Smaller transactions, shorter locks. PK-range batching avoids OFFSET cost.",
    productionImprovement:
      "Persist last_id to a state row so the script is resumable across restarts.",
  },
  {
    id: "ex-qp-8",
    moduleSlug: "query-performance",
    difficulty: "Advanced",
    title: "Window function — top-N per group",
    problem:
      "For each Customer, find their top-3 highest orders.",
    hints: [
      "ROW_NUMBER() OVER PARTITION BY.",
      "LATERAL JOIN alternative.",
      "Avoid loading into Python.",
    ],
    solution: `from django.db.models import Window, F
from django.db.models.functions import RowNumber

qs = Order.objects.annotate(
    rank=Window(
        expression=RowNumber(),
        partition_by=[F('customer_id')],
        order_by=F('total').desc(),
    )
).filter(rank__lte=3)`,
    explanation:
      "Window functions compute ranks across rows in a single SQL statement.",
    productionImprovement:
      "On very large tables, a LATERAL JOIN with LIMIT 3 per customer can outperform a window over the full set.",
  },
  {
    id: "ex-qp-9",
    moduleSlug: "query-performance",
    difficulty: "Advanced",
    title: "Profile a slow endpoint in production",
    problem:
      "An endpoint times out occasionally. You can't run debug-toolbar in prod. Find the slow query.",
    hints: [
      "pg_stat_statements.",
      "APM (Datadog/Sentry).",
      "Log queries above a threshold.",
    ],
    solution:
      "Enable pg_stat_statements; query top-N by mean_exec_time. Enable Django LOGGING for 'django.db.backends' (slow-query logger). APM gives per-request waterfalls. Cross-reference repeated offenders.",
    explanation:
      "Pin down the slow query; only then propose an index or refactor.",
    productionImprovement:
      "CI rule: PRs adding new queries to hot endpoints must include EXPLAIN output in the description.",
  },
  {
    id: "ex-qp-10",
    moduleSlug: "query-performance",
    difficulty: "Advanced",
    title: "Multi-column cursor pagination",
    problem:
      "Sort posts by (priority DESC, created_at DESC, id DESC). Build cursor pagination.",
    hints: [
      "Compare tuples lexicographically.",
      "Composite index matches sort order.",
      "Sign cursor token to prevent tampering.",
    ],
    solution: `qs = Post.objects.order_by('-priority','-created_at','-id')
if cursor:
    p, t, i = cursor['p'], cursor['t'], cursor['i']
    qs = qs.filter(
        Q(priority__lt=p) |
        Q(priority=p, created_at__lt=t) |
        Q(priority=p, created_at=t, id__lt=i)
    )
page = list(qs[:50])

# Index:
models.Index(fields=['-priority','-created_at','-id'], name='post_pri_time_id_idx')`,
    explanation:
      "Tuple comparison generalizes to N columns. Index in the same direction so the planner walks leaf nodes.",
    productionImprovement:
      "Sign the cursor token (HMAC) so clients can't forge boundary positions.",
  },

  // ---- Transactions (extra) ----
  {
    id: "ex-tx-6",
    moduleSlug: "transactions",
    difficulty: "Intermediate",
    title: "Savepoints inside atomic()",
    problem:
      "Inside a transaction you want to try an INSERT that might fail (UNIQUE conflict) and continue if it does.",
    hints: [
      "Nested transaction.atomic() = savepoint.",
      "Catch IntegrityError around the inner block.",
    ],
    solution: `with transaction.atomic():  # outer
    try:
        with transaction.atomic():  # savepoint
            Tag.objects.create(name=name)
    except IntegrityError:
        pass  # tag already exists; outer continues`,
    explanation:
      "Nested atomic blocks become savepoints — inner failures roll back only the savepoint.",
    productionImprovement:
      "Prefer get_or_create() where possible; savepoints add overhead.",
  },
  {
    id: "ex-tx-7",
    moduleSlug: "transactions",
    difficulty: "Advanced",
    title: "Detect and recover from a deadlock",
    problem:
      "Two transfers run concurrently and deadlock. How does your code recover?",
    hints: [
      "Postgres aborts one transaction.",
      "Retry with backoff.",
      "Lock rows in a deterministic order.",
    ],
    solution: `from django.db import OperationalError
import time, random

def transfer_with_retry(from_id, to_id, amount, attempts=3):
    a, b = sorted([from_id, to_id])  # deterministic order
    for n in range(attempts):
        try:
            with transaction.atomic():
                Account.objects.select_for_update().filter(pk__in=[a,b])
                # ... do transfer ...
            return
        except OperationalError:
            time.sleep((2 ** n) * 0.1 + random.random() * 0.1)
    raise`,
    explanation:
      "Lock-order discipline + retry-with-backoff is the standard pattern.",
    productionImprovement:
      "Log every retry with row ids; recurring deadlocks point to a deeper concurrency issue.",
  },
  {
    id: "ex-tx-8",
    moduleSlug: "transactions",
    difficulty: "Advanced",
    title: "Outbox pattern — guarantee 'create row + publish event' atomicity",
    problem:
      "Creating an Order should publish an event. If the broker is down, the event is lost. Fix it.",
    hints: [
      "Store the event in a DB outbox table inside the SAME transaction.",
      "Worker drains the outbox and publishes.",
      "Mark published only after broker ack.",
    ],
    solution: `class Outbox(models.Model):
    topic = models.CharField(max_length=80)
    payload = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    published_at = models.DateTimeField(null=True, blank=True)

with transaction.atomic():
    order = Order.objects.create(...)
    Outbox.objects.create(topic='order.created', payload={'order_id': order.id})

def drain_outbox():
    for row in Outbox.objects.filter(published_at__isnull=True).order_by('id')[:100]:
        broker.publish(row.topic, row.payload)
        Outbox.objects.filter(pk=row.pk).update(published_at=timezone.now())`,
    explanation:
      "If the broker is down, the worker retries forever; the user-visible write succeeds. No event lost.",
    productionImprovement:
      "Add last_error + retry_count + dead-letter for poison messages.",
  },
  {
    id: "ex-tx-9",
    moduleSlug: "transactions",
    difficulty: "Advanced",
    title: "Isolation level for a money transfer",
    problem:
      "Postgres defaults to READ COMMITTED. Is that enough for transfers? Argue for/against SERIALIZABLE.",
    hints: [
      "READ COMMITTED + atomic UPDATE is usually enough.",
      "SERIALIZABLE catches phantom reads but retries.",
      "Cost: serialization_failure (40001).",
    ],
    solution:
      "READ COMMITTED + atomic conditional UPDATE (WHERE balance >= amount) is sufficient and avoids SERIALIZABLE retry storms. SERIALIZABLE matters when transactions read multiple rows AND write based on aggregates (e.g., 'no more than 10 transfers/day').",
    explanation:
      "Match isolation to the invariants you must defend, not to maximum strictness by default.",
    productionImprovement:
      "Wrap SERIALIZABLE transactions in a retry-with-backoff helper.",
  },
  {
    id: "ex-tx-10",
    moduleSlug: "transactions",
    difficulty: "Advanced",
    title: "ATOMIC_REQUESTS vs explicit atomic()",
    problem:
      "settings.DATABASES['default']['ATOMIC_REQUESTS'] = True wraps every request in a transaction. Defend or push back.",
    hints: [
      "Implicit safety vs explicit control.",
      "Long open transactions hurt vacuum and locks.",
    ],
    solution:
      "ATOMIC_REQUESTS is fine for small/medium apps wanting safety by default. For larger apps prefer explicit transaction.atomic() at the service layer. Long-running read-only endpoints shouldn't be in a transaction at all.",
    explanation:
      "Implicit transactions are great until your endpoint does 30 seconds of work — then locks stay held too long.",
    productionImprovement:
      "If you use ATOMIC_REQUESTS, set statement_timeout to bound transaction lifetime.",
  },

  // ---- Production Design (extra) ----
  {
    id: "ex-prod-6",
    moduleSlug: "production-design",
    difficulty: "Advanced",
    title: "Partition the AuditLog table by month",
    problem:
      "AuditLog grows 200M rows/year. Partition by month for fast 'recent N events' and easy archival.",
    hints: [
      "Postgres PARTITION BY RANGE (occurred_at).",
      "Pre-create future partitions.",
      "Detach old partitions for archival.",
    ],
    solution: `-- SQL migration:
CREATE TABLE audit_log (
  id BIGSERIAL,
  tenant_id BIGINT NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL,
  ...
) PARTITION BY RANGE (occurred_at);
CREATE TABLE audit_log_2026_05 PARTITION OF audit_log
  FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');
CREATE TABLE audit_log_default PARTITION OF audit_log DEFAULT;`,
    explanation:
      "Queries routed to the right partition; detach + archive in O(1).",
    productionImprovement:
      "Automate partition creation/dropping via pg_partman or a cron command. Alert if default partition grows.",
  },
  {
    id: "ex-prod-7",
    moduleSlug: "production-design",
    difficulty: "Advanced",
    title: "Soft-delete-aware UNIQUE constraint",
    problem:
      "Project(team, slug) UNIQUE conflicts when soft-deleted projects exist with reused slugs.",
    hints: [
      "Partial UNIQUE excluding deleted rows.",
      "deleted_at IS NULL in the condition.",
    ],
    solution: `class Meta:
    constraints = [
        models.UniqueConstraint(
            fields=['team','slug'],
            condition=models.Q(deleted_at__isnull=True),
            name='uniq_active_project_slug',
        ),
    ]`,
    explanation:
      "Active rows are unique; historical rows can keep their old slug.",
    productionImprovement:
      "Audit historical slug collisions before the migration.",
  },
  {
    id: "ex-prod-8",
    moduleSlug: "production-design",
    difficulty: "Advanced",
    title: "Feature flags with tenant + user overrides",
    problem:
      "Globally 'new_ui' is OFF. Some tenants opt in. Some users in those tenants opt back out. Design.",
    hints: [
      "Three layers: global, tenant, user.",
      "Resolve precedence in code.",
      "Cache reads.",
    ],
    solution: `class Feature(models.Model):
    key = models.CharField(max_length=40, unique=True)
    default_enabled = models.BooleanField(default=False)

class FeatureTenantOverride(models.Model):
    feature = models.ForeignKey(Feature, on_delete=models.CASCADE)
    tenant  = models.ForeignKey('Tenant', on_delete=models.CASCADE)
    enabled = models.BooleanField()
    class Meta:
        constraints = [models.UniqueConstraint(fields=['feature','tenant'], name='uniq_feature_tenant')]

class FeatureUserOverride(models.Model):
    feature = models.ForeignKey(Feature, on_delete=models.CASCADE)
    user    = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    enabled = models.BooleanField()
    class Meta:
        constraints = [models.UniqueConstraint(fields=['feature','user'], name='uniq_feature_user')]`,
    explanation:
      "Three tables, three layers. Resolve at request time: user > tenant > global.",
    productionImprovement:
      "Cache the resolved value per (user, feature) for 60s.",
  },
  {
    id: "ex-prod-9",
    moduleSlug: "production-design",
    difficulty: "Advanced",
    title: "Tenant-aware manager that fails closed",
    problem:
      "Write a manager that requires a tenant be set and raises otherwise.",
    hints: [
      "ContextVar for current tenant.",
      "Override get_queryset.",
      "Opt-out for admin/reporting.",
    ],
    solution: `from contextvars import ContextVar
CURRENT_TENANT = ContextVar('current_tenant', default=None)

class TenantAwareManager(models.Manager):
    def get_queryset(self):
        t = CURRENT_TENANT.get()
        if t is None:
            raise RuntimeError('TenantAwareManager used without a tenant set')
        return super().get_queryset().filter(tenant=t)

class TenantOwnedModel(models.Model):
    tenant = models.ForeignKey('Tenant', on_delete=models.CASCADE, related_name='+')
    objects = TenantAwareManager()
    all_objects = models.Manager()
    class Meta:
        abstract = True
        indexes = [models.Index(fields=['tenant'])]`,
    explanation:
      "Default access path requires tenant scope; cross-tenant queries must use all_objects explicitly.",
    productionImprovement:
      "Middleware sets CURRENT_TENANT from request; tests verify cross-tenant queries fail.",
  },
  {
    id: "ex-prod-10",
    moduleSlug: "production-design",
    difficulty: "Advanced",
    title: "Zero-downtime: move a column to a new table",
    problem:
      "User.bio (huge, rarely accessed) → move to Profile.",
    hints: [
      "Dual-write, backfill, switch reads, drop original.",
    ],
    solution:
      "1) Create Profile with OneToOneField(User) + bio. 2) On signup/update, write to BOTH. 3) Backfill existing rows in batches. 4) Switch reads to Profile. 5) Drop User.bio after soak period.",
    explanation:
      "Expand-and-contract is the universal pattern for moving columns across tables.",
    productionImprovement:
      "Add metrics for 'reads still hitting User.bio' before drop.",
  },

  // ---- Advanced Topics (extra) ----
  {
    id: "ex-adv-6",
    moduleSlug: "advanced-topics",
    difficulty: "Advanced",
    title: "Event-sourced audit feed",
    problem:
      "Replace the current AuditLog with an event-sourced model. Each domain event stored; current state derived.",
    hints: [
      "Immutable append-only events.",
      "Per-aggregate sequence for ordering.",
      "Materialized projections for current state.",
    ],
    solution: `class DomainEvent(models.Model):
    tenant         = models.ForeignKey('Tenant', on_delete=models.CASCADE)
    aggregate_id   = models.BigIntegerField()
    aggregate_type = models.CharField(max_length=80)
    event_type     = models.CharField(max_length=80)
    sequence       = models.BigIntegerField()
    payload        = models.JSONField()
    occurred_at    = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['aggregate_type','aggregate_id','sequence'], name='uniq_event_seq'),
        ]
        indexes = [models.Index(fields=['aggregate_type','aggregate_id','sequence'])]`,
    explanation:
      "Per-aggregate sequence makes ordering deterministic and replays possible.",
    productionImprovement:
      "Snapshot aggregates periodically to avoid replaying from event 0.",
  },
  {
    id: "ex-adv-7",
    moduleSlug: "advanced-topics",
    difficulty: "Advanced",
    title: "Durable job queue inside Postgres",
    problem:
      "Build a minimal crash-safe job queue using only Postgres (no external broker).",
    hints: [
      "FOR UPDATE SKIP LOCKED.",
      "Track attempts + last_error.",
      "Retry with exponential backoff via run_at.",
    ],
    solution: `class Job(models.Model):
    class Status(models.TextChoices):
        QUEUED='queued','Queued'; RUNNING='running','Running'
        SUCCESS='success','Success'; FAILED='failed','Failed'
    kind     = models.CharField(max_length=80, db_index=True)
    payload  = models.JSONField()
    status   = models.CharField(max_length=20, choices=Status.choices, default=Status.QUEUED)
    attempts = models.PositiveIntegerField(default=0)
    last_error = models.TextField(blank=True)
    run_at   = models.DateTimeField(db_index=True)
    locked_by = models.CharField(max_length=80, blank=True)
    class Meta:
        indexes = [models.Index(fields=['status','run_at'])]

# Worker dequeue:
# SELECT ... FROM job WHERE status='queued' AND run_at <= NOW()
# ORDER BY run_at FOR UPDATE SKIP LOCKED LIMIT 1`,
    explanation:
      "FOR UPDATE SKIP LOCKED gives safe multi-worker dequeue without a separate broker.",
    productionImprovement:
      "Auto-release jobs whose locked_by hasn't heartbeated in N seconds.",
  },
  {
    id: "ex-adv-8",
    moduleSlug: "advanced-topics",
    difficulty: "Advanced",
    title: "Postgres RLS for per-tenant defense in depth",
    problem:
      "Add a DB-level layer so even a buggy query without WHERE tenant_id can't return other tenants' data.",
    hints: [
      "Postgres RLS policies.",
      "SET LOCAL per request.",
      "Policy compares to row's tenant_id.",
    ],
    solution: `ALTER TABLE project ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON project
  USING (tenant_id = current_setting('app.current_tenant')::bigint);

# Middleware:
with connection.cursor() as c:
    c.execute("SELECT set_config('app.current_tenant', %s, true)", [str(request.tenant_id)])`,
    explanation:
      "The DB itself filters rows. App-layer bugs cannot leak cross-tenant.",
    productionImprovement:
      "CI test: run a query without setting current_tenant; expect zero rows.",
  },
  {
    id: "ex-adv-9",
    moduleSlug: "advanced-topics",
    difficulty: "Advanced",
    title: "Running balance on BankAccount via materialized column",
    problem:
      "Dashboards need 'balance as of any date'. Live recomputation is too slow.",
    hints: [
      "Materialize running_balance on each transaction row.",
      "Set at write time.",
      "Recompute forward if rows inserted out of chronological order.",
    ],
    solution:
      "Maintain `running_balance` on Transaction, computed at insert: running_balance = prev_running_balance ± amount. For 'balance as of D': SELECT running_balance FROM transaction WHERE account=A AND occurred_at <= D ORDER BY occurred_at DESC LIMIT 1.",
    explanation:
      "Materialize at write time; reads become O(1) per query.",
    productionImprovement:
      "Out-of-order inserts trigger recompute forward of the inserted row inside the same transaction.",
  },
  {
    id: "ex-adv-10",
    moduleSlug: "advanced-topics",
    difficulty: "Advanced",
    title: "Saga: reserve seats → charge → issue tickets",
    problem:
      "A booking flow has 3 steps across DB + Stripe. Each can fail. Design compensations.",
    hints: [
      "Saga = local transactions with compensations on failure.",
      "Step 1: reserve. Step 2: charge. Step 3: issue.",
      "Compensation: release seats, refund.",
    ],
    solution: `def book_seats(user, event_id, seat_ids):
    # Step 1
    with transaction.atomic():
        affected = Seat.objects.filter(pk__in=seat_ids, status='available').update(status='reserved', reserved_by=user)
        if affected != len(seat_ids):
            raise SeatsTaken()
        reservation = Reservation.objects.create(user=user, event_id=event_id)
        reservation.seats.add(*seat_ids)
    # Step 2 (outside DB transaction)
    try:
        payment = stripe.charge(user, amount, idempotency_key=str(reservation.id))
    except StripeError:
        Seat.objects.filter(pk__in=seat_ids).update(status='available', reserved_by=None)
        raise
    # Step 3
    with transaction.atomic():
        for s in seat_ids:
            Ticket.objects.create(reservation=reservation, seat_id=s)
        Reservation.objects.filter(pk=reservation.id).update(status='confirmed', payment_id=payment.id)`,
    explanation:
      "Local transactions for each step with compensations on failure.",
    productionImprovement:
      "Persist saga state so a crash mid-saga can be resumed by a worker.",
  },
];

export const exercisesByModule = exercises.reduce((acc, ex) => {
  (acc[ex.moduleSlug] = acc[ex.moduleSlug] || []).push(ex);
  return acc;
}, {});
