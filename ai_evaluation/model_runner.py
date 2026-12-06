
"""Run visual reasoning questions using a local Ollama vision model."""

from pathlib import Path

import requests


OLLAMA_URL = "http://localhost:11434"
MODEL_NAME = "qwen2.5vl:3b"


def check_model_available() -> bool:
    """Check whether Ollama is running and the required model is installed."""

    try:
        response = requests.get(
            f"{OLLAMA_URL}/api/tags",
            timeout=10
        )
        response.raise_for_status()

    except requests.RequestException as error:
        raise RuntimeError(
            "Cannot connect to Ollama. Make sure Ollama is running."
        ) from error

    models = response.json().get("models", [])
    installed_models = [model["name"] for model in models]

    if MODEL_NAME not in installed_models:
        raise RuntimeError(
            f"{MODEL_NAME} is not installed. Check your Ollama models."
        )

    return True


def ask_model(image_path: str, question: str) -> str:
    """
    Send a diagram and question to the vision model.

    Returns the model's original text response.
    """

    image_file = Path(image_path)

    if not image_file.is_file():
        raise FileNotFoundError(
            f"Diagram image not found: {image_file}"
        )

    if not question.strip():
        raise ValueError("Question cannot be empty.")

    try:
        with image_file.open("rb") as image:
            import base64

            encoded_image = base64.b64encode(
                image.read()
            ).decode("utf-8")

        response = requests.post(
            f"{OLLAMA_URL}/api/generate",
            json={
                "model": MODEL_NAME,
                "prompt": (
                    "Carefully inspect the supplied diagram. "
                    "Answer the question using only information "
                    "supported by the diagram. "
                    "Do not guess. If the answer is unclear, "
                    "say that you cannot determine it.\n\n"
                    f"Question: {question}"
                ),
                "images": [encoded_image],
                "stream": False,
                "options": {
                    "temperature": 0,
                    "seed": 42,
                    "num_predict": 256
                }
            },
            timeout=180
        )

        response.raise_for_status()

    except requests.Timeout as error:
        raise RuntimeError(
            "The model took too long to respond. Try again."
        ) from error

    except requests.RequestException as error:
        raise RuntimeError(
            f"AI model request failed: {error}"
        ) from error

    answer = response.json().get("response", "").strip()

    if not answer:
        raise RuntimeError("The AI model returned an empty answer.")

    return answer
