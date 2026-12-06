
import type {
  ConnectivityQuestion as ConnectivityQuestionType,
  CircuitInfo,
  DerivedNet,
} from "../types";

export type { ConnectivityQuestion } from "../types";

const API_BASE_URL = "http://127.0.0.1:8000";

// Load CI2N questions from backend
export async function loadQuestions():Promise<ConnectivityQuestionType[]> {
  const res = await fetch(`${API_BASE_URL}/api/questions`);
  if (!res.ok) throw new Error("Could not load connectivity questions");
  return res.json();
}

// PRESERVED: Load sample circuit for existing frontend pages
export async function loadCircuit(): Promise<CircuitInfo> {
  const res = await fetch("/data/sample_circuit.json");
  if (!res.ok) throw new Error("Could not load sample_circuit.json");
  return res.json();
}

// PRESERVED: Build net table from Yes questions
export function deriveNets(
  questions: ConnectivityQuestionType[]
): DerivedNet[] {
  const nets = new Map<string, Set<string>>();

  for (const q of questions) {
    if (q.reference_answer !== "Yes" || !q.net_id) continue;

    const set = nets.get(q.net_id) ?? new Set<string>();
    q.terminals.forEach((t) => set.add(t));
    nets.set(q.net_id, set);
  }

  return [...nets.entries()].map(([netId, set]) => ({
    netId,
    terminals: [...set],
  }));
}

// NEW: Check backend and Ollama availability
export async function checkBackendHealth() {
  const res = await fetch(`${API_BASE_URL}/api/health`);
  if (!res.ok) throw new Error("Backend health check failed");
  return res.json();
}

// NEW: Get CI2N circuit image
export function getCircuitImageUrl(): string {
  return `${API_BASE_URL}/api/circuit-image`;
}

// NEW: Run AI evaluation
export interface EvaluationResult {
  question_id: string;
  model: string;
  model_response: string;
  prediction: string;
  reference_answer: string;
  result: "Correct" | "Incorrect" | "Unparseable";
}

export async function evaluateQuestion(
  question: ConnectivityQuestionType
): Promise<EvaluationResult> {
  const res = await fetch(`${API_BASE_URL}/api/evaluate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      question_id: question.question_id,
      question: question.question,
      reference_answer: question.reference_answer,
    }),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.detail || "AI evaluation failed");
  }

  return res.json();
}
