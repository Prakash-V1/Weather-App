import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

const Navbar = () => {
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  const location = useLocation();

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatDate = (date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const navLinks = [
    { to: "/", label: "🏠 Home" },
    { to: "/map", label: "🗺 Live Map" },
    { to: "/contact", label: "📬 Contact" },
    { to: "/profile", label: "👤 Profile" },
    { to: "/account", label: "⚙️ Account" },
    { to: "/login", label: "🔐 Login" },
  ];

  return (
    <nav className="main-nav">
      <div className="nav-brand">
        <span className="nav-logo">☁️</span>
        <span className="nav-title">Cloud Cast</span>
      </div>

      <ul className="nav-links">
        {navLinks.map((link) => (
          <li key={link.to}>
            <Link
              to={link.to}
              className={location.pathname === link.to ? "nav-link active" : "nav-link"}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="nav-clock">
        <div className="clock-time">{formatTime(currentDateTime)}</div>
        <div className="clock-date">{formatDate(currentDateTime)}</div>
      </div>
    </nav>
  );
};

export default Navbar;
