# Start ML Service for Skin Disease Prediction

Write-Host "=" -ForegroundColor Cyan
Write-Host "🚀 Starting ML Skin Disease Prediction Service..." -ForegroundColor Cyan
Write-Host "=" -ForegroundColor Cyan

# Check if Python is installed
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✅ Python found: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Python not found! Please install Python 3.8 or higher." -ForegroundColor Red
    Write-Host "Download from: https://www.python.org/downloads/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# Navigate to ml-service directory
$mlServicePath = Join-Path $PSScriptRoot "ml-service"

if (-not (Test-Path $mlServicePath)) {
    Write-Host "❌ ML service directory not found: $mlServicePath" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Set-Location $mlServicePath

# Check if models directory exists
$modelsPath = Join-Path $mlServicePath "models"
if (-not (Test-Path $modelsPath)) {
    Write-Host "⚠️  Models directory not found. Creating it..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path $modelsPath | Out-Null
}

# Check if model file exists
$modelFile = Join-Path $modelsPath "skin_disease_cnn_model.h5"
if (-not (Test-Path $modelFile)) {
    Write-Host "" -ForegroundColor Yellow
    Write-Host "⚠️  MODEL FILE NOT FOUND!" -ForegroundColor Yellow
    Write-Host "Please copy your model file to:" -ForegroundColor Yellow
    Write-Host "  $modelFile" -ForegroundColor Cyan
    Write-Host "" -ForegroundColor Yellow
    Write-Host "Press any key to continue anyway (service will start but predictions will fail)" -ForegroundColor Yellow
    Read-Host
}

# Check if requirements are installed
Write-Host "" -ForegroundColor Cyan
Write-Host "📦 Checking dependencies..." -ForegroundColor Cyan

$requirementsFile = Join-Path $mlServicePath "requirements.txt"
if (Test-Path $requirementsFile) {
    Write-Host "Installing/updating Python packages..." -ForegroundColor Yellow
    python -m pip install -r requirements.txt
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install dependencies!" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-Host "✅ Dependencies installed" -ForegroundColor Green
} else {
    Write-Host "⚠️  requirements.txt not found" -ForegroundColor Yellow
}

# Start the service
Write-Host "" -ForegroundColor Cyan
Write-Host "🎯 Starting ML Service on http://localhost:5000" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop the service" -ForegroundColor Yellow
Write-Host "" -ForegroundColor Cyan

python app.py
