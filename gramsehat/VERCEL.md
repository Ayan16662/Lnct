# Deploy GramSehat to Vercel

Full-stack deploy: **React UI + Express API** on one Vercel URL.

---

## Step 1 — Push to GitHub

```bash
cd gramsehat
git init
git add .
git commit -m "GramSehat ready for Vercel"
git remote add origin https://github.com/YOUR_USERNAME/gramsehat.git
git push -u origin main
```

---

## Step 2 — Import on Vercel

1. Go to **[vercel.com/new](https://vercel.com/new)**
2. Import your GitHub repo
3. **Root Directory:** `gramsehat` (if repo root is parent folder, leave blank if repo IS gramsehat)
4. Vercel auto-detects settings from `vercel.json`

---

## Step 3 — Environment Variables

Add these in **Vercel → Project → Settings → Environment Variables**:

| Variable | Value | Required |
|----------|-------|----------|
| `VITE_API_URL` | `/api` | Yes |
| `JWT_SECRET` | random 32+ char string | Yes |
| `DEMO_MODE` | `true` | For demo without MongoDB |
| `MONGODB_URI` | `mongodb+srv://...` | For production data |
| `ANTHROPIC_API_KEY` | `sk-ant-...` | For real AI triage |
| `AI_SERVICE_URL` | your AI service URL | Optional |

> **Quick demo deploy:** set only `VITE_API_URL=/api`, `JWT_SECRET`, and `DEMO_MODE=true`

---

## Step 4 — Deploy

Click **Deploy**. Vercel will:

1. Install `server`, `client`, and `api` dependencies
2. Build React app → `client/dist`
3. Deploy Express API as serverless function at `/api/*`

Your live URL: `https://gramsehat-xxxx.vercel.app`

---

## Step 5 — Test

| Check | URL |
|-------|-----|
| App | `https://YOUR-APP.vercel.app` |
| API health | `https://YOUR-APP.vercel.app/api/health` |
| Login | ASHA `9876543210` / PIN `1234` |

---

## Deploy via CLI (optional)

```bash
npm i -g vercel
cd gramsehat
vercel login
vercel --prod
```

Set env vars:
```bash
vercel env add VITE_API_URL
vercel env add JWT_SECRET
vercel env add DEMO_MODE
```

---

## Architecture on Vercel

```
your-app.vercel.app
├── /              → React SPA (client/dist)
├── /dashboard     → React SPA
└── /api/*         → Express serverless (api/index.js)
    ├── /api/auth/login
    ├── /api/patients
    └── /api/health
```

---

## MongoDB Atlas (production)

1. Create free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Network Access → Allow `0.0.0.0/0`
3. Add `MONGODB_URI` to Vercel env
4. Set `DEMO_MODE=false`
5. Run seed locally pointing to Atlas:
   ```bash
   cd server
   MONGODB_URI="your-uri" npm run seed
   ```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Login fails | Check `/api/health` returns `{ status: "ok" }` |
| 404 on API | Ensure `vercel.json` is at project root |
| Blank page | `VITE_API_URL` must be `/api` at **build time** |
| Build fails | Check Vercel build logs; Node 18+ required |
| CORS errors | Use same-origin `/api` — don't use external API URL unless needed |

---

## Frontend-only on Vercel (API elsewhere)

If backend runs on Render:

1. Set root directory to `client`
2. `VITE_API_URL=https://your-api.onrender.com/api`
3. Use `client/vercel.json` (already included)
