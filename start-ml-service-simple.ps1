# Start ML Service Script
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "🚀 Starting ML Service with EfficientNetB Model" -ForegroundColor Green
Write-Host "=" * 70 -ForegroundColor Cyan

# Change to ml-service directory
Set-Location -Path "d:\MINI_FULL\ml-service"

# Check if venv exists
if (Test-Path "venv\Scripts\python.exe") {
    Write-Host "✅ Using virtual environment" -ForegroundColor Green
    $pythonCmd = ".\venv\Scripts\python.exe"
} else {
    Write-Host "⚠️  Using system Python" -ForegroundColor Yellow
    $pythonCmd = "python"
}

# Start the service
Write-Host "`n🔄 Starting Flask service on http://127.0.0.1:5001..." -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop the service`n" -ForegroundColor Yellow

& $pythonCmd app_simple.py
