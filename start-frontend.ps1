# Quick Start Script for Frontend
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting NextGen Healthcare Frontend" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if backend is running
Write-Host "Checking backend connection..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8080/__quickcheck__" -TimeoutSec 2 -UseBasicParsing
    if ($response.StatusCode -eq 200) {
        Write-Host "✓ Backend is running on http://localhost:8080" -ForegroundColor Green
    }
} catch {
    Write-Host "✗ Backend is NOT running!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please start the backend first:" -ForegroundColor Yellow
    Write-Host "  1. Open a NEW PowerShell window" -ForegroundColor Gray
    Write-Host "  2. Run: cd C:\backend\backend" -ForegroundColor Gray
    Write-Host "  3. Run: mvn spring-boot:run" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Then run this script again." -ForegroundColor Yellow
    Write-Host ""
    $continue = Read-Host "Continue anyway? (y/n)"
    if ($continue -ne 'y') {
        exit
    }
}

Write-Host ""
Write-Host "Starting frontend development server..." -ForegroundColor Yellow
Write-Host "Frontend will open at: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Gray
Write-Host ""

# Start the dev server
npm run dev


