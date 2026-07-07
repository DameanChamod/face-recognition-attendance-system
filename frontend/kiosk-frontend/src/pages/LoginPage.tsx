import { useState } from "react";
import { useNavigate } from "react-router-dom";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=DM+Sans:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --navy:    #0B1E3D;
    --blue:    #1463F3;
    --blue-lt: #2D7BFF;
    --gold:    #E8B84B;
    --white:   #FFFFFF;
    --muted:   #8A97B0;
    --red:     #EF4444;
    --card-bg: rgba(255,255,255,0.04);
    --border:  rgba(255,255,255,0.09);
    --font-head: 'Rajdhani', sans-serif;
    --font-body: 'DM Sans', sans-serif;
  }

  body {
    margin: 0;
    background: var(--navy);
    font-family: var(--font-body);
    color: var(--white);
  }

  /* ── background ── */
  .login-root {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background:
      radial-gradient(ellipse 70% 55% at 50% -5%,  rgba(20,99,243,0.22) 0%, transparent 70%),
      radial-gradient(ellipse 35% 28% at 92% 85%, rgba(232,184,75,0.10) 0%, transparent 60%),
      var(--navy);
    padding: 24px;
  }

  /* ── card ── */
  .login-card {
    width: 100%;
    max-width: 420px;
    background: var(--card-bg);
    border: 1px solid var(--border);
    border-radius: 20px;
    backdrop-filter: blur(16px);
    overflow: hidden;
    box-shadow: 0 32px 80px rgba(0,0,0,0.55);
  }

  /* gold top bar — the signature element */
  .login-card-accent {
    height: 3px;
    background: linear-gradient(90deg, var(--blue) 0%, var(--gold) 100%);
  }

  .login-card-body {
    padding: 40px 36px 36px;
  }

  /* ── logo mark ── */
  .login-logo {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 32px;
  }

  .login-logo-mark {
    width: 42px;
    height: 42px;
    background: linear-gradient(135deg, var(--blue), var(--blue-lt));
    border-radius: 10px;
    display: grid;
    place-items: center;
    font-family: var(--font-head);
    font-size: 20px;
    font-weight: 700;
    color: #fff;
    flex-shrink: 0;
  }

  .login-logo-text h1 {
    font-family: var(--font-head);
    font-size: 17px;
    font-weight: 700;
    letter-spacing: 0.05em;
    line-height: 1.1;
    color: var(--white);
  }

  .login-logo-text p {
    font-size: 11px;
    color: var(--muted);
    letter-spacing: 0.07em;
    text-transform: uppercase;
    margin-top: 2px;
  }

  /* ── heading ── */
  .login-heading {
    margin-bottom: 28px;
  }

  .login-heading h2 {
    font-family: var(--font-head);
    font-size: 28px;
    font-weight: 700;
    color: var(--white);
    letter-spacing: 0.02em;
    line-height: 1;
  }

  .login-heading p {
    font-size: 13px;
    color: var(--muted);
    margin-top: 6px;
  }

  /* ── field ── */
  .login-field {
    margin-bottom: 14px;
  }

  .login-field label {
    display: block;
    font-size: 12px;
    font-weight: 500;
    color: var(--muted);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    margin-bottom: 7px;
  }

  .login-input {
    width: 100%;
    padding: 13px 16px;
    border-radius: 10px;
    border: 1px solid var(--border);
    outline: none;
    background: rgba(255,255,255,0.06);
    color: var(--white);
    font-family: var(--font-body);
    font-size: 15px;
    transition: border-color 0.18s, background 0.18s;
  }

  .login-input::placeholder { color: rgba(138,151,176,0.6); }

  .login-input:focus {
    border-color: rgba(20,99,243,0.6);
    background: rgba(20,99,243,0.08);
  }

  .login-input.input-error {
    border-color: rgba(239,68,68,0.5);
    background: rgba(239,68,68,0.06);
  }

  /* ── error banner ── */
  .login-error {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 11px 14px;
    background: rgba(239,68,68,0.09);
    border: 1px solid rgba(239,68,68,0.22);
    border-radius: 9px;
    font-size: 13px;
    color: var(--red);
    margin-bottom: 16px;
  }

  .login-error-icon {
    font-size: 15px;
    flex-shrink: 0;
  }

  /* ── button ── */
  .login-button {
    width: 100%;
    margin-top: 8px;
    padding: 14px;
    border: none;
    border-radius: 10px;
    background: linear-gradient(90deg, var(--blue) 0%, var(--blue-lt) 100%);
    color: white;
    font-family: var(--font-head);
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    cursor: pointer;
    transition: opacity 0.18s, transform 0.14s;
  }

  .login-button:hover  { opacity: 0.88; }
  .login-button:active { transform: scale(0.985); }

  /* ── divider ── */
  .login-divider {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 24px 0 16px;
  }

  .login-divider::before,
  .login-divider::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--border);
  }

  .login-divider span {
    font-size: 11px;
    color: var(--muted);
    letter-spacing: 0.07em;
    text-transform: uppercase;
    white-space: nowrap;
  }

  /* ── demo hint ── */
  .login-hint {
    background: rgba(255,255,255,0.03);
    border: 1px solid var(--border);
    border-radius: 9px;
    padding: 11px 14px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: var(--muted);
  }

  .login-hint-key {
    display: inline-flex;
    align-items: center;
    padding: 1px 7px;
    background: rgba(255,255,255,0.07);
    border: 1px solid var(--border);
    border-radius: 5px;
    font-family: monospace;
    font-size: 12px;
    color: var(--white);
    letter-spacing: 0.03em;
  }
`;

export default function LoginPage() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");

  const handleLogin = () => {
    if (username === "admin" && password === "admin123") {
      navigate("/admin");
    } else {
      setError("Incorrect username or password. Please try again.");
    }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleLogin();
  };

  const hasError = !!error;

  return (
    <>
      <style>{css}</style>

      <div className="login-root">
        <div className="login-card">
          <div className="login-card-accent" />

          <div className="login-card-body">
            {/* Logo */}
            <div className="login-logo">
              <div className="login-logo-mark">A</div>
              <div className="login-logo-text">
                <h1>ATTENDANCE KIOSK</h1>
                <p>Face Recognition System</p>
              </div>
            </div>

            {/* Heading */}
            <div className="login-heading">
              <h2>Admin Sign In</h2>
              <p>Enter your credentials to access the dashboard.</p>
            </div>

            {/* Error */}
            {hasError && (
              <div className="login-error">
                <span className="login-error-icon">⚠</span>
                {error}
              </div>
            )}

            {/* Fields */}
            <div className="login-field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                className={`login-input${hasError ? " input-error" : ""}`}
                placeholder="e.g. admin"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(""); }}
                onKeyDown={handleKey}
                autoComplete="username"
              />
            </div>

            <div className="login-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className={`login-input${hasError ? " input-error" : ""}`}
                placeholder="••••••••"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                onKeyDown={handleKey}
                autoComplete="current-password"
              />
            </div>

            <button className="login-button" onClick={handleLogin}>
              Sign In
            </button>

            {/* Demo hint */}
            <div className="login-divider"><span>Demo credentials</span></div>

            <div className="login-hint">
              Username <span className="login-hint-key">admin</span>
              &nbsp;·&nbsp; Password <span className="login-hint-key">admin123</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
