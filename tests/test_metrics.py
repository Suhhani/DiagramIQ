
import pytest

from ai_evaluation.metrics import calculate_metrics


@pytest.fixture
def sample_results():
    return [
        {
            "task_id": "DIAGRAM001",
            "question_type": "decision_reasoning",
            "difficulty": "easy",
            "model_answer": "Rework",
            "is_correct": True
        },
        {
            "task_id": "DIAGRAM002",
            "question_type": "path_tracing",
            "difficulty": "medium",
            "model_answer": "Packaging",
            "is_correct": False
        },
        {
            "task_id": "DIAGRAM003",
            "question_type": "decision_reasoning",
            "difficulty": "hard",
            "model_answer": "",
            "is_correct": False
        },
        {
            "task_id": "DIAGRAM004",
            "question_type": "path_tracing",
            "difficulty": "easy",
            "model_answer": "Inspection",
            "is_correct": True
        }
    ]


def test_overall_metrics(sample_results):
    metrics = calculate_metrics(sample_results)

    assert metrics["overall"]["total_questions"] == 4
    assert metrics["overall"]["correct"] == 2
    assert metrics["overall"]["incorrect"] == 2
    assert metrics["overall"]["unanswered"] == 1
    assert metrics["overall"]["accuracy"] == 50.0


def test_question_type_breakdown(sample_results):
    metrics = calculate_metrics(sample_results)

    decision = metrics["by_question_type"]["decision_reasoning"]

    assert decision["total"] == 2
    assert decision["correct"] == 1
    assert decision["accuracy"] == 50.0


def test_difficulty_breakdown(sample_results):
    metrics = calculate_metrics(sample_results)

    easy = metrics["by_difficulty"]["easy"]

    assert easy["total"] == 2
    assert easy["correct"] == 2
    assert easy["accuracy"] == 100.0


def test_answer_rate(sample_results):
    metrics = calculate_metrics(sample_results)

    assert metrics["overall"]["answer_rate"] == 75.0
    assert metrics["overall"]["answered_accuracy"] == 66.67


def test_error_analysis(sample_results):
    metrics = calculate_metrics(sample_results)

    assert metrics["error_analysis"]["incorrect_answers"] == 1
    assert metrics["error_analysis"]["unanswered_questions"] == 1


def test_empty_results():
    metrics = calculate_metrics([])

    assert metrics["overall"]["total_questions"] == 0
    assert metrics["overall"]["accuracy"] == 0
    assert metrics["by_question_type"] == {}
    assert metrics["by_difficulty"] == {}


def test_invalid_result_raises_error():
    with pytest.raises(ValueError):
        calculate_metrics([{"question_type": "path_tracing"}])
