_ERROR_CATEGORIES = ("incorrect", "unparseable", "missing")


def categorize_outcomes(outcomes):
    """Group non-correct outcomes into machine-readable error categories."""
    return {
        category: [
            outcome for outcome in outcomes
            if outcome["status"] == category
        ]
        for category in _ERROR_CATEGORIES
    }
