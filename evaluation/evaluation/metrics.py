import re
from collections import Counter


_ANSWER_PREFIX = re.compile(
    r"^(?:(?:the\s+)?answer\s*(?::|=|\bis\b)\s*)?(yes|no|true|false)\b",
    re.IGNORECASE,
)
_STATUSES = ("correct", "incorrect", "unparseable", "missing")


def normalize_same_net_response(response):
    """Return a Boolean for a clear Yes/No or Boolean response; otherwise None."""
    if isinstance(response, bool):
        return response

    if not isinstance(response, str):
        return None

    match = _ANSWER_PREFIX.match(response.strip())
    if match is None:
        return None

    return match.group(1).lower() in ("yes", "true")


def summarize_outcomes(outcomes, denominator):
    """Summarize outcome counts and end-to-end accuracy."""
    counts = Counter(outcome["status"] for outcome in outcomes)
    summary = {status: counts[status] for status in _STATUSES}
    summary["accuracy"] = (
        summary["correct"] / denominator if denominator else None
    )
    return summary
