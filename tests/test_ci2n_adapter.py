
from pathlib import Path

from evaluation.question_generation.ci2n_adapter import (
    generate_ci2n_connectivity_questions,
)


def test_ci2n_001_generates_verified_questions():
    netlist_path = Path(
        "evaluation/data/real_circuits/CI2N/001/001.json"
    )

    questions = generate_ci2n_connectivity_questions(
        netlist_path,
        circuit_id="CI2N_001",
    )

    assert len(questions) == 496

    assert all(
        question["reference_answer"] == question["ground_truth"]
        for question in questions
    )

    assert all(
        question["verification_status"] == "verified_from_netlist"
        for question in questions
    )

    assert all(
        question["evidence_node_ids"]
        and question["evidence_edge_ids"]
        for question in questions
    )
