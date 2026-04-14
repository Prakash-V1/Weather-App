// Dashboard.js — Full weather dashboard display
import React from 'react';
import './Dashboard.css';

// ─── Helpers ────────────────────────────────────────────────────
const getTemp = (t) => `${Math.round(t)}°`;
const getWindKph = (ms) => `${(ms * 3.6).toFixed(1)} km/h`;

const getDirection = (deg) => {
  const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  return dirs[Math.round(deg / 22.5) % 16];
};

const getWeatherIcon = (code) => {
  if (!code) return '🌡️';
  if (code >= 200 && code < 300) return '⛈️';
  if (code >= 300 && code < 400) return '🌦️';
  if (code >= 500 && code < 504) return '🌧️';
  if (code === 511 || (code >= 600 && code < 700)) return '❄️';
  if (code >= 700 && code < 800) return '🌫️';
  if (code === 800) return '☀️';
  if (code === 801) return '🌤️';
  if (code === 802) return '⛅';
  if (code >= 803) return '☁️';
  return '🌡️';
};

const aqiLabel = ['', 'Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
const aqiColor = ['', '#5bef8a', '#ffd700', '#ff9f43', '#ff6b6b', '#c0392b'];

const formatHour = (dt) => {
  const d = new Date(dt * 1000);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
};

const formatSun = (ts) =>
  new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

// ─── Dashboard Component ─────────────────────────────────────────
const Dashboard = ({ weatherData }) => {
  if (!weatherData) {
    return <div className="dash-empty">No data available. Please search for a city.</div>;
  }

  const { current, forecast, pollution } = weatherData;
  const hourly = forecast?.list?.slice(0, 5) || [];
  const aqiVal = pollution?.list?.[0]?.main?.aqi || 1;
  const pop = hourly[0]?.pop !== undefined ? `${Math.round(hourly[0].pop * 100)}%` : 'N/A';
  const uvi = current.uvi !== undefined ? Math.round(current.uvi) : 'N/A';
  const weatherCode = current.weather?.[0]?.id;
  const weatherIcon = getWeatherIcon(weatherCode);
  const windDir = getDirection(current.wind.deg || 0);
  const sr = formatSun(current.sys.sunrise || 0);
  const ss = formatSun(current.sys.sunset || 0);

  // 5-day distinct daily forecast (take one entry per day, noon if available)
  const dailyMap = {};
  (forecast?.list || []).forEach((item) => {
    const d = new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    if (!dailyMap[d]) dailyMap[d] = item;
  });
  const daily5 = Object.entries(dailyMap).slice(0, 5);

  return (
    <div className="dashboard-outer">

      {/* ── 5-Day Forecast Bar ── */}
      <div className="five-day-section">
        <h3 className="section-label">📅 5-Day Forecast</h3>
        <div className="five-day-grid">
          {daily5.map(([label, item], i) => (
            <div className="day-card" key={i}>
              <div className="day-label">{label.split(',')[0]}</div>
              <div className="day-date">{label.split(',')[1]?.trim()}</div>
              <div className="day-icon">{getWeatherIcon(item.weather[0]?.id)}</div>
              <div className="day-temp-high">{getTemp(item.main.temp_max)}</div>
              <div className="day-temp-low">{getTemp(item.main.temp_min)}</div>
              <div className="day-desc">{item.weather[0]?.main || ''}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="dashboard-inner">

        {/* ── 24h Hourly Forecast ── */}
        <div className="dash-card wide-card">
          <div className="card-header">
            <span>🕒</span> 24-Hour Forecast
          </div>
          <div className="hourly-row">
            {/* Current */}
            <div className="hourly-col now-col">
              <div className="h-temp">{getTemp(current.main.temp)}</div>
              <div className="h-graph-dot"></div>
              <div className="h-bar"></div>
              <div className="h-icon">{weatherIcon}</div>
              <div className="h-wind">{getWindKph(current.wind.speed)}</div>
              <div className="h-time">Now</div>
            </div>
            {hourly.map((hr, idx) => (
              <div className="hourly-col" key={idx}>
                <div className="h-temp">{getTemp(hr.main.temp)}</div>
                <div className="h-bar"></div>
                <div className="h-icon">{getWeatherIcon(hr.weather[0]?.id)}</div>
                <div className="h-wind">{getWindKph(hr.wind.speed)}</div>
                <div className="h-time">{formatHour(hr.dt)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Grid: Wind + Details + Sun ── */}
        <div className="dash-grid-3">

          {/* Wind Card */}
          <div className="dash-card wind-card">
            <div className="card-header"><span>🌬️</span> Wind</div>
            <div className="wind-body">
              <div className="wind-text">
                <div className="wind-dir">{windDir}</div>
                <div className="wind-speed">{getWindKph(current.wind.speed)}</div>
                {current.wind.gust && (
                  <div className="wind-gust">Gust: {getWindKph(current.wind.gust)}</div>
                )}
              </div>
              <div className="compass">
                <div className="compass-ring">
                  <span className="cn">N</span><span className="cs">S</span>
                  <span className="ce">E</span><span className="cw">W</span>
                  <div
                    className="compass-needle"
                    style={{ transform: `translate(-50%,-50%) rotate(${current.wind.deg || 0}deg)` }}
                  >→</div>
                </div>
              </div>
            </div>
          </div>

          {/* Details Card */}
          <div className="dash-card details-card">
            <div className="card-header"><span>📊</span> Details</div>
            <div className="details-list">
              <div className="det-row"><span>💧 Humidity</span><strong>{current.main.humidity}%</strong></div>
              <div className="det-row"><span>🌡️ Real Feel</span><strong>{getTemp(current.main.feels_like)}</strong></div>
              <div className="det-row"><span>☀️ UV Index</span><strong>{uvi}</strong></div>
              <div className="det-row"><span>📉 Pressure</span><strong>{current.main.pressure} hPa</strong></div>
              <div className="det-row"><span>👁️ Visibility</span><strong>{current.visibility ? `${(current.visibility / 1000).toFixed(1)} km` : 'N/A'}</strong></div>
              <div className="det-row"><span>🌧️ Rain Chance</span><strong>{pop}</strong></div>
            </div>
          </div>

          {/* Sunrise/Sunset */}
          <div className="dash-card sun-card">
            <div className="card-header"><span>🌅</span> Sun</div>
            <div className="sun-body">
              <div className="sun-entry">
                <span className="sun-emoji">🌅</span>
                <div>
                  <div className="sun-label">Sunrise</div>
                  <div className="sun-val">{sr}</div>
                </div>
              </div>
              <div className="sun-arc-svg">
                <svg viewBox="0 0 100 56" width="100%" height="70">
                  <defs>
                    <linearGradient id="arcGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#ff9f43" stopOpacity="0.6"/>
                      <stop offset="100%" stopColor="#ffd700" stopOpacity="0.6"/>
                    </linearGradient>
                  </defs>
                  <path d="M 5 52 A 45 45 0 0 1 95 52" fill="none" stroke="url(#arcGrad)" strokeWidth="2.5" strokeLinecap="round"/>
                  <circle cx="70" cy="25" r="5" fill="#ffd700" opacity="0.9"/>
                  <line x1="0" y1="54" x2="100" y2="54" stroke="rgba(255,255,255,0.15)" strokeWidth="1"/>
                </svg>
              </div>
              <div className="sun-entry">
                <span className="sun-emoji">🌇</span>
                <div>
                  <div className="sun-label">Sunset</div>
                  <div className="sun-val">{ss}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── AQI Card ── */}
        <div className="dash-card aqi-card">
          <div className="aqi-left">
            <span className="aqi-icon">🍃</span>
            <div>
              <div className="aqi-title">Air Quality Index</div>
              <div className="aqi-value-row">
                <span className="aqi-num" style={{ color: aqiColor[aqiVal] }}>
                  {['','1','2','3','4','5'][aqiVal]}
                </span>
                <span className="aqi-tag" style={{ background: aqiColor[aqiVal] + '30', color: aqiColor[aqiVal] }}>
                  {aqiLabel[aqiVal]}
                </span>
              </div>
              {pollution?.list?.[0]?.components && (
                <div className="aqi-components">
                  {Object.entries(pollution.list[0].components).slice(0,3).map(([k,v]) => (
                    <span key={k}>{k.toUpperCase()}: {v.toFixed(1)}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="aqi-bar-outer">
            <div className="aqi-bar-track">
              <div
                className="aqi-bar-fill"
                style={{
                  width: `${(aqiVal / 5) * 100}%`,
                  background: aqiColor[aqiVal],
                }}
              ></div>
            </div>
            <div className="aqi-labels-row">
              {aqiLabel.slice(1).map((l, i) => (
                <span key={i} style={{ color: aqiColor[i + 1], fontSize: '10px' }}>{l}</span>
              ))}
            </div>
          </div>
        </div>

        {/* ── Data Source Footer ── */}
        <div className="dash-footer">
          Data provided by <strong>OpenWeatherMap</strong> API · Updated just now
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
