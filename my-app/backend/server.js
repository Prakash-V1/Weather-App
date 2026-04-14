// server.js — Cloud Cast Backend
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ─────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── MongoDB Connection (non-fatal) ─────────────────────────────
let dbConnected = false;
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/weatherapp', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000,
})
.then(() => {
  console.log('✅ MongoDB connected');
  dbConnected = true;
})
.catch((err) => {
  console.warn('⚠️  MongoDB not available:', err.message);
  console.warn('   Server will continue — only weather API features will work.');
});

// ── User Schema ────────────────────────────────────────────────
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String },
  location: { type: String },
  notifications: { type: Boolean, default: false },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

// ─── Helper: require DB ────────────────────────────────────────
const requireDB = (res) => {
  if (!dbConnected) {
    res.status(503).json({ message: 'Database not connected. Please start MongoDB.' });
    return false;
  }
  return true;
};

// ── Routes ─────────────────────────────────────────────────────

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', db: dbConnected ? 'connected' : 'disconnected', port: PORT });
});

// Register
app.post('/api/register', async (req, res) => {
  if (!requireDB(res)) return;
  const { email, password, name } = req.body;
  try {
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'User already exists' });
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ email, password: hashed, name });
    await user.save();
    res.json({ message: 'User registered successfully' });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  if (!requireDB(res)) return;
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'User not found' });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'cloudcast_secret', { expiresIn: '7d' });
    res.json({ message: 'Login successful', token, user: { email: user.email, name: user.name } });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile
app.put('/api/user', async (req, res) => {
  if (!requireDB(res)) return;
  const { email, name, location, notifications } = req.body;
  try {
    const user = await User.findOneAndUpdate(
      { email },
      { name, location, notifications },
      { new: true }
    );
    if (!user) return res.status(400).json({ message: 'User not found' });
    res.json({ message: 'Profile updated', user });
  } catch (err) {
    console.error('Update error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// ── Weather Dashboard API Proxy ────────────────────────────────
app.get('/api/dashboard', async (req, res) => {
  const { city } = req.query;
  if (!city) return res.status(400).json({ message: 'City name is required' });

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) return res.status(500).json({ message: 'OPENWEATHER_API_KEY not configured in backend/.env' });

  const BASE = 'https://api.openweathermap.org/data/2.5';

  try {
    // 1. Current weather
    const weatherRes = await axios.get(`${BASE}/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`);
    const weatherData = weatherRes.data;
    const { lat, lon } = weatherData.coord;

    // 2. Forecast + Air Pollution in parallel
    const [forecastRes, pollutionRes] = await Promise.all([
      axios.get(`${BASE}/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`),
      axios.get(`${BASE}/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`),
    ]);

    res.json({
      current: weatherData,
      forecast: forecastRes.data,
      pollution: pollutionRes.data,
    });
  } catch (error) {
    const status = error.response?.status || 500;
    const msg = error.response?.data?.message || error.message || 'Failed to fetch weather data';
    console.error(`Weather API Error [${status}]:`, msg);
    res.status(status).json({ message: msg });
  }
});

// ── Start Server ───────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Cloud Cast Backend running on http://localhost:${PORT}`);
  console.log(`   API Key set: ${process.env.OPENWEATHER_API_KEY ? '✅ Yes' : '❌ No — add OPENWEATHER_API_KEY to backend/.env'}`);
});
