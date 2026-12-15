# Lot state machine

A new purchase is STORED with no opening date unless the user explicitly chooses immediate use and supplies an opening date. STORED → IN_USE requires an explicit opening date and no other active lot. IN_USE → FINISHED requires an explicit finish date and transactionally creates a usage cycle. FINISHED → IN_USE is an explicit undo: it removes the cycle and moves any other active lot to STORED with a null opening date. That demoted lot needs a fresh opening date when restarted. Other transitions are rejected.

STORED fields can be edited with partial updates; an IN_USE lot permits notes-only edits; FINISHED lots require a revert before editing. Archived lots are terminal for ordinary operations. Product archive atomically archives its lots, requiring confirmation when one is active. Archive preserves completed cycles, but archived lots do not contribute to normal predictions.

Date-only values use the household server's local calendar day, stored as UTC-midnight date representations to avoid timezone shifts. Purchase and opened dates cannot be in the future, opening cannot precede purchase, and finishing cannot precede opening. Same-day completion counts as one day: an approximation because times of day are not recorded.
