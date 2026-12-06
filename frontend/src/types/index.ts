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