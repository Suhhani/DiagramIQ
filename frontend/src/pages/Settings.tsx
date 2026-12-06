
import { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import { loadCircuits, checkBackendHealth } from "../services/api";
import type { DatasetCircuit } from "../services/api";

interface SettingsProps {
  name: string;
  username: string;
  contact: string;
  onLogout: () => void;
}

export default function Settings({
  name,
  username,
  contact,
  onLogout,
}: SettingsProps) {
  const [circuits, setCircuits] = useState<DatasetCircuit[]>([]);
  const [health, setHealth] = useState<{
    status: string;
    model?: string;
    runtime?: string;
    error?: string;
  } | null>(null);

  useEffect(() => {
    loadCircuits().then(setCircuits).catch(() => setCircuits([]));
    checkBackendHealth().then(setHealth).catch(() => setHealth({
      status: "disconnected",
      error: "Backend unavailable",
    }));
  }, []);

  return (
    <div className="dataset-page">
      <section className="panel">
        <div className="panel-heading">
          <div><h3>Account</h3><p>Current prototype session</p></div>
        </div>
        <table className="data-table">
          <tbody>
            <tr><td>Username</td><td>{username || "Not provided"}</td></tr>
            <tr><td>Full name</td><td>{name || "Not provided"}</td></tr>
            <tr><td>Email or phone</td><td>{contact || "Not provided"}</td></tr>
            <tr><td>User ID</td><td>Prototype session — no account ID assigned</td></tr>
          </tbody>
        </table>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div><h3>Backend and AI model</h3><p>Live local service status</p></div>
        </div>
        <table className="data-table">
          <tbody>
            <tr>
              <td>Backend API</td>
              <td>{health ? (health.status === "connected" ? "Connected" : "Disconnected") : "Checking..."}</td>
            </tr>
            <tr><td>AI runtime</td><td>{health?.runtime ?? "Ollama"}</td></tr>
            <tr><td>Model</td><td>{health?.model ?? "Qwen2.5-VL 3B"}</td></tr>
            <tr><td>Model status</td><td>{health?.status === "connected" ? "Available" : "Unavailable"}</td></tr>
          </tbody>
        </table>
        {health?.error && <p>{health.error}</p>}
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div><h3>Circuits</h3><p>Real CI2N circuits available in this workspace</p></div>
          <span className="status-pill">{circuits.length} CIRCUITS</span>
        </div>
        <table className="data-table">
          <thead><tr><th>Circuit ID</th><th>Components</th></tr></thead>
          <tbody>
            {circuits.map((circuit) => (
              <tr key={circuit.circuit_id}>
                <td>{circuit.circuit_id}</td>
                <td>{circuit.components.map((c) => c.id).join(", ") || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!circuits.length && <p>No circuits loaded.</p>}
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div><h3>Session</h3><p>End your current session</p></div>
        </div>
        <button className="primary-button compact" onClick={onLogout}>
          <LogOut size={16} /> Log out
        </button>
      </section>
    </div>
  );
}
