# Apex Prep - Full Application Launcher
# This script starts both backend and frontend servers in separate windows

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Starting Apex Prep Application" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$currentPath = Get-Location

# Start Backend in new window
Write-Host "Starting Backend Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-ExecutionPolicy Bypass -NoExit -Command `"Set-Location '$currentPath\backend'; Write-Host 'Backend Server Starting...' -ForegroundColor Green; npm run dev`""

# Wait a bit for backend to initialize
Start-Sleep -Seconds 2

# Start Frontend in new window
Write-Host "Starting Frontend Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-ExecutionPolicy Bypass -NoExit -Command `"Set-Location '$currentPath\frontend'; Write-Host 'Frontend Server Starting...' -ForegroundColor Green; npm run dev`""

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Application Started!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend:  http://localhost:5000" -ForegroundColor Gray
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Gray
Write-Host ""
Write-Host "Two PowerShell windows have opened for backend and frontend." -ForegroundColor Yellow
Write-Host "Close those windows to stop the servers." -ForegroundColor Yellow
Write-Host ""
Write-Host "Press any key to exit this window..." -ForegroundColor Cyan
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
