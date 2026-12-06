
import type {
  ConnectivityQuestion as ConnectivityQuestionType,
  CircuitInfo,
  DerivedNet,
} from "../types";

export type { ConnectivityQuestion } from "../types";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export interface DatasetComponent {
  id: string;
  type: string;
  connections: string[];
}

export interface DatasetCircuit {
  circuit_id: string;
  components: DatasetComponent[];
}

export async function loadCircuits(): Promise<DatasetCircuit[]> {
  const res = await fetch(`${API_BASE_URL}/api/circuits`);
  if (!res.ok) throw new Error("Could not load circuit datasets");
  return res.json();
}

export async function loadQuestions(): Promise<ConnectivityQuestionType[]> {
  const res = await fetch(`${API_BASE_URL}/api/questions`);
  if (!res.ok) throw new Error("Could not load connectivity questions");
  return res.json();
}

export async function loadCircuit(): Promise<CircuitInfo> {
  const res = await fetch("/data/sample_circuit.json");
  if (!res.ok) throw new Error("Could not load sample_circuit.json");
  return res.json();
}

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

export async function checkBackendHealth() {
  const res = await fetch(`${API_BASE_URL}/api/health`);
  if (!res.ok) throw new Error("Backend health check failed");
  return res.json();
}

export function getCircuitImageUrl(circuitId = "CI2N_001"): string {
  return `${API_BASE_URL}/api/circuit-image?circuit_id=${encodeURIComponent(circuitId)}`;
}

export interface EvaluationResult {
  question_id: string;
  circuit_id: string;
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
    headers: { "Content-Type": "application/json" },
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

export interface GeneratedDiagram {
  id: string;
  circuit_type: string;
  difficulty: string;
  image_data: string;
  verification_status: string;
}

export async function generateDiagrams(request: {
  circuit_type: string;
  difficulty: string;
  quantity: number;
  instructions: string;
}): Promise<GeneratedDiagram[]> {
  const res = await fetch(`${API_BASE_URL}/api/generate-diagrams`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.detail || "Diagram generation failed");
  }

  const data = await res.json();
  return data.diagrams;
}
