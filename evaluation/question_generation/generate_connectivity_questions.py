
import json
from pathlib import Path
from itertools import combinations


def load_metadata(json_path):
    """Load circuit metadata from a JSON file."""
    with open(json_path, "r", encoding="utf-8") as file:
        return json.load(file)


def validate_metadata(metadata):
    """Validate circuit components and electrical connections."""

    if "circuit_id" not in metadata:
        raise ValueError("Missing circuit_id.")

    if "components" not in metadata or "nets" not in metadata:
        raise ValueError("Metadata must contain components and nets.")

    # Build a lookup of valid component pins
    valid_pins = {}

    for component in metadata["components"]:
        component_id = component["id"]

        if component_id in valid_pins:
            raise ValueError(f"Duplicate component ID: {component_id}")

        valid_pins[component_id] = set(component["pins"])

    # Check that every terminal belongs to exactly one net
    terminal_to_net = {}
    net_ids = set()

    for net in metadata["nets"]:

        net_id = net["id"]

        if net_id in net_ids:
            raise ValueError(f"Duplicate net ID: {net_id}")

        net_ids.add(net_id)

        for terminal in net["terminals"]:

            component_id = terminal["component"]
            pin = terminal["pin"]

            if component_id not in valid_pins:
                raise ValueError(f"Unknown component: {component_id}")

            if pin not in valid_pins[component_id]:
                raise ValueError(
                    f"Unknown pin {pin} on component {component_id}"
                )

            terminal_key = (component_id, pin)

            if terminal_key in terminal_to_net:
                raise ValueError(
                    f"Terminal {terminal_key} belongs to multiple nets."
                )

            terminal_to_net[terminal_key] = net_id

    # Check that every declared component pin appears in a net
    for component_id, pins in valid_pins.items():
        for pin in pins:
            if (component_id, pin) not in terminal_to_net:
                raise ValueError(
                    f"Terminal {component_id}.{pin} is missing from nets."
                )

    return terminal_to_net


def generate_connectivity_questions(metadata, terminal_to_net):
    """Generate positive and negative same-net questions."""

    questions = []

    # Collect all terminals
    terminals = list(terminal_to_net.keys())

    question_number = 1

    # Compare every unique pair of terminals
    for terminal1, terminal2 in combinations(terminals, 2):

        component1, pin1 = terminal1
        component2, pin2 = terminal2

        name1 = f"{component1}.{pin1}"
        name2 = f"{component2}.{pin2}"

        # Check whether both terminals share the same net
        same_net = (
            terminal_to_net[terminal1] ==
            terminal_to_net[terminal2]
        )

        if same_net:
            answer = "Yes"
            difficulty = "easy"
        else:
            answer = "No"
            difficulty = "medium"

        questions.append({
            "question_id": f"CONN_{question_number:03d}",
            "question": (
                f"Do terminal {name1} and terminal {name2} "
                "belong to the same electrical node?"
            ),
            "reference_answer": answer,
            "net_id": (
                terminal_to_net[terminal1] if same_net else None
            ),
            "terminals": [name1, name2],
            "difficulty": difficulty,
            "question_type": "same_net"
        })

        question_number += 1

    return questions


def save_questions(questions, output_path):
    """Save generated questions to JSON."""

    with open(output_path, "w", encoding="utf-8") as file:
        json.dump(questions, file, indent=4)

    yes_count = sum(
        q["reference_answer"] == "Yes" for q in questions
    )

    no_count = sum(
        q["reference_answer"] == "No" for q in questions
    )

    print(f"Total questions: {len(questions)}")
    print(f"Positive examples (Yes): {yes_count}")
    print(f"Negative examples (No): {no_count}")
    print(f"Saved to: {output_path}")


def main():

    evaluation_folder = Path(__file__).resolve().parent.parent

    input_path = (
        evaluation_folder / "data" / "sample_connectivity.json"
    )

    output_path = (
        evaluation_folder / "data" / "connectivity_questions.json"
    )

    try:
        metadata = load_metadata(input_path)

        terminal_to_net = validate_metadata(metadata)

        questions = generate_connectivity_questions(
            metadata,
            terminal_to_net
        )

        save_questions(questions, output_path)

    except (FileNotFoundError, json.JSONDecodeError, ValueError, KeyError) as error:
        print(f"Error: {error}")


if __name__ == "__main__":
    main()
