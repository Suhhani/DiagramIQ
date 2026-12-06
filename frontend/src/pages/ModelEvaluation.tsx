import { useEffect, useState } from "react";
import { loadQuestions } from "../services/api";
import type {
  ConnectivityQuestion,
  EvalResult,
  ModelOption,
} from "../types";

// Availability is false until a real backend check exists.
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
  const [modelId, setModelId] = useState(models[0].id);
  const [error, setError] = useState("");

  useEffect(() => {
    loadQuestions()
      .then((q) => {
        setQuestions(q);
        if (q.length > 0) setSelectedId(q[0].question_id);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) {
    return (
      <section className="panel">
        <h3>Could not load questions</h3>
        <p>{error}</p>
      </section>
    );
  }

  const question = questions.find((q) => q.question_id === selectedId);
  const model = models.find((m) => m.id === modelId) ?? models[0];

  // No model response exists yet, so the result stays empty.
  const modelResponse: string | null = null;
  const result: EvalResult = "Missing";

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
            onChange={(e) => setSelectedId(e.target.value)}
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
          <select value={modelId} onChange={(e) => setModelId(e.target.value)}>
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>

        <div className="model-info">
          <span>{model.runtime}</span>
          <span>{model.location}</span>
          <span
            className={`status-badge ${
              model.available ? "badge-success" : "badge-neutral"
            }`}
          >
            {model.available ? "Available" : "Not connected"}
          </span>
        </div>

        <button
          className="primary-button compact"
          disabled={!model.available}
          title={
            model.available ? "" : "Model backend is not connected yet"
          }
        >
          Run evaluation
        </button>
      </section>

      {question && (
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Result</h3>
              <p>{question.question_id}</p>
            </div>
            <span className="status-badge badge-neutral">{result}</span>
          </div>

          <img
            className="result-image"
            src="/data/example_circuit.svg"
            alt="Example circuit schematic"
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
                    {modelResponse ?? "No response yet"}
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
                <td>Evaluation result</td>
                <td>{result}</td>
              </tr>
            </tbody>
          </table>
          <small className="viewer-note">
            The model receives only the image and the question. The reference
            answer is used only for comparison after the model responds.
          </small>
        </section>
      )}
    </div>
  );
}