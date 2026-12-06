import base64
import html
from pathlib import Path
from datetime import datetime, timezone
import json
import re
import random
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel

from ai_evaluation.model_runner import ask_model, check_model_available

ROOT = Path(__file__).resolve().parent.parent
DATA_ROOT = ROOT / "evaluation" / "data"
CIRCUITS_ROOT = DATA_ROOT / "real_circuits"
HISTORY_FILE = DATA_ROOT / "evaluation_history.json"

app = FastAPI(title="DiagramIQ API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class EvaluationRequest(BaseModel):
    question_id: str
    question: str
    reference_answer: str

class DiagramGenerationRequest(BaseModel):
    circuit_type: str
    difficulty: str
    quantity: int
    instructions: str = ""

def discover_circuits():
    """Find circuit images and their matching connectivity questions."""
    circuits = {}

    if not CIRCUITS_ROOT.exists():
        return circuits

    for question_file in CIRCUITS_ROOT.rglob("connectivity_questions.json"):
        folder = question_file.parent
        category = folder.parent.name
        folder_id = folder.name
        derived_id = f"{category}_{folder_id}"

        images = list(folder.glob("*.png"))
        if not images:
            continue

        try:
            questions = json.loads(
                question_file.read_text(encoding="utf-8")
            )
        except (json.JSONDecodeError, OSError):
            continue

        netlist_file = folder / f"{folder_id}.json"

        circuits[derived_id] = {
        "circuit_id": derived_id,
        "image": images[0],
        "question_file": question_file,
        "netlist_file": netlist_file,
        "questions": questions,
    }

    return circuits


def all_questions():
    result = []

    for circuit in discover_circuits().values():
        for question in circuit["questions"]:
            item = dict(question)
            item.setdefault("circuit_id", circuit["circuit_id"])
            result.append(item)

    return result


def read_history():
    if not HISTORY_FILE.exists():
        return []

    try:
        data = json.loads(HISTORY_FILE.read_text(encoding="utf-8"))
        return data if isinstance(data, list) else []
    except (json.JSONDecodeError, OSError):
        return []


def save_history(history):
    DATA_ROOT.mkdir(parents=True, exist_ok=True)
    HISTORY_FILE.write_text(
        json.dumps(history, indent=2),
        encoding="utf-8",
    )


def normalize_answer(response):
    """Extract a clear Yes/No answer without guessing."""
    match = re.match(r"^\s*(yes|no)\b", response, re.IGNORECASE)

    if match:
        return match.group(1).capitalize()

    return "Unparseable"


@app.get("/")
def home():
    return {"message": "DiagramIQ API is running"}


@app.get("/api/health")
def health():
    try:
        check_model_available()
        return {
            "status": "connected",
            "model": "qwen2.5vl:3b",
            "runtime": "Ollama",
            "location": "Local",
        }
    except Exception as error:
        return {
            "status": "disconnected",
            "model": "qwen2.5vl:3b",
            "error": str(error),
        }


@app.get("/api/questions")
def get_questions():
    questions = all_questions()

    if not questions:
        raise HTTPException(
            status_code=404,
            detail="No circuit questions found",
        )

    return questions
@app.get("/api/circuits")
def get_circuits():
    circuits = discover_circuits()
    result = []

    for circuit in circuits.values():
        netlist_file = circuit["netlist_file"]

        if not netlist_file.exists():
            continue

        try:
            data = json.loads(
                netlist_file.read_text(encoding="utf-8")
            )
        except (json.JSONDecodeError, OSError):
            continue

        components = []
        type_counts = {}

        for item in data.get("ckt_netlist", []):
            component_type = item.get("component_type", "Unknown")

            type_counts[component_type] = (
                type_counts.get(component_type, 0) + 1
            )

            component_id = (
                f"{component_type}_{type_counts[component_type]}"
            )

            connections = [
                f"{port}: {net}"
                for port, net in item.get(
                    "port_connection", {}
                ).items()
            ]

            components.append({
                "id": component_id,
                "type": component_type,
                "connections": connections,
            })

        result.append({
            "circuit_id": circuit["circuit_id"],
            "components": components,
        })

    return result

@app.get("/api/circuit-image")
def get_circuit_image(circuit_id: str | None = None):
    circuits = discover_circuits()

    if not circuits:
        raise HTTPException(404, "No circuit images found")

    if circuit_id is None:
        circuit_id = next(iter(circuits))

    circuit = circuits.get(circuit_id)

    if circuit is None:
        raise HTTPException(404, f"Circuit not found: {circuit_id}")

    return FileResponse(circuit["image"], media_type="image/png")


@app.post("/api/evaluate")
def evaluate(request: EvaluationRequest):
    questions = all_questions()

    selected = next(
        (q for q in questions if q["question_id"] == request.question_id),
        None,
    )

    if selected is None:
        raise HTTPException(404, "Question ID not found in the dataset")

    # Use the stored dataset question and reference answer.
    # Never trust a different reference answer sent by the browser.
    if request.question.strip() != selected["question"].strip():
        raise HTTPException(400, "Question text does not match the dataset")

    reference = str(selected["reference_answer"]).strip().capitalize()
    circuit_id = selected.get("circuit_id")

    circuits = discover_circuits()
    circuit = circuits.get(circuit_id)

    if circuit is None:
        raise HTTPException(404, f"Image unavailable for {circuit_id}")

    try:
        response = ask_model(
            str(circuit["image"]),
            selected["question"],
        )

        prediction = normalize_answer(response)

        result = (
            "Unparseable"
            if prediction == "Unparseable"
            else "Correct"
            if prediction == reference
            else "Incorrect"
        )

        record = {
            "question_id": selected["question_id"],
            "circuit_id": circuit_id,
            "model": "qwen2.5vl:3b",
            "model_response": response,
            "prediction": prediction,
            "reference_answer": reference,
            "result": result,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

        history = read_history()
        history.append(record)
        save_history(history)

        return record

    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(500, str(error))

def calculate_metrics(history):
    total = len(history)
    correct = sum(x.get("result") == "Correct" for x in history)
    incorrect = sum(x.get("result") == "Incorrect" for x in history)
    unparseable = sum(x.get("result") == "Unparseable" for x in history)

    accuracy = round(correct / total * 100, 2) if total else None

    # Latest recorded result for each distinct question
    latest = {}
    for item in history:
        if item.get("question_id"):
            latest[item["question_id"]] = item

    unique = list(latest.values())
    unique_total = len(unique)
    unique_correct = sum(x.get("result") == "Correct" for x in unique)
    unique_accuracy = (
        round(unique_correct / unique_total * 100, 2)
        if unique_total else None
    )

    tp = sum(
        x.get("reference_answer") == "Yes" and x.get("prediction") == "Yes"
        for x in unique
    )
    tn = sum(
        x.get("reference_answer") == "No" and x.get("prediction") == "No"
        for x in unique
    )
    fp = sum(
        x.get("reference_answer") == "No" and x.get("prediction") == "Yes"
        for x in unique
    )
    fn = sum(
        x.get("reference_answer") == "Yes" and x.get("prediction") == "No"
        for x in unique
    )

    precision = tp / (tp + fp) if tp + fp else 0
    recall = tp / (tp + fn) if tp + fn else 0
    f1 = (
        2 * precision * recall / (precision + recall)
        if precision + recall else 0
    )

    return {
        "attempts": total,
        "correct": correct,
        "incorrect": incorrect,
        "unparseable": unparseable,
        "accuracy": accuracy,
        "unique_questions": unique_total,
        "unique_correct": unique_correct,
        "unique_accuracy": unique_accuracy,
        "precision": round(precision * 100, 2),
        "recall": round(recall * 100, 2),
        "f1_score": round(f1 * 100, 2),
        "confusion_matrix": {
            "true_positive": tp,
            "true_negative": tn,
            "false_positive": fp,
            "false_negative": fn,
        },
    }

def create_svg_diagram(circuit_type: str, difficulty: str, index: int):
    resistor_value = [100, 220, 330, 470, 1000][index % 5]

    title = html.escape(f"{circuit_type} - {difficulty} - {index + 1}")

    if "parallel" in circuit_type.lower():
        circuit = """
        <path d="M100 150 H180 V100 H250"/>
        <path d="M180 150 V220 H250"/>
        <rect x="250" y="80" width="80" height="40" fill="white" stroke="black" stroke-width="3"/>
        <rect x="250" y="200" width="80" height="40" fill="white" stroke="black" stroke-width="3"/>
        <path d="M330 100 H400 V220 H330"/>
        <path d="M400 150 H470"/>
        <text x="290" y="105" text-anchor="middle">R1</text>
        <text x="290" y="225" text-anchor="middle">R2</text>
        """
    else:
        circuit = """
        <path d="M100 150 H180"/>
        <rect x="180" y="130" width="90" height="40" fill="white" stroke="black" stroke-width="3"/>
        <path d="M270 150 H340"/>
        <rect x="340" y="130" width="90" height="40" fill="white" stroke="black" stroke-width="3"/>
        <path d="M430 150 H500 V250 H100 V150"/>
        <text x="225" y="155" text-anchor="middle">R1</text>
        <text x="385" y="155" text-anchor="middle">R2</text>
        """

    svg = f"""
    <svg xmlns="http://www.w3.org/2000/svg" width="600" height="320"
         viewBox="0 0 600 320">
      <rect width="600" height="320" fill="white"/>
      <text x="300" y="35" text-anchor="middle"
            font-size="18" font-weight="bold">{title}</text>
      <path d="M100 150 V250" stroke="black" stroke-width="3" fill="none"/>
      <circle cx="100" cy="150" r="5" fill="black"/>
      <circle cx="100" cy="250" r="5" fill="black"/>
      {circuit}
      <text x="300" y="290" text-anchor="middle"
            font-size="14">Resistor value: {resistor_value} ohms</text>
    </svg>
    """

    encoded = base64.b64encode(svg.encode("utf-8")).decode("utf-8")

    return f"data:image/svg+xml;base64,{encoded}"


@app.post("/api/generate-diagrams")
def generate_diagrams(request: DiagramGenerationRequest):
    if request.quantity < 1 or request.quantity > 20:
        raise HTTPException(
            status_code=400,
            detail="Quantity must be between 1 and 20",
        )

    allowed_types = {
        "series circuit",
        "parallel circuit",
        "combination circuit",
    }

    if request.circuit_type.lower() not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Unsupported circuit type",
        )

    diagrams = []

    for index in range(request.quantity):
        diagrams.append({
            "id": f"GEN_{index + 1:03d}",
            "circuit_type": request.circuit_type,
            "difficulty": request.difficulty,
            "image_data": create_svg_diagram(
                request.circuit_type,
                request.difficulty,
                index,
            ),
            "verification_status": "Preview only — not netlist verified",
        })

    return {"diagrams": diagrams}

@app.get("/api/overview")
def get_overview():
    circuits = discover_circuits()
    questions = all_questions()
    history = read_history()

    circuit_count = sum(
        len(list(folder.glob("*.png")))
        for folder in CIRCUITS_ROOT.rglob("*")
        if folder.is_dir()
    ) if CIRCUITS_ROOT.exists() else 0

    verified_count = sum(
        1 for q in questions
        if q.get("verification_status") == "verified_from_netlist"
    )

    evaluated_count = len(history)

    correct_count = sum(
        1 for item in history
        if item.get("result") == "Correct"
    )

    incorrect_count = sum(
        1 for item in history
        if item.get("result") == "Incorrect"
    )

    unparseable_count = sum(
        1 for item in history
        if item.get("result") == "Unparseable"
    )

    accuracy = (
        round(correct_count / evaluated_count * 100, 2)
        if evaluated_count else None
    )

    # Unique-question performance: retain the latest evaluation
    # for each question so repeated attempts do not inflate the sample.
    latest_by_question = {}

    for item in history:
        question_id = item.get("question_id")
        if question_id:
            latest_by_question[question_id] = item

    unique_results = list(latest_by_question.values())

    unique_total = len(unique_results)
    unique_correct = sum(
        1 for item in unique_results
        if item.get("result") == "Correct"
    )

    unique_accuracy = (
        round(unique_correct / unique_total * 100, 2)
        if unique_total else None
    )

    # Binary classification metrics. Yes is the positive class.
    tp = sum(
        1 for item in unique_results
        if item.get("reference_answer") == "Yes"
        and item.get("prediction") == "Yes"
    )

    tn = sum(
        1 for item in unique_results
        if item.get("reference_answer") == "No"
        and item.get("prediction") == "No"
    )

    fp = sum(
        1 for item in unique_results
        if item.get("reference_answer") == "No"
        and item.get("prediction") == "Yes"
    )

    fn = sum(
        1 for item in unique_results
        if item.get("reference_answer") == "Yes"
        and item.get("prediction") == "No"
    )

    precision = round(tp / (tp + fp) * 100, 2) if tp + fp else 0
    recall = round(tp / (tp + fn) * 100, 2) if tp + fn else 0

    f1_score = (
        round(2 * precision * recall / (precision + recall), 2)
        if precision + recall else 0
    )


    evidence_count = sum(
        1 for q in questions
        if q.get("evidence_node_ids") and q.get("evidence_edge_ids")
    )

    stages = [
        {
            "name": "Circuit Dataset",
            "description": "Schematic images with net metadata",
            "status": "Completed" if circuit_count else "Not Started",
        },
        {
            "name": "Question Generation",
            "description": "Visual connectivity questions",
            "status": "Completed" if questions else "Not Started",
        },
        {
            "name": "Reference Answer Verification",
            "description": "Answers checked against net metadata",
            "status": "Completed" if verified_count else "Not Started",
        },
        {
            "name": "VLM Inference",
            "description": "Model answers from image and question",
            "status": "Completed" if evaluated_count else "Not Started",
        },
        {
            "name": "Evidence Verification",
            "description": "Evidence behind reference answers",
            "status": "Completed" if evidence_count else "Not Started",
        },
        {
            "name": "Performance Evaluation",
            "description": "Accuracy and robustness metrics",
            "status": "Completed" if evaluated_count else "Not Started",
        },
        {
            "name": "Research Report",
            "description": "Exportable results and analysis",
            "status": "Not Started",
        },
    ]

    return {
        "metrics": [
            {
                "label": "Total circuit diagrams",
                "value": circuit_count,
                "note": "PNG images in the real circuit dataset",
            },
            {
                "label": "Generated questions",
                "value": len(questions),
                "note": "Questions linked to discovered circuits",
            },
            {
                "label": "Evaluated responses",
                "value": evaluated_count,
                "note": "Saved model evaluation runs",
            },
            {
                "label": "Verified reference answers",
                "value": verified_count,
                "note": "Questions verified against netlists",
            },
            {
                "label": "Overall model accuracy",
                "value": accuracy,
                "note": "Percentage of saved evaluation runs marked Correct",
            },
            {
                "label": "Completed experiments",
                "value": evaluated_count,
                "note": "Saved evaluation runs",
            },
        ],
        "stages": stages,
        "recent_experiments": list(reversed(history[-5:])),
    }
