# GrowthPilot — React + Express.js

This is the complete conversion of the website and admin system to:

- **Frontend:** React + Vite
- **Motion:** Framer Motion
- **Admin panel:** React
- **Backend:** Express.js
- **Database:** PostgreSQL
- **Frontend hosting:** Vercel
- **Backend hosting:** Render

## Project structure

```text
growthpilot-react-express/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   └── AdminPage.jsx
│   │   ├── api.js
│   │   ├── home.css
│   │   ├── admin.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vercel.json
│   └── package.json
├── backend/
│   ├── server.js
│   ├── .env.example
│   └── package.json
└── render.yaml
```

## Local development

### Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env with your PostgreSQL details
npm run dev
```

Backend: `http://localhost:3000`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

For local development, either create `frontend/.env` with:

```env
VITE_API_URL=http://localhost:3000/api
```

and set backend:

```env
FRONTEND_ORIGIN=http://localhost:5173
COOKIE_SAME_SITE=lax
```

Or use a local reverse proxy.

## Vercel frontend

Set the Vercel **Root Directory** to:

```text
frontend
```

The included `frontend/vercel.json` sends `/api/*` to Render and routes `/admin` to the React SPA.

Before deploying, confirm the Render service URL inside `frontend/vercel.json`:

```json
{
  "source": "/api/:path*",
  "destination": "https://YOUR-RENDER-SERVICE.onrender.com/api/:path*"
}
```

The provided file currently uses the Render URL from the current GrowthPilot setup. Change it if your service URL is different.

## Render backend

Set Render Root Directory to:

```text
backend
```

Build command:

```bash
npm install
```

Start command:

```bash
npm start
```

Health check:

```text
/api/health
```

Environment variables:

```env
NODE_ENV=production
DATABASE_URL=<your Render Postgres INTERNAL DATABASE URL>
ADMIN_EMAIL=<your admin email>
ADMIN_PASSWORD=<your strong admin password>
COOKIE_SECRET=<random string, at least 32 characters>
COOKIE_SAME_SITE=strict
```

Because Vercel proxies `/api` to Render, keep `VITE_API_URL` blank in production. This makes the browser talk only to your Vercel domain and keeps the admin cookie same-origin.

## Test after deployment

Open:

```text
https://YOUR-VERCEL-DOMAIN/api/health
```

Expected:

```json
{"status":"ok","database":"ok"}
```

Then:

1. Submit the consultation form.
2. Open `/admin` on the Vercel domain.
3. Log in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from Render.
4. The request should appear in the admin dashboard.

## Admin features

- Secure admin login
- View all website requests
- Search by name/email/phone/company
- Filter by service and status
- View full enquiry details
- Mark New / Contacted / Won / Closed
- Add private admin notes
- Delete requests
- Dashboard totals
- CSV export
- Persistent PostgreSQL storage

## WhatsApp

The floating WhatsApp button uses an inline SVG logo, so no Font Awesome dependency is required.
