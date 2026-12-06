
import pytest

from ai_evaluation.evidence_checker import check_evidence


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
                "id": "edge_1",
                "source": "inspection",
                "target": "rework",
                "condition": "no",
            },
            {
                "id": "edge_2",
                "source": "inspection",
                "target": "packaging",
                "condition": "yes",
            },
        ],
    }


def test_valid_evidence_path(sample_graph):
    result = check_evidence(
        sample_graph,
        ["inspection", "rework"],
        ["edge_1"],
    )

    assert result["is_supported"] is True


def test_missing_node_is_rejected(sample_graph):
    result = check_evidence(
        sample_graph,
        ["inspection", "unknown"],
        ["edge_1"],
    )

    assert result["is_supported"] is False
    assert result["missing_nodes"] == ["unknown"]


def test_missing_edge_is_rejected(sample_graph):
    result = check_evidence(
        sample_graph,
        ["inspection", "rework"],
        ["unknown_edge"],
    )

    assert result["is_supported"] is False
    assert result["missing_edges"] == ["unknown_edge"]


def test_wrong_connection_is_rejected(sample_graph):
    result = check_evidence(
        sample_graph,
        ["inspection", "packaging"],
        ["edge_1"],
    )

    assert result["is_supported"] is False
    assert result["invalid_connections"] == ["edge_1"]


def test_disconnected_evidence_is_rejected(sample_graph):
    result = check_evidence(
        sample_graph,
        ["inspection", "rework", "packaging"],
        ["edge_1"],
    )

    assert result["is_supported"] is False


def test_empty_evidence_raises_error(sample_graph):
    with pytest.raises(ValueError):
        check_evidence(sample_graph, [], [])


def test_invalid_graph_raises_error():
    with pytest.raises(ValueError):
        check_evidence({}, ["a"], ["edge_1"])
