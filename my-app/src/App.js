// App.js - Main entry for Cloud Cast Weather App
import React, { useState } from "react";
import { Routes, Route } from "react-router-dom";
import "./App.css";

// Shared layout
import Navbar from "./Navbar";

// Pages
import Login from "./login";
import Map from "./map";
import Contact from "./contact";
import Profile from "./profile";
import Account from "./account";
import Dashboard from "./Dashboard";

// ─── Weather icon helper ────────────────────────────────────────────────────
const getWeatherIcon = (code) => {
  if (!code) return "🌡️";
  if (code >= 200 && code < 300) return "⛈️";
  if (code >= 300 && code < 400) return "🌧️";
  if (code >= 500 && code < 504) return "🌧️";
  if (code === 511 || (code >= 600 && code < 700)) return "❄️";
  if (code >= 700 && code < 800) return "🌫️";
  if (code === 800) return "☀️";
  if (code === 801) return "🌤️";
  if (code === 802) return "⛅";
  if (code >= 803) return "☁️";
  return "🌡️";
};

// ─── Home Page (Search + Dashboard) ────────────────────────────────────────
const Home = () => {
  const [city, setCity] = useState("");
  const [weatherData, setWeatherData] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const REACT_API_KEY = process.env.REACT_APP_OPENWEATHER_API_KEY;

  const fetchWeatherDirect = async (q) => {
    if (!REACT_API_KEY || REACT_API_KEY === "your_openweather_api_key_here") {
      throw new Error("Missing REACT_APP_OPENWEATHER_API_KEY in .env file");
    }
    const base = "https://api.openweathermap.org/data/2.5";
    const weatherRes = await fetch(`${base}/weather?q=${encodeURIComponent(q)}&appid=${REACT_API_KEY}&units=metric`);
    if (!weatherRes.ok) {
      const err = await weatherRes.json();
      throw new Error(err.message || `City not found: "${q}"`);
    }
    const current = await weatherRes.json();
    const { lat, lon } = current.coord;

    const [forecastRes, pollutionRes] = await Promise.all([
      fetch(`${base}/forecast?lat=${lat}&lon=${lon}&appid=${REACT_API_KEY}&units=metric`),
      fetch(`${base}/air_pollution?lat=${lat}&lon=${lon}&appid=${REACT_API_KEY}`),
    ]);
    const forecast = await forecastRes.json();
    const pollution = await pollutionRes.json();
    return { current, forecast, pollution };
  };

  const searchWeather = async () => {
    const trimmed = city.trim();
    if (!trimmed) {
      setErrorMsg("⚠️ Please enter a city name.");
      return;
    }
    setLoading(true);
    setErrorMsg("");
    setWeatherData(null);

    // Try backend proxy first, then fallback to direct API
    try {
      const res = await fetch(`http://localhost:5000/api/dashboard?city=${encodeURIComponent(trimmed)}`);
      if (res.ok) {
        const data = await res.json();
        setWeatherData(data);
      } else {
        throw new Error("Backend unavailable");
      }
    } catch {
      try {
        const data = await fetchWeatherDirect(trimmed);
        setWeatherData(data);
      } catch (err) {
        setErrorMsg(`❌ ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") searchWeather();
  };

  const weatherIcon = weatherData
    ? getWeatherIcon(weatherData.current?.weather?.[0]?.id)
    : null;

  return (
    <div className="page-wrapper">
      <Navbar />

      {/* ── Hero / Search Section ── */}
      <header className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <span className="badge-dot"></span>
            Real-Time Weather Technology
          </div>
          <h1 className="hero-title">
            Cloud Cast <span className="hero-icon">☁️</span>
          </h1>
          <p className="hero-subtitle">
            Accurate weather data powered by OpenWeatherMap API · Search any city worldwide
          </p>

          {/* Search bar */}
          <div className="search-container">
            <div className="search-bar">
              <span className="search-icon">🔍</span>
              <input
                id="citySearchInput"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search any city  e.g. Mumbai, London, New York..."
                className="search-input"
                autoComplete="off"
              />
              <button
                id="searchBtn"
                onClick={searchWeather}
                disabled={loading}
                className="search-btn"
              >
                {loading ? (
                  <span className="spinner"></span>
                ) : (
                  "Search"
                )}
              </button>
            </div>
            <p className="search-hint">Press Enter or click Search to get weather data</p>
          </div>
        </div>

        {/* Current weather summary visible after search */}
        {weatherData && (
          <div className="weather-hero-summary">
            <div className="summary-icon">{weatherIcon}</div>
            <div className="summary-info">
              <h2 className="summary-city">
                {weatherData.current?.name}, {weatherData.current?.sys?.country}
              </h2>
              <p className="summary-temp">
                {Math.round(weatherData.current?.main?.temp)}°C
                <span className="summary-feels">
                  &nbsp;· Feels like {Math.round(weatherData.current?.main?.feels_like)}°C
                </span>
              </p>
              <p className="summary-desc">
                {weatherData.current?.weather?.[0]?.description
                  ?.split(" ")
                  .map((w) => w[0].toUpperCase() + w.slice(1))
                  .join(" ")}
              </p>
            </div>
          </div>
        )}
      </header>

      {/* ── Dashboard / Result Area ── */}
      <main className="main-content">
        {errorMsg && (
          <div className="error-box">
            <p>{errorMsg}</p>
          </div>
        )}
        {loading && (
          <div className="loading-box">
            <div className="loading-spinner"></div>
            <p>Fetching weather data...</p>
          </div>
        )}
        {!loading && weatherData && <Dashboard weatherData={weatherData} />}
        {!loading && !weatherData && !errorMsg && (
          <div className="empty-state">
            <div className="empty-icon">🌤️</div>
            <h2>Search for a city above</h2>
            <p>
              Get current conditions, 24-hour forecast, wind, humidity, air
              quality and more — all in one place.
            </p>
            <div className="feature-tags">
              <span>🌡️ Temperature</span>
              <span>💧 Humidity</span>
              <span>🌬️ Wind Speed</span>
              <span>🌅 Sunrise/Sunset</span>
              <span>🍃 Air Quality</span>
              <span>🌧️ Chance of Rain</span>
            </div>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>© 2025 Cloud Cast · Powered by OpenWeatherMap API · MERN Stack</p>
      </footer>
    </div>
  );
};

// ─── App Router ─────────────────────────────────────────────────────────────
function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/map" element={<Map />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/account" element={<Account />} />
    </Routes>
  );
}

export default App;
