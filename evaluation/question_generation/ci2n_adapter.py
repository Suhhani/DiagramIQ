
"""Adapt CI2N netlists to Member 2's question-generation pipeline."""

from collections import defaultdict
from pathlib import Path
from typing import Any

from ai_evaluation.circuit_evidence import generate_circuit_evidence
from ai_evaluation.netlist_converter import load_netlist_as_graph

from evaluation.question_generation.generate_connectivity_questions import (
    generate_connectivity_questions,
    validate_metadata,
)


def graph_to_metadata(
    graph: dict[str, list],
    circuit_id: str,
) -> dict[str, Any]:
    """Convert DiagramIQ graph data into Member 2's metadata format."""

    if not isinstance(circuit_id, str) or not circuit_id.strip():
        raise ValueError("Circuit ID must be a non-empty string.")

    nodes = graph.get("nodes", [])
    edges = graph.get("edges", [])

    components = [
        node for node in nodes
        if node.get("type") == "component"
    ]

    terminals_by_component = defaultdict(list)
    terminal_to_net = {}

    for node in nodes:
        if node.get("type") != "terminal":
            continue

        component_id, separator, pin = node["id"].rpartition(".")

        if not separator or not component_id or not pin:
            raise ValueError(f"Invalid terminal ID: {node['id']}")

        terminals_by_component[component_id].append(pin)

    for edge in edges:
        if edge.get("type") == "terminal_to_net":
            terminal_to_net[edge["source"]] = edge["target"]

    if not components or not terminal_to_net:
        raise ValueError("Graph has no usable component or net data.")

    metadata_components = []

    for component in components:
        component_id = component["id"]
        pins = sorted(terminals_by_component[component_id])

        if not pins:
            raise ValueError(
                f"Component has no terminals: {component_id}"
            )

        metadata_components.append({
            "id": component_id,
            "pins": pins,
        })

    nets = defaultdict(list)

    for terminal_id, net_id in terminal_to_net.items():
        component_id, _, pin = terminal_id.rpartition(".")

        nets[net_id].append({
            "component": component_id,
            "pin": pin,
        })

    metadata_nets = [
        {
            "id": net_id,
            "terminals": sorted(
                terminals,
                key=lambda item: (item["component"], item["pin"]),
            ),
        }
        for net_id, terminals in sorted(nets.items())
    ]

    return {
        "circuit_id": circuit_id,
        "components": metadata_components,
        "nets": metadata_nets,
    }


def generate_ci2n_connectivity_questions(
    netlist_path: str | Path,
    circuit_id: str,
) -> list[dict[str, Any]]:
    """Generate Member 2 questions with Member 3 evidence."""

    graph = load_netlist_as_graph(netlist_path)

    metadata = graph_to_metadata(graph, circuit_id)

    terminal_to_net = validate_metadata(metadata)

    questions = generate_connectivity_questions(
        metadata,
        terminal_to_net,
    )

    for question in questions:
        first, second = question["terminals"]

        query = {
            "operation": "same_net",
            "terminals": [first, second],
        }

        evidence = generate_circuit_evidence(graph, query)

        reference_answer = (
            "Yes" if evidence["expected_answer"] else "No"
        )

        if reference_answer != question["reference_answer"]:
            raise ValueError(
                f"Reference answer mismatch: {question['question_id']}"
            )

        question["circuit_id"] = circuit_id
        question["query"] = query
        question["ground_truth"] = reference_answer
        question["evidence_node_ids"] = evidence["evidence_node_ids"]
        question["evidence_edge_ids"] = evidence["evidence_edge_ids"]
        question["verification_status"] = "verified_from_netlist"

    return questions

def save_ci2n_questions(
    questions: list[dict[str, Any]],
    output_path: str | Path,
) -> None:
    """Save generated CI2N questions to a JSON file."""

    import json

    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    with output_path.open("w", encoding="utf-8") as file:
        json.dump(questions, file, indent=4)

    print("CI2N QUESTION GENERATION REPORT")
    print("--------------------------------")
    print(f"Total questions: {len(questions)}")
    print(
        "Yes answers:",
        sum(q["ground_truth"] == "Yes" for q in questions),
    )
    print(
        "No answers:",
        sum(q["ground_truth"] == "No" for q in questions),
    )
    print(f"Saved to: {output_path}")
