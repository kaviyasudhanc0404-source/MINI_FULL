# Start All Services for CareAI with Skin Prediction

$ErrorActionPreference = "Continue"

Write-Host "=" -ForegroundColor Cyan
Write-Host "🚀 Starting CareAI Application with ML Service" -ForegroundColor Cyan
Write-Host "=" -ForegroundColor Cyan
Write-Host ""

# Function to start a service in a new window
function Start-ServiceWindow {
    param (
        [string]$Title,
        [string]$Command,
        [string]$Path
    )
    
    Write-Host "Starting $Title..." -ForegroundColor Yellow
    
    $scriptBlock = @"
Set-Location '$Path'
`$Host.UI.RawUI.WindowTitle = '$Title'
Write-Host '🚀 $Title' -ForegroundColor Cyan
Write-Host '================================' -ForegroundColor Cyan
Write-Host ''
$Command
"@
    
    Start-Process powershell -ArgumentList "-NoExit", "-Command", $scriptBlock
    Start-Sleep -Seconds 2
}

# Get the base path
$basePath = $PSScriptRoot

# 1. Start ML Service
$mlServicePath = Join-Path $basePath "ml-service"
if (Test-Path $mlServicePath) {
    Start-ServiceWindow -Title "ML Service (Port 5000)" -Command "python app.py" -Path $mlServicePath
    Write-Host "✅ ML Service started on http://localhost:5000" -ForegroundColor Green
} else {
    Write-Host "⚠️  ML Service directory not found. Skipping..." -ForegroundColor Yellow
}

Start-Sleep -Seconds 3

# 2. Start Backend Server
$backendPath = Join-Path $basePath "CARE_AI\server"
if (Test-Path $backendPath) {
    Start-ServiceWindow -Title "Backend Server (Port 5082)" -Command "npm run dev" -Path $backendPath
    Write-Host "✅ Backend Server started on http://localhost:5082" -ForegroundColor Green
} else {
    Write-Host "⚠️  Backend directory not found. Skipping..." -ForegroundColor Yellow
}

Start-Sleep -Seconds 5

# 3. Start Frontend
$frontendPath = Join-Path $basePath "CARE_AI"
if (Test-Path $frontendPath) {
    Start-ServiceWindow -Title "Frontend (Port 8081)" -Command "npm run dev" -Path $frontendPath
    Write-Host "✅ Frontend started on http://localhost:8081" -ForegroundColor Green
} else {
    Write-Host "⚠️  Frontend directory not found. Skipping..." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=" -ForegroundColor Cyan
Write-Host "✅ All services started!" -ForegroundColor Green
Write-Host "=" -ForegroundColor Cyan
Write-Host ""
Write-Host "📌 Service URLs:" -ForegroundColor Cyan
Write-Host "  • ML Service:  http://localhost:5000" -ForegroundColor White
Write-Host "  • Backend:     http://localhost:5082" -ForegroundColor White
Write-Host "  • Frontend:    http://localhost:8081" -ForegroundColor White
Write-Host ""
Write-Host "💡 Tip: Keep all terminal windows open while using the application" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press any key to close this window..." -ForegroundColor Gray
Read-Host
