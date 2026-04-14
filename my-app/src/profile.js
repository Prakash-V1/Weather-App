// profile.js
import React from "react";
import { Link } from "react-router-dom";
import "./App.css";
import Navbar from "./Navbar";

const ProfilePage = () => {
  const userData = (() => {
    try { return JSON.parse(localStorage.getItem("userProfile") || "{}"); } catch { return {}; }
  })();

  const user = {
    name: userData.name || "Weather Explorer",
    email: userData.email || "user@cloudcast.com",
    location: userData.location || "Not set",
    temperatureUnit: "Celsius",
    favoriteCities: ["Mumbai", "London", "New York"],
    notifications: userData.notifications ? "Enabled" : "Disabled",
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="subpage-content">
        <div className="profile-card">
          <div className="profile-avatar">👤</div>
          <div className="profile-name">{user.name}</div>
          <div className="profile-email">{user.email}</div>

          <ul className="profile-list">
            <li><span>📍 Location</span><strong>{user.location}</strong></li>
            <li><span>🌡️ Temp Unit</span><strong>{user.temperatureUnit}</strong></li>
            <li><span>🔔 Notifications</span><strong>{user.notifications}</strong></li>
            <li><span>⭐ Favourite Cities</span><strong>{user.favoriteCities.join(", ")}</strong></li>
          </ul>

          <Link to="/account">
            <button className="btn-primary">⚙️ Edit Account Settings</button>
          </Link>
        </div>
      </div>
      <footer className="app-footer">
        <p>© 2025 Cloud Cast · MERN Stack Weather App</p>
      </footer>
    </div>
  );
};

export default ProfilePage;
