# GramSehat — Production Deployment Guide

Yes, **GramSehat is deployable**. Choose one option below.

---

## What you need (production)

| Variable | Where | Required |
|----------|-------|----------|
| `MONGODB_URI` | MongoDB Atlas | Yes (production) |
| `JWT_SECRET` | Random 32+ char string | Yes |
| `ANTHROPIC_API_KEY` | console.anthropic.com | For real AI triage |
| `AI_SERVICE_URL` | Your AI service URL | Optional (has fallback rules) |
| `CLIENT_URL` | Frontend URL | For split deploy CORS |
| `VITE_API_URL` | Frontend build | For split deploy API calls |

---

## Option 1 — Easiest: Docker (one URL)

```bash
cd gramsehat
docker compose up --build
```

Open **http://localhost:5000** — API + UI together.

With MongoDB + AI:
```bash
MONGODB_URI="mongodb+srv://..." ANTHROPIC_API_KEY="sk-ant-..." docker compose up --build
```

---

## Option 2 — Render.com (free tier, recommended)

### A) All-in-one (single URL)

1. Push code to **GitHub**
2. Go to [render.com](https://render.com) → **New → Blueprint**
3. Connect repo → use `render.yaml` or manual:
   - **Build:** `npm run install:all && npm run build`
   - **Start:** `npm run start:prod`
4. Add environment variables:
   ```
   NODE_ENV=production
   MONGODB_URI=mongodb+srv://...
   JWT_SECRET=your-long-secret
   ANTHROPIC_API_KEY=sk-ant-...
   AI_SERVICE_URL=https://gramsehat-ai.onrender.com
   DEMO_MODE=false
   ```
5. After deploy, run seed once (Render Shell):
   ```bash
   cd server && npm run seed
   ```

Your app: `https://gramsehat.onrender.com`

### B) Split (frontend + backend)

| Service | Type | Root | Build | Start |
|---------|------|------|-------|-------|
| `gramsehat-api` | Web (Node) | `server` | `npm install` | `npm start` |
| `gramsehat-web` | Static | `client` | `npm install && npm run build` | — |
| `gramsehat-ai` | Web (Python) | `ai-service` | `pip install -r requirements.txt` | `python app.py` |

**Frontend env:** `VITE_API_URL=https://gramsehat-api.onrender.com/api`  
**Backend env:** `CLIENT_URL=https://gramsehat-web.onrender.com`

---

## Option 3 — Vercel (frontend) + Render (backend)

**Backend on Render** (as above, `server` folder only).

**Frontend on Vercel:**
1. Import GitHub repo
2. Root directory: `client`
3. Environment variable:
   ```
   VITE_API_URL=https://YOUR-API.onrender.com/api
   ```
4. Deploy

`vercel.json` is already included for SPA routing.

---

## Option 4 — Netlify (frontend)

Same as Vercel — root `client`, set `VITE_API_URL`.  
`netlify.toml` is included.

---

## MongoDB Atlas setup

1. Create free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Database Access → create user
3. Network Access → **Allow from anywhere** (`0.0.0.0/0`) for cloud hosts
4. Connect → copy connection string → set as `MONGODB_URI`
5. Run seed: `cd server && npm run seed`

---

## Production checklist

- [ ] `MONGODB_URI` set
- [ ] `JWT_SECRET` set (not default)
- [ ] `DEMO_MODE=false`
- [ ] `npm run seed` run once
- [ ] `ANTHROPIC_API_KEY` set (optional but recommended)
- [ ] `CLIENT_URL` set if frontend/backend are on different domains
- [ ] HTTPS enabled (automatic on Render/Vercel)

---

## Local vs production

| | Local (`npm start`) | Production |
|--|---------------------|------------|
| Database | Demo mode OK | MongoDB Atlas required |
| AI | Fallback rules if no key | Anthropic API recommended |
| URLs | localhost:3000 + :5000 | Single or split HTTPS URLs |

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Login fails | Check `VITE_API_URL` ends with `/api` |
| CORS error | Set `CLIENT_URL` on backend to your frontend URL |
| Blank page after deploy | Ensure SPA rewrites (vercel.json / netlify.toml) |
| 502 on Render | Check build logs; `npm run build` must succeed |
| No patients | Run `npm run seed` in server |
