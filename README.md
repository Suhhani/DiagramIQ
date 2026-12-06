# DiagramIQ Research Studio

An open-source visual reasoning research platform for generating circuit diagram previews, evaluating multimodal AI models, verifying circuit evidence, and analyzing model performance.

## Technology Stack

- Frontend: React, TypeScript, Vite
- Backend: Python, FastAPI
- AI Model: Qwen2.5-VL 3B through Ollama
- Evaluation: Circuit datasets, reference answers, and performance metrics

## Running Locally

### Backend

```bash
python -m uvicorn backend.main:app --reload --port 8000