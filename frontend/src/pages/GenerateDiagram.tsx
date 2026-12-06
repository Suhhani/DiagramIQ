
import { useState } from "react";
import { Workflow } from "lucide-react";
import { generateDiagrams } from "../services/api";
import type { GeneratedDiagram } from "../services/api";

export default function GenerateDiagram() {
  const [difficulty, setDifficulty] = useState("Beginner");
  const [quantity, setQuantity] = useState("1");
  const [circuitType, setCircuitType] = useState("Series circuit");
  const [instructions, setInstructions] = useState("");
  const [diagrams, setDiagrams] = useState<GeneratedDiagram[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerate() {
    setLoading(true);
    setError("");
    setDiagrams([]);

    try {
      const result = await generateDiagrams({
        circuit_type: circuitType,
        difficulty,
        quantity: Number(quantity),
        instructions,
      });
      setDiagrams(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="generate-page">
      <div className="generate-intro">
        <span className="eyebrow">VISUAL TASK FACTORY</span>
        <h2>Generate circuit diagrams</h2>
        <p>
          Generate synthetic circuit-style SVG previews for visual reasoning
          research. These previews are not yet netlist-verified.
        </p>
      </div>

      <div className="generate-grid">
        <section className="panel generator-form">
          <div className="panel-heading">
            <div><h3>Diagram configuration</h3><p>Define generation parameters</p></div>
          </div>

          <label className="field">
            <span>Circuit category</span>
            <select value={circuitType} onChange={(e) => setCircuitType(e.target.value)}>
              <option>Series circuit</option>
              <option>Parallel circuit</option>
              <option>Series-parallel circuit</option>
              <option>Resistor network</option>
              <option>LED circuit</option>
              <option>Voltage divider circuit</option>
            </select>
          </label>

          <label className="field">
            <span>Difficulty level</span>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </label>

          <label className="field">
            <span>Number of diagrams</span>
            <select value={quantity} onChange={(e) => setQuantity(e.target.value)}>
              <option value="1">1 diagram</option>
              <option value="5">5 diagrams</option>
              <option value="10">10 diagrams</option>
              <option value="20">20 diagrams</option>
            </select>
          </label>

          <label className="field">
            <span>Additional instructions</span>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={4}
              placeholder="Optional generation notes..."
            />
          </label>

          <button className="primary-button" onClick={handleGenerate} disabled={loading}>
            {loading ? "Generating..." : "Generate diagrams"}
            <Workflow size={16} />
          </button>
          {error && <p>{error}</p>}
        </section>

        <section className="panel preview-panel">
          <div className="panel-heading">
            <div><h3>Diagram previews</h3><p>{diagrams.length} generated</p></div>
            <span className="status-pill">SYNTHETIC</span>
          </div>

          {diagrams.length ? (
            diagrams.map((diagram) => (
              <article key={diagram.id} className="panel">
                <h4>{diagram.circuit_type} — {diagram.difficulty}</h4>
                <img
                  className="result-image"
                  src={diagram.image_data}
                  alt={`${diagram.circuit_type} synthetic preview`}
                />
                <small className="viewer-note">
                  {diagram.id} · {diagram.verification_status}
                </small>
              </article>
            ))
          ) : (
            <div className="diagram-empty">
              <div className="diagram-empty-icon"><Workflow size={35} /></div>
              <h3>Your diagrams will appear here</h3>
              <p>Choose your settings and select Generate diagrams.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
