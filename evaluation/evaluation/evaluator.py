import argparse
import json
import sys
from collections import defaultdict
from pathlib import Path

from ..error_analysis.analyze_errors import categorize_outcomes
from .metrics import normalize_same_net_response, summarize_outcomes


_EVALUATION_DIR = Path(__file__).resolve().parent
_DEFAULT_TASKS = _EVALUATION_DIR.parent / "data" / "integration_connectivity_tasks.json"
_DEFAULT_REPORT = _EVALUATION_DIR.parent / "data" / "results" / "offline_scoring_report.json"


def _read_json(path, description):
    try:
        text = path.read_text(encoding="utf-8")
    except FileNotFoundError as error:
        raise FileNotFoundError(f"{description} file not found: {path}") from error

    if not text.strip():
        raise ValueError(f"{description} file is empty: {path}")

    try:
        return json.loads(text)
    except json.JSONDecodeError as error:
        raise ValueError(f"{description} file contains invalid JSON: {path}: {error}") from error


def load_tasks(path):
    """Load and validate DiagramIQ integration task records."""
    tasks = _read_json(path, "Task")
    if not isinstance(tasks, list) or not tasks:
        raise ValueError(f"Task file must contain a non-empty JSON array: {path}")

    task_ids = set()
    for index, task in enumerate(tasks):
        if not isinstance(task, dict):
            raise ValueError(f"Task at index {index} must be a JSON object")

        task_id = task.get("task_id")
        if not isinstance(task_id, str) or not task_id.strip():
            raise ValueError(f"Task at index {index} has no valid task_id")
        if task_id in task_ids:
            raise ValueError(f"Duplicate task_id in task file: {task_id}")
        task_ids.add(task_id)

        if task.get("question_type") != "same_net":
            raise ValueError(f"Unsupported question_type for task {task_id!r}")
        query = task.get("query")
        if not isinstance(query, dict) or query.get("operation") != "same_net":
            raise ValueError(f"Task {task_id!r} must have query.operation 'same_net'")
        ground_truth = task.get("ground_truth")
        if (
            not isinstance(ground_truth, dict)
            or ground_truth.get("answer_type") != "boolean"
            or not isinstance(ground_truth.get("answer"), bool)
        ):
            raise ValueError(f"Task {task_id!r} must have a Boolean ground_truth.answer")

        difficulty = task.get("difficulty")
        if not isinstance(difficulty, str) or not difficulty.strip():
            raise ValueError(f"Task {task_id!r} has no valid difficulty")

    return tasks


def load_predictions(path):
    """Load saved predictions as an array or an object containing predictions."""
    document = _read_json(path, "Predictions")
    if isinstance(document, dict):
        document = document.get("predictions")
    if not isinstance(document, list):
        raise ValueError(
            "Predictions file must contain a JSON array or an object with a "
            "'predictions' array"
        )

    for index, prediction in enumerate(document):
        if not isinstance(prediction, dict):
            raise ValueError(f"Prediction at index {index} must be a JSON object")
        task_id = prediction.get("task_id")
        model = prediction.get("model")
        if not isinstance(task_id, str) or not task_id.strip():
            raise ValueError(f"Prediction at index {index} has no valid task_id")
        if not isinstance(model, str) or not model.strip():
            raise ValueError(f"Prediction at index {index} has no valid model")
        if "response" in prediction and "prediction" in prediction:
            if prediction["response"] != prediction["prediction"]:
                raise ValueError(
                    f"Prediction at index {index} has conflicting response and prediction values"
                )

    return document


def _prediction_response(record):
    if "response" in record:
        return record["response"], True
    if "prediction" in record:
        return record["prediction"], True
    return None, False


def build_report(tasks, predictions, task_source=None, predictions_source=None):
    """Score predictions against task ground truth and return a report object."""
    task_by_id = {task["task_id"]: task for task in tasks}
    indexed_predictions = defaultdict(dict)

    for prediction in predictions:
        task_id = prediction["task_id"]
        model = prediction["model"].strip()
        if task_id not in task_by_id:
            raise ValueError(f"Prediction references unknown task_id: {task_id}")
        if task_id in indexed_predictions[model]:
            raise ValueError(
                f"Duplicate prediction for model {model!r}, task_id {task_id!r}"
            )
        indexed_predictions[model][task_id] = prediction

    model_reports = {}
    all_outcomes = []
    for model in sorted(indexed_predictions):
        model_outcomes = []
        for task in tasks:
            task_id = task["task_id"]
            prediction = indexed_predictions[model].get(task_id)
            expected = task["ground_truth"]["answer"]
            outcome = {
                "task_id": task_id,
                "difficulty": task["difficulty"],
                "expected_answer": expected,
            }

            if prediction is None:
                outcome.update({"status": "missing", "response": None})
            else:
                response, response_present = _prediction_response(prediction)
                normalized = normalize_same_net_response(response)
                outcome["response"] = response
                if not response_present:
                    outcome.update({
                        "status": "unparseable",
                        "reason": "Prediction record has no response or prediction field",
                    })
                elif normalized is None:
                    outcome.update({
                        "status": "unparseable",
                        "reason": "Response is not a clear Yes/No or Boolean value",
                    })
                else:
                    outcome["normalized_response"] = normalized
                    outcome["status"] = (
                        "correct" if normalized is expected else "incorrect"
                    )

            model_outcomes.append(outcome)

        all_outcomes.extend(model_outcomes)
        by_difficulty = defaultdict(list)
        for outcome in model_outcomes:
            by_difficulty[outcome["difficulty"]].append(outcome)

        model_reports[model] = {
            "task_count": len(model_outcomes),
            **summarize_outcomes(model_outcomes, len(model_outcomes)),
            "by_difficulty": {
                difficulty: {
                    "task_count": len(difficulty_outcomes),
                    **summarize_outcomes(
                        difficulty_outcomes, len(difficulty_outcomes)
                    ),
                }
                for difficulty, difficulty_outcomes in sorted(by_difficulty.items())
            },
            "errors": categorize_outcomes(model_outcomes),
        }

    evaluation_count = len(all_outcomes)
    overall = {
        "task_count": len(tasks),
        "model_count": len(model_reports),
        "evaluation_count": evaluation_count,
        **summarize_outcomes(all_outcomes, evaluation_count),
    }

    report = {
        "schema_version": 1,
        "status": "complete" if predictions else "no_predictions",
        "answer_type": "same_net_boolean",
        "accuracy_policy": (
            "Correct answers divided by expected model-task evaluations; "
            "incorrect, unparseable, and missing responses are not correct."
        ),
        "inputs": {
            "tasks": str(task_source) if task_source is not None else None,
            "predictions": (
                str(predictions_source) if predictions_source is not None else None
            ),
        },
        "overall": overall,
        "models": model_reports,
    }
    return report


def save_report(report, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as report_file:
        json.dump(report, report_file, indent=2, ensure_ascii=False)
        report_file.write("\n")


def _build_parser():
    parser = argparse.ArgumentParser(
        description="Score saved same_net predictions against DiagramIQ tasks."
    )
    parser.add_argument(
        "--tasks",
        type=Path,
        default=_DEFAULT_TASKS,
        help=f"Integration task JSON (default: {_DEFAULT_TASKS})",
    )
    parser.add_argument(
        "--predictions",
        type=Path,
        required=True,
        help="Saved prediction JSON array or object containing a predictions array",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=_DEFAULT_REPORT,
        help=f"Report output path (default: {_DEFAULT_REPORT})",
    )
    return parser


def main(argv=None):
    args = _build_parser().parse_args(argv)
    tasks_path = args.tasks.resolve()
    predictions_path = args.predictions.resolve()
    output_path = args.output.resolve()
    if output_path in (tasks_path, predictions_path):
        print("Error: report output must not overwrite an input file", file=sys.stderr)
        return 2

    try:
        tasks = load_tasks(tasks_path)
        predictions = load_predictions(predictions_path)
        report = build_report(
            tasks,
            predictions,
            task_source=tasks_path,
            predictions_source=predictions_path,
        )
        save_report(report, output_path)
    except (OSError, ValueError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 2

    if report["status"] == "no_predictions":
        print(
            f"No predictions found; accuracy is null. "
            f"Machine-readable report saved to: {output_path}"
        )
    else:
        print(f"Scoring report saved to: {output_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
