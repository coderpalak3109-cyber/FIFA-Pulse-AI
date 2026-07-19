# 🏟️ FIFA Pulse AI — Stadium Operating System

> The intelligent brain of the 2026 FIFA World Cup. Real-time crowd intelligence, AI-powered emergency response, energy sustainability analytics, interactive stadium maps, and Gemini AI chatbot — all unified in one platform.

[![Frontend: Next.js](https://img.shields.io/badge/Frontend-Next.js%2014-black)](https://nextjs.org)
[![Backend: Express](https://img.shields.io/badge/Backend-Express%205-blue)](https://expressjs.com)
[![AI: Gemini](https://img.shields.io/badge/AI-Gemini%202.0-purple)](https://aistudio.google.com)
[![Map: OpenStreetMap](https://img.shields.io/badge/Map-OpenStreetMap-green)](https://www.openstreetmap.org)
[![DB: MongoDB](https://img.shields.io/badge/Database-MongoDB%20Atlas-green)](https://www.mongodb.com/atlas)

---

## ✨ Features

| Module | Description |
|---|---|
| **Command Center** | Live dashboard with real-time crowd metrics and AI insights |
| **Crowd Intelligence** | Historical and predictive crowd density analytics |
| **Emergency AI** | Automated incident response with AI recommendations |
| **Energy & Sustainability** | Real-time power consumption vs solar generation |
| **Stadium Map** | Interactive 2D map (OpenStreetMap + React Leaflet) |
| **Digital Twin** | Interactive 3D stadium visualization (Three.js) |
| **Pulse AI Chatbot** | Gemini-powered AI assistant embedded in every page |
| **Settings** | System configuration and integration health status |

---

## 🏗️ Architecture

```
FIFA World Cup/
├── frontend/            # Next.js 14 App Router (deployed on Vercel)
│   ├── src/app/         # Pages (dashboard, crowd, emergency, energy, map, twin, settings)
│   ├── src/components/  # Reusable UI and 3D components
│   └── src/lib/api.ts   # Centralized API utility (reads NEXT_PUBLIC_API_URL)
│
├── backend/             # Express 5 + Socket.IO (deployed on Render)
│   ├── src/index.js     # Server entry point
│   ├── src/routes/api.js # REST API routes
│   ├── src/services/ai.js # Gemini AI integration
│   ├── src/models/      # Mongoose schemas (Incident, Metric)
│   └── src/sockets/     # Real-time simulation engine
│
├── .env.example         # Environment variable template
├── docker-compose.yml   # Local production testing
└── README.md
```

---

## 🚀 Quick Start (Local)

### Prerequisites
- Node.js 20+
- MongoDB (local or Atlas URI)
- Gemini API key

### 1. Clone & Configure

```bash
git clone <your-repo-url>
cd "FIFA World Cup"

# Copy and fill in your environment variables
cp .env.example .env
```

Edit `.env` and fill in all required values (see [Environment Variables](#-environment-variables)).

### 2. Start Backend

```bash
cd backend
npm install
npm start          # Production
# or
npm run dev        # Development (same command)
```

Backend runs on **http://localhost:4000**

### 3. Start Frontend

```bash
cd frontend
npm install
npm run dev        # Development (with hot reload)
```

Frontend runs on **http://localhost:3000**

---

## ☁️ Production Deployment

### Frontend → Vercel

1. Push code to GitHub.
2. Import the `frontend/` folder into [Vercel](https://vercel.com).
3. Set environment variables in Vercel Project Settings:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://your-render-backend.onrender.com` |

4. Deploy!

### Backend → Render

1. Push code to GitHub.
2. Create a new **Web Service** on [Render](https://render.com).
3. Point to the `backend/` folder.
4. Set environment variables:

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | ✅ | Gemini AI key from [AI Studio](https://aistudio.google.com/app/apikey) |
| `GEMINI_MODEL` | ✅ | `gemini-2.0-flash` |
| `MONGODB_URI` | ✅ | MongoDB Atlas connection string |
| `ALLOWED_ORIGINS` | ✅ | Your Vercel frontend URL (e.g. `https://your-app.vercel.app`) |
| `CLOUDINARY_CLOUD_NAME` | Optional | For image uploads |
| `CLOUDINARY_API_KEY` | Optional | For image uploads |
| `CLOUDINARY_API_SECRET` | Optional | For image uploads |
| `OPENROUTESERVICE_API_KEY` | Optional | For routing on the Stadium Map |
| `PORT` | Auto | Render sets this automatically |

5. Set **Build Command**: `npm install`
6. Set **Start Command**: `npm start`
7. Set **Health Check Path**: `/api/health`

### Update Frontend with Backend URL

After deploying the backend, update the Vercel env var:
```
NEXT_PUBLIC_API_URL=https://your-render-backend.onrender.com
```

Then redeploy the frontend.

---

## 🗄️ MongoDB Atlas Configuration

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write permissions.
3. Whitelist all IPs (`0.0.0.0/0`) or Render's IP ranges.
4. Get your connection string:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/fifa
   ```
5. Add it to `MONGODB_URI` in your `.env` and Render env vars.

The backend auto-seeds the database with sample incidents and metrics on first startup.

---

## 🌍 APIs Used

| Service | Purpose | Authentication |
|---|---|---|
| Gemini AI | Pulse AI chatbot | `GEMINI_API_KEY` |
| MongoDB Atlas | Persistent data storage | `MONGODB_URI` |
| Cloudinary | Image storage | `CLOUDINARY_*` |
| OpenStreetMap | Map tiles | None (free, no key) |
| Open-Meteo | Live weather data | None (free, no key) |
| OpenRouteService | Stadium navigation routing | `OPENROUTESERVICE_API_KEY` |

---

## 🌐 Environment Variables

Copy `.env.example` to `.env` and fill in:

```env
# AI
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.0-flash

# Database
MONGODB_URI=mongodb+srv://...

# Server
PORT=4000
NEXT_PUBLIC_API_URL=http://localhost:4000
ALLOWED_ORIGINS=http://localhost:3000

# Cloudinary (optional)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Navigation (optional)
OPENROUTESERVICE_API_KEY=
```

---

## 🔌 API Routes

| Method | Route | Description |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/chat` | Pulse AI chatbot (Gemini) |
| GET | `/api/crowd` | Crowd density metrics |
| GET | `/api/emergency` | Active incidents |
| GET | `/api/energy` | Energy / solar metrics |
| GET | `/api/settings` | System configuration |
| PUT | `/api/settings` | Update settings |
| GET | `/api/ai` | AI status |
| GET | `/api/navigation` | Navigation service status |
| GET | `/api/weather` | Live weather (Open-Meteo proxy) |
| GET | `/api/sustainability` | Sustainability metrics |
| POST | `/api/upload` | Upload image to Cloudinary |

---

## 🛠️ Production Build

```bash
# Backend
cd backend && npm install && npm start

# Frontend
cd frontend && npm install && npm run build && npm start
```

---

## 📱 Browser Support

Verified on: Chrome, Edge, Firefox, Safari  
Verified on: Windows, macOS, Android, iOS

---

## 🏆 Built For

FIFA World Cup 2026 — AI Stadium Operating System
