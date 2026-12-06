
import pytest

from ai_evaluation.answer_validator import (
    calculate_reference_answer,
    validate_answer,
)


@pytest.fixture
def sample_graph():
    return {
        "nodes": [
            {"id": "inspection", "label": "Quality Inspection"},
            {"id": "rework", "label": "Rework"},
            {"id": "packaging", "label": "Packaging"},
        ],
        "edges": [
            {
                "source": "inspection",
                "target": "rework",
                "condition": "no",
            },
            {
                "source": "inspection",
                "target": "packaging",
                "condition": "yes",
            },
        ],
    }


def test_calculate_reference_answer(sample_graph):
    query = {
        "type": "next_node",
        "node_id": "inspection",
        "condition": "no",
    }

    result = calculate_reference_answer(sample_graph, query)

    assert result == "Rework"


def test_model_answer_is_correct():
    result = validate_answer(
        "The next process is Rework.",
        "Rework",
    )

    assert result["is_correct"] is True


def test_model_answer_is_incorrect():
    result = validate_answer(
        "Packaging",
        "Rework",
    )

    assert result["is_correct"] is False


def test_ambiguous_graph_raises_error(sample_graph):
    query = {
        "type": "next_node",
        "node_id": "inspection",
    }

    with pytest.raises(ValueError):
        calculate_reference_answer(sample_graph, query)
