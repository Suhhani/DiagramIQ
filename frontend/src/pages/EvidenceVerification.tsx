
import { useEffect, useMemo, useState } from "react";
import { loadQuestions, deriveNets } from "../services/api";
import type { ConnectivityQuestion, DerivedNet } from "../types";

export default function EvidenceVerification() {
  const [questions, setQuestions] = useState<ConnectivityQuestion[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadQuestions()
      .then((q) => {
        setQuestions(q);
        if (q.length) setSelectedId(q[0].question_id);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  const question = questions.find((q) => q.question_id === selectedId);

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return questions;
    return questions.filter(
      (q) => q.question_id.toLowerCase().includes(term) ||
        q.question.toLowerCase().includes(term)
    );
  }, [questions, search]);

  const circuitQuestions = question
    ? questions.filter(
        (q) =>
          (q as ConnectivityQuestion & { circuit_id?: string }).circuit_id ===
          (question as ConnectivityQuestion & { circuit_id?: string }).circuit_id
      )
    : [];

  const nets: DerivedNet[] = deriveNets(circuitQuestions);

  const netOf = (terminal: string) =>
    nets.find((n) => n.terminals.includes(terminal))?.netId ?? null;

  const evidence = question
    ? question.terminals.map((terminal) => ({
        terminal,
        net: netOf(terminal),
      }))
    : [];

  const allFound = evidence.length > 0 && evidence.every((e) => e.net !== null);
  const sameNet =
    allFound && evidence.every((e) => e.net === evidence[0].net);

  const derivedAnswer = !allFound ? null : sameNet ? "Yes" : "No";
  const matches =
    derivedAnswer !== null && derivedAnswer === question?.reference_answer;

  if (error) {
    return <section className="panel"><h3>Could not load questions</h3><p>{error}</p></section>;
  }

  return (
    <div className="dataset-page">
      <section className="panel">
        <div className="panel-heading">
          <div><h3>Evidence verification</h3><p>Why a reference answer is correct</p></div>
        </div>

        <label className="field">
          <span>Search question ID or text</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions..."
          />
        </label>

        <label className="field">
          <span>Matching questions ({filtered.length})</span>
          <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
            {filtered.map((q) => (
              <option key={q.question_id} value={q.question_id}>
                {q.question_id} — {q.question}
              </option>
            ))}
          </select>
        </label>

        {question && <>
          <p className="evidence-question">{question.question}</p>
          <p>Circuit: <strong>{(question as ConnectivityQuestion & { circuit_id?: string }).circuit_id}</strong></p>
          <p>Reference answer: <strong>{question.reference_answer}</strong></p>
        </>}
      </section>

      {question && (
        <section className="panel">
          <div className="panel-heading">
            <div><h3>Evidence</h3><p>Terminal-to-net relationships for this circuit</p></div>
            <span className={`status-badge ${matches ? "badge-success" : "badge-warning"}`}>
              {matches ? "Evidence consistent" : "Evidence incomplete or inconsistent"}
            </span>
          </div>

          <table className="data-table">
            <thead><tr><th>Terminal</th><th>Net</th></tr></thead>
            <tbody>
              {evidence.map((e) => (
                <tr key={e.terminal}>
                  <td>{e.terminal}</td><td>{e.net ?? "No net found"}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="evidence-conclusion">
            <strong>Conclusion:</strong>{" "}
            {!allFound
              ? "Evidence incomplete: at least one terminal has no known net."
              : sameNet
                ? `The terminals share net ${evidence[0].net}.`
                : "The terminals belong to different electrical nets."}
          </p>
          <p>Derived answer: <strong>{derivedAnswer ?? "Unavailable"}</strong></p>
          <p>Reference answer: <strong>{question.reference_answer}</strong></p>
        </section>
      )}
    </div>
  );
}
