# Apex Prep - Setup Instructions

Complete setup guide for installing all dependencies and running the project.

## Prerequisites

Before starting, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **PostgreSQL** (v14 or higher) - [Download](https://www.postgresql.org/download/)
- **Git** (optional, for version control)

## Quick Start

### 1. Install All Dependencies

Run this command from the project root to install both backend and frontend dependencies:

```powershell
# PowerShell (Windows)
cd backend; npm install; cd ../frontend; npm install; cd ..
```

Or install them separately:

```powershell
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install
```

### 2. Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE apex_prep;
```

### 3. Environment Configuration

#### Backend Environment (.env)

Copy the example file and configure:

```powershell
cd backend
copy .env.example .env
```

Edit `backend/.env` with your settings:

```env
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/apex_prep

# Or individual settings
PGUSER=postgres
PGPASSWORD=your_password
PGHOST=localhost
PGDATABASE=apex_prep
PGPORT=5432

# Security
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# AI Provider (choose one)
AI_PROVIDER=openai  # or 'gemini'

# OpenAI (if using OpenAI)
OPENAI_API_KEY=sk-your-openai-api-key

# Gemini (if using Gemini)
GEMINI_API_KEY=your-gemini-api-key

# Server
PORT=5000
NODE_ENV=development
```

#### Frontend Environment (.env.local)

```powershell
cd frontend
copy .env.local.example .env.local
```

Edit `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 4. Run Database Migrations

Initialize the database schema:

```powershell
cd backend
npm run migrate
```

### 5. Start the Application

#### Option 1: Run Both Services (Recommended)

Open two terminal windows:

**Terminal 1 - Backend:**
```powershell
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```

#### Option 2: Run Separately

**Backend only:**
```powershell
cd backend
npm run dev
# Server runs at http://localhost:5000
```

**Frontend only:**
```powershell
cd frontend
npm run dev
# App runs at http://localhost:3000
```

### 6. Access the Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **Health Check:** http://localhost:5000/health

## Dependency Details

### Backend Dependencies

```json
{
  "bcryptjs": "^2.4.3",           // Password hashing
  "cors": "^2.8.5",               // CORS middleware
  "dotenv": "^16.3.1",            // Environment variables
  "express": "^4.18.2",           // Web framework
  "express-rate-limit": "^7.1.5", // Rate limiting
  "helmet": "^7.1.0",             // Security headers
  "jsonwebtoken": "^9.0.2",       // JWT authentication
  "multer": "^1.4.5-lts.1",       // File upload
  "@google/generative-ai": "^0.20.0", // Gemini AI
  "openai": "^4.20.1",            // OpenAI API
  "pdf-parse": "^1.1.1",          // PDF parsing
  "pg": "^8.11.3",                // PostgreSQL client
  "uuid": "^9.0.1",               // UUID generation
  "winston": "^3.11.0"            // Logging
}
```

**Dev Dependencies:**
```json
{
  "jest": "^29.7.0",              // Testing framework
  "nodemon": "^3.0.1",            // Auto-restart on changes
  "supertest": "^6.3.3"           // API testing
}
```

### Frontend Dependencies

```json
{
  "next": "14.2.7",               // React framework
  "react": "18.2.0",              // React library
  "react-dom": "18.2.0",          // React DOM
  "tailwindcss": "3.4.10",        // CSS framework
  "postcss": "8.4.38",            // CSS processing
  "autoprefixer": "10.4.20"       // CSS vendor prefixes
}
```

## Available Scripts

### Backend Scripts

```powershell
npm run dev      # Start development server with auto-reload
npm start        # Start production server
npm run migrate  # Run database migrations
npm test         # Run tests
```

### Frontend Scripts

```powershell
npm run dev      # Start development server
npm run build    # Build for production
npm start        # Start production server
npm run lint     # Run ESLint
```

## Troubleshooting

### PostgreSQL Connection Issues

If you get database connection errors:

1. Verify PostgreSQL is running:
   ```powershell
   Get-Service postgresql*
   ```

2. Test connection:
   ```powershell
   psql -U postgres -d apex_prep
   ```

3. Check your DATABASE_URL or PG* environment variables

### Port Already in Use

If port 3000 or 5000 is already in use:

```powershell
# Find process using the port
netstat -ano | findstr :3000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### Node Version Issues

Ensure you're using Node.js v18+:

```powershell
node --version
```

If needed, update Node.js from https://nodejs.org/

### Missing Environment Variables

If you see errors about missing environment variables:

1. Ensure `.env` files exist in both `backend/` and `frontend/`
2. Copy from `.env.example` if they don't exist
3. Fill in all required values (especially API keys)

## API Keys

### OpenAI API Key

1. Sign up at https://platform.openai.com/
2. Navigate to API Keys section
3. Create a new secret key
4. Add to `backend/.env` as `OPENAI_API_KEY`

### Google Gemini API Key

1. Visit https://makersuite.google.com/app/apikey
2. Create a new API key
3. Add to `backend/.env` as `GEMINI_API_KEY`

## Project Structure

```
coaching-app/
├── backend/
│   ├── src/
│   │   ├── server.js        # Main server file
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── db/              # Database setup
│   │   └── utils/           # Utilities
│   ├── package.json
│   └── .env
├── frontend/
│   ├── app/                 # Next.js pages
│   ├── lib/                 # Utilities
│   ├── hooks/               # React hooks
│   ├── package.json
│   └── .env.local
└── db/
    └── migrations/          # SQL migrations
```

## Testing

### Backend Tests

```powershell
cd backend
npm test
```

### API Testing

Use the health endpoint to verify backend is running:

```powershell
curl http://localhost:5000/health
```

Or test in PowerShell:

```powershell
Invoke-WebRequest -Uri http://localhost:5000/health | Select-Object -Expand Content
```

## Production Deployment

For production deployment:

1. Build the frontend:
   ```powershell
   cd frontend
   npm run build
   ```

2. Set environment to production:
   ```env
   NODE_ENV=production
   ```

3. Use a process manager (PM2, systemd, etc.)
4. Set up a reverse proxy (nginx, Apache)
5. Use environment-specific API keys

## Support

For issues or questions:
- Check the main README.md
- Review WARP.md for development guidelines
- Contact the development team

---

**Apex Prep** - AI-Powered Interview & Career Advancement Platform
