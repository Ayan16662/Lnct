# GramSehat — AI-Powered Rural Healthcare Assistant

GramSehat is an AI-powered rural healthcare assistant designed for ASHA (Accredited Social Health Activist) workers in India. It enables voice-based symptom capture, AI triage classification, offline data sync, outbreak detection, and doctor/admin dashboards.

## Project Structure

```
gramsehat/
├── client/          React.js frontend (Vite + Tailwind CSS)
├── server/          Node.js + Express backend
├── ai-service/      Python Flask AI microservice (Anthropic Claude)
└── README.md
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, Tailwind CSS, Recharts, Leaflet.js |
| Backend | Node.js, Express.js, MongoDB Atlas |
| AI | Anthropic Claude API (`claude-sonnet-4-20250514`) |
| Voice | Web Speech API (Hindi `hi-IN`) |
| Auth | JWT |

## Prerequisites

- Node.js 18+
- Python 3.10+
- MongoDB Atlas account
- Anthropic API key

## Quick Start (Local Development)

```bash
cd gramsehat
npm run install:all   # first time only
npm start             # starts server + client together
```

Or on Windows, double-click `start.bat`.

- **App:** http://localhost:3000
- **API:** http://localhost:5000
- **Demo mode:** works without MongoDB (see `server/.env` → `DEMO_MODE=true`)

## Deploy to Vercel (recommended)

**Full guide: [VERCEL.md](./VERCEL.md)**

1. Push to GitHub
2. Import at [vercel.com/new](https://vercel.com/new)
3. Add env vars: `VITE_API_URL=/api`, `JWT_SECRET`, `DEMO_MODE=true`
4. Deploy → live at `https://your-app.vercel.app`

```bash
# Or use CLI
npm i -g vercel && cd gramsehat && vercel --prod
```

## Other deploy options

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for Docker, Render, Netlify.

## Setup Instructions

### 1. Clone and configure environment

```bash
cd gramsehat
```

Copy environment files and fill in your credentials:

```bash
cp server/.env.example server/.env
cp ai-service/.env.example ai-service/.env
cp client/.env.example client/.env
```

**server/.env**
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/gramsehat
ANTHROPIC_API_KEY=sk-ant-...
JWT_SECRET=your_secret
PORT=5000
AI_SERVICE_URL=http://localhost:5001
```

**ai-service/.env**
```
ANTHROPIC_API_KEY=sk-ant-...
AI_PORT=5001
```

### 2. Start the AI Service (Python Flask)

```bash
cd ai-service
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
python app.py
```

Runs on **http://localhost:5001**

### 3. Start the Backend (Express)

```bash
cd server
npm install
npm run seed    # Seed demo data (run once)
npm run dev     # Development with nodemon
```

Runs on **http://localhost:5000**

### 4. Start the Frontend (React)

```bash
cd client
npm install
npm run dev
```

Runs on **http://localhost:3000**

## Demo Credentials

| Role | Credentials |
|------|------------|
| ASHA Worker | Phone: `9876543210` / PIN: `1234` |
| Doctor | Email: `doctor@gramsehat.in` / Password: `admin123` |
| Admin | Email: `admin@gramsehat.in` / Password: `admin123` |

## API Routes

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/login` | Login (ASHA/Doctor/Admin) |
| GET | `/api/patients` | List patients |
| POST | `/api/patients` | Create patient + AI triage |
| GET | `/api/patients/:id` | Get patient by ID |
| POST | `/api/patients/sync` | Bulk offline sync |
| GET | `/api/outbreak/check/:village` | Outbreak detection |
| GET | `/api/dashboard/stats` | District stats |
| GET | `/api/dashboard/heatmap` | Village heatmap data |

## Features

### Voice Input (Hindi)
- Uses `window.SpeechRecognition` with `hi-IN` locale
- Live transcript display while speaking
- Auto-detects symptoms from Hindi/English keywords

### AI Triage
- Sends patient data to Claude API via Flask microservice
- Returns GREEN / YELLOW / RED classification with Hindi reason
- Rule-based fallback when AI service is offline

### Outbreak Detection
- Analyzes last 7 days of patients in a village
- Triggers alert when 3+ patients have similar symptoms
- Alert levels: WATCH / WARNING / DANGER

### Offline Support
- Saves patient records to `localStorage` when offline
- Auto-syncs on reconnect via `/api/patients/sync`
- Red banner indicator when offline

### Simulated Vitals (Demo)
- Camera scan animation (3 seconds)
- Random SpO2 (94–99%), HR (68–95 bpm), BP readings
- Clearly labeled as "Screening Estimate"

## Demo Seed Data

10 patients seeded across Shivpuri district:
- 3 from **Bamori village** with fever+cough (triggers outbreak alert)
- 2 GREEN, 3 YELLOW, 2 RED triage patients
- Ages 5–65

## Color Scheme

| Token | Hex | Usage |
|-------|-----|-------|
| Primary | `#1B4F72` | Headers, buttons |
| Success | `#27AE60` | GREEN triage |
| Warning | `#F39C12` | YELLOW triage |
| Danger | `#E74C3C` | RED triage, alerts |

## License

MIT — Built for rural healthcare innovation in India.
