
import pytest

from ai_evaluation.circuit_evidence import generate_circuit_evidence
from ai_evaluation.evidence_checker import (
    check_circuit_connectivity_evidence,
)


@pytest.fixture
def circuit_graph():
    return {
        "nodes": [
            {"id": "BAT1.positive", "type": "terminal"},
            {"id": "R1.1", "type": "terminal"},
            {"id": "R1.2", "type": "terminal"},
            {"id": "N1", "type": "net"},
            {"id": "N2", "type": "net"},
            {"id": "BAT1", "type": "component"},
        ],
        "edges": [
            {
                "id": "E_COMP_TERM_BAT1_positive",
                "source": "BAT1",
                "target": "BAT1.positive",
                "type": "component_to_terminal",
            },
            {
                "id": "E_TERM_NET_BAT1_positive_N1",
                "source": "BAT1.positive",
                "target": "N1",
                "type": "terminal_to_net",
            },
            {
                "id": "E_TERM_NET_R1_1_N1",
                "source": "R1.1",
                "target": "N1",
                "type": "terminal_to_net",
            },
            {
                "id": "E_TERM_NET_R1_2_N2",
                "source": "R1.2",
                "target": "N2",
                "type": "terminal_to_net",
            },
        ],
    }


def test_generate_same_net_evidence(circuit_graph):
    query = {
        "operation": "same_net",
        "terminals": ["BAT1.positive", "R1.1"],
    }

    result = generate_circuit_evidence(circuit_graph, query)

    assert result["expected_answer"] is True
    assert set(result["evidence_node_ids"]) == {
        "BAT1.positive", "R1.1", "N1"
    }
    assert set(result["evidence_edge_ids"]) == {
        "E_TERM_NET_BAT1_positive_N1",
        "E_TERM_NET_R1_1_N1",
    }


def test_generate_different_net_evidence(circuit_graph):
    query = {
        "operation": "same_net",
        "terminals": ["BAT1.positive", "R1.2"],
    }

    result = generate_circuit_evidence(circuit_graph, query)

    assert result["expected_answer"] is False
    assert set(result["evidence_node_ids"]) == {
        "BAT1.positive", "R1.2", "N1", "N2"
    }


def test_verify_valid_yes_evidence(circuit_graph):
    query = {
        "operation": "same_net",
        "terminals": ["BAT1.positive", "R1.1"],
    }

    generated = generate_circuit_evidence(circuit_graph, query)

    result = check_circuit_connectivity_evidence(
        circuit_graph,
        query,
        generated["evidence_node_ids"],
        generated["evidence_edge_ids"],
        expected_answer=True,
    )

    assert result["is_supported"] is True
    assert result["calculated_answer"] is True


def test_verify_valid_no_evidence(circuit_graph):
    query = {
        "operation": "same_net",
        "terminals": ["BAT1.positive", "R1.2"],
    }

    generated = generate_circuit_evidence(circuit_graph, query)

    result = check_circuit_connectivity_evidence(
        circuit_graph,
        query,
        generated["evidence_node_ids"],
        generated["evidence_edge_ids"],
        expected_answer=False,
    )

    assert result["is_supported"] is True
    assert result["calculated_answer"] is False


def test_reject_unnecessary_component_edge(circuit_graph):
    query = {
        "operation": "same_net",
        "terminals": ["BAT1.positive", "R1.1"],
    }

    generated = generate_circuit_evidence(circuit_graph, query)

    result = check_circuit_connectivity_evidence(
        circuit_graph,
        query,
        generated["evidence_node_ids"],
        generated["evidence_edge_ids"] + [
            "E_COMP_TERM_BAT1_positive"
        ],
        expected_answer=True,
    )

    assert result["is_supported"] is False
    assert "E_COMP_TERM_BAT1_positive" in result["invalid_connections"]


def test_reject_incorrect_expected_answer(circuit_graph):
    query = {
        "operation": "same_net",
        "terminals": ["BAT1.positive", "R1.1"],
    }

    generated = generate_circuit_evidence(circuit_graph, query)

    result = check_circuit_connectivity_evidence(
        circuit_graph,
        query,
        generated["evidence_node_ids"],
        generated["evidence_edge_ids"],
        expected_answer=False,
    )

    assert result["is_supported"] is False
    assert result["answer_mismatch"] is True


def test_reject_unknown_terminal(circuit_graph):
    query = {
        "operation": "same_net",
        "terminals": ["BAT1.positive", "UNKNOWN.1"],
    }

    with pytest.raises(ValueError):
        generate_circuit_evidence(circuit_graph, query)


def test_reject_invalid_query(circuit_graph):
    query = {
        "operation": "different_operation",
        "terminals": ["BAT1.positive", "R1.1"],
    }

    with pytest.raises(ValueError):
        generate_circuit_evidence(circuit_graph, query)
