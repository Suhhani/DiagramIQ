
import { useEffect, useState } from "react";
import {
  loadCircuits,
  loadQuestions,
  deriveNets,
  getCircuitImageUrl,
} from "../services/api";

import type {
  DatasetCircuit,
} from "../services/api";

import type {
  ConnectivityQuestion,
  DerivedNet,
} from "../types";

import ImageViewer from "../components/circuit/ImageViewer";

export default function CircuitDataset() {
  const [circuits, setCircuits] = useState<DatasetCircuit[]>([]);
  const [questions, setQuestions] = useState<ConnectivityQuestion[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([loadCircuits(), loadQuestions()])
      .then(([circuitData, questionData]) => {
        setCircuits(circuitData);
        setQuestions(questionData);

        if (circuitData.length > 0) {
          setSelectedId(circuitData[0].circuit_id);
        }
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="panel">
        <p>Loading circuit datasets...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="panel">
        <h3>Could not load circuit data</h3>
        <p>{error}</p>
      </section>
    );
  }

  const circuit = circuits.find(
    (item) => item.circuit_id === selectedId
  );

  if (!circuit) {
    return (
      <section className="panel">
        <p>No circuit datasets were found.</p>
      </section>
    );
  }

  const selectedQuestions = questions.filter(
    (q) =>
      (q as ConnectivityQuestion & { circuit_id?: string }).circuit_id ===
      selectedId
  );

  const nets: DerivedNet[] = deriveNets(selectedQuestions);

  return (
    <div className="dataset-page">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Circuit Dataset</h3>
            <p>Select a real circuit from the CI2N dataset</p>
          </div>

          <span className="status-pill">
            {circuits.length} CIRCUITS
          </span>
        </div>

      <div className="viewer-toolbar">
        <label className="field">
          <span>Select circuit</span>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            disabled={circuits.length === 0}
          >
            {circuits.map((item) => (
              <option key={item.circuit_id} value={item.circuit_id}>
                {item.circuit_id}
              </option>
            ))}
          </select>
        </label>
      </div>

      </section>

      <ImageViewer
        imageUrl={getCircuitImageUrl(circuit.circuit_id)}
        circuitId={circuit.circuit_id}
      />

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>{circuit.circuit_id}</h3>
            <p>Component details from the original netlist</p>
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
              <th>Connections</th>
            </tr>
          </thead>

          <tbody>
            {circuit.components.map((component) => (
              <tr key={component.id}>
                <td>{component.id}</td>
                <td>{component.type}</td>
                <td>
                  {component.connections.join(", ") || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Terminal-to-net relationships</h3>
            <p>
              Derived from verified same-net answers for{" "}
              {circuit.circuit_id}
            </p>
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
            {nets.length > 0 ? (
              nets.map((net) => (
                <tr key={net.netId}>
                  <td>{net.netId}</td>
                  <td>{net.terminals.join(", ")}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={2}>
                  No verified same-net relationships available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Connectivity questions</h3>
            <p>
              {selectedQuestions.length} questions for{" "}
              {circuit.circuit_id}
            </p>
          </div>
        </div>

        <p>
          Questions are loaded from the selected circuit's original
          connectivity dataset.
        </p>
      </section>
    </div>
  );
}
