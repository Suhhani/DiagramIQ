
import json
from pathlib import Path
from itertools import combinations


def load_json(file_path):
    """Load a JSON file."""
    with open(file_path, "r", encoding="utf-8") as file:
        return json.load(file)


def build_terminal_map(metadata):
    """Map every terminal to its electrical net."""

    terminal_to_net = {}

    for net in metadata["nets"]:
        for terminal in net["terminals"]:

            terminal_name = (
                f'{terminal["component"]}.{terminal["pin"]}'
            )

            if terminal_name in terminal_to_net:
                raise ValueError(
                    f"Duplicate terminal in metadata: {terminal_name}"
                )

            terminal_to_net[terminal_name] = net["id"]

    return terminal_to_net


def validate_questions(metadata, questions):
    """Check generated answers against circuit metadata."""

    terminal_to_net = build_terminal_map(metadata)

    passed = 0
    failed = 0

    for question in questions:

        terminals = question.get("terminals", [])

        if len(terminals) != 2:
            print(f"Invalid terminal pair: {question.get('question_id')}")
            failed += 1
            continue

        terminal1, terminal2 = terminals

        if terminal1 not in terminal_to_net or terminal2 not in terminal_to_net:
            print(f"Unknown terminal: {question.get('question_id')}")
            failed += 1
            continue

        # Independently calculate the correct answer
        actual_answer = (
            "Yes"
            if terminal_to_net[terminal1] == terminal_to_net[terminal2]
            else "No"
        )

        predicted_reference = question.get("reference_answer")

        if actual_answer == predicted_reference:
            passed += 1
        else:
            failed += 1
            print(
                f"Mismatch in {question.get('question_id')}: "
                f"expected {actual_answer}, "
                f"found {predicted_reference}"
            )

    print("\nANSWER VALIDATION REPORT")
    print("-----------------------")
    print(f"Total questions: {len(questions)}")
    print(f"Passed: {passed}")
    print(f"Failed: {failed}")

    if failed == 0:
        print("All reference answers are valid!")
    else:
        print("Some reference answers need correction.")


def main():

    data_folder = Path(__file__).resolve().parent.parent / "data"

    metadata_path = data_folder / "sample_connectivity.json"
    questions_path = data_folder / "connectivity_questions.json"

    try:
        metadata = load_json(metadata_path)
        questions = load_json(questions_path)

        validate_questions(metadata, questions)

    except (FileNotFoundError, json.JSONDecodeError, KeyError, ValueError) as error:
        print(f"Error: {error}")


if __name__ == "__main__":
    main()
