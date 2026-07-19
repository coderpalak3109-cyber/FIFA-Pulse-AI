const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const mongoose = require('mongoose');

const apiRoutes = require('./routes/api');
const Incident = require('./models/Incident');
const Metric = require('./models/Metric');

// ─── APP SETUP ───────────────────────────────────────────────────────────────
const app = express();
const server = http.createServer(app);

// ─── CORS ────────────────────────────────────────────────────────────────────
// In production, set ALLOWED_ORIGINS as a comma-separated list of frontend URLs.
// In development, defaults to allow localhost 3000 and 4000.
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
  : ['http://localhost:3000', 'http://localhost:4000'];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, Render health checks)
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS blocked: ${origin}`));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());

// Routes
app.use('/api', apiRoutes);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"]
  }
});

require('./sockets/simulation')(io);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'FIFA Pulse AI Backend' });
});

// Seed data if DB is empty
async function seedDatabase() {
  const incidentCount = await Incident.countDocuments();
  if (incidentCount === 0) {
    console.log("Seeding Incidents...");
    await Incident.insertMany([
      { title: "Suspicious Package", description: "Unattended bag near Gate 4.", severity: "CRITICAL", location: "Gate 4", aiRecommendation: "Evacuate 50m radius. Dispatch EOD unit." },
      { title: "Medical Emergency", description: "Fan fainted due to heat.", severity: "HIGH", location: "Section 112", aiRecommendation: "Dispatch Medical Team Alpha. Reserve nearest exit for ambulance." },
      { title: "Crowd Surge", description: "High density bottleneck forming.", severity: "MEDIUM", location: "North Concourse", aiRecommendation: "Open secondary doors at Gate 5. Dispatch volunteers to redirect flow." },
    ]);
  }
  
  const metricCount = await Metric.countDocuments();
  if (metricCount === 0) {
    console.log("Seeding Metrics...");
    const crowdData = [];
    const energyData = [];
    for(let i=0; i<24; i++) {
       const t = new Date();
       t.setHours(t.getHours() - i);
       crowdData.push({ type: 'CROWD', timestamp: t, data: { total: Math.floor(Math.random() * 80000 + 10000) } });
       energyData.push({ type: 'ENERGY', timestamp: t, data: { usageKWh: Math.floor(Math.random() * 5000 + 2000), solarGenerated: Math.floor(Math.random() * 2000) } });
    }
    await Metric.insertMany([...crowdData, ...energyData]);
  }
  console.log("Database seeded successfully.");
}

const PORT = process.env.PORT || 4000;

// Connect to MongoDB
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
      console.log('Connected to MongoDB');
      seedDatabase();
      server.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
    })
    .catch(err => {
      console.error('MongoDB connection error:', err);
      // Still start server even if DB fails for hackathon resilience
      server.listen(PORT, () => console.log(`Backend running on port ${PORT} (NO DB)`));
    });
} else {
  console.warn('⚠️ MONGODB_URI not provided. Backend starting without DB.');
  server.listen(PORT, () => console.log(`Backend running on port ${PORT} (NO DB)`));
}
