# HealthCare React Dashboard

React 19 + Vite 8 healthcare dashboard backed by a `json-server` mock REST API (`db.json`).

## Local Development

Requires **Node.js >= 22.12.0**.

```bash
npm install
npm run dev
```

This starts both servers concurrently:
- **API (`json-server`):** `http://localhost:3001` (`/patients`, `/doctors`)
- **Frontend (Vite):** `http://localhost:5173`

### Available Scripts
- `npm run dev` — Run `json-server` and Vite together
- `npm run server` — Run `json-server db.json --port 3001`
- `npm run start` — Production API start command (`json-server db.json`, uses `PORT` env var)
- `npm run build` — Build frontend bundle into `dist/`
- `npm run lint` — Run ESLint

---

## Deploying on Render

This repository includes a [`render.yaml`](./render.yaml) Blueprint defining two free Render services:
1. **`healthcare-api`** (Node Web Service) — serves `/patients` and `/doctors` from `db.json`
2. **`healthcare-react`** (Static Site) — builds `dist/` and connects to `healthcare-api` via `VITE_API_URL`

### Option A: Deploy via Render Blueprint (`render.yaml`)
1. Push your latest commits to GitHub.
2. In the [Render Dashboard](https://dashboard.render.com/), click **New +** → **Blueprint** and select this repository.
3. Render will create `healthcare-api` and `healthcare-react`. When prompted for `VITE_API_URL` on `healthcare-react`, enter the public URL of `healthcare-api` (e.g. `https://healthcare-api.onrender.com`)—or deploy `healthcare-api` first, copy its URL, set `VITE_API_URL` on `healthcare-react`, and trigger **Manual Deploy → Clear build cache & deploy**.

### Option B: Manual Setup on Render
1. **Backend Web Service:**
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment Variables:** `NODE_ENV=production`
2. **Frontend Static Site:**
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
   - **Environment Variables:** `VITE_API_URL=https://<your-api-service>.onrender.com`

### Free-Tier Notes
- **Cold starts:** Free Render Web Services sleep after 15 minutes of inactivity and take ~30–50 seconds to wake up. `src/api/client.js` uses a 60s timeout and `LoadingState` surfaces a cold-start message after 4 seconds.
- **Ephemeral data:** `json-server` writes changes to `db.json` on the container filesystem, so added/edited/deleted patients reset to the initial 22 records whenever the Web Service restarts or redeploys.
