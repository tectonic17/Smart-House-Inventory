# Prediction engine

Only non-archived FINISHED lots with valid non-archived usage cycles in the product's dimension contribute. Quantity is normalized to g, ml or pcs. Days used are the difference between UTC calendar dates, with a minimum of one day for same-day use. Daily usage is normalized quantity divided by days used. Statistics report average, minimum, maximum and median converted to the product's default unit.

Confidence is NO_PREDICTION for zero valid cycles, LOW for one, MEDIUM for two to four and HIGH for five or more. It describes sample count, not accuracy. With no active lot, status is NO_ACTIVE_INVENTORY; with an active lot but no history it is PREDICTION_UNAVAILABLE, with no fabricated date.

The estimate divides the active lot's **original** quantity by historical average daily usage and subtracts elapsed calendar days since opening. This is a baseline, not a measured remaining quantity. The estimated finish date is opened date plus the estimated duration, rounded down to a calendar day. Remaining days above seven are CURRENTLY_USING, one through seven LIKELY_RUNNING_LOW, and zero or less LIKELY_FINISHED. The interface explicitly labels the limitation.
