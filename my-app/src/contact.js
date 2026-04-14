// contact.js
import React, { useState } from "react";
import "./App.css";
import Navbar from "./Navbar";

const ContactPage = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setForm({ name: "", email: "", message: "" });
    setTimeout(() => setSent(false), 4000);
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="subpage-content">
        <div className="form-card" style={{ maxWidth: 500 }}>
          <h2>📬 Contact Us</h2>
          <p className="subtitle">Have a question? We'd love to hear from you.</p>

          {sent && (
            <div style={{ background: 'rgba(91,239,138,0.1)', border: '1px solid rgba(91,239,138,0.3)', borderRadius: '10px', padding: '12px', marginBottom: '16px', color: '#5bef8a', textAlign: 'center', fontSize: '14px' }}>
              ✅ Message sent successfully! We'll get back to you soon.
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Your Name</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="John Doe" required />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="john@example.com" required />
            </div>
            <div className="form-group">
              <label>Message</label>
              <textarea name="message" value={form.message} onChange={handleChange} placeholder="Type your message here..." required></textarea>
            </div>
            <button type="submit" className="btn-primary">Send Message 📤</button>
          </form>

          <div style={{ marginTop: '28px', borderTop: '1px solid rgba(91,141,181,0.2)', paddingTop: '20px' }}>
            <p style={{ fontSize: '13px', color: '#5a7d9b', marginBottom: '8px' }}>Or reach us directly:</p>
            <p style={{ fontSize: '14px', color: '#9ec9e8' }}>📧 support@cloudcast.com</p>
            <p style={{ fontSize: '14px', color: '#9ec9e8' }}>📞 +1 (123) 456-7890</p>
          </div>
        </div>
      </div>
      <footer className="app-footer">
        <p>© 2025 Cloud Cast · MERN Stack Weather App</p>
      </footer>
    </div>
  );
};

export default ContactPage;
