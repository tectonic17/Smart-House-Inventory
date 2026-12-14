# Lot state machine

New lots are STORED by default; explicit immediate use creates IN_USE if no other active lot exists. STORED → IN_USE checks the active-lot invariant and accepts an opened date. IN_USE → FINISHED requires an explicit finish date and atomically creates a usage cycle. FINISHED → IN_USE explicitly removes that cycle and moves any other active lot to STORED in the same transaction. FINISHED lots cannot be edited until reverted. Other transitions are rejected.

Archiving is an independent flag, not a state. Archiving an active lot frees its active slot; archiving a finished lot preserves its cycle but removes it from normal statistics. Archiving a product atomically archives all its lots; an active lot requires explicit confirmation. Archived records cannot be operated on through normal routes. SQLite's partial unique index is the final guard against concurrent activation.

Dates are UTC calendar dates. Purchase dates cannot be future dates; opened dates must be between purchase date and today; finish dates must be between opened date and today. Missing opened dates default to purchase date. A stored lot can be given its actual opened date when started.
