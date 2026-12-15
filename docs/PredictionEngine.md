# Prediction engine

The calculation is deterministic and read-only. Only non-archived FINISHED lots with non-archived, internally consistent cycles in a compatible dimension contribute. kg/g normalize to g, L/ml to ml, and pcs to pcs. Each daily rate is normalized original quantity divided by the completed calendar-day duration, with a one-day minimum for same-day completion. Average, minimum, maximum, median and count are displayed in the product's default unit.

Zero, one, two–four and five-or-more valid cycles yield NO_PREDICTION, LOW, MEDIUM and HIGH confidence respectively. Confidence measures sample count, not guaranteed accuracy. No active lot gives NO_ACTIVE_INVENTORY; no valid compatible history or opening date gives PREDICTION_UNAVAILABLE.

The active lot's original quantity divided by **median** daily use gives estimated total days; elapsed local calendar days since opening are subtracted. This is a baseline estimate, not measured remaining stock. The finish date is the opening date plus the estimated duration rounded down. Negative remaining days are LIKELY_FINISHED; zero through seven are LIKELY_RUNNING_LOW; more than seven are CURRENTLY_USING. Predictions never alter lot state.
