import { useEffect, useState } from "react";
import { loadCircuit, loadQuestions, deriveNets } from "../services/api";
import ImageViewer from "../components/circuit/ImageViewer";
import type { CircuitInfo, DerivedNet } from "../types";

export default function CircuitDataset() {
  const [circuit, setCircuit] = useState<CircuitInfo | null>(null);
  const [nets, setNets] = useState<DerivedNet[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([loadCircuit(), loadQuestions()])
      .then(([c, q]) => {
        setCircuit(c);
        setNets(deriveNets(q));
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) {
    return (
      <section className="panel">
        <h3>Could not load data</h3>
        <p>{error}</p>
      </section>
    );
  }

  if (!circuit) {
    return (
      <section className="panel">
        <p>Loading circuit data...</p>
      </section>
    );
  }

  return (
    <div className="dataset-page">
      <ImageViewer />

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>{circuit.circuit_id}</h3>
            <p>Circuit details</p>
          </div>
          <span className="status-pill">
            {circuit.components.length} COMPONENTS
          </span>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Component ID</th>
              <th>Type</th>
            </tr>
          </thead>
          <tbody>
            {circuit.components.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.type}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Terminal-to-net relationships</h3>
            <p>Derived from verified same-net answers</p>
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Net</th>
              <th>Terminals</th>
            </tr>
          </thead>
          <tbody>
            {nets.map((n) => (
              <tr key={n.netId}>
                <td>{n.netId}</td>
                <td>{n.terminals.join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}