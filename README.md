# MeetWrap

A MERN + Socket.IO + WebRTC video meeting app built step by step.

## Structure

- `backend/` — Node.js + Express API (ES modules) on port `8000`
- `frontend/` — React + Vite client (JavaScript) on port `5173`

## Setup & Run (Phase 1)

1. **Backend**
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run dev
   ```
   Check health endpoint: `http://localhost:8000/health`

2. **Frontend**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open `http://localhost:5173`
