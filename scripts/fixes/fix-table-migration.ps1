# Fix Table API Error - Migration Script
# This script will help you fix the 500 error on /api/tables

Write-Host "🔧 Fixing Table API Error..." -ForegroundColor Cyan
Write-Host ""

# Step 1: Check if dev server is running
Write-Host "⚠️  IMPORTANT: Make sure your dev server is STOPPED (Ctrl+C)" -ForegroundColor Yellow
Write-Host "   The Prisma client files are locked while the server is running." -ForegroundColor Yellow
Write-Host ""
$continue = Read-Host "Have you stopped the dev server? (y/n)"
if ($continue -ne "y" -and $continue -ne "Y") {
    Write-Host "❌ Please stop the dev server first, then run this script again." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "📦 Step 1: Regenerating Prisma Client..." -ForegroundColor Cyan
npm run db:generate

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to generate Prisma client. Trying to kill any processes using the files..." -ForegroundColor Red
    Write-Host "   Please manually stop the dev server and try again." -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Prisma client regenerated successfully!" -ForegroundColor Green
Write-Host ""

Write-Host "📊 Step 2: Pushing schema changes to database..." -ForegroundColor Cyan
Write-Host "   This will update the database schema to match Prisma schema." -ForegroundColor Gray
npm run db:push

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to push schema. Check the error above." -ForegroundColor Red
    Write-Host "   You may need to run: npm run db:migrate" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Database schema updated successfully!" -ForegroundColor Green
Write-Host ""

Write-Host "🎉 Migration complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Start your dev server: npm run dev" -ForegroundColor White
Write-Host "2. Test the /api/tables endpoint" -ForegroundColor White
Write-Host "3. Try creating a table" -ForegroundColor White
Write-Host ""

