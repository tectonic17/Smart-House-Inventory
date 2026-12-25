# Data model

- **Product**: identity, category, default unit, notes, archive flag and persistent `selected` shopping-list flag. A product has many purchases.
- **Purchase**: one independent lot, with original quantity/unit, purchase date, nullable opened date, state, notes and archive flag. A stored lot has no opening date; an active lot requires one. A product can have multiple stored lots and one active, non-archived lot.
- **UsageCycle**: at most one per purchase, created on completion; stores start, finish, day count and normalized daily usage snapshots. A revert deletes this cycle as an explicit undo. Archives do not delete cycles.

SQLite custom SQL retains a partial unique index for one non-archived IN_USE lot per product, an active-name `lower(name)` unique index (SQLite's built-in ASCII case folding), positive quantity and valid-state CHECKs, and foreign keys. The migration runner—not Prisma schema synchronization—owns these constraints. Archive flags hide lots and cycles from normal calculations; archived lots do not block changing a product's default unit. Legacy STORED opening dates are cleared during migration because the previous implementation could have fabricated them. Finished and active dates and cycles are preserved.
