
import { useEffect, useMemo, useState } from "react";
import {
  loadQuestions,
  checkBackendHealth,
  evaluateQuestion,
  getCircuitImageUrl,
} from "../services/api";
import type { ConnectivityQuestion, EvaluationResult } from "../services/api";

export default function ModelEvaluation() {
  const [questions, setQuestions] = useState<ConnectivityQuestion[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [search, setSearch] = useState("");
  const [modelAvailable, setModelAvailable] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);

  useEffect(() => {
    loadQuestions()
      .then((q) => {
        setQuestions(q);
        if (q.length) setSelectedId(q[0].question_id);
      })
      .catch((e: Error) => setError(e.message));

    checkBackendHealth()
      .then((data) => setModelAvailable(data.status === "connected"))
      .catch(() => setModelAvailable(false));
  }, []);

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return questions;
    return questions.filter(
      (q) =>
        q.question_id.toLowerCase().includes(term) ||
        q.question.toLowerCase().includes(term)
    );
  }, [questions, search]);

  const question = questions.find((q) => q.question_id === selectedId);

  async function runEvaluation() {
    if (!question) return;
    setLoading(true);
    setError("");
    setEvaluation(null);

    try {
      setEvaluation(await evaluateQuestion(question));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Evaluation failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="dataset-page">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Run evaluation</h3>
            <p>Search by question ID or question text</p>
          </div>
        </div>

        <label className="field">
          <span>Search questions</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID or question text..."
          />
        </label>

        <label className="field">
          <span>Matching questions ({filtered.length})</span>
          <select
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setEvaluation(null);
              setError("");
            }}
          >
            {filtered.map((q) => (
              <option key={q.question_id} value={q.question_id}>
                {q.question_id} — {q.question}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Model</span>
          <input value="Qwen2.5-VL 3B — Ollama (Local)" disabled />
        </label>

        <p>
          Model status:{" "}
          <strong>{modelAvailable ? "Connected" : "Not connected"}</strong>
        </p>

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
              <p>{question.question_id} — {question.circuit_id}</p>
            </div>
            <span className="status-badge badge-neutral">
              {evaluation?.result ?? "Pending"}
            </span>
          </div>

          <img
            className="result-image"
            src={getCircuitImageUrl(
              (question as ConnectivityQuestion & { circuit_id?: string }).circuit_id
            )}
            alt={`Circuit ${question.circuit_id ?? ""}`}
          />

          <p className="evidence-question">{question.question}</p>

          <table className="data-table">
            <tbody>
              <tr><td>Model response</td><td>{evaluation?.model_response ?? "Pending"}</td></tr>
              <tr><td>Reference answer</td><td>{question.reference_answer}</td></tr>
              <tr><td>Prediction</td><td>{evaluation?.prediction ?? "Pending"}</td></tr>
              <tr><td>Evaluation</td><td>{evaluation?.result ?? "Pending"}</td></tr>
            </tbody>
          </table>
          <small className="viewer-note">
            The model receives the circuit image and question. The reference
            answer is only used for comparison.
          </small>
        </section>
      )}
    </div>
  );
}
