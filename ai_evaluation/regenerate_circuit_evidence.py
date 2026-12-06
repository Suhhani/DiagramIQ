
"""Regenerate and verify circuit evidence without modifying the source dataset."""

import json
from pathlib import Path

from ai_evaluation.circuit_evidence import generate_circuit_evidence
from ai_evaluation.evidence_checker import (
    check_circuit_connectivity_evidence,
)


INPUT_PATH = Path(
    "evaluation/data/integration_connectivity_tasks.json"
)

OUTPUT_PATH = Path(
    "evaluation/data/integration_connectivity_tasks_evidence_fixed.json"
)


def main():
    if not INPUT_PATH.is_file():
        raise FileNotFoundError(f"Dataset not found: {INPUT_PATH}")

    tasks = json.loads(INPUT_PATH.read_text(encoding="utf-8"))

    if not isinstance(tasks, list) or not tasks:
        raise ValueError("Dataset must contain a non-empty task list.")

    task_ids = set()
    corrected_tasks = []
    answer_counts = {True: 0, False: 0}

    for task in tasks:
        if not isinstance(task, dict):
            raise ValueError("Every task must be a dictionary.")

        task_id = task.get("task_id")

        if not isinstance(task_id, str) or not task_id:
            raise ValueError("Every task must have a valid task_id.")

        if task_id in task_ids:
            raise ValueError(f"Duplicate task ID: {task_id}")

        task_ids.add(task_id)

        ground_truth = task.get("ground_truth")

        if (
            not isinstance(ground_truth, dict)
            or ground_truth.get("answer_type") != "boolean"
            or not isinstance(ground_truth.get("answer"), bool)
        ):
            raise ValueError(
                f"Invalid Boolean ground truth in task: {task_id}"
            )

        generated = generate_circuit_evidence(
            task.get("graph"),
            task.get("query"),
        )

        expected_answer = ground_truth["answer"]

        if generated["expected_answer"] != expected_answer:
            raise ValueError(
                f"Reference answer mismatch in task: {task_id}"
            )

        verification = check_circuit_connectivity_evidence(
            task["graph"],
            task["query"],
            generated["evidence_node_ids"],
            generated["evidence_edge_ids"],
            expected_answer=expected_answer,
        )

        if not verification["is_supported"]:
            raise ValueError(
                f"Generated evidence failed verification: {task_id}\n"
                f"{verification}"
            )

        corrected_task = dict(task)
        corrected_task["evidence_node_ids"] = (
            generated["evidence_node_ids"]
        )
        corrected_task["evidence_edge_ids"] = (
            generated["evidence_edge_ids"]
        )

        corrected_tasks.append(corrected_task)
        answer_counts[expected_answer] += 1

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)

    OUTPUT_PATH.write_text(
        json.dumps(corrected_tasks, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )

    print("\nCIRCUIT EVIDENCE REGENERATION COMPLETE")
    print("-" * 45)
    print(f"Source tasks: {len(tasks)}")
    print(f"Corrected tasks: {len(corrected_tasks)}")
    print(f"Verified tasks: {len(corrected_tasks)}")
    print(f"Yes answers: {answer_counts[True]}")
    print(f"No answers: {answer_counts[False]}")
    print(f"Output: {OUTPUT_PATH}")
    print("\nOriginal dataset was not modified.")


if __name__ == "__main__":
    main()
