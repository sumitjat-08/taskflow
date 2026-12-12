# TaskFlow — MERN Task Management Application

A full-stack task manager built with React (Vite), Tailwind CSS, Node.js, Express, MongoDB, Mongoose and JWT authentication.

## Features

- User registration and login with bcrypt password hashing and JWT.
- Protected frontend routes and protected backend APIs.
- User-scoped task access: a user can only read, update or delete their own tasks.
- Task create, read, update and delete.
- Server-side pagination using MongoDB `skip()` and `limit()`.
- Search by title, status filter and priority filter; all work together.
- Dashboard statistics, responsive UI, validation and error messages.
- Debounced search, delete confirmation and loading states.

## Project structure

```text
taskflow/
├── backend/
│   ├── config/db.js
│   ├── controllers/authController.js
│   ├── controllers/taskController.js
│   ├── middleware/authMiddleware.js
│   ├── models/User.js
│   ├── models/Task.js
│   ├── routes/authRoutes.js
│   ├── routes/taskRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/components/
│   ├── src/context/
│   ├── src/pages/
│   ├── src/routes/
│   ├── src/services/
│   ├── src/App.jsx
│   ├── src/main.jsx
│   ├── .env.example
│   └── package.json
└── README.md
```

## Requirements

- Node.js 18 or newer
- npm
- MongoDB Atlas account (or local MongoDB)

## Run locally

### 1. Configure MongoDB

Create a MongoDB Atlas cluster and database user. In Atlas Network Access, allow your development IP address. Copy the application connection string and replace the username, password and database name as appropriate.

### 2. Start the backend

```bash
cd taskflow/backend
npm install
cp .env.example .env
```

Edit `backend/.env` and set:

- `MONGODB_URI`: your MongoDB connection string
- `JWT_SECRET`: a long, random secret (do not commit it)
- `CLIENT_URL`: `http://localhost:5173`

Then run:

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

### 3. Start the frontend

Open a second terminal:

```bash
cd taskflow/frontend
npm install
cp .env.example .env
```

For local development, set `VITE_API_URL=http://localhost:5000/api` in `frontend/.env`, then:

```bash
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## API reference

All successful responses use `success: true`. Protected endpoints require:

```http
Authorization: Bearer YOUR_JWT
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register (`name`, `email`, `password`) |
| POST | `/api/auth/login` | Login (`email`, `password`) |
| GET | `/api/auth/me` | Current authenticated user |

### Tasks (all protected)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks` | List tasks |
| GET | `/api/tasks/:id` | Get one task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/tasks/stats` | Dashboard counts |

List query parameters:

- `page` (default `1`)
- `limit` (default `5`, maximum `100`)
- `search` (case-insensitive title search)
- `status`: `todo`, `in-progress`, `completed` or `all`
- `priority`: `low`, `medium`, `high` or `all`

Example:

```http
GET /api/tasks?page=1&limit=5&search=react&status=completed&priority=high
```

The list response contains `data` and `pagination` metadata (`currentPage`, `totalPages`, `totalTasks`, `limit`, `hasNextPage`, `hasPrevPage`).

Task body example:

```json
{
  "title": "Build React dashboard",
  "description": "Create the task dashboard",
  "status": "in-progress",
  "priority": "high",
  "dueDate": "2026-12-20"
}
```

## Deployment

### MongoDB Atlas

1. Create a production database and database user.
2. Configure Atlas Network Access according to your hosting setup. For a quick Render setup, you may temporarily allow `0.0.0.0/0`; use a restricted allowlist where possible.
3. Copy the production connection string. Keep credentials private.

### Backend on Render

1. Push the project to GitHub (do not commit `.env`).
2. In Render, create a **New Web Service** and connect the repository.
3. Set **Root Directory** to `backend`.
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variables in Render:
   - `NODE_ENV=production`
   - `MONGODB_URI=...`
   - `JWT_SECRET=...`
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL=https://YOUR-FRONTEND-DOMAIN.vercel.app`
7. Deploy and test `https://YOUR-BACKEND.onrender.com/api/health`.

### Frontend on Vercel

1. Import the same GitHub repository into Vercel.
2. Set **Root Directory** to `frontend`.
3. Framework preset: Vite.
4. Build command: `npm run build`; output directory: `dist`.
5. Add environment variable:
   - `VITE_API_URL=https://YOUR-BACKEND.onrender.com/api`
6. Deploy. The included `vercel.json` rewrites client-side routes to `index.html`.

After deployment, update the backend's `CLIENT_URL` to the exact deployed frontend origin and redeploy/restart the backend.

## Security notes

- Never commit `.env` files or production secrets.
- Passwords are hashed with bcrypt; plaintext passwords are never stored.
- Every task query includes the authenticated user's ID. Knowing another task's ID does not grant access.
- JWTs are stored in localStorage in this assessment implementation. For a production application exposed to higher-risk environments, consider secure, HttpOnly, SameSite cookies and a CSRF strategy.
- Use a strong unique `JWT_SECRET` in production.

## Final manual test checklist

- [ ] Register with a new account; duplicate email is rejected.
- [ ] Login with correct credentials; incorrect credentials are rejected.
- [ ] Refresh the dashboard; the session is restored.
- [ ] Create, edit and delete a task.
- [ ] Search by title and combine search with status and priority filters.
- [ ] Verify pagination changes results and metadata.
- [ ] Register a second account and confirm it cannot access the first account's tasks.
- [ ] Test the deployed frontend against the deployed backend.
- [ ] Confirm no `.env` or secrets were pushed to GitHub.

## Notes

This is a runnable assessment starter, not a claim that deployment has already happened. You must create your own MongoDB Atlas database, configure hosting environment variables, deploy both services and test the live URLs.
