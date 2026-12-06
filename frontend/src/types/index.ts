export type Page =
  | "Overview"
  | "Circuit Dataset"
  | "Visual Question Generation"
  | "AI Model Evaluation"
  | "Evidence Verification"
  | "Robustness Testing"
  | "Results & Analytics"
  | "Research Reports"
  | "Settings"
  | "Generate Diagram";
  export type StageStatus =
  | "Not Started"
  | "In Progress"
  | "Completed"
  | "Failed";

export interface PipelineStage {
  name: string;
  description: string;
  status: StageStatus;
}

export interface OverviewMetric {
  label: string;
  value: number | null; // null = backend data not available
  note: string;
}
export type Difficulty = "easy" | "medium" | "hard";

export interface ConnectivityQuestion {
  question_id: string;
  question: string;
  reference_answer: "Yes" | "No";
  net_id: string | null;
  terminals: string[];
  difficulty: Difficulty;
  circuit_id?: string;
  question_type: string;
}

export interface CircuitComponent {
  id: string;
  type: string;
}

export interface CircuitInfo {
  circuit_id: string;
  components: CircuitComponent[];
}

export interface DerivedNet {
  netId: string;
  terminals: string[];
}

export type EvalResult = "Correct" | "Incorrect" | "Unparseable" | "Missing";

export interface ModelOption {
  id: string;
  name: string;
  runtime: string;
  location: "Local" | "Remote";
  available: boolean;
}