# Fix Next.js Static Assets Issue
# This script fixes the issue where static assets return HTML instead of CSS/JS

Write-Host "`n🔧 Fixing Next.js Static Assets Issue`n" -ForegroundColor Yellow

# Step 1: Stop Node processes (dev server)
Write-Host "Step 1: Stopping Node processes..." -ForegroundColor Cyan
$nodeProcesses = Get-Process -Name node -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    Write-Host "  Found $($nodeProcesses.Count) Node process(es) - stopping..." -ForegroundColor Yellow
    $nodeProcesses | Stop-Process -Force
    Start-Sleep -Seconds 2
    Write-Host "  ✓ Node processes stopped" -ForegroundColor Green
} else {
    Write-Host "  ✓ No Node processes found" -ForegroundColor Green
}

# Step 2: Remove .next directory
Write-Host "`nStep 2: Removing .next build cache..." -ForegroundColor Cyan
$nextPath = ".next"
if (Test-Path $nextPath) {
    try {
        Remove-Item -Path $nextPath -Recurse -Force -ErrorAction Stop
        Write-Host "  ✓ .next directory removed" -ForegroundColor Green
    } catch {
        Write-Host "  ⚠️  Could not remove .next directory (may be locked)" -ForegroundColor Yellow
        Write-Host "  Please close all terminals, IDE windows, and try again" -ForegroundColor Yellow
        Write-Host "  Or restart your computer if the issue persists" -ForegroundColor Yellow
        exit 1
    }
} else {
    Write-Host "  ✓ .next directory not found (already removed)" -ForegroundColor Green
}

# Step 3: Clear node_modules cache (optional but recommended)
Write-Host "`nStep 3: Clearing node_modules cache..." -ForegroundColor Cyan
$cachePath = "node_modules\.cache"
if (Test-Path $cachePath) {
    try {
        Remove-Item -Path $cachePath -Recurse -Force -ErrorAction Stop
        Write-Host "  ✓ Node modules cache cleared" -ForegroundColor Green
    } catch {
        Write-Host "  ⚠️  Could not clear cache (non-critical)" -ForegroundColor Yellow
    }
} else {
    Write-Host "  ✓ No cache found" -ForegroundColor Green
}

Write-Host "`n✅ Build cache cleared successfully!`n" -ForegroundColor Green
Write-Host "📋 Next Steps:" -ForegroundColor Yellow
Write-Host "  1. Start the dev server: npm run dev" -ForegroundColor White
Write-Host "  2. Hard refresh your browser: Ctrl+Shift+R (or Cmd+Shift+R on Mac)" -ForegroundColor White
Write-Host "  3. Clear browser cache if issue persists" -ForegroundColor White
Write-Host ""

