
from pathlib import Path
from datetime import datetime, timezone
import json
import re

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

        circuits[derived_id] = {
            "circuit_id": derived_id,
            "image": images[0],
            "question_file": question_file,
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
    correct_count = sum(1 for item in history if item.get("result") == "Correct")

    accuracy = (
        round(correct_count / evaluated_count * 100, 2)
        if evaluated_count else None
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
