import { ArrowRight, BrainCircuit } from "lucide-react";
import StatusBadge from "../components/common/StatusBadge";
import type { OverviewMetric, Page, PipelineStage } from "../types";

// No backend yet, so every value is null and shown as "Not available".
const metrics: OverviewMetric[] = [
  { label: "Total circuit diagrams", value: null, note: "Awaiting dataset integration" },
  { label: "Generated questions", value: null, note: "Awaiting question pipeline" },
  { label: "Evaluated responses", value: null, note: "Awaiting model integration" },
  { label: "Verified reference answers", value: null, note: "Awaiting verification" },
  { label: "Overall model accuracy", value: null, note: "Awaiting evaluation results" },
  { label: "Completed experiments", value: null, note: "Awaiting experiments" },
];

// Statuses are "Not Started" because nothing is connected yet.
const stages: PipelineStage[] = [
  { name: "Circuit Dataset", description: "Schematic images with net metadata", status: "Not Started" },
  { name: "Question Generation", description: "Visual connectivity questions", status: "Not Started" },
  { name: "Reference Answer Verification", description: "Answers checked against net metadata", status: "Not Started" },
  { name: "VLM Inference", description: "Model answers from image and question", status: "Not Started" },
  { name: "Evidence Verification", description: "Evidence behind each reference answer", status: "Not Started" },
  { name: "Performance Evaluation", description: "Accuracy and robustness metrics", status: "Not Started" },
  { name: "Research Report", description: "Exportable results and analysis", status: "Not Started" },
];

export default function Overview({ onNavigate }: { onNavigate: (page: Page) => void }) {
  return (
    <>
      <section className="research-banner">
        <div className="banner-copy">
          <span className="banner-label">RESEARCH PROJECT</span>
          <h2>
            Understanding visual
            <br />
            reasoning in circuits.
          </h2>
          <p>
            Generate visual questions, verify circuit connectivity and
            evaluate the reasoning capabilities of AI models.
          </p>
          <button className="banner-button" onClick={() => onNavigate("Circuit Dataset")}>
            Explore dataset <ArrowRight size={16} />
          </button>
        </div>
        <div className="circuit-art" aria-hidden="true">
          <div className="circuit-circle circle-one" />
          <div className="circuit-circle circle-two" />
          <div className="circuit-line line-one" />
          <div className="circuit-line line-two" />
          <div className="circuit-node node-one" />
          <div className="circuit-node node-two" />
          <div className="circuit-node node-three" />
          <div className="circuit-chip">V</div>
        </div>
      </section>

      <div className="section-heading">
        <h2>Research overview</h2>
        <p>Live values appear here once the backend is connected</p>
      </div>

      <section className="stats-grid stats-grid-three">
        {metrics.map((m) => (
          <article className="stat-card" key={m.label}>
            <span>{m.label}</span>
            <strong>{m.value === null ? "Not available" : m.value}</strong>
            <small>{m.note}</small>
          </article>
        ))}
      </section>

      <section className="lower-grid">
        <article className="panel workflow-panel">
          <div className="panel-heading">
            <div>
              <h3>Research pipeline</h3>
              <p>Seven stages from dataset to report</p>
            </div>
          </div>
          {stages.map((stage, index) => (
            <div className="workflow-step" key={stage.name}>
              <div className="step-number">{index + 1}</div>
              <div className="step-text">
                <span>{stage.name}</span>
                <small>{stage.description}</small>
              </div>
              <StatusBadge status={stage.status} />
            </div>
          ))}
        </article>

        <article className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent experiment activity</h3>
              <p>Latest runs</p>
            </div>
          </div>
          <div className="empty-state">
            <div className="empty-icon">
              <BrainCircuit size={25} />
            </div>
            <strong>No experiments yet</strong>
            <p>
              Experiment activity will appear here after the first
              evaluation run.
            </p>
          </div>
        </article>
      </section>
    </>
  );
}