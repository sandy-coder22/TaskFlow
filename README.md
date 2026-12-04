# Todoist Clone — React + Node.js + Supabase

This project has exactly three main parts:
- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **Database:** Supabase PostgreSQL

SQLite and local JSON task storage are not used.

## 1. Create the Supabase database
1. Create a project at https://supabase.com/dashboard.
2. Open **SQL Editor → New query**.
3. Copy and run the complete SQL from `supabase/schema.sql`.
4. Open **Project Settings → API** and copy the Project URL and `service_role` key.

## 2. Configure the backend
Open a terminal in the project folder:

```powershell
cd backend
npm install
```

Copy `.env.example` to `.env` and fill in your values:

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
```

Keep `.env` private. The service-role key must stay in the backend and must never be placed in the frontend or committed to GitHub.

Start the backend:

```powershell
npm run dev
```

Check `http://localhost:5000/api/health`. It should report that the API and Supabase are connected.

## 3. Start the frontend
Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

## How it works
React sends requests to the Express API. Express reads and writes task records in Supabase PostgreSQL using the private backend credentials. The frontend does not connect directly to Supabase.

## Notes
- The `tasks` table stores title, description, due date, priority, project, completion status, and timestamps.
- Existing task UI and API operations are retained: list/search/filter, create, edit, complete, and delete.
- This starter project does not include user login or per-user task ownership. Add Supabase Auth and user-specific row-level security before deploying it for multiple users.
