# PowerShell script to run the development server with network access
# This allows the app to be accessed from other devices on your network

Write-Host "Starting SmartDiningOS development server with network access..." -ForegroundColor Cyan
Write-Host ""

# Set environment variable for network access
$env:HOSTNAME = "0.0.0.0"
$env:NODE_ENV = "development"

# Check if .env file exists
if (-not (Test-Path ".env")) {
    Write-Host "⚠️  Warning: .env file not found. Copy env.example to .env and configure it." -ForegroundColor Yellow
    Write-Host ""
}

# Run the server
Write-Host "Server will be accessible at:" -ForegroundColor Green
Write-Host "  - Local: http://localhost:3000" -ForegroundColor Green
Write-Host "  - Network: http://[your-local-ip]:3000" -ForegroundColor Green
Write-Host ""
Write-Host "To find your local IP address, run: ipconfig" -ForegroundColor Cyan
Write-Host ""

node server.js

