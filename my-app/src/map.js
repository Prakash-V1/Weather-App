// map.js
import React, { useState } from "react";
import "./App.css";
import Navbar from "./Navbar";

const WeatherMap = () => {
  const [city, setCity] = useState("");
  const [lat, setLat] = useState(20);
  const [lon, setLon] = useState(78);
  const [loading, setLoading] = useState(false);

  const REACT_API_KEY = process.env.REACT_APP_OPENWEATHER_API_KEY;

  const searchCity = async (e) => {
    e.preventDefault();
    if (!city.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${REACT_API_KEY}`
      );
      if (res.ok) {
        const data = await res.json();
        setLat(data.coord.lat);
        setLon(data.coord.lon);
      }
    } catch { /* use default coords */ }
    finally { setLoading(false); }
  };

  const mapSrc = `https://embed.windy.com/embed2.html?lat=${lat}&lon=${lon}&detailLat=${lat}&detailLon=${lon}&width=900&height=500&zoom=6&level=surface&overlay=wind&menu=&message=true&marker=true&calendar=now&pressure=true&type=map&location=coordinates&detail=true`;

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="map-wrapper">
        <h2>🗺️ Live Weather Map</h2>

        <form onSubmit={searchCity} style={{ display: 'flex', gap: '10px', width: '100%', maxWidth: '500px' }}>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Enter city name to zoom in..."
            style={{
              flex: 1, padding: '12px 16px', borderRadius: '12px',
              border: '1px solid rgba(91,141,181,0.3)',
              background: 'rgba(255,255,255,0.05)', color: '#e8f4fc',
              fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none'
            }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '12px 24px', borderRadius: '12px', border: 'none',
              background: 'linear-gradient(135deg, #3a7bd5, #5b8db5)',
              color: '#fff', fontWeight: '700', cursor: 'pointer', fontSize: '14px'
            }}
          >
            {loading ? "..." : "Go"}
          </button>
        </form>

        <div className="map-frame">
          <iframe
            src={mapSrc}
            title="Live Weather Map — Windy"
            allow="fullscreen"
            loading="lazy"
          ></iframe>
        </div>

        <p style={{ fontSize: '12px', color: '#3d6080' }}>
          Powered by Windy.com · Real-time wind & weather overlay
        </p>
      </div>
      <footer className="app-footer">
        <p>© 2025 Cloud Cast · MERN Stack Weather App</p>
      </footer>
    </div>
  );
};

export default WeatherMap;
