# Apex Prep - Quick Start Guide

## One-Command Setup

```powershell
.\install-dependencies.ps1
```

## Manual Setup (3 Commands)

```powershell
# 1. Install dependencies
cd backend; npm install; cd ../frontend; npm install; cd ..

# 2. Set up environment files
cd backend; copy .env.example .env; cd ../frontend; copy .env.local.example .env.local; cd ..

# 3. Run migrations
cd backend; npm run migrate; cd ..
```

## Run the App

**Two terminals needed:**

```powershell
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

Then open: **http://localhost:3000**

## Required Configuration

Edit `backend/.env`:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/apex_prep
JWT_SECRET=your_secret_key
AI_PROVIDER=openai
OPENAI_API_KEY=your_api_key
```

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Port in use | `netstat -ano \| findstr :3000` then `taskkill /PID [PID] /F` |
| Database error | Check PostgreSQL is running: `Get-Service postgresql*` |
| Missing modules | Run `npm install` in backend and frontend folders |
| Node version | Need v18+, check with `node --version` |

## File Checklist

- ✅ `backend/package.json` - Backend dependencies
- ✅ `frontend/package.json` - Frontend dependencies  
- ✅ `requirements.txt` - Complete dependency list
- ✅ `SETUP.md` - Detailed setup instructions
- ✅ `install-dependencies.ps1` - Automated installer

## Key Commands

```powershell
# Install everything
.\install-dependencies.ps1

# Backend only
cd backend; npm install

# Frontend only  
cd frontend; npm install

# Database setup
cd backend; npm run migrate

# Run backend
cd backend; npm run dev

# Run frontend
cd frontend; npm run dev
```

## Dependencies Summary

**Backend (13 packages):**
- express, cors, jwt, bcrypt, pg
- openai, gemini, multer, pdf-parse
- winston, helmet, rate-limit, dotenv

**Frontend (6 packages):**
- next.js, react, react-dom
- tailwindcss, postcss, autoprefixer

## Prerequisites

- Node.js v18+ → https://nodejs.org/
- PostgreSQL v14+ → https://www.postgresql.org/
- npm v9+ (included with Node.js)

## Support Files

- `SETUP.md` - Complete setup instructions
- `requirements.txt` - All dependencies listed
- `README.md` - Project overview
- `WARP.md` - Development guidelines

---

**Need help?** Check SETUP.md for detailed instructions.
