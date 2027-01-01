
import React, { useState } from "react";
import { Building2, Lock, Mail, Eye, EyeOff, ArrowRight } from "lucide-react";

function AdminLogin({ onLogin, onBack }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    // Demo credentials only. Not secure authentication.
    if (
      email.trim().toLowerCase() === "admin@nagarsathi.demo" &&
      password === "NagarDemo123"
    ) {
      setError("");
      onLogin();
    } else {
      setError("Incorrect email or password. Please try again.");
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="login-logo">
          <Building2 size={32} />
        </div>

        <span className="section-tag">NAGARSATHI ADMIN</span>
        <h1>Welcome Back!</h1>
        <p>Sign in to manage community complaints.</p>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>

          <div className="login-input">
            <Mail size={19} />
            <input
              type="email"
              placeholder="Enter admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label>Password</label>

          <div className="login-input">
            <Lock size={19} />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="primary-btn login-submit">
            Login to Dashboard <ArrowRight size={18} />
          </button>
        </form>

        <div className="demo-credentials">
          <strong>Demo login credentials</strong>
          <p>Email: admin@nagarsathi.demo</p>
          <p>Password: NagarDemo123</p>
          <small>For demonstration only. Do not reuse this password.</small>
        </div>

        <button className="login-back-btn" onClick={onBack}>
          Back to NagarSathi Website
        </button>
      </div>
    </div>
  );
}

export default AdminLogin;
