
"""Validate whether selected diagram evidence forms a valid graph path."""

from ai_evaluation.circuit_evidence import generate_circuit_evidence
def check_evidence(
    graph: dict,
    evidence_node_ids: list[str],
    evidence_edge_ids: list[str],
) -> dict:
    """
    Check whether the supplied evidence nodes and edges exist
    and form a connected path in the diagram graph.

    Evidence IDs are expected to come from the dataset metadata,
    not from the model's hidden ground-truth fields.
    """

    if not isinstance(graph, dict):
        raise ValueError("Graph must be a dictionary.")

    nodes = graph.get("nodes")
    edges = graph.get("edges")

    if not isinstance(nodes, list) or not isinstance(edges, list):
        raise ValueError("Graph must contain node and edge lists.")

    if not isinstance(evidence_node_ids, list):
        raise ValueError("Evidence node IDs must be a list.")

    if not isinstance(evidence_edge_ids, list):
        raise ValueError("Evidence edge IDs must be a list.")

    if not evidence_node_ids or not evidence_edge_ids:
        raise ValueError("Evidence must contain at least one node and edge.")

    if any(not isinstance(item, str) or not item for item in evidence_node_ids):
        raise ValueError("Evidence node IDs must be non-empty strings.")

    if any(not isinstance(item, str) or not item for item in evidence_edge_ids):
        raise ValueError("Evidence edge IDs must be non-empty strings.")

    node_lookup = {}

    for node in nodes:
        if not isinstance(node, dict) or not isinstance(node.get("id"), str):
            raise ValueError("Every graph node must have a string ID.")

        if node["id"] in node_lookup:
            raise ValueError(f"Duplicate node ID: {node['id']}")

        node_lookup[node["id"]] = node

    edge_lookup = {}

    for edge in edges:
        if not isinstance(edge, dict):
            raise ValueError("Every graph edge must be a dictionary.")

        edge_id = edge.get("id")
        source = edge.get("source")
        target = edge.get("target")

        if not all(isinstance(value, str) and value for value in (
            edge_id, source, target
        )):
            raise ValueError("Every edge needs an ID, source and target.")

        if edge_id in edge_lookup:
            raise ValueError(f"Duplicate edge ID: {edge_id}")

        if source not in node_lookup or target not in node_lookup:
            raise ValueError(f"Edge {edge_id} references an unknown node.")

        edge_lookup[edge_id] = edge

    missing_nodes = [
        node_id for node_id in evidence_node_ids
        if node_id not in node_lookup
    ]

    missing_edges = [
        edge_id for edge_id in evidence_edge_ids
        if edge_id not in edge_lookup
    ]

    invalid_connections = []

    if not missing_nodes and not missing_edges:
        for index, edge_id in enumerate(evidence_edge_ids):
            edge = edge_lookup[edge_id]
            source = edge["source"]
            target = edge["target"]

            if (
                index + 1 >= len(evidence_node_ids)
                or source != evidence_node_ids[index]
                or target != evidence_node_ids[index + 1]
            ):
                invalid_connections.append(edge_id)

    is_supported = (
        not missing_nodes
        and not missing_edges
        and not invalid_connections
        and len(evidence_node_ids) == len(evidence_edge_ids) + 1
    )

    return {
        "is_supported": is_supported,
        "evidence_node_ids": evidence_node_ids,
        "evidence_edge_ids": evidence_edge_ids,
        "missing_nodes": missing_nodes,
        "missing_edges": missing_edges,
        "invalid_connections": invalid_connections,
    }

def check_circuit_connectivity_evidence(
    graph: dict,
    query: dict,
    evidence_node_ids: list[str],
    evidence_edge_ids: list[str],
    expected_answer: bool | None = None,
) -> dict:
    """
    Verify evidence for a circuit same_net query.

    Unlike flowchart evidence, circuit evidence is a branching
    relationship between two terminals and their electrical nets.
    """

    if not isinstance(evidence_node_ids, list):
        raise ValueError("Evidence node IDs must be a list.")

    if not isinstance(evidence_edge_ids, list):
        raise ValueError("Evidence edge IDs must be a list.")

    if any(
        not isinstance(item, str) or not item
        for item in evidence_node_ids
    ):
        raise ValueError("Evidence node IDs must be non-empty strings.")

    if any(
        not isinstance(item, str) or not item
        for item in evidence_edge_ids
    ):
        raise ValueError("Evidence edge IDs must be non-empty strings.")

    if expected_answer is not None and not isinstance(expected_answer, bool):
        raise ValueError("Expected answer must be Boolean or None.")

    generated = generate_circuit_evidence(graph, query)

    expected_nodes = set(generated["evidence_node_ids"])
    expected_edges = set(generated["evidence_edge_ids"])

    supplied_nodes = set(evidence_node_ids)
    supplied_edges = set(evidence_edge_ids)

    node_lookup = {
        node["id"]: node for node in graph["nodes"]
    }
    edge_lookup = {
        edge["id"]: edge for edge in graph["edges"]
    }

    missing_nodes = sorted(
        expected_nodes - supplied_nodes
    )
    missing_edges = sorted(
        expected_edges - supplied_edges
    )

    unknown_nodes = sorted(
        supplied_nodes - set(node_lookup)
    )
    unknown_edges = sorted(
        supplied_edges - set(edge_lookup)
    )

    unexpected_nodes = sorted(
        supplied_nodes - expected_nodes - set(unknown_nodes)
    )
    unexpected_edges = sorted(
        supplied_edges - expected_edges - set(unknown_edges)
    )

    duplicate_nodes = sorted({
        item for item in evidence_node_ids
        if evidence_node_ids.count(item) > 1
    })
    duplicate_edges = sorted({
        item for item in evidence_edge_ids
        if evidence_edge_ids.count(item) > 1
    })

    invalid_connections = []

    for edge_id in supplied_edges & set(edge_lookup):
        edge = edge_lookup[edge_id]

        if (
            edge.get("type") != "terminal_to_net"
            or edge_id not in expected_edges
        ):
            invalid_connections.append(edge_id)

    answer_mismatch = (
        expected_answer is not None
        and expected_answer != generated["expected_answer"]
    )

    is_supported = (
        not missing_nodes
        and not missing_edges
        and not unknown_nodes
        and not unknown_edges
        and not unexpected_nodes
        and not unexpected_edges
        and not duplicate_nodes
        and not duplicate_edges
        and not invalid_connections
        and not answer_mismatch
    )

    return {
        "is_supported": is_supported,
        "calculated_answer": generated["expected_answer"],
        "provided_expected_answer": expected_answer,
        "evidence_node_ids": evidence_node_ids,
        "evidence_edge_ids": evidence_edge_ids,
        "missing_nodes": missing_nodes,
        "missing_edges": missing_edges,
        "unknown_nodes": unknown_nodes,
        "unknown_edges": unknown_edges,
        "unexpected_nodes": unexpected_nodes,
        "unexpected_edges": unexpected_edges,
        "duplicate_nodes": duplicate_nodes,
        "duplicate_edges": duplicate_edges,
        "invalid_connections": sorted(invalid_connections),
        "answer_mismatch": answer_mismatch,
    }
