
"""Independently calculate and validate diagram reasoning answers."""

import re


def normalize_answer(answer: str) -> str:
    """Normalize text before comparing answers."""

    if not isinstance(answer, str) or not answer.strip():
        return ""

    answer = answer.lower().strip()
    answer = re.sub(r"[^\w\s]", "", answer)
    answer = re.sub(r"\s+", " ", answer)

    prefixes = (
        "the answer is ",
        "answer is ",
        "answer ",
        "the next process is ",
        "the next step is ",
        "the next node is ",
        "it goes to ",
        "it proceeds to ",
    )

    for prefix in prefixes:
        if answer.startswith(prefix):
            answer = answer[len(prefix):]
            break

    return answer.strip()


def calculate_reference_answer(graph: dict, query: dict) -> str:
    """
    Calculate the expected answer using graph data.

    Supported query:
        {
            "type": "next_node",
            "node_id": "inspection",
            "condition": "no"
        }
    """

    if not isinstance(graph, dict) or not isinstance(query, dict):
        raise ValueError("Graph and query must be dictionaries.")

    if query.get("type") != "next_node":
        raise ValueError("Unsupported query type.")

    nodes = graph.get("nodes", [])
    edges = graph.get("edges", [])
    source_id = query.get("node_id")

    if not isinstance(nodes, list) or not isinstance(edges, list):
        raise ValueError("Graph nodes and edges must be lists.")

    if not source_id:
        raise ValueError("Query must contain a node_id.")

    node_lookup = {
        node["id"]: node
        for node in nodes
        if isinstance(node, dict) and "id" in node
    }

    if source_id not in node_lookup:
        raise ValueError(f"Source node not found: {source_id}")

    outgoing_edges = [
        edge for edge in edges
        if isinstance(edge, dict)
        and edge.get("source") == source_id
    ]

    if "condition" in query:
        expected_condition = normalize_answer(query["condition"])

        outgoing_edges = [
            edge for edge in outgoing_edges
            if normalize_answer(edge.get("condition", ""))
            == expected_condition
        ]

    if len(outgoing_edges) != 1:
        raise ValueError(
            "Expected exactly one matching outgoing edge. "
            "Check the graph and query conditions."
        )

    target_id = outgoing_edges[0].get("target")

    if target_id not in node_lookup:
        raise ValueError(f"Target node not found: {target_id}")

    target_label = node_lookup[target_id].get("label")

    if not isinstance(target_label, str) or not target_label.strip():
        raise ValueError("Target node has no valid label.")

    return target_label.strip()


def validate_answer(
    model_answer: str,
    reference_answer: str,
    accepted_answers: list[str] | None = None
) -> dict:
    """Compare the model response with independently verified answers."""

    if not reference_answer or not reference_answer.strip():
        raise ValueError("Reference answer cannot be empty.")

    valid_answers = [reference_answer]

    if accepted_answers:
        valid_answers.extend(accepted_answers)

    normalized_valid = {
        normalize_answer(answer)
        for answer in valid_answers
        if isinstance(answer, str) and answer.strip()
    }

    normalized_model = normalize_answer(model_answer)

    is_correct = (
        bool(normalized_model)
        and normalized_model in normalized_valid
    )

    return {
        "model_answer": model_answer,
        "reference_answer": reference_answer,
        "normalized_answer": normalized_model,
        "is_correct": is_correct
    }
