# MeetMind AI

A production-oriented AI Meeting Assistant. Upload a meeting transcript (TXT/PDF/DOCX) or an audio
recording, and MeetMind AI extracts the text, generates a structured AI analysis (executive summary,
action items, risks, next steps) via Google Gemini with live streaming output, lets you chat with the
meeting content, and exports a PDF report or a follow-up email draft.

## Tech Stack

**Frontend:** React, Vite, Tailwind CSS, React Router, Axios, Context API
**Backend:** Node.js, Express, MongoDB + Mongoose, JWT auth, bcrypt, Multer, pdf-parse, mammoth (DOCX),
Google Gemini API, Server-Sent Events
**Infra:** Docker, Docker Compose

## Features

- **Auth**: register / login / logout / refresh token rotation / protected routes / profile
- **Dashboard**: stats cards, recent meetings, dark mode, responsive sidebar + navbar
- **Meetings**: create via file upload (TXT/PDF/DOCX/audio) or pasted transcript; list with
  filters/pagination; delete
- **AI Analysis**: streamed, schema-constrained JSON output - executive + detailed summary, key
  discussion points, action items (owner/deadline/priority), risks, next steps, sentiment
- **Chat with Meeting**: Q&A grounded strictly in that meeting's transcript, with stored history
- **Exports**: downloadable PDF report, one-click summary copy, AI-drafted follow-up email
- **Search**: across meeting metadata, transcript content, and action items

## Project Structure

```
meetmind-ai/
├── backend/    Express API - modular by domain (auth, users, meetings, chat, export, search, ai)
├── frontend/   React + Vite SPA
├── docker-compose.yml
└── README.md
```

## Local Development

```bash
cp backend/.env.example backend/.env      # fill in GEMINI_API_KEY and JWT secrets
cp frontend/.env.example frontend/.env
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- MongoDB: localhost:27017

Without Docker:
```bash
cd backend && npm install && npm run dev
cd frontend && npm install && npm run dev
```

## Environment Variables

See `backend/.env.example` and `frontend/.env.example`. Notably:
- `GEMINI_API_KEY` - **backend only**, never exposed to the frontend
- `ACCESS_TOKEN_SECRET` / `REFRESH_TOKEN_SECRET` - use long random values in any real deployment
- `MAX_UPLOAD_SIZE_MB` - audio files are sent inline to Gemini; keep this reasonable (default 25MB)

## Deployment

The project is fully Dockerized (`docker-compose.yml`, plus a `Dockerfile` in each of `backend/`
and `frontend/`), so it can be deployed to any container host (a VPS, DigitalOcean App Platform,
Render, Railway, your own Kubernetes cluster, etc.) by building the two images and pointing them at
a MongoDB instance. Just set the same environment variables from `backend/.env.example` /
`frontend/.env.example` on whatever platform you choose.

## Known Limitations / Next Steps

- Audio is sent to Gemini as inline base64; very long recordings should instead use Gemini's File
  API with async polling (noted in `ai.service.js`)
- No object storage (S3) integration yet - uploaded files are processed and deleted immediately;
  add S3 if you need to retain original files
- Rate limiting is applied to auth routes only; consider extending it to `/meetings` and `/chat`
  under real production traffic, alongside a reverse-proxy/WAF layer if publicly exposed
- Frontend uses React 18.3 (not React 19) to match dependency versions verified against this
  project's Vite/Router setup - upgrading is straightforward but wasn't done blind without the
  ability to run `npm install` in this environment
