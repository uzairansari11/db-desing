// Core curriculum. Each module is rich enough to study from daily.
// Lesson template: theory, analogy, dbMeaning, djangoCode, sqlEquivalent, mistakes[], productionTip, exercise.

export const modules = [
  // ----------------------------------------------------------------------
  {
    slug: "foundations",
    order: 1,
    title: "Database Design Foundations",
    summary:
      "What a database actually is, the vocabulary engineers use, and why early design choices echo for years in production.",
    difficulty: "Beginner",
    estimatedTime: "60 min",
    topics: [
      "Data, tables, rows, columns",
      "Primary key vs candidate key",
      "Natural vs surrogate keys",
      "Foreign keys & referential integrity",
      "Why design matters: bad vs good",
    ],
    lessons: [
      {
        id: "what-is-data",
        title: "What is data, and what is a database?",
        theory:
          "Data is any fact about the world we want to remember. A database is a structured way to store, find, change, and protect those facts so multiple programs and people can share them safely and quickly. A relational database organises facts into tables (relations) with strict shapes (columns) and constraints (rules).",
        analogy:
          "A spreadsheet on steroids. Excel lets one person edit, accept any value, and break silently. A database enforces shapes, types, relationships, and lets thousands of users read and write at once without corrupting each other's work.",
        dbMeaning:
          "A relational database stores data in tables. Each table has columns (typed attributes) and rows (records). Engines like PostgreSQL or MySQL execute SQL queries and guarantee ACID properties so your data does not silently lie to you.",
        djangoCode: `# A Django model is a Python class that maps 1:1 to a table.
# This class definition becomes a CREATE TABLE behind the scenes.

from django.db import models

class Student(models.Model):
    first_name = models.CharField(max_length=80)
    last_name  = models.CharField(max_length=80)
    email      = models.EmailField(unique=True)
    enrolled   = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.first_name} {self.last_name}"`,
        sqlEquivalent: `CREATE TABLE student (
    id         BIGSERIAL PRIMARY KEY,
    first_name VARCHAR(80) NOT NULL,
    last_name  VARCHAR(80) NOT NULL,
    email      VARCHAR(254) NOT NULL UNIQUE,
    enrolled   BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`,
        mistakes: [
          "Thinking of a model as 'just a class'. It is a contract with the database that must be migrated to take effect.",
          "Storing multiple values in one column (CSV in a CharField) — kills filtering, indexing, and integrity.",
          "Skipping created_at/updated_at columns 'because we'll add them later' — you almost never will, and you'll regret losing the audit trail.",
        ],
        productionTip:
          "Every table should at least answer: what is it, who owns it, when was it created, when was it last updated. Adopt this as a non-negotiable baseline before adding business columns.",
        exercise:
          "Sketch the Student table as both a Django model and a CREATE TABLE statement. Then add an 'enrolled_at' column and migrate it in your head — what default would you give existing rows?",
      },
      {
        id: "keys",
        title: "Primary, candidate, natural and surrogate keys",
        theory:
          "A primary key uniquely identifies a row. A candidate key is any column or set of columns that could serve as the primary key. A natural key comes from the domain (email, ISBN). A surrogate key is artificial (an auto-incrementing integer or UUID) chosen because it is stable and meaningless to the business — and therefore safe to never change.",
        analogy:
          "Your fingerprint is a natural key (your domain produced it, but if it gets damaged you're in trouble). Your employee number is a surrogate key — HR invented it specifically to avoid that problem.",
        dbMeaning:
          "Primary keys are enforced as UNIQUE NOT NULL with an automatic index. Foreign keys reference the primary key of another table to enforce that no row points to a phantom record.",
        djangoCode: `class Country(models.Model):
    # Surrogate key by default: 'id' is BigAutoField.
    code = models.CharField(max_length=2, unique=True)  # 'IN', 'US' — a candidate key
    name = models.CharField(max_length=120)

class City(models.Model):
    country = models.ForeignKey(
        Country,
        on_delete=models.PROTECT,
        related_name="cities",
    )
    name = models.CharField(max_length=120)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["country", "name"], name="uniq_city_per_country"),
        ]`,
        sqlEquivalent: `CREATE TABLE country (
    id   BIGSERIAL PRIMARY KEY,
    code VARCHAR(2)  NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL
);

CREATE TABLE city (
    id         BIGSERIAL PRIMARY KEY,
    country_id BIGINT      NOT NULL REFERENCES country(id) ON DELETE RESTRICT,
    name       VARCHAR(120) NOT NULL,
    CONSTRAINT uniq_city_per_country UNIQUE (country_id, name)
);`,
        mistakes: [
          "Using a natural key like 'email' as the primary key — later that user changes their email and your foreign keys explode.",
          "Putting business meaning into IDs (e.g., 'INV-2024-001') as the primary key. Surrogate keys should be opaque.",
          "Forgetting that UniqueConstraint must be a database constraint, not just a clean() check, to survive concurrent inserts.",
        ],
        productionTip:
          "Default to BigAutoField surrogate keys. Reach for UUIDs only when IDs leak (public URLs) or you have multi-region/offline ID generation. Keep natural keys as UNIQUE constraints, not as the PK.",
        exercise:
          "List three candidate keys in a typical 'users' table. Pick a PK and justify it. What would change if you used 'email' as the PK and a user wanted to change emails?",
      },
      {
        id: "foreign-keys",
        title: "Foreign keys & referential integrity",
        theory:
          "A foreign key is a column whose value must exist in another table's primary key column. The database refuses inserts and updates that would create orphans, and on deletes you must pick a rule (CASCADE, PROTECT, SET_NULL...). Without FK enforcement, your data drifts.",
        analogy:
          "A foreign key is a wedding ring with a serial number — every spouse must point to a real partner. If you try to marry someone who doesn't exist, the registrar refuses.",
        dbMeaning:
          "PostgreSQL/MySQL store FKs as a constraint object. They validate every insert/update and run a deletion strategy when the referenced row is removed.",
        djangoCode: `class Author(models.Model):
    name = models.CharField(max_length=120)

class Book(models.Model):
    author = models.ForeignKey(
        Author,
        on_delete=models.PROTECT,  # refuse delete if any book points to this author
        related_name="books",
    )
    title  = models.CharField(max_length=255)
    isbn   = models.CharField(max_length=13, unique=True)`,
        sqlEquivalent: `CREATE TABLE author (
    id   BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL
);
CREATE TABLE book (
    id        BIGSERIAL PRIMARY KEY,
    author_id BIGINT NOT NULL REFERENCES author(id) ON DELETE RESTRICT,
    title     VARCHAR(255) NOT NULL,
    isbn      VARCHAR(13)  NOT NULL UNIQUE
);`,
        mistakes: [
          "Using on_delete=CASCADE on financial or audit tables — a stray DELETE can erase years of records.",
          "Skipping db_index on FK fields when you frequently filter or join on them (Django indexes FKs by default, but custom FK-like fields may not).",
          "Letting the application enforce 'soft' references instead of using a real FK — guarantees drift over time.",
        ],
        productionTip:
          "Default to PROTECT in business-critical relations. Use CASCADE only for clearly-owned child rows (e.g., OrderItem inside an Order you control end-to-end). Use SET_NULL only when null genuinely means 'orphan, but historically meaningful'.",
        exercise:
          "Imagine an Invoice → Customer FK. The business says 'we may need to delete customers'. What on_delete do you choose, and what is the cost of each option?",
      },
      {
        id: "bad-vs-good",
        title: "Bad design vs good design — a Student Management example",
        theory:
          "Most production pain comes from early shortcuts: one big table with everything, comma-separated lists in a column, no foreign keys, no timestamps, no constraints. Good design separates entities, uses real FKs, and pushes invariants into the database.",
        analogy:
          "A bad schema is a one-room apartment storing your kitchen, bedroom, and garage in the same pile. A good schema is a building with named rooms, doors, and locks — easier to clean, harder to lose things.",
        dbMeaning:
          "Bad design produces duplicated data, slow queries, and silent inconsistencies. Good design pushes uniqueness, types, and references into the DB so bugs cannot persist invalid state.",
        djangoCode: `# BAD — one fat model, no relationships, denormalized garbage.
class Enrollment_BAD(models.Model):
    student_name = models.CharField(max_length=120)
    courses      = models.TextField()  # 'math, science, history'
    teacher_name = models.CharField(max_length=120)
    teacher_email= models.CharField(max_length=120)
    grade        = models.CharField(max_length=5)

# GOOD — separate entities, real FKs, constraints, timestamps.
class Student(models.Model):
    first_name = models.CharField(max_length=80)
    last_name  = models.CharField(max_length=80)
    email      = models.EmailField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

class Teacher(models.Model):
    name  = models.CharField(max_length=120)
    email = models.EmailField(unique=True)

class Course(models.Model):
    code    = models.CharField(max_length=10, unique=True)
    title   = models.CharField(max_length=120)
    teacher = models.ForeignKey(Teacher, on_delete=models.PROTECT, related_name="courses")

class Enrollment(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name="enrollments")
    course  = models.ForeignKey(Course,  on_delete=models.PROTECT, related_name="enrollments")
    grade   = models.CharField(max_length=2, blank=True)
    enrolled_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["student", "course"], name="uniq_enrollment"),
        ]`,
        sqlEquivalent: `-- Good schema:
-- student(id, first_name, last_name, email UNIQUE, created_at)
-- teacher(id, name, email UNIQUE)
-- course(id, code UNIQUE, title, teacher_id REFERENCES teacher)
-- enrollment(id, student_id REFERENCES student, course_id REFERENCES course,
--            grade, enrolled_at, UNIQUE(student_id, course_id))`,
        mistakes: [
          "Believing 'we'll clean it up later'. You won't — by the time you try, dashboards and integrations depend on the mess.",
          "Putting display strings (teacher_name) instead of FK ids — the day a teacher renames themselves your history breaks.",
          "Skipping unique constraints because 'the form prevents duplicates' — concurrent submits will create dupes.",
        ],
        productionTip:
          "Treat the schema as a contract. Every business rule that should never be violated belongs as a database constraint, not as a Python check.",
        exercise:
          "Rewrite the bad Enrollment_BAD model into normalized tables. Add at least 3 constraints and explain what each prevents.",
      },
    ],
    realWorldExamples: [
      "LMS storing 'student → enrolled courses' as CSV — search and reporting becomes impossible.",
      "E-commerce storing customer email both on Customer and on Order — emails go stale on Orders.",
      "Healthcare app where 'doctor_name' on Appointment differs from 'doctor_name' on User because both are editable strings.",
      "Banking system using SSN as primary key — re-issued SSNs cause cascading conflicts.",
      "Logistics app where a 'tracking_codes' column holds comma-separated tracking IDs — joining to carriers is impossible.",
    ],
    badVsGood: [
      {
        title: "Comma-separated values in a column",
        bad: "courses = 'math, science, history'",
        good: "Many-to-Many table (Enrollment) joining Student ↔ Course",
        why: "Filtering, indexing, and reporting all become trivial once each value is its own row.",
      },
      {
        title: "Duplicated person data on each transaction",
        bad: "Storing customer_name and customer_email on every Order",
        good: "Order has customer_id FK to Customer",
        why: "Single source of truth. Renames stay consistent. Joins are cheap.",
      },
      {
        title: "Natural-key primary keys",
        bad: "Use email as PK on User",
        good: "Use BigAutoField PK, UNIQUE on email",
        why: "Surrogate PKs survive renames. FK targets never change.",
      },
    ],
  },

  // ----------------------------------------------------------------------
  {
    slug: "er-modeling",
    order: 2,
    title: "ER Modeling",
    summary:
      "Discover entities, attributes, and relationships before you write a single model. Practice reading and drawing ER diagrams.",
    difficulty: "Beginner",
    estimatedTime: "70 min",
    topics: [
      "Entities & attributes",
      "Cardinality: 1-1, 1-N, N-N",
      "Weak vs strong entities",
      "Identifying vs non-identifying",
      "From requirements to schema",
    ],
    lessons: [
      {
        id: "entities-attributes",
        title: "Entities and attributes",
        theory:
          "An entity is a thing the business cares about that has identity (Student, Course, Invoice). An attribute is a fact about an entity (a Student has a first_name). The first pass of design is enumerating entities and listing their attributes — do not start with tables; start with the world.",
        analogy:
          "A novelist's character sheet: list every character and their traits before you write chapters. The schema is the chapter outline.",
        dbMeaning:
          "Entities become tables. Attributes become columns. Identity becomes the primary key. Multi-valued attributes become child tables.",
        djangoCode: `# Requirements: a school tracks Students, Courses, Teachers, Enrollments.
# First pass — entities & attributes only, no relationships yet.

class Student(models.Model):
    first_name = models.CharField(max_length=80)
    last_name  = models.CharField(max_length=80)
    email      = models.EmailField(unique=True)
    date_of_birth = models.DateField()

class Course(models.Model):
    code  = models.CharField(max_length=10, unique=True)
    title = models.CharField(max_length=200)
    credits = models.PositiveSmallIntegerField()

class Teacher(models.Model):
    name  = models.CharField(max_length=120)
    email = models.EmailField(unique=True)`,
        sqlEquivalent: `-- Three independent tables, no FKs yet.
-- We add relationships in the next step (Enrollment, Course.teacher_id).`,
        mistakes: [
          "Jumping to Django fields before identifying entities — leads to god-objects (one model with 40 columns).",
          "Mixing entities (Student) with values (StudentStatus) into one table.",
          "Storing arrays / JSON for things that should be entities (e.g., 'phones' as JSON instead of a Phone table).",
        ],
        productionTip:
          "On a whiteboard, write nouns from the product spec → those are entity candidates. Write verbs between them → those are relationships.",
        exercise:
          "Pick a feature you're building. List its entities and attributes. Do not yet draw relationships.",
      },
      {
        id: "cardinality",
        title: "Cardinality: one-to-one, one-to-many, many-to-many",
        theory:
          "Cardinality describes how many rows of one entity can relate to how many rows of another. One-to-One: a User has exactly one Profile. One-to-Many: a Customer has many Orders. Many-to-Many: a Student takes many Courses, and a Course has many Students.",
        analogy:
          "1-1 is marriage (in countries with monogamy). 1-N is parent-children. N-N is friendships on a social network.",
        dbMeaning:
          "1-1: FK with UNIQUE. 1-N: FK on the 'many' side. N-N: a join table holding two FKs (and ideally a composite UNIQUE constraint).",
        djangoCode: `# One-to-One
class Profile(models.Model):
    user = models.OneToOneField('auth.User', on_delete=models.CASCADE, related_name='profile')
    bio  = models.TextField(blank=True)

# One-to-Many (Customer → Orders)
class Customer(models.Model):
    name = models.CharField(max_length=120)

class Order(models.Model):
    customer = models.ForeignKey(Customer, on_delete=models.PROTECT, related_name='orders')
    placed_at = models.DateTimeField(auto_now_add=True)

# Many-to-Many (Student ↔ Course via Enrollment)
class Student(models.Model):
    name = models.CharField(max_length=120)

class Course(models.Model):
    title = models.CharField(max_length=120)
    students = models.ManyToManyField(Student, through='Enrollment', related_name='courses')

class Enrollment(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE)
    course  = models.ForeignKey(Course,  on_delete=models.PROTECT)
    grade   = models.CharField(max_length=2, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['student', 'course'], name='uniq_enrollment'),
        ]`,
        sqlEquivalent: `-- 1-1:    profile.user_id UNIQUE
-- 1-N:    order.customer_id (not unique)
-- N-N:    enrollment(student_id, course_id) with UNIQUE(student_id, course_id)`,
        mistakes: [
          "Modeling 1-1 by duplicating columns instead of a separate table — couples data that changes at different rates.",
          "Using ManyToManyField without 'through' when you need extra attributes on the relationship.",
          "Forgetting the composite unique constraint on join tables, leading to duplicate enrollments.",
        ],
        productionTip:
          "If you ever say 'a relationship can also have its own data', upgrade ManyToManyField to an explicit through model. You'll need it the moment grades/timestamps/flags appear.",
        exercise:
          "Pick a feature and assign 1-1 / 1-N / N-N to each relationship. Justify each one — what would break if you got it wrong?",
      },
      {
        id: "weak-entities",
        title: "Weak entities & identifying relationships",
        theory:
          "A weak entity cannot exist independently of its parent — OrderItem only makes sense within an Order. The relationship is 'identifying' because the parent is part of the child's identity. Strong entities exist on their own (Customer, Product).",
        analogy:
          "A library book exists independently. A library checkout record exists only because a member checked out a book — destroy the member's account and the checkout no longer makes sense.",
        dbMeaning:
          "Weak entities typically use CASCADE on delete (or composite primary keys involving the parent). The lifetime is tied to the parent.",
        djangoCode: `class Order(models.Model):
    customer = models.ForeignKey('Customer', on_delete=models.PROTECT, related_name='orders')

class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')  # weak
    product = models.ForeignKey('Product', on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField()
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['order', 'product'], name='uniq_item_per_order'),
            models.CheckConstraint(check=models.Q(quantity__gt=0), name='qty_positive'),
        ]`,
        sqlEquivalent: `-- order_item.order_id REFERENCES order(id) ON DELETE CASCADE`,
        mistakes: [
          "Treating OrderItem as a strong entity and using PROTECT — you can never delete a test Order.",
          "Forgetting to freeze unit_price at the time of purchase (taking it live from Product on the fly) — historical orders mutate when prices change.",
        ],
        productionTip:
          "Always snapshot prices, addresses, and any other 'truth at the time of the event' onto the weak entity. The strong entity changes; the historical record must not.",
        exercise:
          "Identify weak vs strong entities in a blog (Post, Comment, User, Like). Which deletions should cascade?",
      },
      {
        id: "from-requirements",
        title: "From requirements to schema (a worked example)",
        theory:
          "Reading a product spec carefully is half of database design. Underline nouns (entities), verbs (relationships), adjectives (attributes). Then sanity-check: lifecycle, ownership, history, uniqueness.",
        analogy:
          "Like translating English to code: every requirement is either an entity, attribute, relationship, constraint, or query pattern.",
        dbMeaning:
          "Each requirement maps to one of: a new table, a new column, a FK, a unique constraint, an index, or a check constraint.",
        djangoCode: `# Spec: 'Teachers create courses. Students enrol in courses and receive grades.
# A student can be enrolled in many courses, and a course has many students.
# Enrolment dates and grades must be recorded.'

# Entities: Teacher, Student, Course, Enrollment.
# Relationships: Teacher 1-N Course, Student N-N Course (via Enrollment).
# Constraints: One enrollment per (student, course). Grade optional.

class Teacher(models.Model):
    name = models.CharField(max_length=120)

class Course(models.Model):
    teacher = models.ForeignKey(Teacher, on_delete=models.PROTECT, related_name='courses')
    title   = models.CharField(max_length=200)
    code    = models.CharField(max_length=10, unique=True)

class Student(models.Model):
    name  = models.CharField(max_length=120)
    email = models.EmailField(unique=True)

class Enrollment(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='enrollments')
    course  = models.ForeignKey(Course,  on_delete=models.PROTECT, related_name='enrollments')
    enrolled_at = models.DateTimeField(auto_now_add=True)
    grade       = models.CharField(max_length=2, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['student', 'course'], name='uniq_enrollment'),
        ]
        indexes = [
            models.Index(fields=['course', 'enrolled_at']),
        ]`,
        sqlEquivalent: `-- teacher, course(teacher_id), student, enrollment(student_id, course_id) UNIQUE`,
        mistakes: [
          "Designing without writing down query patterns first. Indexes only make sense if you know how data is read.",
          "Treating Enrollment as just a join table when it has its own lifecycle (date, grade, history).",
        ],
        productionTip:
          "After listing entities, write 5 to 10 queries you expect to run. Schema decisions (denormalization, indexes) should serve those queries.",
        exercise:
          "From this spec — 'A SaaS lets teams manage projects with tasks assigned to users; tasks have comments and statuses' — produce entities, relationships, and a first cut of Django models.",
      },
    ],
    realWorldExamples: [
      "Booking system: Hotel → Room → Booking → Guest. Cardinalities differ at each link.",
      "Hospital: Patient → Visit → Diagnosis → Treatment. Visit is a weak entity tied to Patient.",
      "Banking: Customer → Account → Transaction. Transaction is weak under Account.",
      "Airline: Aircraft, Flight, Seat, Booking, Passenger — practice mapping all four cardinalities.",
      "LMS: Course, Module, Lesson, Quiz, Question, Choice — nested weak entities all the way down.",
    ],
    badVsGood: [
      {
        title: "Booking modeled as one table",
        bad: "booking(hotel_name, room_number, guest_name, guest_email, start, end)",
        good: "Hotel ← Room ← Booking → Guest with FKs",
        why: "Hotel renames, guests rebook, rooms are renumbered — denormalized fields silently rot.",
      },
      {
        title: "Tags stored as a single text column",
        bad: "post.tags = 'django, db, indexes'",
        good: "Post ↔ Tag M2M via PostTag",
        why: "Tag clouds, filtering by tag, and tag analytics become trivial queries.",
      },
      {
        title: "Comments stored as JSON inside Post",
        bad: "post.comments_json = [...]",
        good: "Comment table with FK to Post",
        why: "Per-comment moderation, pagination, indexing on author become possible.",
      },
    ],
  },

  // ----------------------------------------------------------------------
  {
    slug: "django-fields",
    order: 3,
    title: "Django Model Fields Reference",
    summary:
      "Every common field with database meaning, Django semantics, when to use it, and the mistakes that bite you in production.",
    difficulty: "Beginner",
    estimatedTime: "90 min",
    topics: [
      "CharField, TextField, IntegerField, DecimalField",
      "BooleanField, DateField, DateTimeField",
      "EmailField, SlugField, UUIDField",
      "choices, default, null vs blank",
      "auto_now, auto_now_add, verbose_name, help_text",
    ],
    lessons: [
      {
        id: "char-text-int-decimal",
        title: "Strings & numbers: CharField, TextField, IntegerField, DecimalField",
        theory:
          "Strings need a length contract (CharField with max_length) unless they are essentially unbounded (TextField). Numbers come in two flavours: integers (whole counts) and decimals (exact, money-safe). Never use FloatField for currency.",
        analogy:
          "CharField is an envelope of a specific size; TextField is a folder. IntegerField is for counts; DecimalField is a precision-instrument scale; FloatField is a kitchen scale that's 'close enough'.",
        dbMeaning:
          "CharField → VARCHAR(n). TextField → TEXT/CLOB. IntegerField → INT. DecimalField → NUMERIC(precision, scale). FloatField → DOUBLE PRECISION.",
        djangoCode: `class Product(models.Model):
    sku         = models.CharField(max_length=32)
    title       = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    inventory   = models.PositiveIntegerField(default=0)
    unit_price  = models.DecimalField(max_digits=10, decimal_places=2)
    weight_kg   = models.DecimalField(max_digits=6, decimal_places=3, default=0)`,
        sqlEquivalent: `CREATE TABLE product (
    id         BIGSERIAL PRIMARY KEY,
    sku        VARCHAR(32) NOT NULL,
    title      VARCHAR(255) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    inventory  INT NOT NULL DEFAULT 0 CHECK (inventory >= 0),
    unit_price NUMERIC(10,2) NOT NULL,
    weight_kg  NUMERIC(6,3)  NOT NULL DEFAULT 0
);`,
        mistakes: [
          "Using FloatField for money — rounding errors compound and you'll never balance the books.",
          "max_length=255 by default — pick a length that matches reality (SKUs, ISBNs are short).",
          "Using TextField when CharField with a sane length would be better (validation + cheap indexing).",
        ],
        productionTip:
          "Money: DecimalField(max_digits=14, decimal_places=2) covers most currencies including big totals. Counts: PositiveIntegerField when negatives are nonsense (inventory, age, page numbers).",
        exercise:
          "Take a Product model with `price = FloatField()`. Migrate it to DecimalField without losing data — what does the migration look like, and what tests do you write?",
      },
      {
        id: "bool-date-datetime",
        title: "BooleanField, DateField, DateTimeField, auto_now",
        theory:
          "BooleanField is exactly two values. DateField stores a calendar date. DateTimeField stores an instant in time and should almost always be timezone-aware. auto_now_add stamps the row on creation; auto_now stamps it on every save.",
        analogy:
          "DateField is a calendar page; DateTimeField is the cell on a calendar plus a clock reading. auto_now_add is birth certificate; auto_now is 'last seen' timestamp.",
        dbMeaning:
          "BOOLEAN, DATE, TIMESTAMPTZ. PostgreSQL stores TIMESTAMPTZ as UTC and converts on read.",
        djangoCode: `# settings.py
USE_TZ = True
TIME_ZONE = 'UTC'

class Post(models.Model):
    title       = models.CharField(max_length=200)
    is_published = models.BooleanField(default=False)
    published_at = models.DateTimeField(null=True, blank=True)
    created_at   = models.DateTimeField(auto_now_add=True)
    updated_at   = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=['is_published', 'published_at']),
        ]`,
        sqlEquivalent: `CREATE TABLE post (
    id           BIGSERIAL PRIMARY KEY,
    title        VARCHAR(200) NOT NULL,
    is_published BOOLEAN      NOT NULL DEFAULT FALSE,
    published_at TIMESTAMPTZ,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);`,
        mistakes: [
          "USE_TZ=False — leads to mixed local/UTC timestamps across services.",
          "Using auto_now=True on a field you later want to set manually for backfills — auto_now silently overwrites.",
          "BooleanField(null=True) — usually a 3-state field. If you mean 'unknown', NullBooleanField or TextChoices is clearer.",
        ],
        productionTip:
          "Always include created_at and updated_at on user-facing tables. They're free-of-charge auditability and unlock 'latest first' ordering with an index.",
        exercise:
          "Add a published_at field to a Post model. What query do you write to fetch the latest 10 published posts, and what index supports it?",
      },
      {
        id: "email-slug-uuid",
        title: "EmailField, SlugField, UUIDField",
        theory:
          "EmailField is CharField + an email validator. SlugField is a URL-safe identifier. UUIDField stores 128-bit identifiers — great for public-facing IDs or distributed generation.",
        analogy:
          "Email is a stamped envelope (format-checked). Slug is a clean, kebab-cased badge for URLs. UUID is a globally unique fingerprint.",
        dbMeaning:
          "EmailField → VARCHAR(254). SlugField → VARCHAR with character set restrictions enforced at form level. UUIDField → UUID native type in Postgres, char(32) in MySQL.",
        djangoCode: `import uuid

class Article(models.Model):
    public_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    slug      = models.SlugField(max_length=120, unique=True)
    title     = models.CharField(max_length=200)
    author_email = models.EmailField()  # validated at form level; uniqueness depends on intent

    class Meta:
        indexes = [models.Index(fields=['slug'])]`,
        sqlEquivalent: `CREATE TABLE article (
    id         BIGSERIAL PRIMARY KEY,
    public_id  UUID NOT NULL UNIQUE,
    slug       VARCHAR(120) NOT NULL UNIQUE,
    title      VARCHAR(200) NOT NULL,
    author_email VARCHAR(254) NOT NULL
);`,
        mistakes: [
          "Using UUID as the primary key without considering write performance (random IDs harm B-tree locality).",
          "Forgetting unique=True on slug and getting collisions in URLs.",
          "Validating email only at form level — invalid data from APIs/imports slips in without DB constraints.",
        ],
        productionTip:
          "Use BigAutoField PKs internally but expose UUID public_id on URLs. Best of both: fast joins + non-enumerable URLs.",
        exercise:
          "Add a UUID public_id to an existing model with millions of rows. Plan the migration: backfill strategy, batching, and downtime risk.",
      },
      {
        id: "null-blank-choices",
        title: "null vs blank, choices, defaults, verbose_name, help_text",
        theory:
          "null is a database concept (column can be NULL). blank is a form concept (field can be empty). choices restricts values at the application layer and is best paired with TextChoices/IntegerChoices. default makes future inserts safe; combined with NOT NULL, it removes a whole category of bugs.",
        analogy:
          "null = 'no value exists in the universe'. blank = 'the user didn't fill in this form box'. They are orthogonal — set both intentionally.",
        dbMeaning:
          "null=True → NULLABLE column. default=X → DEFAULT X. choices does not produce a CHECK constraint by default — you must add one if you want DB enforcement.",
        djangoCode: `class Subscription(models.Model):
    class Plan(models.TextChoices):
        FREE = 'free', 'Free'
        PRO  = 'pro',  'Pro'
        ENTERPRISE = 'enterprise', 'Enterprise'

    user     = models.OneToOneField('auth.User', on_delete=models.CASCADE, related_name='subscription')
    plan     = models.CharField(max_length=20, choices=Plan.choices, default=Plan.FREE)
    note     = models.TextField(blank=True)            # form: optional. DB: NOT NULL default ''
    cancelled_at = models.DateTimeField(null=True, blank=True)  # truly absent on most rows

    class Meta:
        constraints = [
            models.CheckConstraint(
                check=models.Q(plan__in=[p[0] for p in Plan.choices]),
                name='subscription_plan_valid'
            ),
        ]`,
        sqlEquivalent: `CREATE TABLE subscription (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT NOT NULL UNIQUE REFERENCES auth_user(id) ON DELETE CASCADE,
    plan        VARCHAR(20) NOT NULL DEFAULT 'free',
    note        TEXT        NOT NULL DEFAULT '',
    cancelled_at TIMESTAMPTZ,
    CONSTRAINT subscription_plan_valid CHECK (plan IN ('free','pro','enterprise'))
);`,
        mistakes: [
          "Using null=True on CharField — Django convention is empty string for text. Now you have '' and NULL meaning the same thing.",
          "Relying on choices for validation but not adding a CheckConstraint — bulk inserts bypass it.",
          "Default values that change over time (Plan.FREE today, Plan.PAID tomorrow). Test migration on existing data.",
        ],
        productionTip:
          "Rule of thumb: text → blank=True (not null=True). Genuinely-optional non-text → null=True, blank=True. Enums → TextChoices + CheckConstraint.",
        exercise:
          "Add a `status` field to an Order model with values 'pending','paid','shipped','cancelled'. Use TextChoices + CheckConstraint and write a migration.",
      },
    ],
    realWorldExamples: [
      "An SMS gateway uses CharField(max_length=20) for phone numbers — international numbers overflow. Use a longer length and an E.164 validator.",
      "A FloatField for prices on an early-stage e-commerce site causes a 0.01 currency drift across millions of orders. Migrating to Decimal under load is painful.",
      "A blog uses 'author_name' CharField instead of FK to User — when authors rename themselves, old posts keep old names.",
      "An audit table stores 'when' as DateField — losing the time of day breaks investigations.",
      "A SaaS uses choices without CheckConstraint; a bulk import script inserts 'PRO' (uppercase) and breaks every filter.",
    ],
    badVsGood: [
      {
        title: "Money in FloatField",
        bad: "price = models.FloatField()",
        good: "price = models.DecimalField(max_digits=14, decimal_places=2)",
        why: "Exact arithmetic is non-negotiable for money.",
      },
      {
        title: "Choices without CheckConstraint",
        bad: "Only Python-level enum",
        good: "TextChoices + CheckConstraint(plan__in=[...])",
        why: "Bulk inserts and direct SQL bypass Python validation.",
      },
      {
        title: "null on a CharField",
        bad: "name = CharField(null=True)",
        good: "name = CharField(blank=True, default='')",
        why: "Two different empty values ('' and NULL) cause silent filter bugs.",
      },
    ],
  },

  // ----------------------------------------------------------------------
  {
    slug: "relationships",
    order: 4,
    title: "Relationships in Depth",
    summary:
      "One-to-one, one-to-many, many-to-many, generic relations — with reverse access, related_name, and through-models that actually scale.",
    difficulty: "Intermediate",
    estimatedTime: "90 min",
    topics: [
      "OneToOneField — user profiles",
      "ForeignKey — Category/Product, reverse access",
      "ManyToManyField & through models",
      "GenericForeignKey — when (not) to use",
      "select_related vs prefetch_related",
    ],
    lessons: [
      {
        id: "one-to-one",
        title: "One-to-One: User → Profile",
        theory:
          "Use One-to-One when one row of A corresponds to exactly one row of B and the lifecycle is closely tied. It's a ForeignKey with UNIQUE on the FK column. Profile splits volatile/optional/rarely-accessed columns away from User.",
        analogy:
          "A car and its license plate — a single car has exactly one plate. They could be the same table, but the plate has its own renewal schedule and might not exist yet.",
        dbMeaning:
          "Foreign key + UNIQUE on that column. Reverse access is a single object, not a queryset.",
        djangoCode: `from django.conf import settings

class Profile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='profile',
    )
    bio        = models.TextField(blank=True)
    avatar_url = models.URLField(blank=True)
    twitter    = models.CharField(max_length=80, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

# Usage
user = User.objects.select_related('profile').get(pk=1)
user.profile.bio  # forward
profile.user      # reverse`,
        sqlEquivalent: `CREATE TABLE profile (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE REFERENCES auth_user(id) ON DELETE CASCADE,
    bio TEXT NOT NULL DEFAULT '',
    ...
);`,
        mistakes: [
          "Modeling 1-1 by adding all profile columns onto User — bloats every query that loads a user.",
          "Forgetting to create the Profile row when a User is created — use a signal or explicit creation.",
          "on_delete=PROTECT on a OneToOne to User — you'll never be able to delete a user.",
        ],
        productionTip:
          "Create Profile lazily (a get_or_create) or via a post_save signal so existing users get profiles on first load. Avoid hard-cascading user deletion until you're sure of GDPR semantics.",
        exercise:
          "Create a Settings model that is 1-1 with User. Add `theme` and `email_notifications`. Use select_related to fetch user + settings in one query.",
      },
      {
        id: "one-to-many",
        title: "One-to-Many: Category → Product, ForeignKey & related_name",
        theory:
          "ForeignKey lives on the 'many' side. related_name controls how you traverse the reverse side. select_related joins forward FKs in one query; prefetch_related batches reverse queries.",
        analogy:
          "A folder containing files. Each file knows its folder; the folder asks 'show me my files'.",
        dbMeaning:
          "FK column + index. Reverse access is a Manager (`.products`) producing a QuerySet.",
        djangoCode: `class Category(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(unique=True)

class Product(models.Model):
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name='products',
    )
    title = models.CharField(max_length=200)
    slug  = models.SlugField(unique=True)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        indexes = [
            models.Index(fields=['category', 'unit_price']),
        ]

# Forward (one query)
products = Product.objects.select_related('category').all()

# Reverse (two queries total, batched)
categories = Category.objects.prefetch_related('products')
for c in categories:
    for p in c.products.all():
        ...`,
        sqlEquivalent: `CREATE INDEX product_category_price_idx ON product(category_id, unit_price);`,
        mistakes: [
          "Looping queryset and accessing FK lazily — classic N+1. Each loop iteration runs a fresh query.",
          "Forgetting related_name when you have multiple FKs to the same model — Django gets confused.",
          "Using on_delete=CASCADE on Category — deleting a category quietly nukes every product.",
        ],
        productionTip:
          "When in doubt, PROTECT. Then write an explicit 'archive' flow that handles re-parenting products before deletion is allowed.",
        exercise:
          "Add an Order → OrderItem relationship. Write a query that returns each order with its items in 2 SQL statements (not N+1).",
      },
      {
        id: "many-to-many",
        title: "Many-to-Many: ManyToManyField vs explicit through models",
        theory:
          "ManyToManyField creates an implicit join table. The moment you need extra data on the relationship (date, role, grade, status), upgrade to an explicit through model. The through model becomes a first-class entity.",
        analogy:
          "ManyToManyField is a shared inbox. A through model is a contract describing why each pair is related, when, and under what terms.",
        dbMeaning:
          "Join table with two FKs and ideally a composite UNIQUE constraint. Indexes on either FK depending on access patterns.",
        djangoCode: `# Simple M2M (no extra data)
class Tag(models.Model):
    name = models.SlugField(unique=True)

class Post(models.Model):
    title = models.CharField(max_length=200)
    tags  = models.ManyToManyField(Tag, related_name='posts')

# Explicit through (relationship has its own data)
class Membership(models.Model):
    class Role(models.TextChoices):
        OWNER = 'owner', 'Owner'
        ADMIN = 'admin', 'Admin'
        MEMBER = 'member', 'Member'

    team    = models.ForeignKey('Team', on_delete=models.CASCADE, related_name='memberships')
    user    = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='memberships')
    role    = models.CharField(max_length=20, choices=Role.choices)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['team', 'user'], name='uniq_team_user'),
        ]
        indexes = [
            models.Index(fields=['user', 'team']),  # 'what teams is this user in?'
        ]

class Team(models.Model):
    name    = models.CharField(max_length=120)
    members = models.ManyToManyField(settings.AUTH_USER_MODEL, through=Membership, related_name='teams')`,
        sqlEquivalent: `CREATE TABLE membership (
    id BIGSERIAL PRIMARY KEY,
    team_id BIGINT NOT NULL REFERENCES team(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL REFERENCES auth_user(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uniq_team_user UNIQUE (team_id, user_id)
);`,
        mistakes: [
          "Starting with M2M then needing 'role'/'joined_at' and refactoring under load — painful migration.",
          "Forgetting the UniqueConstraint on (team, user) and getting duplicate memberships.",
          "Indexing only (team, user) when your hot query is 'what teams does user X belong to' — add the reverse-order index.",
        ],
        productionTip:
          "If there is any chance the relationship will have its own attributes, go through-model from day one. The cost is trivial; the migration cost later is painful.",
        exercise:
          "Migrate a simple Post↔Tag M2M to a TaggedPost through model with an `added_by` user and a `created_at` timestamp.",
      },
      {
        id: "generic-relations",
        title: "Generic relationships — power and danger",
        theory:
          "GenericForeignKey lets one model point to any other model — useful for cross-cutting features like comments, likes, or activity logs. The cost: you lose referential integrity and many queries become slower.",
        analogy:
          "A universal adapter — fits everything, no one is happy. Great for plug-ins, terrible for primary business relationships.",
        dbMeaning:
          "Stores (content_type_id, object_id) where content_type_id points to django_content_type. The DB cannot enforce that object_id exists in the target table.",
        djangoCode: `from django.contrib.contenttypes.fields import GenericForeignKey
from django.contrib.contenttypes.models import ContentType

class Comment(models.Model):
    content_type = models.ForeignKey(ContentType, on_delete=models.CASCADE)
    object_id    = models.PositiveBigIntegerField()
    target       = GenericForeignKey('content_type', 'object_id')

    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    body   = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=['content_type', 'object_id']),
        ]`,
        sqlEquivalent: `-- comment(content_type_id, object_id) — index this pair.
-- No FK to a real table; integrity is application-level.`,
        mistakes: [
          "Using GenericForeignKey for core business relations — you lose ON DELETE behavior and integrity.",
          "Querying generic relations across many parent types — the query planner has nothing to optimize.",
          "Forgetting to index (content_type, object_id) — lookups scan the entire table.",
        ],
        productionTip:
          "Default to explicit FK tables (PostComment, ProductComment) until you've proven you need polymorphism. When you adopt generics, treat them as additive metadata, not as the spine of your data model.",
        exercise:
          "Design a Like feature for a feed that mixes Posts, Photos, and Comments. Compare: per-target Like tables vs one polymorphic Like table. Which wins, when?",
      },
    ],
    realWorldExamples: [
      "User → Profile (1-1) split to keep User table small and hot.",
      "Order → OrderItem (1-N, weak entity, CASCADE).",
      "Student ↔ Course (N-N) through Enrollment to store grades and dates.",
      "Customer → Address (1-N) with a primary_address flag and at most one primary per customer (partial unique index).",
      "ActivityLog with GenericForeignKey to record actions across many entity types.",
    ],
    badVsGood: [
      {
        title: "Implicit M2M when you need extra data",
        bad: "students = ManyToManyField(Course)",
        good: "students = ManyToManyField(Course, through=Enrollment)",
        why: "Through model gives you grades, dates, and constraints — without painful migrations later.",
      },
      {
        title: "GenericForeignKey for core relations",
        bad: "Comments on anything via ContentType",
        good: "PostComment, ProductComment with FKs",
        why: "Real FKs give DB integrity, fast joins, and cleaner queries.",
      },
      {
        title: "No related_name on multiple FKs to same target",
        bad: "author = FK(User); reviewer = FK(User)  # ambiguous reverse",
        good: "author = FK(User, related_name='authored'); reviewer = FK(User, related_name='reviewed')",
        why: "Avoids Django's clash error and makes reverse access obvious.",
      },
    ],
  },

  // ----------------------------------------------------------------------
  {
    slug: "on-delete",
    order: 5,
    title: "on_delete Behaviour",
    summary:
      "Picking the right deletion strategy is a production safety decision. Wrong choice = silent data loss or stuck deletes.",
    difficulty: "Intermediate",
    estimatedTime: "45 min",
    topics: ["CASCADE", "PROTECT", "RESTRICT", "SET_NULL", "SET_DEFAULT", "DO_NOTHING"],
    lessons: [
      {
        id: "cascade-protect",
        title: "CASCADE vs PROTECT — the two you'll use most",
        theory:
          "CASCADE: deleting parent deletes children. Right for clearly-owned children (Order → OrderItem). PROTECT: refuse to delete the parent while children exist. Right for business-critical references (Customer ← Order — never delete a customer who has orders).",
        analogy:
          "CASCADE is shredding a folder along with all its contents. PROTECT is the receptionist saying 'you can't leave the building while you owe library books'.",
        dbMeaning:
          "These map to ON DELETE CASCADE / ON DELETE RESTRICT at the DB level (PROTECT is enforced by Django; RESTRICT is at the DB).",
        djangoCode: `class Order(models.Model):
    customer = models.ForeignKey('Customer', on_delete=models.PROTECT, related_name='orders')

class OrderItem(models.Model):
    order   = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey('Product', on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField()`,
        sqlEquivalent: `-- order.customer_id REFERENCES customer(id) ON DELETE RESTRICT
-- order_item.order_id REFERENCES order(id) ON DELETE CASCADE`,
        mistakes: [
          "CASCADE on Customer ← Order — accidentally deleting a customer wipes their entire financial history.",
          "PROTECT on everything — eventually you can't delete anything, and devs start writing dangerous raw SQL.",
        ],
        productionTip:
          "Audit every FK in your schema. Each one must be classified deliberately. If you don't know, default to PROTECT and revisit during code review.",
        exercise:
          "Walk through your project's models and write the on_delete decision and justification for each FK.",
      },
      {
        id: "set-null-default",
        title: "SET_NULL & SET_DEFAULT",
        theory:
          "SET_NULL preserves history by clearing the link — the child says 'I don't know my parent anymore but I exist'. Requires null=True. SET_DEFAULT sets the FK to a default row (an 'unknown' sentinel).",
        analogy:
          "SET_NULL: orphaning a child who survives without parents. SET_DEFAULT: handing the child to an 'unknown guardian' record.",
        dbMeaning:
          "ON DELETE SET NULL / SET DEFAULT at the DB level. The 'default' must reference an existing row.",
        djangoCode: `class Article(models.Model):
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='articles',
    )
    title = models.CharField(max_length=200)
    body  = models.TextField()`,
        sqlEquivalent: `-- article.author_id REFERENCES auth_user(id) ON DELETE SET NULL`,
        mistakes: [
          "SET_NULL on a column you assumed was always populated — every downstream report must now handle NULL.",
          "SET_DEFAULT pointing to a default row that someone deletes — cascading failure.",
        ],
        productionTip:
          "Use SET_NULL when historical records must survive author deletion (articles, comments, transactions). Update reports to gracefully show 'Deleted user' for null authors.",
        exercise:
          "Migrate a blog so that deleting a User keeps articles but blanks the author. What does the migration script look like?",
      },
      {
        id: "restrict-do-nothing",
        title: "RESTRICT vs DO_NOTHING (and why these surprise people)",
        theory:
          "RESTRICT is enforced at the DB and raises immediately. PROTECT is enforced earlier (in Django) but they look similar. DO_NOTHING means Django won't do anything — you must handle integrity manually, usually paired with custom triggers.",
        analogy:
          "RESTRICT is a DB-level deadbolt. PROTECT is the Django doorman saying 'no'. DO_NOTHING is leaving the door open and trusting you.",
        dbMeaning:
          "ON DELETE RESTRICT vs no rule at all. DO_NOTHING + raw SQL deletes can corrupt your data.",
        djangoCode: `class Invoice(models.Model):
    customer = models.ForeignKey(
        'Customer',
        on_delete=models.RESTRICT,  # DB-level guarantee
        related_name='invoices',
    )

# DO_NOTHING is rare — use only when you have triggers or know exactly what you're doing.`,
        sqlEquivalent: `-- invoice.customer_id REFERENCES customer(id) ON DELETE RESTRICT`,
        mistakes: [
          "Mixing CASCADE and RESTRICT inconsistently — deletes propagate unpredictably.",
          "Using DO_NOTHING and relying on raw SQL without triggers — dangling references.",
        ],
        productionTip:
          "If your business says 'this object cannot disappear', use RESTRICT (DB enforcement). Save PROTECT for when you want a nicer Django exception message but trust your migrations.",
        exercise:
          "When would DO_NOTHING be the right call? Sketch a scenario with custom database triggers.",
      },
    ],
    realWorldExamples: [
      "Bank ledger: Account → Transaction with PROTECT — accounts can never be deleted while transactions exist.",
      "CMS: Author → Article with SET_NULL — authors leave; articles stay anonymized.",
      "Cart: Cart → CartItem with CASCADE — emptying a cart removes all line items.",
      "Hospital: Patient → Visit with PROTECT — patient records are permanent.",
      "SaaS: Team → Project with PROTECT, but Project → Task with CASCADE.",
    ],
    badVsGood: [
      {
        title: "CASCADE on Customer ← Order",
        bad: "customer = FK(Customer, on_delete=CASCADE)",
        good: "customer = FK(Customer, on_delete=PROTECT)",
        why: "Deleting a customer should not erase financial history.",
      },
      {
        title: "PROTECT on author of an article",
        bad: "author = FK(User, on_delete=PROTECT)",
        good: "author = FK(User, on_delete=SET_NULL, null=True)",
        why: "Authors quit; articles survive.",
      },
    ],
  },

  // ----------------------------------------------------------------------
  {
    slug: "normalization",
    order: 6,
    title: "Normalization (and when to denormalize)",
    summary:
      "1NF → 2NF → 3NF → BCNF — explained with real examples. Plus where denormalization is a smart bet under load.",
    difficulty: "Intermediate",
    estimatedTime: "75 min",
    topics: ["1NF, 2NF, 3NF, BCNF", "Functional dependencies", "Denormalization tradeoffs", "Reporting tables"],
    lessons: [
      {
        id: "why-normalize",
        title: "Why normalize? The cost of repeating yourself",
        theory:
          "Normalization splits data so each fact lives in exactly one place. Without it, you store the same fact in many rows; updating one and missing others creates contradictions ('update anomalies'). The system slowly lies to you.",
        analogy:
          "A bank with branches that each maintain their own copy of your address. When you move, all copies must be updated everywhere. Centralize and they all read the same source of truth.",
        dbMeaning:
          "Each non-key column should depend on the key, the whole key, and nothing but the key.",
        djangoCode: `# BAD — denormalized invoice (each line carries customer info)
class InvoiceLineBad(models.Model):
    invoice_number  = models.CharField(max_length=20)
    customer_name   = models.CharField(max_length=120)
    customer_email  = models.EmailField()
    product_name    = models.CharField(max_length=120)
    product_price   = models.DecimalField(max_digits=10, decimal_places=2)
    qty             = models.PositiveIntegerField()`,
        sqlEquivalent: `-- Repeating customer_name and product_name on every line. Updating customer
-- email requires UPDATE across all lines.`,
        mistakes: [
          "Storing customer info on every order — emails go stale.",
          "Storing product price as the live price — historical orders mutate when prices change.",
        ],
        productionTip:
          "Snapshot 'truth at the time of the event' on the transaction. Reference 'current truth' via FK. Two different needs, two different solutions.",
        exercise:
          "Find one denormalized table in your project. List the update anomalies it can cause.",
      },
      {
        id: "1nf-2nf-3nf",
        title: "1NF, 2NF, 3NF in practice",
        theory:
          "1NF: each column holds one atomic value. 2NF: 1NF + every non-key column depends on the whole primary key (relevant for composite keys). 3NF: 2NF + no transitive dependencies (non-key columns don't depend on other non-key columns).",
        analogy:
          "1NF: no comma-separated lists. 2NF: no half-attribution to a composite key. 3NF: no 'department_name' duplicated everywhere because it depends on 'department_id'.",
        dbMeaning:
          "Split repeating groups into child tables; extract transitive dependencies into lookup tables.",
        djangoCode: `# 1NF — split tags out
# 2NF — for (order_id, product_id) composite key, every non-key attr must depend on both
# 3NF — pull department_name out of Employee into Department

class Department(models.Model):
    name = models.CharField(max_length=80, unique=True)

class Employee(models.Model):
    name       = models.CharField(max_length=120)
    department = models.ForeignKey(Department, on_delete=models.PROTECT, related_name='employees')`,
        sqlEquivalent: `-- BEFORE: employee(id, name, department_name)
-- AFTER:  employee(id, name, department_id REFERENCES department)`,
        mistakes: [
          "Stopping at 1NF and patting yourself on the back.",
          "Over-normalizing — 5 joins to read a single product card creates real query cost.",
        ],
        productionTip:
          "Default to 3NF for the OLTP schema. Then create denormalized read tables (or materialized views) for hot dashboards.",
        exercise:
          "Take a denormalized Invoice table with (invoice_no, customer_name, customer_email, product_name, qty, unit_price). Normalize to 3NF.",
      },
      {
        id: "denormalization",
        title: "When (and how) to denormalize",
        theory:
          "Denormalization trades write complexity for read speed. Counters (post.comment_count), snapshots (order.shipping_address), aggregates (daily_sales). The rule: only after you have proof that the normalized read is too slow, AND you have a strategy to keep the duplicate in sync.",
        analogy:
          "Like keeping a spare key under the mat — convenient until you forget which spare keys exist.",
        dbMeaning:
          "Add a redundant column or aggregate table. Update it via signals, triggers, or batch jobs. Acknowledge it can drift.",
        djangoCode: `class Post(models.Model):
    title = models.CharField(max_length=200)
    # Denormalized aggregate. Updated via a signal whenever a comment is added/removed.
    comment_count = models.PositiveIntegerField(default=0)

class Comment(models.Model):
    post   = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='comments')
    body   = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

# Keep counter in sync (preferably inside a transaction or via signals)
from django.db.models import F
def add_comment(post, body):
    with transaction.atomic():
        Comment.objects.create(post=post, body=body)
        Post.objects.filter(pk=post.pk).update(comment_count=F('comment_count') + 1)`,
        sqlEquivalent: `UPDATE post SET comment_count = comment_count + 1 WHERE id = $1;`,
        mistakes: [
          "Updating counters with read-modify-write instead of F() expressions — race conditions cause undercount.",
          "Denormalizing early without measurement.",
          "Forgetting to maintain the denormalized field on every code path (bulk_create, raw SQL).",
        ],
        productionTip:
          "Have a periodic reconciliation job that recomputes denormalized counts and logs drift. Drift is normal; surprise drift is a bug.",
        exercise:
          "Add a denormalized 'comment_count' to Post. Write the signal/transaction that keeps it in sync.",
      },
    ],
    realWorldExamples: [
      "Order snapshots shipping address & price at purchase time, while still FK'ing customer.",
      "Twitter denormalizes follower counts — full counts are too expensive on every page load.",
      "E-commerce caches lowest 30-day price per product as a separate column.",
      "Banking system uses a separate 'daily_balance' table fed by nightly job rather than computing on the fly.",
      "Reporting tables created by ETL: orders_daily_summary updated via dbt/cron.",
    ],
    badVsGood: [
      {
        title: "Lookup name embedded in every row",
        bad: "employee.department_name",
        good: "employee.department_id → department(name)",
        why: "Single source of truth, cheaper updates.",
      },
      {
        title: "Live aggregate on hot endpoint",
        bad: "SELECT count(*) FROM comments WHERE post_id=X on every page load",
        good: "Cache count in post.comment_count, updated in transaction",
        why: "Reads are O(1); writes pay the cost; counts can be reconciled nightly.",
      },
    ],
  },

  // ----------------------------------------------------------------------
  {
    slug: "constraints",
    order: 7,
    title: "Constraints (the safety net)",
    summary:
      "NOT NULL, UNIQUE, CHECK, composite unique, conditional unique — encoding invariants the database itself will guard.",
    difficulty: "Intermediate",
    estimatedTime: "60 min",
    topics: ["NOT NULL & DEFAULT", "UNIQUE / UniqueConstraint", "CheckConstraint", "Conditional/partial unique", "DB validation vs serializer validation"],
    lessons: [
      {
        id: "not-null-default",
        title: "NOT NULL & defaults",
        theory:
          "NOT NULL says 'this column must have a value'. Combined with a DEFAULT it eliminates a whole class of 'maybe this field is missing' bugs. Adding NOT NULL later requires backfilling existing NULL rows.",
        analogy:
          "Customs at the border: 'you may not enter without a passport.' DEFAULT is them stamping a placeholder if you forgot.",
        dbMeaning:
          "Column constraint enforced on every insert/update.",
        djangoCode: `class Product(models.Model):
    title     = models.CharField(max_length=200)              # NOT NULL by default
    inventory = models.PositiveIntegerField(default=0)        # NOT NULL DEFAULT 0
    notes     = models.TextField(blank=True, default='')      # NOT NULL DEFAULT ''
    archived_at = models.DateTimeField(null=True, blank=True) # nullable on purpose`,
        sqlEquivalent: `inventory INT NOT NULL DEFAULT 0`,
        mistakes: [
          "Adding NOT NULL without a default to a populated table — migration fails.",
          "Allowing NULL where '' would do — splits filter logic in two.",
        ],
        productionTip:
          "When adding NOT NULL to existing data, do it in three steps: (1) add nullable column with default, (2) backfill, (3) flip to NOT NULL.",
        exercise:
          "Add a 'priority' column to Task with NOT NULL and a default. Write a safe migration for a table with 5M rows.",
      },
      {
        id: "unique-constraints",
        title: "UNIQUE & UniqueConstraint (including composite & conditional)",
        theory:
          "UNIQUE forbids duplicates. UniqueConstraint in Meta supports multi-column uniqueness and conditional uniqueness (e.g., 'only one primary address per customer'). Conditional unique = partial unique index in Postgres.",
        analogy:
          "A train station that allows only one platform 9 ¾ — and at most one train labeled 'Express' per platform per hour.",
        dbMeaning:
          "Backed by a UNIQUE index. Conditional uniqueness uses a partial index with a WHERE clause.",
        djangoCode: `class Address(models.Model):
    customer = models.ForeignKey('Customer', on_delete=models.CASCADE, related_name='addresses')
    line1    = models.CharField(max_length=200)
    is_primary = models.BooleanField(default=False)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['customer'],
                condition=models.Q(is_primary=True),
                name='one_primary_address_per_customer',
            ),
        ]`,
        sqlEquivalent: `CREATE UNIQUE INDEX one_primary_address_per_customer
    ON address (customer_id) WHERE is_primary = TRUE;`,
        mistakes: [
          "Relying on form validation instead of UniqueConstraint — two concurrent signups create dupes.",
          "Forgetting the 'name' on UniqueConstraint — fragile migrations.",
        ],
        productionTip:
          "Anything that should be unique 'in the world' must be UNIQUE in the database. Forms can race.",
        exercise:
          "Encode 'a user cannot have two active subscriptions' as a conditional UniqueConstraint.",
      },
      {
        id: "check-constraints",
        title: "CheckConstraint — invariants that always hold",
        theory:
          "CheckConstraint enforces row-level predicates (e.g., price >= 0, start_date < end_date). Use them whenever 'a value is wrong' isn't a UI concern but a fundamental invariant of the data.",
        analogy:
          "A weight limit sign on a bridge. The bridge itself enforces the rule; you don't trust drivers to read it.",
        dbMeaning:
          "CHECK clause at the DB. Insertions/updates that violate it fail at the driver level.",
        djangoCode: `class Booking(models.Model):
    room      = models.ForeignKey('Room', on_delete=models.PROTECT)
    start_at  = models.DateTimeField()
    end_at    = models.DateTimeField()
    price     = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        constraints = [
            models.CheckConstraint(check=models.Q(end_at__gt=models.F('start_at')), name='booking_end_after_start'),
            models.CheckConstraint(check=models.Q(price__gte=0), name='booking_price_non_negative'),
        ]`,
        sqlEquivalent: `ALTER TABLE booking ADD CONSTRAINT booking_end_after_start CHECK (end_at > start_at);
ALTER TABLE booking ADD CONSTRAINT booking_price_non_negative CHECK (price >= 0);`,
        mistakes: [
          "Validating only in serializers — bulk imports skip them.",
          "Encoding business rules as CheckConstraints when they change frequently — every change is a migration.",
        ],
        productionTip:
          "Encode the 'physical impossibilities' as CheckConstraints (negative count, end before start). Leave 'policies' (max 10 free invoices/month) in application logic.",
        exercise:
          "Add a CheckConstraint to prevent quantity <= 0 on OrderItem.",
      },
    ],
    realWorldExamples: [
      "Only one primary address per customer (conditional unique).",
      "OrderItem.quantity > 0 (check).",
      "User email globally unique (unique).",
      "Subscription start_date < end_date (check).",
      "Coupon code unique per tenant (composite unique).",
    ],
    badVsGood: [
      {
        title: "Uniqueness via form validation only",
        bad: "if User.objects.filter(email=...).exists(): error",
        good: "email = EmailField(unique=True)",
        why: "Concurrent requests both pass the form check, both insert, both succeed.",
      },
      {
        title: "Quantity invariant in the view",
        bad: "if qty <= 0: error",
        good: "CheckConstraint(quantity__gt=0)",
        why: "The DB cannot store an invalid quantity even via raw SQL.",
      },
    ],
  },

  // ----------------------------------------------------------------------
  {
    slug: "indexing",
    order: 8,
    title: "Indexing",
    summary:
      "B-trees, composite indexes, partial indexes, and how to choose them based on actual queries. The single biggest performance lever.",
    difficulty: "Advanced",
    estimatedTime: "90 min",
    topics: ["B-tree basics", "Single vs composite", "Index order matters", "Partial / conditional indexes", "Covering / INCLUDE", "When NOT to index"],
    lessons: [
      {
        id: "b-tree-basics",
        title: "What is an index, and why does it speed up reads but slow writes?",
        theory:
          "An index is a separate sorted data structure (typically a B-tree) that lets the DB find rows by a column quickly without scanning the whole table. Reads with indexed predicates jump from O(N) to O(log N). The tradeoff: every INSERT/UPDATE/DELETE must also update each index — more indexes = slower writes.",
        analogy:
          "An index at the back of a book. Lookup by topic is instant; reorganizing the book means updating the index.",
        dbMeaning:
          "Stored as B-tree pages. Postgres also supports BRIN, GIN, GIST, hash, etc., for specific workloads.",
        djangoCode: `class User(models.Model):
    email = models.EmailField()
    class Meta:
        indexes = [
            models.Index(fields=['email']),
        ]`,
        sqlEquivalent: `CREATE INDEX user_email_idx ON "user" (email);`,
        mistakes: [
          "Indexing every column 'just in case' — write amplification + storage cost.",
          "Indexing low-cardinality columns alone (e.g., is_active) — not selective enough to help.",
        ],
        productionTip:
          "Index only what real queries need. Use EXPLAIN ANALYZE to confirm an index is used. Remove indexes that EXPLAIN never picks.",
        exercise:
          "Take three queries from your app's logs. For each, propose an index and explain the tradeoff.",
      },
      {
        id: "composite-indexes",
        title: "Composite indexes — order matters",
        theory:
          "A composite index on (a, b, c) can serve queries that filter on a, on (a,b), or on (a,b,c) — but generally not on b alone. Pick column order by: equality predicates first, range predicates last, the most selective column toward the front.",
        analogy:
          "A phone book is sorted by last name, then first name. Looking up 'Smith' is trivial; looking up 'John' is full-scan.",
        dbMeaning:
          "Multi-column B-tree. The leading column drives selectivity.",
        djangoCode: `class Transaction(models.Model):
    entity     = models.ForeignKey('Entity', on_delete=models.PROTECT)
    type       = models.CharField(max_length=20)  # 'in' | 'out'
    occurred_at = models.DateTimeField()
    amount     = models.DecimalField(max_digits=14, decimal_places=2)

    class Meta:
        indexes = [
            # Hot query: by entity + type, ordered by date
            models.Index(fields=['entity', 'type', '-occurred_at'], name='tx_entity_type_date_idx'),
        ]`,
        sqlEquivalent: `CREATE INDEX tx_entity_type_date_idx
    ON "transaction" (entity_id, type, occurred_at DESC);`,
        mistakes: [
          "Putting the range column first (e.g., date, then entity) — kills the index for entity-filtered queries.",
          "Adding two single-column indexes when one composite would serve both queries.",
        ],
        productionTip:
          "Match index order to your hottest query's WHERE clause and ORDER BY. Sort direction in the index matters when you want 'latest first' without an extra sort step.",
        exercise:
          "Given the query 'list transactions for entity X, type \"out\", in last 90 days, ordered newest first', design the best composite index.",
      },
      {
        id: "partial-indexes",
        title: "Partial (conditional) indexes",
        theory:
          "A partial index includes only rows that match a predicate. Smaller, faster, and great when most rows are 'inactive' but you frequently query 'active'.",
        analogy:
          "A focused phone book that only lists currently-employed people — much smaller, faster to search.",
        dbMeaning:
          "B-tree with a WHERE clause. Storage cost shrinks dramatically when the predicate is selective.",
        djangoCode: `class Order(models.Model):
    customer = models.ForeignKey('Customer', on_delete=models.PROTECT)
    status   = models.CharField(max_length=20)  # 'pending' | 'paid' | 'cancelled'
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(
                fields=['customer', '-created_at'],
                name='order_active_by_customer_idx',
                condition=models.Q(status__in=['pending', 'paid']),
            ),
        ]`,
        sqlEquivalent: `CREATE INDEX order_active_by_customer_idx
    ON "order" (customer_id, created_at DESC)
    WHERE status IN ('pending', 'paid');`,
        mistakes: [
          "Forgetting the WHERE condition — defeats the point of a partial index.",
          "Using a predicate that doesn't match query predicates exactly — planner can't use the index.",
        ],
        productionTip:
          "Partial indexes are gold for status-based queries on large tables where 'completed/cancelled' dominate volume.",
        exercise:
          "Design a partial index for 'open tickets per assignee, newest first'.",
      },
      {
        id: "when-not-to-index",
        title: "When NOT to index",
        theory:
          "Indexes cost writes and storage. Skip them on: low-cardinality columns alone (boolean, status with 2 values), small tables (DB will sequential scan anyway), write-heavy logs where read patterns are rare, and columns you rarely filter by.",
        analogy:
          "Every index is a tax on writes. Pay only for indexes that earn their keep on real queries.",
        dbMeaning:
          "Index maintenance happens on every write. Bloated indexes also bloat backup and replication.",
        djangoCode: `# DON'T add a standalone index on a 2-value field that's never filtered alone.
# DO use it as the leading column of a partial index, or compose it with other columns.`,
        sqlEquivalent: `-- Bad: CREATE INDEX user_active_idx ON user(is_active);
-- Better: include is_active in a composite index when paired with other filters.`,
        mistakes: [
          "Adding 'just in case' indexes — they slow writes and never get used.",
          "Not measuring with EXPLAIN before and after adding indexes.",
        ],
        productionTip:
          "Track index usage in production (pg_stat_user_indexes for Postgres). Drop indexes with zero scans.",
        exercise:
          "Pick a model. Justify each index you have using a real query. Drop any without a query backing it.",
      },
    ],
    realWorldExamples: [
      "User email — unique index for login (UNIQUE creates an index).",
      "Order(customer_id, created_at DESC) — 'last 30 orders for this customer'.",
      "Transaction(entity_id, type, occurred_at DESC) — 90-day cashflow forecast.",
      "Coupon code UNIQUE — quick lookup at checkout.",
      "Partial index on (assignee_id, created_at) WHERE status='open' — active task lists.",
    ],
    badVsGood: [
      {
        title: "Indexes by guess",
        bad: "Index every column.",
        good: "Index based on EXPLAIN of slow queries.",
        why: "Most extra indexes hurt writes and never get used.",
      },
      {
        title: "Range-first composite",
        bad: "Index(['created_at', 'customer'])",
        good: "Index(['customer', '-created_at'])",
        why: "Equality columns first; the range column traverses the leaf pages cheaply.",
      },
    ],
  },

  // ----------------------------------------------------------------------
  {
    slug: "query-performance",
    order: 9,
    title: "Query Performance for Database Designers",
    summary:
      "N+1, select_related, prefetch_related, only/defer, annotate, F-expressions, subqueries — what the schema design enables (or prevents).",
    difficulty: "Advanced",
    estimatedTime: "75 min",
    topics: ["N+1 problem", "select_related vs prefetch_related", "only/defer", "annotate, aggregate, F, Subquery, Exists", "Pagination & deterministic ordering"],
    lessons: [
      {
        id: "n-plus-one",
        title: "The N+1 problem",
        theory:
          "When you fetch N parent rows and then access a related object per row, you trigger 1 + N queries. With 100 users → 101 queries. Cures: select_related (FK forward, JOIN in one query) and prefetch_related (reverse FK / M2M, batched).",
        analogy:
          "Going to the warehouse 100 times for 100 boxes vs taking a trolley once. The math is brutal.",
        dbMeaning:
          "The application-level cost of doing one round-trip per row vs one round-trip total.",
        djangoCode: `# Bad
for order in Order.objects.all():
    print(order.customer.name)  # 1 query per order

# Good — single JOIN
for order in Order.objects.select_related('customer').all():
    print(order.customer.name)

# Good — reverse / M2M
posts = Post.objects.prefetch_related('tags', 'comments__author')
for p in posts:
    list(p.tags.all())
    for c in p.comments.all():
        c.author.name`,
        sqlEquivalent: `-- select_related issues a JOIN; prefetch_related issues additional queries
-- that batch all parent ids together: SELECT * FROM tag WHERE post_id IN (...);`,
        mistakes: [
          "Mixing them up: select_related on a reverse FK fails; prefetch_related on a forward FK works but is wasteful.",
          "Calling .all() inside a template loop without prefetching.",
        ],
        productionTip:
          "Add django-debug-toolbar locally; on staging/prod, enable slow query logging. Set a CI check that flags N+1 regressions.",
        exercise:
          "Take a view that returns 50 orders with their customer and items. Rewrite to 2 queries total.",
      },
      {
        id: "only-defer-annotate",
        title: "only, defer, annotate, aggregate, F, Subquery",
        theory:
          ".only()/.defer() fetch a slimmer projection. annotate/aggregate compute values in the DB. F lets you reference columns in expressions. Subquery/Exists embeds a query as a value. All of these reduce round-trips and let the DB do the work.",
        analogy:
          "Ask the warehouse for a tally rather than carrying every box back to count yourself.",
        dbMeaning:
          "SQL projections, aggregations, correlated subqueries. Pushing logic down to the DB engine.",
        djangoCode: `from django.db.models import Count, Sum, F, Subquery, OuterRef, Exists

# Annotate: total spent per customer
customers = Customer.objects.annotate(
    total_spent=Sum('orders__total_amount')
)

# F expressions — atomic increments
Product.objects.filter(pk=1).update(views=F('views') + 1)

# Subquery — latest order amount per customer
latest_order = Order.objects.filter(customer=OuterRef('pk')).order_by('-placed_at')
customers = Customer.objects.annotate(
    latest_amount=Subquery(latest_order.values('total_amount')[:1])
)

# Exists — has at least one paid order?
customers = Customer.objects.annotate(
    has_paid=Exists(Order.objects.filter(customer=OuterRef('pk'), status='paid'))
)`,
        sqlEquivalent: `SELECT c.*,
       (SELECT total_amount FROM "order" o
         WHERE o.customer_id = c.id
         ORDER BY placed_at DESC LIMIT 1) AS latest_amount
FROM customer c;`,
        mistakes: [
          "Computing aggregates in Python by looping rows — at scale you'll hit timeouts.",
          "Updating counters with model.field = model.field + 1; .save() — race conditions. Use F().",
        ],
        productionTip:
          "Push aggregates into the DB. The DB is far better at sums and counts than Python.",
        exercise:
          "Annotate each user with their latest login timestamp and total orders. One query, please.",
      },
      {
        id: "pagination",
        title: "Deterministic ordering & pagination",
        theory:
          "ORDER BY needs a tiebreaker column to be deterministic (usually id). Cursor-based pagination scales far better than OFFSET — OFFSET 100000 still scans 100000 rows on the DB side.",
        analogy:
          "OFFSET pagination is rewinding to the same page from the front every time. Cursor pagination is bookmarking your last spot.",
        dbMeaning:
          "An index on (created_at DESC, id DESC) supports keyset pagination.",
        djangoCode: `# Cursor-style pagination using (created_at, id)
last_seen = (request.GET.get('after_at'), request.GET.get('after_id'))
qs = Post.objects.order_by('-created_at', '-id')
if last_seen[0] and last_seen[1]:
    qs = qs.filter(
        models.Q(created_at__lt=last_seen[0]) |
        models.Q(created_at=last_seen[0], id__lt=last_seen[1])
    )
qs = qs[:50]`,
        sqlEquivalent: `SELECT * FROM post
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 50;`,
        mistakes: [
          "ORDER BY -created_at without a tiebreaker — page boundaries dance when timestamps collide.",
          "Using OFFSET for deep pagination on large tables — performance falls off a cliff.",
        ],
        productionTip:
          "For any infinite-scroll feed, use keyset pagination + composite index. Reserve OFFSET for admin tables where users rarely paginate deep.",
        exercise:
          "Convert an offset-paginated /posts endpoint to a cursor-based one. What index does it need?",
      },
    ],
    realWorldExamples: [
      "Dashboard with N+1 on user→profile - fixed via select_related; page load drops from 800ms to 80ms.",
      "Background job using model.field += 1 races and undercounts — fixed via F() and update_or_create.",
      "Reports page hitting OFFSET 50000 — replaced with keyset, query goes from 2s to 12ms.",
      "Generic list endpoint computes counts per row in Python — replaced with annotate(Count(...)).",
      "Slow admin filter on (status, created_at) without composite index — fixed by adding it.",
    ],
    badVsGood: [
      {
        title: "Loop counting",
        bad: "for c in customers: total = sum(o.amount for o in c.orders.all())",
        good: "Customer.objects.annotate(total=Sum('orders__amount'))",
        why: "DB-side aggregation; one query; orders of magnitude faster.",
      },
      {
        title: "Read-modify-write counter",
        bad: "obj.count += 1; obj.save()",
        good: "Model.objects.filter(pk=obj.pk).update(count=F('count') + 1)",
        why: "Atomic, race-free, single statement.",
      },
    ],
  },

  // ----------------------------------------------------------------------
  {
    slug: "transactions",
    order: 10,
    title: "Transactions & Data Integrity",
    summary:
      "ACID, atomic transactions, race conditions, select_for_update, idempotency — designing schemas that survive concurrent writes.",
    difficulty: "Advanced",
    estimatedTime: "70 min",
    topics: ["ACID basics", "atomic()", "select_for_update", "Idempotency keys", "Race condition patterns"],
    lessons: [
      {
        id: "acid-and-atomic",
        title: "ACID and Django's atomic() — the basics",
        theory:
          "ACID: Atomicity (all or nothing), Consistency (constraints always hold), Isolation (concurrent transactions don't see each other's half-done work), Durability (committed = persisted). Django's transaction.atomic() wraps a block so either everything commits or nothing does.",
        analogy:
          "A bank transfer: debit A and credit B must succeed together. If the wire fails mid-transfer, neither happens.",
        dbMeaning:
          "BEGIN, work, COMMIT (or ROLLBACK on error).",
        djangoCode: `from django.db import transaction

def transfer(from_account_id, to_account_id, amount):
    with transaction.atomic():
        Account.objects.filter(pk=from_account_id).update(balance=F('balance') - amount)
        Account.objects.filter(pk=to_account_id).update(balance=F('balance') + amount)
        Transfer.objects.create(
            from_account_id=from_account_id,
            to_account_id=to_account_id,
            amount=amount,
        )`,
        sqlEquivalent: `BEGIN;
UPDATE account SET balance = balance - $amt WHERE id = $from;
UPDATE account SET balance = balance + $amt WHERE id = $to;
INSERT INTO transfer (...) VALUES (...);
COMMIT;`,
        mistakes: [
          "Sending an external API call inside atomic() — if commit fails, the side effect already happened.",
          "Catching exceptions inside atomic() and swallowing them — the transaction may still be marked broken.",
        ],
        productionTip:
          "External side effects (email, Stripe, queue) go AFTER commit using transaction.on_commit().",
        exercise:
          "Refactor a 'create order + send confirmation email' flow so the email is sent only after the order commits.",
      },
      {
        id: "select-for-update",
        title: "Race conditions and select_for_update",
        theory:
          "Two concurrent processes can both read an old value and both write a new value — last write wins, the other is lost. select_for_update() takes a row-level lock so concurrent transactions wait.",
        analogy:
          "Two people simultaneously editing the same inventory note. Without locks, one update silently overwrites the other.",
        dbMeaning:
          "SELECT ... FOR UPDATE. Other transactions block until the holder commits or rolls back.",
        djangoCode: `def decrement_inventory(product_id, qty):
    with transaction.atomic():
        product = Product.objects.select_for_update().get(pk=product_id)
        if product.inventory < qty:
            raise ValueError('Not enough stock')
        product.inventory -= qty
        product.save(update_fields=['inventory'])`,
        sqlEquivalent: `BEGIN;
SELECT * FROM product WHERE id = $1 FOR UPDATE;
UPDATE product SET inventory = inventory - $qty WHERE id = $1;
COMMIT;`,
        mistakes: [
          "select_for_update outside a transaction.atomic() — Django will raise.",
          "Holding locks for long-running work (HTTP calls inside the locked block) — others time out.",
        ],
        productionTip:
          "Prefer atomic updates with F() when possible: Product.objects.filter(pk=X, inventory__gte=qty).update(inventory=F('inventory') - qty). It avoids explicit locks entirely.",
        exercise:
          "Implement 'book the last seat' for an event reservation — single seat, many concurrent requests.",
      },
      {
        id: "idempotency",
        title: "Idempotency keys — make duplicate requests safe",
        theory:
          "Networks retry. A POST /charge can hit your server twice. Idempotency keys let the client supply a unique key per logical request; the server stores it and refuses to do the side-effect twice. The DB enforces it with a UNIQUE constraint.",
        analogy:
          "Boarding pass scanned twice — you only board once. The gate keeps a record.",
        dbMeaning:
          "A small table (idempotency_key, request_hash, response, created_at) with UNIQUE(idempotency_key).",
        djangoCode: `class IdempotencyKey(models.Model):
    key         = models.CharField(max_length=80, unique=True)
    user        = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    request_hash = models.CharField(max_length=64)
    response_json = models.JSONField()
    created_at  = models.DateTimeField(auto_now_add=True)

def charge(user, amount, idempotency_key, request_hash):
    with transaction.atomic():
        existing, created = IdempotencyKey.objects.get_or_create(
            key=idempotency_key,
            defaults={'user': user, 'request_hash': request_hash, 'response_json': {}},
        )
        if not created:
            return existing.response_json  # safe replay
        # ... do the actual charge ...
        response = {'status': 'charged', 'amount': str(amount)}
        existing.response_json = response
        existing.save(update_fields=['response_json'])
        return response`,
        sqlEquivalent: `CREATE TABLE idempotency_key (
    id BIGSERIAL PRIMARY KEY,
    key VARCHAR(80) NOT NULL UNIQUE,
    ...
);`,
        mistakes: [
          "Generating idempotency_key server-side — defeats the purpose. The client must supply it.",
          "Storing the key without storing the response — replays return a different answer.",
        ],
        productionTip:
          "Idempotency keys expire (TTL 24h–7d). Add a cron job to clean them up.",
        exercise:
          "Add idempotency to a /transfers POST endpoint. What field is UNIQUE? What does the table look like?",
      },
    ],
    realWorldExamples: [
      "Stripe-style payments: idempotency-key header on every charge.",
      "Banking transfer: atomic + select_for_update to debit/credit.",
      "Inventory decrement on order placement: conditional UPDATE with WHERE inventory >= qty.",
      "Ticket booking 'last seat': row lock + check stock atomically.",
      "Webhook dedup: store event_id with UNIQUE constraint to ignore retries.",
    ],
    badVsGood: [
      {
        title: "Reading then writing balance",
        bad: "acct = ...; acct.balance -= 100; acct.save()",
        good: "Account.objects.filter(pk=acct.pk, balance__gte=100).update(balance=F('balance') - 100)",
        why: "Atomic, race-free, and only succeeds if there's enough money.",
      },
      {
        title: "Side effect inside transaction",
        bad: "with atomic(): create_order(); send_email()",
        good: "with atomic(): create_order(); transaction.on_commit(send_email)",
        why: "Email goes out only if the DB write committed.",
      },
    ],
  },

  // ----------------------------------------------------------------------
  {
    slug: "production-design",
    order: 11,
    title: "Production-Grade Schema Design",
    summary:
      "Audit fields, soft delete, status enums, UUIDs, slugs, multi-tenant, ownership, RBAC, migration strategy.",
    difficulty: "Advanced",
    estimatedTime: "90 min",
    topics: ["Audit fields", "Soft delete", "Status enums", "UUID vs int PK", "Slugs", "Multi-tenant ownership", "RBAC", "Migration strategy"],
    lessons: [
      {
        id: "audit-soft-delete",
        title: "Audit fields & soft delete",
        theory:
          "Every business table benefits from created_at, updated_at, created_by, updated_by. Soft delete (deleted_at column or is_deleted flag) preserves history while hiding rows from default queries. Hard delete is reserved for spam, GDPR erasure, etc.",
        analogy:
          "Soft delete = paper shredded but kept in a labeled box for legal reasons. Hard delete = burned.",
        dbMeaning:
          "Add nullable timestamp columns. Filter is_deleted IS NULL or deleted_at IS NULL by default.",
        djangoCode: `class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    deleted_at = models.DateTimeField(null=True, blank=True)
    class Meta:
        abstract = True

class ActiveManager(models.Manager):
    def get_queryset(self):
        return super().get_queryset().filter(deleted_at__isnull=True)

class Project(TimeStampedModel):
    name = models.CharField(max_length=120)
    objects     = ActiveManager()
    all_objects = models.Manager()  # admin/reporting can see deleted`,
        sqlEquivalent: `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
deleted_at TIMESTAMPTZ;
CREATE INDEX project_deleted_at_idx ON project(deleted_at) WHERE deleted_at IS NULL;`,
        mistakes: [
          "Hard-deleting financial or audit records — compliance violations.",
          "Forgetting to filter by deleted_at in custom queries — deleted rows appear in UI.",
        ],
        productionTip:
          "Use a partial index on (deleted_at) WHERE deleted_at IS NULL to keep 'active rows' lookups fast on huge tables.",
        exercise:
          "Convert an existing model to soft delete. What queries change? What new index do you add?",
      },
      {
        id: "uuid-slug-status",
        title: "Status enums, UUIDs, slugs",
        theory:
          "Use TextChoices for enums + CheckConstraint to enforce values. Use UUID for public-facing IDs to avoid enumeration. Use slugs for human-readable URLs.",
        analogy:
          "Internal IDs = warehouse barcodes. UUIDs = anonymous claim tickets. Slugs = the friendly name on the package.",
        dbMeaning:
          "TextChoices → VARCHAR + CheckConstraint. UUID → UUID column with default uuid4. Slug → unique VARCHAR.",
        djangoCode: `import uuid

class Project(models.Model):
    class Status(models.TextChoices):
        DRAFT     = 'draft', 'Draft'
        ACTIVE    = 'active', 'Active'
        ARCHIVED  = 'archived', 'Archived'

    public_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    slug      = models.SlugField(unique=True)
    name      = models.CharField(max_length=120)
    status    = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)

    class Meta:
        constraints = [
            models.CheckConstraint(
                check=models.Q(status__in=[s[0] for s in Status.choices]),
                name='project_status_valid',
            ),
        ]
        indexes = [
            models.Index(fields=['status', 'public_id']),
        ]`,
        sqlEquivalent: `status VARCHAR(20) CHECK (status IN ('draft','active','archived'))`,
        mistakes: [
          "Choices without CheckConstraint — invalid values can sneak in via raw SQL.",
          "Reusing slugs across tenants — clashes on a global UNIQUE.",
        ],
        productionTip:
          "Slugs are typically unique per tenant. Use UniqueConstraint(fields=['tenant', 'slug']) in multi-tenant apps.",
        exercise:
          "Add UUID + slug to an existing model with millions of rows. Plan a non-blocking migration.",
      },
      {
        id: "multi-tenant-ownership",
        title: "Multi-tenant ownership & RBAC schema",
        theory:
          "In SaaS, every business row belongs to a Tenant (Org, Workspace). Add tenant_id to every business table, index it, and gate every query through middleware. Roles & Permissions live in a Membership join.",
        analogy:
          "Apartment building: every unit has the same shape but locked doors. Tenants can never see into each other's units.",
        dbMeaning:
          "tenant_id BIGINT NOT NULL on every business table, plus a Membership(tenant, user, role).",
        djangoCode: `class Tenant(models.Model):
    name = models.CharField(max_length=120)
    slug = models.SlugField(unique=True)

class Membership(models.Model):
    class Role(models.TextChoices):
        OWNER = 'owner', 'Owner'
        ADMIN = 'admin', 'Admin'
        MEMBER = 'member', 'Member'
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='memberships')
    user   = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='memberships')
    role   = models.CharField(max_length=20, choices=Role.choices)
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['tenant', 'user'], name='uniq_tenant_member'),
        ]
        indexes = [models.Index(fields=['user', 'tenant'])]

class TenantOwnedModel(models.Model):
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='+')
    class Meta:
        abstract = True
        indexes = [models.Index(fields=['tenant'])]

class Project(TenantOwnedModel):
    name = models.CharField(max_length=120)
    slug = models.SlugField()
    class Meta(TenantOwnedModel.Meta):
        constraints = [
            models.UniqueConstraint(fields=['tenant', 'slug'], name='uniq_project_per_tenant'),
        ]`,
        sqlEquivalent: `-- Every business table: tenant_id BIGINT NOT NULL REFERENCES tenant(id)
-- Add tenant_id as leading column of most composite indexes.`,
        mistakes: [
          "Forgetting tenant_id on a query → cross-tenant data leak (a catastrophic bug).",
          "tenant_id as the trailing column of indexes — most queries filter by tenant first.",
        ],
        productionTip:
          "Wrap querysets in a TenantAwareManager that auto-injects tenant_id. Make tenant-less queries an explicit opt-in for admin/reporting.",
        exercise:
          "Take a single-tenant model and make it tenant-aware. Show schema changes, indexes, and how you'd backfill an existing 'default' tenant.",
      },
      {
        id: "migration-strategy",
        title: "Backwards-compatible migration strategy",
        theory:
          "Production deploys are rolling — old code and new code coexist for minutes. Schema changes must be safe in both directions for that window. Common pattern: add-nullable → backfill → make-not-null → deploy code that uses it → remove old code paths.",
        analogy:
          "Renovating a hotel one floor at a time. Guests must keep functioning on the other floors.",
        dbMeaning:
          "Three or four-step migrations; never combine add-column + make-not-null + add-index in one deploy on a hot table.",
        djangoCode: `# Step 1: Add nullable column
class Migration(migrations.Migration):
    operations = [migrations.AddField(
        model_name='order', name='currency',
        field=models.CharField(max_length=3, null=True),
    )]

# Step 2: backfill
class Migration(migrations.Migration):
    operations = [migrations.RunPython(
        lambda apps, schema_editor: apps.get_model('shop', 'Order').objects.filter(currency__isnull=True).update(currency='USD'),
        reverse_code=migrations.RunPython.noop,
    )]

# Step 3: enforce NOT NULL
class Migration(migrations.Migration):
    operations = [migrations.AlterField(
        model_name='order', name='currency',
        field=models.CharField(max_length=3),
    )]`,
        sqlEquivalent: `ALTER TABLE order ADD COLUMN currency VARCHAR(3) NULL;
UPDATE order SET currency = 'USD' WHERE currency IS NULL;
ALTER TABLE order ALTER COLUMN currency SET NOT NULL;`,
        mistakes: [
          "Adding NOT NULL with no default on a large table — locks and fails.",
          "Renaming columns directly — old code reads NULLs in production.",
        ],
        productionTip:
          "Use 'expand and contract': add new column, dual-write, migrate readers, drop old column. Slow but safe.",
        exercise:
          "Rename `Customer.fullname` to `display_name` on a 50M-row table without downtime. Write the migration plan.",
      },
    ],
    realWorldExamples: [
      "GDPR right-to-erasure replaces personal fields with placeholders rather than deleting rows.",
      "Multi-tenant SaaS leaks user data when a query forgets tenant_id (real, headline-making incidents).",
      "Rolling deploy: a column rename causes a 5-minute outage because old workers can't find the new column.",
      "Soft-deleted users counted in 'active users' metric because of a missing filter.",
      "UUID public_ids shipped in URLs after seeing scrapers enumerate integer IDs.",
    ],
    badVsGood: [
      {
        title: "Single migration that locks the table",
        bad: "ADD COLUMN NOT NULL DEFAULT 'X' on 50M rows",
        good: "Add nullable → backfill in batches → flip to NOT NULL",
        why: "Avoids long locks and rolling-deploy errors.",
      },
      {
        title: "Single tenant_id forgotten",
        bad: "Project.objects.all()",
        good: "Project.objects.filter(tenant=request.tenant)",
        why: "Cross-tenant leakage is a P0 incident.",
      },
    ],
  },

  // ----------------------------------------------------------------------
  {
    slug: "advanced-topics",
    order: 12,
    title: "Advanced: Multi-tenancy, RBAC, Audit, Historical Tables",
    summary:
      "Production patterns most curricula skip: audit logs, event logs, idempotency, race-free counters, partial uniques, large-table partitioning.",
    difficulty: "Advanced",
    estimatedTime: "120 min",
    topics: ["RBAC schema", "Audit logging", "Activity/event log", "Historical tables", "Idempotency keys", "Race conditions", "Composite & partial indexes", "Reporting tables", "Large-table partitioning"],
    lessons: [
      {
        id: "rbac",
        title: "RBAC schema — roles, permissions, memberships",
        theory:
          "Role-Based Access Control: User → Membership → Role → Permission. Roles aggregate permissions; memberships connect users to a tenant with a role. Permissions are normalized so policies are testable and auditable.",
        analogy:
          "A keycard system — your card (membership) carries a role; the role decides which doors (permissions) open.",
        dbMeaning:
          "Many-to-many between Role and Permission; Membership ties User to Tenant with a Role.",
        djangoCode: `class Permission(models.Model):
    codename = models.CharField(max_length=80, unique=True)  # 'invoice.create'
    description = models.CharField(max_length=200, blank=True)

class Role(models.Model):
    tenant      = models.ForeignKey('Tenant', on_delete=models.CASCADE, related_name='roles')
    name        = models.CharField(max_length=60)
    permissions = models.ManyToManyField(Permission, related_name='roles')

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['tenant', 'name'], name='uniq_role_per_tenant'),
        ]

class Membership(models.Model):
    tenant = models.ForeignKey('Tenant', on_delete=models.CASCADE, related_name='memberships')
    user   = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='memberships')
    role   = models.ForeignKey(Role, on_delete=models.PROTECT, related_name='memberships')

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['tenant', 'user'], name='uniq_member'),
        ]
        indexes = [
            models.Index(fields=['user', 'tenant']),
        ]`,
        sqlEquivalent: `permission(codename UNIQUE)
role(id, tenant_id, name) UNIQUE(tenant_id, name)
role_permission(role_id, permission_id) UNIQUE
membership(tenant_id, user_id, role_id) UNIQUE(tenant_id, user_id)`,
        mistakes: [
          "Hard-coding role names in code (`if user.role == 'admin'`). Check permissions instead.",
          "Global roles across tenants — leak admin across organizations.",
        ],
        productionTip:
          "Permissions are stable codenames; roles are tenant-tunable. UI for tenants to assemble custom roles from your permission catalog.",
        exercise:
          "Add a 'billing.read' permission and a 'Finance' role that includes it. Sketch the data inserts.",
      },
      {
        id: "audit-log",
        title: "Audit logs vs activity logs",
        theory:
          "Audit log: who-did-what-when, immutable, append-only. Activity log: same shape but user-facing (notifications, feeds). Both grow large; partition or archive periodically.",
        analogy:
          "Audit log = CCTV footage. Activity log = the highlight reel in the lobby TV.",
        dbMeaning:
          "(actor_id, tenant_id, action, target_type, target_id, occurred_at, metadata JSONB). UNIQUE on a request_id if you want dedup.",
        djangoCode: `class AuditLog(models.Model):
    tenant      = models.ForeignKey('Tenant', on_delete=models.CASCADE, related_name='audit_logs')
    actor       = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    action      = models.CharField(max_length=80)  # 'invoice.created'
    target_type = models.CharField(max_length=80)
    target_id   = models.BigIntegerField()
    metadata    = models.JSONField(default=dict, blank=True)
    occurred_at = models.DateTimeField(default=timezone.now, db_index=True)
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
        ]`,
        sqlEquivalent: `CREATE INDEX audit_tenant_time ON audit_log(tenant_id, occurred_at DESC);
CREATE INDEX audit_target ON audit_log(target_type, target_id);`,
        mistakes: [
          "Storing only 'before' state without 'after' — investigations are guesswork.",
          "Letting audit logs cascade-delete with the target — defeats audit purpose.",
        ],
        productionTip:
          "Audit log writes must never block the user path. Use a queue or write inside the same transaction with on_commit hooks.",
        exercise:
          "Design an audit log entry for 'invoice marked paid'. What fields do you store? What does the partial-unique-on-request-id protect against?",
      },
      {
        id: "partial-uniques",
        title: "Partial / conditional unique constraints",
        theory:
          "Some uniqueness applies only in certain states ('one default address per customer', 'one active subscription per user'). Conditional UniqueConstraint maps to a partial unique index.",
        analogy:
          "There can be only one heir at a time — but past kings still get to exist.",
        dbMeaning:
          "UNIQUE INDEX ... WHERE condition.",
        djangoCode: `class Subscription(models.Model):
    user      = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='subscriptions')
    status    = models.CharField(max_length=20)  # 'active'|'cancelled'|'past_due'
    started_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['user'],
                condition=models.Q(status='active'),
                name='one_active_subscription_per_user',
            ),
        ]`,
        sqlEquivalent: `CREATE UNIQUE INDEX one_active_subscription_per_user
    ON subscription(user_id) WHERE status = 'active';`,
        mistakes: [
          "Enforcing this in Python only — concurrent requests both pass.",
          "Forgetting to migrate existing duplicates before adding the constraint.",
        ],
        productionTip:
          "Add the constraint after cleaning data. The migration that adds it should fail loudly if duplicates exist — fix them first.",
        exercise:
          "Encode 'at most one open ticket per (assignee, customer)' as a conditional unique constraint.",
      },
      {
        id: "partitioning-large-tables",
        title: "Designing for very large tables",
        theory:
          "When a table grows past tens of millions of rows, plan partitioning, archival, and query patterns up front. Common: range-partition by month for events/transactions. Hot data stays fast; cold data archives or moves to cheaper storage.",
        analogy:
          "Library moves each year's newspapers to a different floor — you only walk the current floor when reading today's news.",
        dbMeaning:
          "Native Postgres declarative partitioning (CREATE TABLE ... PARTITION BY RANGE (occurred_at)). Each partition is a separate table; queries are routed.",
        djangoCode: `# Django doesn't ship native partitioning, but the model can describe the parent.
class Event(models.Model):
    tenant      = models.ForeignKey('Tenant', on_delete=models.CASCADE)
    occurred_at = models.DateTimeField()
    payload     = models.JSONField()

    class Meta:
        indexes = [
            models.Index(fields=['tenant', 'occurred_at']),
        ]
# Add monthly partitions via a manual SQL migration:
# CREATE TABLE event_2026_05 PARTITION OF event
#   FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');`,
        sqlEquivalent: `CREATE TABLE event (
    id BIGSERIAL,
    tenant_id BIGINT NOT NULL,
    occurred_at TIMESTAMPTZ NOT NULL,
    payload JSONB NOT NULL
) PARTITION BY RANGE (occurred_at);`,
        mistakes: [
          "Partitioning too early — operational complexity outweighs benefits on small tables.",
          "Forgetting a default partition or pre-creating future partitions — inserts fail at midnight.",
        ],
        productionTip:
          "Automate partition creation/dropping with a scheduled job. Reserve partitioning for tables with predictable growth and time-based queries.",
        exercise:
          "Design partitioning for a 'transaction' table where 90% of queries hit the last 90 days.",
      },
    ],
    realWorldExamples: [
      "RBAC with custom roles per tenant — each tenant assembles permissions into their own roles.",
      "Audit log table partitioned monthly to keep recent reads fast.",
      "Idempotency key UNIQUE on every billing endpoint.",
      "Soft delete + partial index on (deleted_at IS NULL) for active rows.",
      "Reporting tables fed by nightly jobs to keep dashboards instant.",
    ],
    badVsGood: [
      {
        title: "Audit log without time index",
        bad: "Single-column index on action",
        good: "Composite (tenant_id, occurred_at DESC)",
        why: "Most queries are 'tenant X, latest N events' — composite serves both filter and sort.",
      },
      {
        title: "Subscriptions without partial unique",
        bad: "User can accidentally have two active subscriptions",
        good: "UniqueConstraint(fields=['user'], condition=Q(status='active'))",
        why: "DB blocks the double-write at the lowest level.",
      },
    ],
  },
];

export function getModuleBySlug(slug) {
  return modules.find((m) => m.slug === slug);
}
