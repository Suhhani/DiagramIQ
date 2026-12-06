import { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import { loadCircuit } from "../services/api";
import type { CircuitInfo } from "../types";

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
  const [circuit, setCircuit] = useState<CircuitInfo | null>(null);

  useEffect(() => {
    loadCircuit()
      .then(setCircuit)
      .catch(() => setCircuit(null));
  }, []);

  return (
    <div className="dataset-page">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Account</h3>
            <p>Details entered at login or signup (prototype, not saved)</p>
          </div>
        </div>
        <table className="data-table">
          <tbody>
            <tr>
              <td>Username</td>
              <td>{username || "Not provided"}</td>
            </tr>
            <tr>
              <td>Full name</td>
              <td>{name || "Not provided"}</td>
            </tr>
            <tr>
              <td>Email or phone</td>
              <td>{contact || "Not provided"}</td>
            </tr>
            <tr>
              <td>User ID</td>
              <td>Not available (no backend yet)</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Circuits</h3>
            <p>Circuits available in this workspace</p>
          </div>
        </div>
        {circuit ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>Circuit ID</th>
                <th>Components</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{circuit.circuit_id}</td>
                <td>{circuit.components.map((c) => c.id).join(", ")}</td>
              </tr>
            </tbody>
          </table>
        ) : (
          <p>No circuits loaded.</p>
        )}
        <small className="viewer-note">
          Generation requests from Generate Diagram are not saved yet.
        </small>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Session</h3>
            <p>End your current session</p>
          </div>
        </div>
        <button className="primary-button compact" onClick={onLogout}>
          <LogOut size={16} /> Log out
        </button>
      </section>
    </div>
  );
}