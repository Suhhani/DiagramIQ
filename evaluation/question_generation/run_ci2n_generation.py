
from pathlib import Path

from evaluation.question_generation.ci2n_adapter import (
    generate_ci2n_connectivity_questions,
    save_ci2n_questions,
)


def main():
    project_root = Path(__file__).resolve().parents[2]

    netlist_path = (
        project_root
        / "evaluation"
        / "data"
        / "real_circuits"
        / "CI2N"
        / "001"
        / "001.json"
    )

    output_path = (
        project_root
        / "evaluation"
        / "data"
        / "real_circuits"
        / "CI2N"
        / "001"
        / "connectivity_questions.json"
    )

    questions = generate_ci2n_connectivity_questions(
        netlist_path,
        circuit_id="CI2N_001",
    )

    save_ci2n_questions(questions, output_path)


if __name__ == "__main__":
    main()
