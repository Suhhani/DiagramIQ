
import json
from pathlib import Path


def load_circuit_metadata(json_path):
    """Load circuit information from a JSON file."""
    with open(json_path, "r", encoding="utf-8") as file:
        metadata = json.load(file)

    return metadata


def generate_questions(metadata):
    """Generate basic questions from circuit metadata."""

    questions = []

    components = metadata.get("components", [])

    # Question 1: Count the components
    questions.append({
        "question_id": "Q001",
        "question": "How many components are present in the circuit?",
        "reference_answer": str(len(components)),
        "difficulty": "easy",
        "question_type": "component_count"
    })

    # Question 2: Identify component types
    component_types = sorted({
        component.get("type", "unknown")
        for component in components
    })

    questions.append({
        "question_id": "Q002",
        "question": "What types of components are present in the circuit?",
        "reference_answer": ", ".join(component_types),
        "difficulty": "easy",
        "question_type": "component_types"
    })

    # Question 3: Identify component names
    component_names = [
        component.get("id", "unknown")
        for component in components
    ]

    questions.append({
        "question_id": "Q003",
        "question": "What are the identifiers of the circuit components?",
        "reference_answer": ", ".join(component_names),
        "difficulty": "easy",
        "question_type": "component_identification"
    })

    return questions


def save_questions(questions, output_path):
    """Save generated questions to a JSON file."""

    with open(output_path, "w", encoding="utf-8") as file:
        json.dump(questions, file, indent=4)

    print(f"Questions saved successfully to: {output_path}")


def main():
    # Find the project folders
    evaluation_folder = Path(__file__).resolve().parent.parent

    input_path = evaluation_folder / "data" / "sample_circuit.json"
    output_path = evaluation_folder / "data" / "generated_questions.json"

    # Load metadata
    metadata = load_circuit_metadata(input_path)

    # Generate questions
    questions = generate_questions(metadata)

    # Save results
    save_questions(questions, output_path)


if __name__ == "__main__":
    main()
