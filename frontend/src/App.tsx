import { useState } from "react";
import {
  LayoutDashboard,
  Workflow,
  BrainCircuit,
  Bell,
  ChevronDown,
  ArrowRight,
  Eye,
  EyeOff,
  LogOut,
} from "lucide-react";
import "./App.css";
import type { Page } from "./types";
import { navigation } from "./config/navigation";


function GenerateDiagramPage() {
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

function App() {
  const [screen, setScreen] = useState<"auth" | "dashboard">("auth");
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [activePage, setActivePage] = useState<Page>("Overview");

  const validPassword = (value: string) => /^\d{8}$/.test(value);

  const handleAuth = () => {
    if (authMode === "signup" && !name.trim()) {
      alert("Please enter your full name.");
      return;
    }

    if (authMode === "signup" && !contact.trim()) {
      alert("Please enter your email address or phone number.");
      return;
    }

    if (!username.trim()) {
      alert("Please enter your username.");
      return;
    }

    if (!validPassword(password)) {
      alert("Password must contain exactly 8 digits. Please enter it again.");
      setPassword("");
      return;
    }

    alert(
      authMode === "signup"
        ? "Registration form validated! Backend account creation will be connected next."
        : "Login form validated! Backend authentication will be connected next."
    );

    // Prototype navigation only. Real authentication requires a backend.
    setScreen("dashboard");
  };

  const PageIcon =
    navigation.find((item) => item.name === activePage)?.icon ??
    LayoutDashboard;

  if (screen === "auth") {
    return (
      <main className="auth-page">
        <header className="auth-brand">
          <h1>DIAGRAMIQ</h1>
          <p>VISUAL REASONING & AI EVALUATION PLATFORM</p>
        </header>

        <section className="auth-card">
          <div className="auth-heading">
            <span className="eyebrow">YOUR RESEARCH WORKSPACE</span>
            <h2>
              {authMode === "login" ? "Welcome back" : "Create your account"}
            </h2>
            <p>
              {authMode === "login"
                ? "Sign in to continue your research journey."
                : "Join DiagramIQ and explore visual intelligence."}
            </p>
          </div>

          {authMode === "signup" && (
            <label className="field">
              <span>Full name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
              />
            </label>
          )}

          <label className="field">
            <span>{authMode === "login" ? "Username" : "Create username"}</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
            />
          </label>

          {authMode === "signup" && (
            <label className="field">
              <span>Email address or phone number</span>
              <input
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Enter email or phone number"
              />
            </label>
          )}

          <label className="field">
            <span>8-digit numeric password</span>
            <div className="password-input">
              <input
                type={showPassword ? "text" : "password"}
                inputMode="numeric"
                maxLength={8}
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value.replace(/\D/g, "").slice(0, 8))
                }
                placeholder="Enter exactly 8 digits"
              />
              <button
                type="button"
                className="eye-button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <small>Password must be exactly 8 numbers.</small>
          </label>

          <button className="primary-button" onClick={handleAuth}>
            {authMode === "login" ? "Sign in" : "Create account"}
            <ArrowRight size={17} />
          </button>

          <div className="auth-switch">
            {authMode === "login" ? (
              <>
                Don't have an account?{" "}
                <button onClick={() => setAuthMode("signup")}>
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already registered?{" "}
                <button onClick={() => setAuthMode("login")}>
                  Log in
                </button>
              </>
            )}
          </div>
        </section>

        <footer className="auth-footer">
          A workspace for visual intelligence and research.
        </footer>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">D</div>
          <div>
            <h2>DIAGRAMIQ</h2>
            <span>RESEARCH STUDIO</span>
          </div>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => setActivePage(item.name)}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-mini">
            <div className="avatar">D</div>
            <div>
              <strong>Researcher</strong>
              <span>Project workspace</span>
            </div>
          </div>
          <button
            className="logout-button"
            onClick={() => {
              setScreen("auth");
              setAuthMode("login");
              setPassword("");
            }}
          >
            <LogOut size={17} /> Log out
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            Research Studio <span>/</span> {activePage}
          </div>
          <div className="topbar-actions">
            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
            </button>
            <div className="top-profile">
              <div className="avatar">D</div>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>

        <div className="page-content">
          <div className="welcome-row">
            <div>
              <span className="eyebrow">DIAGRAMIQ RESEARCH STUDIO</span>
              <h1>{activePage}</h1>
              <p>
                Explore, generate and evaluate visual reasoning tasks.
              </p>
            </div>
            <div className="date-chip">PROJECT WORKSPACE</div>
          </div>

          {activePage === "Overview" ? (
            <>
              <section className="research-banner">
                <div className="banner-copy">
                  <span className="banner-label">RESEARCH PROJECT</span>
                  <h2>
                    Understanding visual
                    <br />
                    reasoning in circuits.
                  </h2>
                  <p>
                    Generate visual questions, verify circuit connectivity
                    and evaluate the reasoning capabilities of AI models.
                  </p>
                  <button
                    className="banner-button"
                    onClick={() => setActivePage("Generate Diagram")}
                  >
                    Explore workspace <ArrowRight size={16} />
                  </button>
                </div>
                <div className="circuit-art" aria-hidden="true">
                  <div className="circuit-circle circle-one" />
                  <div className="circuit-circle circle-two" />
                  <div className="circuit-line line-one" />
                  <div className="circuit-line line-two" />
                  <div className="circuit-node node-one" />
                  <div className="circuit-node node-two" />
                  <div className="circuit-node node-three" />
                  <div className="circuit-chip">V</div>
                </div>
              </section>

              <div className="section-heading">
                <div>
                  <h2>Research overview</h2>
                  <p>Your project at a glance</p>
                </div>
              </div>

              <section className="stats-grid">
                {[
                  ["Diagrams generated", "—", "Awaiting dataset integration"],
                  ["Tasks created", "—", "Awaiting task pipeline"],
                  ["Models evaluated", "—", "Awaiting model integration"],
                  ["Evaluation accuracy", "—", "Awaiting verified results"],
                ].map(([title, value, note]) => (
                  <article className="stat-card" key={title}>
                    <span>{title}</span>
                    <strong>{value}</strong>
                    <small>{note}</small>
                  </article>
                ))}
              </section>

              <section className="lower-grid">
                <article className="panel workflow-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Research workflow</h3>
                      <p>Planned project pipeline</p>
                    </div>
                    <span className="status-pill">IN PROGRESS</span>
                  </div>
                  {[
                    "Circuit diagram generation",
                    "Visual question creation",
                    "Ground-truth verification",
                    "Vision-language model testing",
                    "Performance analysis",
                  ].map((step, index) => (
                    <div className="workflow-step" key={step}>
                      <div className="step-number">{index + 1}</div>
                      <span>{step}</span>
                      <span className="step-status">Planned</span>
                    </div>
                  ))}
                </article>

                <article className="panel activity-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Research notes</h3>
                      <p>Project focus</p>
                    </div>
                  </div>
                  <div className="empty-state">
                    <div className="empty-icon">
                      <BrainCircuit size={25} />
                    </div>
                    <strong>Visual connectivity reasoning</strong>
                    <p>
                      Study how AI models recognize components and reason
                      about electrical connections in circuit diagrams.
                    </p>
                  </div>
                </article>
              </section>
            </>
            ) : activePage === "Generate Diagram" ? (
  <GenerateDiagramPage />
) : (
  <section className="panel module-placeholder">
              <div className="empty-icon">
                <PageIcon size={27} />
              </div>
              <h2>{activePage}</h2>
              <p>
                This module is part of the DiagramIQ research workspace.
                Its functionality will be integrated in the next development
                stages.
              </p>
              <button
                className="primary-button compact"
                onClick={() => setActivePage("Overview")}
              >
                Back to dashboard <ArrowRight size={16} />
              </button>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;

