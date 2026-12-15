# Farmer Market Information and Support System (Supabase Edition)

React + Vite frontend, Node.js + Express backend, and Supabase PostgreSQL database.

## Requirements
- Node.js 18 or newer
- Supabase account
- VS Code

## 1. Create Supabase project
1. Open https://supabase.com and sign in.
2. Create a new project and save its database password safely.
3. Wait until the project is ready.
4. Open SQL Editor > New query.
5. Copy all SQL from `supabase/schema.sql`, paste it and click Run.
6. Open Project Settings > API Keys (or the project's Connect/API panel).
7. Copy the Project URL and create/copy a **Secret key** for server-side use. If the dashboard only exposes the legacy `service_role` key, it can be used server-side as well, but never in the browser.

## 2. Configure backend
Open a terminal in VS Code:
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and fill in:
```env
PORT=5000
SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
SUPABASE_SECRET_KEY=sb_secret_your_secret_key
ADMIN_KEY=make-this-a-long-private-value
CORS_ORIGIN=http://localhost:5173
```
Do not commit `.env` to GitHub. Never put `SUPABASE_SECRET_KEY` or `ADMIN_KEY` in frontend code.

Start the backend:
```bash
npm run dev
```
Check `http://localhost:5000/api/health`. It should return `{"status":"ok","database":"connected"}`.

## 3. Start frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL, normally http://localhost:5173.

## 4. Test
- Register a farmer. Check the `farmers` table in Supabase Table Editor.
- In Admin, enter the same `ADMIN_KEY` from backend/.env and add a market price.
- Check the `market_prices` table in Supabase.
- Refresh Market Prices and verify the new price appears.
- The comparison section selects the highest listed price per crop. This is a simple rule-based comparison, not a trained AI model.

## API endpoints
- `GET /api/health`
- `GET /api/prices`
- `POST /api/prices` (requires `x-admin-key`)
- `POST /api/farmers`
- `GET /api/farmers` (requires `x-admin-key`)

## Deployment notes
- Deploy the `backend` folder as a Node web service (for example Render). Set `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `ADMIN_KEY`, and `CORS_ORIGIN` as service environment variables.
- Deploy the `frontend` folder as a Vite app (for example Vercel). The existing Vite proxy is for local development only. For production, set a frontend API base URL and update fetch calls, or configure a same-origin reverse proxy.
- Set CORS_ORIGIN to the exact deployed frontend origin, such as `https://your-site.vercel.app`.
- Use HTTPS and real authentication/authorization before using this for real farmers. The shared admin-key form is a classroom demo, not production authentication.
- Prices are sample/manual entries unless verified from an official market source. No SMS sending or trained AI model is included.
