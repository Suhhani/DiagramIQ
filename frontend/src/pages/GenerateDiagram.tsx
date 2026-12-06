import { useState } from "react";
import { Workflow } from "lucide-react";

export default function GenerateDiagram() {
  const [difficulty, setDifficulty] = useState("Beginner");
  const [quantity, setQuantity] = useState("5");
  const [circuitType, setCircuitType] = useState("Series circuit");
  const [instructions, setInstructions] = useState("");
  const [requested, setRequested] = useState(false);

  return (
    <div className="generate-page">
      <div className="generate-intro">
        <span className="eyebrow">VISUAL TASK FACTORY</span>
        <h2>Generate circuit diagrams</h2>
        <p>
          Configure your requirements to prepare synthetic low-voltage
          electronic circuit diagrams for visual reasoning research.
        </p>
      </div>

      <div className="generate-grid">
        <section className="panel generator-form">
          <div className="panel-heading">
            <div>
              <h3>Diagram configuration</h3>
              <p>Define your generation parameters</p>
            </div>
          </div>

          <label className="field">
            <span>Circuit category</span>
            <select
              value={circuitType}
              onChange={(e) => setCircuitType(e.target.value)}
            >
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
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </label>

          <label className="field">
            <span>Number of diagrams</span>
            <select
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            >
              <option value="1">1 diagram</option>
              <option value="5">5 diagrams</option>
              <option value="10">10 diagrams</option>
              <option value="20">20 diagrams</option>
            </select>
          </label>

          <label className="field">
            <span>Additional instructions (optional)</span>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Describe any specific components, connections or circuit requirements..."
              rows={4}
            />
          </label>

          <button
            className="primary-button"
            onClick={() => setRequested(true)}
          >
            Prepare generation request
            <span>→</span>
          </button>

          {requested && (
            <div className="generation-message">
              <strong>Configuration prepared!</strong>
              <p>
                {quantity} {circuitType.toLowerCase()} diagram(s),
                {` ${difficulty.toLowerCase()} level.`}
              </p>
              <small>
                Backend generation integration is the next step.
              </small>
            </div>
          )}
        </section>

        <section className="panel preview-panel">
          <div className="panel-heading">
            <div>
              <h3>Diagram preview</h3>
              <p>Generation workspace</p>
            </div>
            <span className="status-pill">PREVIEW</span>
          </div>

          <div className="diagram-empty">
            <div className="diagram-empty-icon">
              <Workflow size={35} />
            </div>
            <h3>Your diagrams will appear here</h3>
            <p>
              Configure your circuit parameters and prepare a generation
              request to continue.
            </p>
          </div>

          <div className="preview-details">
            <div>
              <span>Circuit type</span>
              <strong>{circuitType}</strong>
            </div>
            <div>
              <span>Difficulty</span>
              <strong>{difficulty}</strong>
            </div>
            <div>
              <span>Quantity</span>
              <strong>{quantity}</strong>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}