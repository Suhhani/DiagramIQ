
import { useEffect, useState } from "react";
import {
  loadQuestions,
  checkBackendHealth,
  evaluateQuestion,
  getCircuitImageUrl,
} from "../services/api";

import type {
  ConnectivityQuestion,
  EvaluationResult,
} from "../services/api";

import type {
  EvalResult,
  ModelOption,
} from "../types";

const models: ModelOption[] = [
  {
    id: "qwen2.5-vl-3b",
    name: "Qwen2.5-VL 3B",
    runtime: "Ollama",
    location: "Local",
    available: false,
  },
];

export default function ModelEvaluation() {
  const [questions, setQuestions] = useState<ConnectivityQuestion[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [modelAvailable, setModelAvailable] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);

  useEffect(() => {
    loadQuestions()
      .then((q) => {
        setQuestions(q);
        if (q.length > 0) setSelectedId(q[0].question_id);
      })
      .catch((e: Error) => setError(e.message));

    checkBackendHealth()
      .then((data) => {
        setModelAvailable(data.status === "connected");
      })
      .catch(() => {
        setModelAvailable(false);
      });
  }, []);

  const question = questions.find(
    (q) => q.question_id === selectedId
  );

  const model = models[0];

  async function runEvaluation() {
    if (!question) return;

    setLoading(true);
    setError("");
    setEvaluation(null);

    try {
      const result = await evaluateQuestion(question);
      setEvaluation(result);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Evaluation failed"
      );
    } finally {
      setLoading(false);
    }
  }

  const result: EvalResult = evaluation
    ? evaluation.result
    : "Missing";

  if (error && questions.length === 0) {
    return (
      <section className="panel">
        <h3>Could not load questions</h3>
        <p>{error}</p>
      </section>
    );
  }

  return (
    <div className="dataset-page">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Run evaluation</h3>
            <p>Select a question and a model</p>
          </div>
        </div>

        <label className="field">
          <span>Question</span>
          <select
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setEvaluation(null);
              setError("");
            }}
          >
            {questions.map((q) => (
              <option key={q.question_id} value={q.question_id}>
                {q.question_id}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Model</span>
          <select value={model.id} disabled>
            <option value={model.id}>{model.name}</option>
          </select>
        </label>

        <div className="model-info">
          <span>{model.runtime}</span>
          <span>{model.location}</span>
          <span
            className={`status-badge ${
              modelAvailable ? "badge-success" : "badge-neutral"
            }`}
          >
            {modelAvailable ? "Available" : "Not connected"}
          </span>
        </div>

        <button
          className="primary-button compact"
          disabled={!modelAvailable || !question || loading}
          onClick={runEvaluation}
        >
          {loading ? "Evaluating..." : "Run evaluation"}
        </button>

        {error && <p>{error}</p>}
      </section>

      {question && (
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Result</h3>
              <p>{question.question_id}</p>
            </div>
            <span className="status-badge badge-neutral">
              {result}
            </span>
          </div>

          <img
            className="result-image"
            src={getCircuitImageUrl()}
            alt="CI2N circuit schematic"
          />

          <p className="evidence-question">{question.question}</p>

          <table className="data-table">
            <tbody>
              <tr>
                <td>Model</td>
                <td>{model.name}</td>
              </tr>
              <tr>
                <td>Model response</td>
                <td>
                  <span className="prediction-chip">
                    {evaluation?.model_response ?? "No response yet"}
                  </span>
                </td>
              </tr>
              <tr>
                <td>Reference answer</td>
                <td>
                  <span
                    className={`answer-chip ${
                      question.reference_answer === "Yes"
                        ? "answer-yes"
                        : "answer-no"
                    }`}
                  >
                    {question.reference_answer}
                  </span>
                </td>
              </tr>
              <tr>
                <td>Prediction</td>
                <td>{evaluation?.prediction ?? "Pending"}</td>
              </tr>
              <tr>
                <td>Evaluation result</td>
                <td>{result}</td>
              </tr>
            </tbody>
          </table>

          <small className="viewer-note">
            The model receives only the image and question.
            The reference answer is used only for comparison.
          </small>
        </section>
      )}
    </div>
  );
}
