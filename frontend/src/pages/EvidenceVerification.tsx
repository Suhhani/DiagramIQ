import { useEffect, useState } from "react";
import { loadQuestions, deriveNets } from "../services/api";
import type { ConnectivityQuestion, DerivedNet } from "../types";

export default function EvidenceVerification() {
  const [questions, setQuestions] = useState<ConnectivityQuestion[]>([]);
  const [nets, setNets] = useState<DerivedNet[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadQuestions()
      .then((q) => {
        setQuestions(q);
        setNets(deriveNets(q));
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

  const netOf = (terminal: string): string | null =>
    nets.find((n) => n.terminals.includes(terminal))?.netId ?? null;

  const evidence = question
    ? question.terminals.map((t) => ({ terminal: t, net: netOf(t) }))
    : [];

  const allFound = evidence.every((e) => e.net !== null);
  const sameNet =
    evidence.length > 0 && allFound && evidence.every((e) => e.net === evidence[0].net);

  let conclusion = "";
  if (!allFound) {
    conclusion = "Evidence incomplete: at least one terminal has no known net.";
  } else if (sameNet) {
    conclusion = `Both terminals belong to ${evidence[0].net}, so they share the same electrical net.`;
  } else {
    conclusion = "The terminals belong to different electrical nets.";
  }

  const derivedAnswer = !allFound ? null : sameNet ? "Yes" : "No";
  const matches = derivedAnswer !== null && derivedAnswer === question?.reference_answer;

  return (
    <div className="dataset-page">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Evidence verification</h3>
            <p>Why a reference answer is correct</p>
          </div>
        </div>

        <label className="field">
          <span>Select question</span>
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

        {question && (
          <>
            <p className="evidence-question">{question.question}</p>
            <div>
              Reference answer:{" "}
              <span
                className={`answer-chip ${
                  question.reference_answer === "Yes" ? "answer-yes" : "answer-no"
                }`}
              >
                {question.reference_answer}
              </span>
            </div>
          </>
        )}
      </section>

      {question && (
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Evidence</h3>
              <p>Terminal to net, from verified same-net answers</p>
            </div>
            <span
              className={`status-badge ${matches ? "badge-success" : "badge-warning"}`}
            >
              {matches ? "Evidence consistent" : "Evidence incomplete"}
            </span>
          </div>

          <table className="data-table">
            <thead>
              <tr>
                <th>Terminal</th>
                <th>Net</th>
              </tr>
            </thead>
            <tbody>
              {evidence.map((e) => (
                <tr key={e.terminal}>
                  <td>{e.terminal}</td>
                  <td>{e.net ?? "No net found"}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="evidence-conclusion">
            <strong>Conclusion:</strong> {conclusion}
          </p>
        </section>
      )}
    </div>
  );
}