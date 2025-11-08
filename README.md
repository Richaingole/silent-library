# Silent Library System

Full-stack reservation and library management demo featuring a Node.js/Express backend, MySQL database, and vanilla HTML/CSS/JavaScript frontend.

## Project Structure

- `backend/` – Express app, routes, controllers, and services
- `frontend/` – Static HTML pages plus styling and browser scripts
- `database.sql` – Schema and seed data for MySQL

## Getting Started

1. **Database Setup**
   - Create a MySQL database and user, or update credentials in `backend/env.example`.
   - Run `database.sql` to create tables and insert sample data (12 seats, demo users, and books).

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp env.example .env # update values as needed
   npm run dev
   ```
   - API runs on `http://localhost:5000` by default.

3. **Frontend**
   - Open `frontend/index.html` in a browser (or serve statically with any HTTP server).

## Demo Credentials

- Student: `student1@example.com` / `password123`
- Admin: `admin@example.com` / `admin123`

## Key Features

- Student seat reservation with real-time availability indicator.
- Student issued-book list with return action.
- Admin dashboard summarizing library statistics.
- Admin book catalog management (add/remove) with safeguards against deleting issued books.

## API Routes

- `POST /auth/student-login`
- `POST /auth/admin-login`
- `GET /seats` – seat snapshot for frontend
- `POST /seats/reserve`
- `POST /seats/cancel`
- `GET /books/list`
- `POST /books/add`
- `POST /books/delete`
- `GET /books/issued/:studentId`
- `POST /books/return`
- `GET /dashboard/stats`

All routes expect/return JSON. Enable CORS is pre-configured for local development.



