
import { useEffect, useState } from "react";
import { ArrowRight, BrainCircuit } from "lucide-react";
import StatusBadge from "../components/common/StatusBadge";
import type { Page, PipelineStage } from "../types";

interface Metric {
  label: string;
  value: number | null;
  note: string;
}

interface Experiment {
  question_id: string;
  circuit_id: string;
  model: string;
  prediction: string;
  result: string;
  timestamp: string;
}

interface OverviewData {
  metrics: Metric[];
  stages: PipelineStage[];
  recent_experiments: Experiment[];
  performance: Performance;
}
interface Performance {
  attempts: number;
  correct: number;
  incorrect: number;
  unparseable: number;
  accuracy: number | null;
  unique_questions: number;
  unique_correct: number;
  unique_accuracy: number | null;
  precision: number;
  recall: number;
  f1_score: number;
  confusion_matrix: {
    true_positive: number;
    true_negative: number;
    false_positive: number;
    false_negative: number;
  };
}
export default function Overview({
  onNavigate,
}: {
  onNavigate: (page: Page) => void;
}) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/overview")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not load research overview");
        }
        return response.json();
      })
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, []);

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
          <button
            className="banner-button"
            onClick={() => onNavigate("Circuit Dataset")}
          >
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
        <p>
          {error
            ? error
            : data
              ? "Live dataset and evaluation statistics"
              : "Loading research statistics..."}
        </p>
      </div>

      <section className="stats-grid stats-grid-three">
        {(data?.metrics ?? []).map((metric) => (
          <article className="stat-card" key={metric.label}>
            <span>{metric.label}</span>
            <strong>
              {metric.value === null
                ? "Not available"
                : metric.label === "Overall model accuracy"
                  ? `${metric.value}%`
                  : metric.value}
            </strong>
            <small>{metric.note}</small>
          </article>
        ))}
      </section>
      {data?.performance && (
  <section className="panel">
    <div className="panel-heading">
      <div>
        <h3>Model performance evaluation</h3>
        <p>Qwen2.5-VL 3B · Ollama · Local inference</p>
      </div>
    </div>

    <div className="stats-grid stats-grid-three">
      <article className="stat-card">
        <span>Attempt accuracy</span>
        <strong>{data.performance.accuracy ?? "N/A"}%</strong>
        <small>{data.performance.attempts} evaluation attempts</small>
      </article>
      <article className="stat-card">
        <span>Unique-question accuracy</span>
        <strong>{data.performance.unique_accuracy ?? "N/A"}%</strong>
        <small>{data.performance.unique_questions} distinct questions</small>
      </article>
      <article className="stat-card">
        <span>F1-score</span>
        <strong>{data.performance.f1_score}%</strong>
        <small>Yes treated as the positive class</small>
      </article>
    </div>

    <table className="data-table">
      <tbody>
        <tr><td>Correct</td><td>{data.performance.correct}</td></tr>
        <tr><td>Incorrect</td><td>{data.performance.incorrect}</td></tr>
        <tr><td>Unparseable</td><td>{data.performance.unparseable}</td></tr>
        <tr><td>Precision</td><td>{data.performance.precision}%</td></tr>
        <tr><td>Recall</td><td>{data.performance.recall}%</td></tr>
        <tr><td>True positives</td><td>{data.performance.confusion_matrix.true_positive}</td></tr>
        <tr><td>True negatives</td><td>{data.performance.confusion_matrix.true_negative}</td></tr>
        <tr><td>False positives</td><td>{data.performance.confusion_matrix.false_positive}</td></tr>
        <tr><td>False negatives</td><td>{data.performance.confusion_matrix.false_negative}</td></tr>
      </tbody>
    </table>
    <small className="viewer-note">
      Unique-question metrics use the latest saved evaluation for each question.
      Results are preliminary until a sufficiently large test set is evaluated.
    </small>
  </section>
)}
      <section className="lower-grid">
        <article className="panel workflow-panel">
          <div className="panel-heading">
            <div>
              <h3>Research pipeline</h3>
              <p>Seven stages from dataset to report</p>
            </div>
          </div>

          {(data?.stages ?? []).map((stage, index) => (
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
              <p>Latest evaluation runs</p>
            </div>
          </div>

          {data?.recent_experiments?.length ? (
            data.recent_experiments.map((experiment, index) => (
              <div className="workflow-step" key={`${experiment.question_id}-${index}`}>
                <div className="step-number">{index + 1}</div>
                <div className="step-text">
                  <span>
                    {experiment.circuit_id} — {experiment.question_id}
                  </span>
                  <small>
                    {experiment.model} · {experiment.prediction} ·{" "}
                    {new Date(experiment.timestamp).toLocaleString()}
                  </small>
                </div>
                <StatusBadge
                  status={
                    experiment.result === "Correct"
                      ? "Completed"
                      : experiment.result === "Incorrect"
                        ? "Failed"
                        : "In Progress"
                  }
                />
              </div>
            ))
          ) : (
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
          )}
        </article>
      </section>
    </>
  );
}
