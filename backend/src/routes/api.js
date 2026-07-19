const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { generateChatResponse } = require('../services/ai');

// Helper: check if Mongoose is connected
function dbReady() {
  return mongoose.connection.readyState === 1;
}

// ─── IN-MEMORY FALLBACK SEED DATA ───────────────────────────────────────
function generateFallbackCrowdData() {
  const data = [];
  for (let i = 23; i >= 0; i--) {
    const t = new Date();
    t.setHours(t.getHours() - i);
    data.push({
      _id: `crowd-${i}`,
      type: 'CROWD',
      timestamp: t.toISOString(),
      data: { total: Math.floor(Math.random() * 70000 + 15000) },
    });
  }
  return data;
}

function generateFallbackEnergyData() {
  const data = [];
  for (let i = 23; i >= 0; i--) {
    const t = new Date();
    t.setHours(t.getHours() - i);
    data.push({
      _id: `energy-${i}`,
      type: 'ENERGY',
      timestamp: t.toISOString(),
      data: {
        usageKWh: Math.floor(Math.random() * 5000 + 2000),
        solarGenerated: Math.floor(Math.random() * 2000 + 500),
      },
    });
  }
  return data;
}

const FALLBACK_INCIDENTS = [
  { _id: 'inc-1', title: 'Suspicious Package', description: 'Unattended bag near Gate 4.', severity: 'CRITICAL', location: 'Gate 4', status: 'ACTIVE', aiRecommendation: 'Evacuate 50m radius. Dispatch EOD unit.', timestamp: new Date().toISOString() },
  { _id: 'inc-2', title: 'Medical Emergency', description: 'Fan fainted due to heat.', severity: 'HIGH', location: 'Section 112', status: 'ACTIVE', aiRecommendation: 'Dispatch Medical Team Alpha. Reserve nearest exit for ambulance.', timestamp: new Date(Date.now() - 600000).toISOString() },
  { _id: 'inc-3', title: 'Crowd Surge', description: 'High density bottleneck forming.', severity: 'MEDIUM', location: 'North Concourse', status: 'ACTIVE', aiRecommendation: 'Open secondary doors at Gate 5. Dispatch volunteers to redirect flow.', timestamp: new Date(Date.now() - 1200000).toISOString() },
];

// ─── AI CHATBOT ─────────────────────────────────────────────────────────
router.post('/chat', async (req, res) => {
  try {
    const { messages, context } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required.' });
    }
    const reply = await generateChatResponse(messages, context);
    res.json({ reply });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error processing chat.' });
  }
});

// ─── CROWD INTELLIGENCE ─────────────────────────────────────────────────
router.get('/crowd', async (req, res) => {
  try {
    if (dbReady()) {
      const Metric = require('../models/Metric');
      const metrics = await Metric.find({ type: 'CROWD' }).sort({ timestamp: -1 }).limit(50);
      return res.json(metrics);
    }
    res.json(generateFallbackCrowdData());
  } catch (error) {
    res.json(generateFallbackCrowdData());
  }
});

// ─── EMERGENCY AI ───────────────────────────────────────────────────────
router.get('/emergency', async (req, res) => {
  try {
    if (dbReady()) {
      const Incident = require('../models/Incident');
      const incidents = await Incident.find().sort({ timestamp: -1 });
      return res.json(incidents);
    }
    res.json(FALLBACK_INCIDENTS);
  } catch (error) {
    res.json(FALLBACK_INCIDENTS);
  }
});

// ─── ENERGY & SUSTAINABILITY ────────────────────────────────────────────
router.get('/energy', async (req, res) => {
  try {
    if (dbReady()) {
      const Metric = require('../models/Metric');
      const metrics = await Metric.find({ type: 'ENERGY' }).sort({ timestamp: -1 }).limit(24);
      return res.json(metrics);
    }
    res.json(generateFallbackEnergyData());
  } catch (error) {
    res.json(generateFallbackEnergyData());
  }
});

// ─── ROUTE STUBS (enhanced) ──────────────────────────────────────────────
router.get('/ai', (req, res) => res.json({ status: 'active', model: process.env.GEMINI_MODEL || 'gemini-2.0-flash' }));
router.get('/navigation', (req, res) => res.json({ status: 'active', provider: 'OpenRouteService' }));
router.get('/sustainability', (req, res) => res.json({ status: 'active', carbonOffset: 450 }));

// ─── WEATHER (Open-Meteo proxy) ─────────────────────────────────────────
router.get('/weather', async (req, res) => {
  try {
    // MetLife Stadium coordinates
    const lat = req.query.lat || 40.8128;
    const lon = req.query.lon || -74.0742;
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
    const data = await response.json();
    const cw = data.current_weather;
    let condition = 'Clear';
    if (cw.weathercode >= 1 && cw.weathercode <= 3) condition = 'Cloudy';
    if (cw.weathercode >= 51 && cw.weathercode <= 67) condition = 'Rain';
    if (cw.weathercode >= 71 && cw.weathercode <= 77) condition = 'Snow';
    if (cw.weathercode >= 95) condition = 'Storm';
    res.json({
      status: 'active',
      provider: 'Open-Meteo',
      temperature: cw.temperature,
      windSpeed: cw.windspeed,
      condition,
      weathercode: cw.weathercode,
    });
  } catch (error) {
    res.json({ status: 'active', provider: 'Open-Meteo', temperature: null, error: 'Failed to fetch weather' });
  }
});

// ─── CLOUDINARY UPLOAD ──────────────────────────────────────────────────
router.post('/upload', async (req, res) => {
  try {
    const { uploadImage } = require('../services/cloudinary');
    const { image, folder } = req.body;
    if (!image) return res.status(400).json({ error: 'Image data is required.' });
    const result = await uploadImage(image, folder);
    res.json(result);
  } catch (error) {
    console.error('Upload error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// ─── SETTINGS ───────────────────────────────────────────────────────────
router.get('/settings', (req, res) => {
  res.json({
    stadium: { name: 'MetLife Stadium', city: 'East Rutherford, NJ', capacity: 82500, timezone: 'America/New_York' },
    ai: { model: process.env.GEMINI_MODEL || 'gemini-2.0-flash', contextInjection: true, maxTokens: 8192 },
    notifications: { emergencyAlerts: true, crowdAlerts: true, weatherAlerts: true, systemAlerts: true },
    simulation: { interval: 3000, crowdUpdateRate: '3s', energyUpdateRate: '5s' },
    integrations: {
      geminiConnected: !!process.env.GEMINI_API_KEY,
      mongodbConnected: dbReady(),
      cloudinaryConnected: !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY),
      socketioActive: true,
    },
  });
});

router.put('/settings', (req, res) => {
  // In a real app this would persist to DB. For hackathon, echo back.
  res.json({ success: true, settings: req.body });
});

module.exports = router;

