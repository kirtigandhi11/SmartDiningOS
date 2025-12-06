# Quick Fix for "Failed to fetch" Error

Write-Host "`n🔧 Fixing 'Failed to fetch' Error`n" -ForegroundColor Yellow

# Step 1: Check if dev server is running
Write-Host "Step 1: Checking dev server status..." -ForegroundColor Cyan
$nodeProcesses = Get-Process -Name node -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    Write-Host "  ✓ Node processes found: $($nodeProcesses.Count)" -ForegroundColor Green
    Write-Host "  ⚠️  Dev server may need restart to pick up new routes" -ForegroundColor Yellow
} else {
    Write-Host "  ✗ No Node processes found - dev server is not running" -ForegroundColor Red
    Write-Host "`n  Please start the dev server:" -ForegroundColor Yellow
    Write-Host "    npm run dev" -ForegroundColor White
    exit 1
}

# Step 2: Clear build cache
Write-Host "`nStep 2: Clearing build cache..." -ForegroundColor Cyan
if (Test-Path ".next") {
    try {
        Remove-Item -Path ".next" -Recurse -Force -ErrorAction Stop
        Write-Host "  ✓ Build cache cleared" -ForegroundColor Green
    } catch {
        Write-Host "  ⚠️  Could not clear cache (may be locked)" -ForegroundColor Yellow
    }
} else {
    Write-Host "  ✓ No cache to clear" -ForegroundColor Green
}

Write-Host "`n✅ Fix applied!`n" -ForegroundColor Green
Write-Host "📋 Next Steps:" -ForegroundColor Yellow
Write-Host "  1. Stop the dev server (Ctrl+C)" -ForegroundColor White
Write-Host "  2. Restart: npm run dev" -ForegroundColor White
Write-Host "  3. Wait for 'Ready' message" -ForegroundColor White
Write-Host "  4. Hard refresh browser: Ctrl+Shift+R" -ForegroundColor White
Write-Host "  5. Make sure you're logged in as ADMIN" -ForegroundColor White
Write-Host ""

