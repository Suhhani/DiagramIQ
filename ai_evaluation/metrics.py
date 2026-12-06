
"""Calculate performance metrics for DiagramIQ evaluations."""

from collections import defaultdict
from typing import Any


def _calculate_breakdown(
    results: list[dict],
    category: str
) -> dict:
    """Calculate accuracy for each question category."""

    groups = defaultdict(lambda: {"total": 0, "correct": 0})

    for result in results:
        label = result.get(category) or "unknown"

        groups[label]["total"] += 1

        if result["is_correct"]:
            groups[label]["correct"] += 1

    breakdown = {}

    for label, counts in groups.items():
        total = counts["total"]
        correct = counts["correct"]

        breakdown[label] = {
            "total": total,
            "correct": correct,
            "incorrect": total - correct,
            "accuracy": round((correct / total) * 100, 2)
        }

    return breakdown


def calculate_metrics(results: list[dict[str, Any]]) -> dict:
    """
    Calculate overall and category-wise evaluation metrics.

    Each result must contain:
        is_correct: bool

    Recommended additional fields:
        task_id, question_type, difficulty, model_answer
    """

    if not isinstance(results, list):
        raise ValueError("Results must be provided as a list.")

    for index, result in enumerate(results):
        if not isinstance(result, dict):
            raise ValueError(f"Result at index {index} must be a dictionary.")

        if not isinstance(result.get("is_correct"), bool):
            raise ValueError(
                f"Result at index {index} must contain a boolean is_correct."
            )

        if not isinstance(result.get("model_answer", ""), str):
            raise ValueError(
                f"Model answer at index {index} must be a string."
            )

    total = len(results)

    correct = sum(
        1 for result in results if result["is_correct"]
    )

    unanswered = sum(
        1 for result in results
        if not result.get("model_answer", "").strip()
    )

    incorrect = total - correct
    answered = total - unanswered

    accuracy = (correct / total * 100) if total else 0
    answer_rate = (answered / total * 100) if total else 0
    answered_accuracy = (
        correct / answered * 100
        if answered else 0
    )

    return {
        "overall": {
            "total_questions": total,
            "correct": correct,
            "incorrect": incorrect,
            "unanswered": unanswered,
            "accuracy": round(accuracy, 2),
            "answer_rate": round(answer_rate, 2),
            "answered_accuracy": round(answered_accuracy, 2)
        },
        "by_question_type": _calculate_breakdown(
            results, "question_type"
        ),
        "by_difficulty": _calculate_breakdown(
            results, "difficulty"
        ),
        "error_analysis": {
            "incorrect_answers": incorrect - unanswered,
            "unanswered_questions": unanswered
        }
    }
