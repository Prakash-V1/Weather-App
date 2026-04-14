// login.js
import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./App.css";
import Navbar from "./Navbar";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const loginUser = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setMessage("⚠️ Please enter email and password.");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem("token", data.token);
        setMessage("✅ " + data.message + " Redirecting...");
        setTimeout(() => (window.location.href = "/"), 1200);
      } else {
        setMessage("❌ " + data.message);
      }
    } catch {
      setMessage("⚠️ Backend offline. Please ensure the server is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="subpage-content">
        <div className="form-card">
          <h2>🔐 Login</h2>
          <p className="subtitle">Sign in to your Cloud Cast account</p>

          {message && (
            <div style={{
              padding: '10px 14px', borderRadius: '10px', marginBottom: '16px',
              background: message.startsWith('✅') ? 'rgba(91,239,138,0.1)' : 'rgba(220,53,69,0.12)',
              color: message.startsWith('✅') ? '#5bef8a' : '#f5a9b0',
              fontSize: '13px'
            }}>
              {message}
            </div>
          )}

          <form onSubmit={loginUser}>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          <div className="or-divider">or</div>

          <button className="btn-google" onClick={() => alert("Google OAuth: Coming soon!")}>
            🌐 Continue with Google
          </button>
          <button className="btn-facebook" onClick={() => alert("Facebook OAuth: Coming soon!")}>
            🔵 Continue with Facebook
          </button>

          <div className="signup-link">
            Don't have an account? <Link to="/signup">Sign Up</Link>
          </div>
        </div>
      </div>
      <footer className="app-footer">
        <p>© 2025 Cloud Cast · MERN Stack Weather App</p>
      </footer>
    </div>
  );
};

export default LoginPage;
