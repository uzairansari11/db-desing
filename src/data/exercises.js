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
];

export const exercisesByModule = exercises.reduce((acc, ex) => {
  (acc[ex.moduleSlug] = acc[ex.moduleSlug] || []).push(ex);
  return acc;
}, {});
