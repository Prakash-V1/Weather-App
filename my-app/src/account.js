// account.js
import React, { useState } from "react";
import "./App.css";
import Navbar from "./Navbar";

const AccountDetails = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    location: "",
    notifications: false,
  });
  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Save to localStorage always
    localStorage.setItem("userProfile", JSON.stringify(formData));

    // Try to persist to backend as well
    try {
      await fetch("http://localhost:5000/api/user", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
    } catch { /* backend offline — local save is fine */ }

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="subpage-content">
        <div className="form-card">
          <h2>⚙️ Account Settings</h2>
          <p className="subtitle">Update your profile and preferences</p>

          {saved && (
            <div style={{ background: 'rgba(91,239,138,0.1)', border: '1px solid rgba(91,239,138,0.3)', borderRadius: '10px', padding: '12px', marginBottom: '16px', color: '#5bef8a', textAlign: 'center', fontSize: '14px' }}>
              ✅ Settings saved successfully!
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Username</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Your name" required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="your@email.com" required />
            </div>
            <div className="form-group">
              <label>New Password</label>
              <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Leave blank to keep current" />
            </div>
            <div className="form-group">
              <label>Location (e.g. Mumbai, IN)</label>
              <input type="text" name="location" value={formData.location} onChange={handleChange} placeholder="City, Country" />
            </div>
            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <input
                type="checkbox"
                name="notifications"
                id="notif"
                checked={formData.notifications}
                onChange={handleChange}
                style={{ width: 'auto', accentColor: '#5b8db5' }}
              />
              <label htmlFor="notif" style={{ margin: 0, cursor: 'pointer' }}>🔔 Enable Weather Notifications</label>
            </div>
            <button type="submit" className="btn-primary">Save Changes ✓</button>
          </form>
        </div>
      </div>
      <footer className="app-footer">
        <p>© 2025 Cloud Cast · MERN Stack Weather App</p>
      </footer>
    </div>
  );
};

export default AccountDetails;
