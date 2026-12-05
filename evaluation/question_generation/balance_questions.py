
import json
from pathlib import Path


def balance_questions(questions):
    """Select equal numbers of Yes and No questions."""

    yes_questions = [
        q for q in questions
        if q["reference_answer"] == "Yes"
    ]

    no_questions = [
        q for q in questions
        if q["reference_answer"] == "No"
    ]

    # Keep the same number from each category
    sample_size = min(len(yes_questions), len(no_questions))

    balanced = yes_questions[:sample_size] + no_questions[:sample_size]

    return balanced


def main():

    data_folder = Path(__file__).resolve().parent.parent / "data"

    input_path = data_folder / "connectivity_questions.json"
    output_path = data_folder / "balanced_questions.json"

    with open(input_path, "r", encoding="utf-8") as file:
        questions = json.load(file)

    balanced = balance_questions(questions)

    with open(output_path, "w", encoding="utf-8") as file:
        json.dump(balanced, file, indent=4)

    yes_count = sum(
        q["reference_answer"] == "Yes" for q in balanced
    )

    no_count = sum(
        q["reference_answer"] == "No" for q in balanced
    )

    print("BALANCED DATASET REPORT")
    print("-----------------------")
    print(f"Total questions: {len(balanced)}")
    print(f"Yes: {yes_count}")
    print(f"No: {no_count}")
    print(f"Saved to: {output_path}")


if __name__ == "__main__":
    main()
