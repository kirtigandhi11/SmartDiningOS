Failed to create menu item# Fix Prisma Client and Database Schema
# This script regenerates the Prisma client and applies schema changes

Write-Host "`n🔧 Fixing Prisma Client and Database Schema`n" -ForegroundColor Yellow

# Step 1: Stop any running Node processes (dev server)
Write-Host "Step 1: Checking for running dev server..." -ForegroundColor Cyan
$nodeProcesses = Get-Process -Name node -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    Write-Host "  ⚠️  Found $($nodeProcesses.Count) Node process(es) running" -ForegroundColor Yellow
    Write-Host "  Please stop the dev server manually (Ctrl+C) before continuing" -ForegroundColor Yellow
    Write-Host "  Or press Enter to continue anyway..." -ForegroundColor Yellow
    Read-Host
} else {
    Write-Host "  ✓ No Node processes found" -ForegroundColor Green
}

# Step 2: Regenerate Prisma Client
Write-Host "`nStep 2: Regenerating Prisma Client..." -ForegroundColor Cyan
try {
    npm run db:generate
    Write-Host "  ✓ Prisma client regenerated successfully" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Failed to regenerate Prisma client" -ForegroundColor Red
    Write-Host "  Error: $_" -ForegroundColor Red
    exit 1
}

# Step 3: Push Schema to Database
Write-Host "`nStep 3: Applying schema changes to database..." -ForegroundColor Cyan
try {
    npm run db:push
    Write-Host "  ✓ Schema changes applied successfully" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Failed to apply schema changes" -ForegroundColor Red
    Write-Host "  Error: $_" -ForegroundColor Red
    exit 1
}

Write-Host "`n✅ All steps completed successfully!`n" -ForegroundColor Green
Write-Host "📋 Next Step:" -ForegroundColor Yellow
Write-Host "  Start the dev server: npm run dev`n" -ForegroundColor White

