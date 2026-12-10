# HealthCare React Dashboard

React 19 + Vite 8 healthcare dashboard backed by `json-server` (`db.json`).

## Local Development

Requires **Node.js >= 22.12.0**.

```bash
npm install
npm run dev
```

This starts both servers concurrently:
- **API (`json-server`):** `http://localhost:3001` (`/patients`, `/doctors`)
- **Frontend (Vite):** `http://localhost:5173`

## Deploying on Render (Single Web Service)

`json-server` serves both the built React frontend (`dist/`) and the `db.json` API (`/patients`, `/doctors`) from one Render Web Service using [`render.yaml`](./render.yaml):

- **Runtime:** Node
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start` (`json-server db.json -s dist -h 0.0.0.0`)

### Free-Tier Notes
- **Cold starts:** Free Render Web Services sleep after 15 minutes of inactivity and take ~30–50 seconds to wake up. `src/api/client.js` uses a 60s timeout and `LoadingState` surfaces a cold-start message after 4 seconds.
- **Ephemeral data:** `json-server` writes changes to `db.json` on the container filesystem, so added/edited/deleted patients reset to the initial 22 records whenever the Web Service restarts or redeploys.
