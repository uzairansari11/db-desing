# Exercises Index

A growing collection of practice problems. Each exercise in the app ships with:

- A problem statement
- 3 progressive hints
- A model answer (Django model where applicable)
- An explanation of why the answer works
- A production improvement note

Below is a quick index by module. Open the app's `/exercises` page for filters, search, and full content.

## Foundations
- Sketch a Student model
- Choose between natural and surrogate keys
- Fix a denormalized Enrollment table
- List candidate keys of a User table
- Migrate a CSV column to a related table

## ER Modeling
- Model a hotel booking system
- Choose cardinalities (Notification, Subscription, Tag)
- Identify weak entities in Customer/Order/OrderItem/Address
- Translate a SaaS spec into a schema
- Detect a hidden many-to-many (authors)

## Django Fields
- Money column done right
- null vs blank decision
- TextChoices + CheckConstraint
- Add a UUID public_id to a 5M-row table
- Audit fields baseline (TimeStampedModel)

## Relationships
- User → Profile (1-1)
- Through model with extra fields
- Two FKs to the same target
- Generic comments — yes or no?
- Self-referential FK for replies

## on_delete
- Pick on_delete for Order.customer
- SET_NULL on Article.author
- Cart vs Order deletion semantics
- RESTRICT vs PROTECT
- DO_NOTHING with triggers

## Normalization
- Normalize Invoice table to 3NF
- Denormalize a counter safely (Post.comment_count)
- Design a daily reporting table
- Detect 3NF violation
- When to denormalize — defend with numbers

## Constraints
- Prevent duplicate emails
- One primary address per customer (conditional UNIQUE)
- Quantity > 0 (CheckConstraint)
- End-after-start booking
- Composite unique per tenant

## Indexing
- Email login index
- Composite index for customer history
- Partial index for active rows
- Index order matters
- Cleaning up unused indexes

## Query Performance
- Kill N+1 on Order list
- Prefetch nested relations
- Race-free view counter
- Cursor pagination
- Subquery for latest child

## Transactions
- Atomic transfer (race-safe)
- Book the last seat
- Send email after commit
- Idempotency key for /charge
- Inventory decrement without locks

## Production Design
- Add soft delete
- Make a model tenant-aware
- RBAC tables
- Audit log schema
- Online rename of a column (50M rows)

## Advanced Topics
- One active subscription per user
- Idempotency table
- Partition a large event table
- Soft-delete + partial unique
- Webhook dedup

---

**How to use**: read the problem, brainstorm in your editor for 5 minutes before peeking at hints. Write the Django model from scratch; only then open the model answer to compare.
