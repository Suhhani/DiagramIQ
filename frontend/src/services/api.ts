import type {
  ConnectivityQuestion,
  CircuitInfo,
  DerivedNet,
} from "../types";

export async function loadQuestions(): Promise<ConnectivityQuestion[]> {
  const res = await fetch("/data/connectivity_questions.json");
  if (!res.ok) throw new Error("Could not load connectivity_questions.json");
  return res.json();
}

export async function loadCircuit(): Promise<CircuitInfo> {
  const res = await fetch("/data/sample_circuit.json");
  if (!res.ok) throw new Error("Could not load sample_circuit.json");
  return res.json();
}

// Builds the net table from "Yes" questions only.
export function deriveNets(questions: ConnectivityQuestion[]): DerivedNet[] {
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