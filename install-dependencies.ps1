# Apex Prep - Quick Dependency Installer
# This script installs all project dependencies for both backend and frontend

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Apex Prep - Dependency Installer" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "Checking prerequisites..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "[OK] Node.js $nodeVersion detected" -ForegroundColor Green
} catch {
    Write-Host "[X] Node.js is not installed!" -ForegroundColor Red
    Write-Host "  Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Check if npm is available
try {
    $npmVersion = npm --version
    Write-Host "[OK] npm $npmVersion detected" -ForegroundColor Green
} catch {
    Write-Host "[X] npm is not available!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Installing dependencies..." -ForegroundColor Cyan
Write-Host ""

# Install backend dependencies
Write-Host "[1/2] Installing backend dependencies..." -ForegroundColor Yellow
Push-Location backend
try {
    npm install
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] Backend dependencies installed successfully" -ForegroundColor Green
    } else {
        throw "npm install failed for backend"
    }
} catch {
    Write-Host "[X] Failed to install backend dependencies" -ForegroundColor Red
    Pop-Location
    exit 1
}
Pop-Location

Write-Host ""

# Install frontend dependencies
Write-Host "[2/2] Installing frontend dependencies..." -ForegroundColor Yellow
Push-Location frontend
try {
    npm install
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] Frontend dependencies installed successfully" -ForegroundColor Green
    } else {
        throw "npm install failed for frontend"
    }
} catch {
    Write-Host "[X] Failed to install frontend dependencies" -ForegroundColor Red
    Pop-Location
    exit 1
}
Pop-Location

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Installation Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Set up your database (PostgreSQL)" -ForegroundColor Gray
Write-Host "2. Configure environment variables (.env files)" -ForegroundColor Gray
Write-Host "3. Run database migrations: cd backend; npm run migrate" -ForegroundColor Gray
Write-Host "4. Start backend: cd backend; npm run dev" -ForegroundColor Gray
Write-Host "5. Start frontend: cd frontend; npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "For detailed instructions, see SETUP.md" -ForegroundColor Cyan
