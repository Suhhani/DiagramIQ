import { useEffect, useState } from "react";
import { loadQuestions } from "../services/api";
import type { ConnectivityQuestion } from "../types";

export default function QuestionGeneration() {
  const [questions, setQuestions] = useState<ConnectivityQuestion[]>([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("all");

  useEffect(() => {
    loadQuestions()
      .then(setQuestions)
      .catch((e: Error) => setError(e.message));
  }, []);

  const shown = questions.filter((q) => {
    const matchesDifficulty = difficulty === "all" || q.difficulty === difficulty;
    const text = search.toLowerCase();
    const matchesSearch =
      q.question_id.toLowerCase().includes(text) ||
      q.question.toLowerCase().includes(text);
    return matchesDifficulty && matchesSearch;
  });

  if (error) {
    return (
      <section className="panel">
        <h3>Could not load questions</h3>
        <p>{error}</p>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h3>Connectivity questions</h3>
          <p>
            Showing {shown.length} of {questions.length} · all same-net questions
          </p>
        </div>
      </div>

      <div className="question-filters">
        <input
          className="question-search"
          placeholder="Search by ID or text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="question-select"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
        >
          <option value="all">All difficulties</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </div>

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Question</th>
              <th>Type</th>
              <th>Difficulty</th>
              <th>Reference answer</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((q) => (
              <tr key={q.question_id}>
                <td>{q.question_id}</td>
                <td>{q.question}</td>
                <td>{q.question_type}</td>
                <td>{q.difficulty}</td>
                <td>
                  <span
                    className={`answer-chip ${
                      q.reference_answer === "Yes" ? "answer-yes" : "answer-no"
                    }`}
                  >
                    {q.reference_answer}
                  </span>
                </td>
                <td>
                  <span className="status-badge badge-neutral">
                    From reference file
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}