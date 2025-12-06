# Fix Corrupted Prisma Client
# This script fixes the corrupted Prisma client by stopping processes and regenerating

Write-Host ""
Write-Host "Fixing Corrupted Prisma Client" -ForegroundColor Yellow
Write-Host ""

# Step 1: Stop Node processes (dev server, Prisma Studio, etc.)
Write-Host "Step 1: Stopping Node processes..." -ForegroundColor Cyan
$nodeProcesses = Get-Process -Name node -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    Write-Host "  Found $($nodeProcesses.Count) Node process(es) - stopping..." -ForegroundColor Yellow
    $nodeProcesses | Stop-Process -Force
    Start-Sleep -Seconds 2
    Write-Host "  Node processes stopped" -ForegroundColor Green
} else {
    Write-Host "  No Node processes found" -ForegroundColor Green
}

# Step 2: Remove corrupted Prisma client
Write-Host ""
Write-Host "Step 2: Removing corrupted Prisma client..." -ForegroundColor Cyan
$prismaPath = "node_modules\.prisma"
if (Test-Path $prismaPath) {
    try {
        Remove-Item -Path $prismaPath -Recurse -Force -ErrorAction Stop
        Write-Host "  Prisma client removed" -ForegroundColor Green
    } catch {
        Write-Host "  Could not remove Prisma client (may be locked)" -ForegroundColor Yellow
        Write-Host "  Please close all terminals, IDE windows, and try again" -ForegroundColor Yellow
        Write-Host "  Or restart your computer if the issue persists" -ForegroundColor Yellow
    }
} else {
    Write-Host "  Prisma client folder not found (already removed)" -ForegroundColor Green
}

# Step 3: Regenerate Prisma Client
Write-Host ""
Write-Host "Step 3: Regenerating Prisma Client..." -ForegroundColor Cyan
try {
    npx prisma generate
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  Prisma client regenerated successfully" -ForegroundColor Green
    } else {
        throw "Prisma generate failed with exit code $LASTEXITCODE"
    }
} catch {
    Write-Host "  Failed to regenerate Prisma client" -ForegroundColor Red
    Write-Host "  Error: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "  Try:" -ForegroundColor Yellow
    Write-Host "    1. Close all terminals and IDE windows" -ForegroundColor White
    Write-Host "    2. Wait 10 seconds" -ForegroundColor White
    Write-Host "    3. Run this script again" -ForegroundColor White
    exit 1
}

Write-Host ""
Write-Host "Prisma client fixed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Next Step:" -ForegroundColor Yellow
Write-Host "  Start the dev server: npm run dev" -ForegroundColor White
Write-Host ""
