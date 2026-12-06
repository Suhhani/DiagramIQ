import { useState } from "react";
import {
  LayoutDashboard,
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
import GenerateDiagram from "./pages/GenerateDiagram";
import Overview from "./pages/Overview";
import CircuitDataset from "./pages/CircuitDataset";
import QuestionGeneration from "./pages/QuestionGeneration";
import EvidenceVerification from "./pages/EvidenceVerification";
import ModelEvaluation from "./pages/ModelEvaluation";
import Settings from "./pages/Settings";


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
             <Overview onNavigate={setActivePage} />
                      ) : activePage === "Generate Diagram" ? (
            <GenerateDiagram />
                      ) : activePage === "Circuit Dataset" ? (
            <CircuitDataset />
                      ) : activePage === "Visual Question Generation" ? (
            <QuestionGeneration />
                      ) : activePage === "Evidence Verification" ? (
            <EvidenceVerification />
            ) : activePage === "AI Model Evaluation" ? (
            <ModelEvaluation />
          ) : activePage === "Settings" ? (
            <Settings
              name={name}
              username={username}
              contact={contact}
              onLogout={() => {
                setScreen("auth");
                setAuthMode("login");
                setPassword("");
              }}
            />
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

