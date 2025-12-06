# SmartDiningOS Vercel Deployment Script (PowerShell)
param(
    [Parameter(Mandatory=$false)]
    [ValidateSet("preview", "production", "prod")]
    [string]$Environment = "preview",
    
    [Parameter(Mandatory=$false)]
    [switch]$SkipBuild,
    
    [Parameter(Mandatory=$false)]
    [switch]$SkipLint
)

Write-Host "🚀 SmartDiningOS Deployment Script" -ForegroundColor Green
Write-Host ""

# Determine deployment type
$isProduction = $Environment -eq "production" -or $Environment -eq "prod"
$deploymentType = if ($isProduction) { "Production" } else { "Preview" }

Write-Host "📦 Deployment Type: $deploymentType" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "🔍 Checking prerequisites..." -ForegroundColor Cyan
try {
    $nodeVersion = node --version
    Write-Host "   ✅ Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Node.js is not installed. Please install Node.js 18+ first." -ForegroundColor Red
    exit 1
}

# Check if Vercel CLI is installed
$vercelInstalled = $false
try {
    $vercelVersion = vercel --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        $vercelInstalled = $true
        Write-Host "   ✅ Vercel CLI: $vercelVersion" -ForegroundColor Green
    }
} catch {
    $vercelInstalled = $false
}

if (-not $vercelInstalled) {
    Write-Host "   ⚠️  Vercel CLI not found. Installing..." -ForegroundColor Yellow
    npm install -g vercel
    if ($LASTEXITCODE -ne 0) {
        Write-Host "   ❌ Failed to install Vercel CLI" -ForegroundColor Red
        exit 1
    }
    Write-Host "   ✅ Vercel CLI installed successfully" -ForegroundColor Green
}

# Check if project is linked to Vercel
if (-not (Test-Path .vercel)) {
    Write-Host ""
    Write-Host "🔗 Project not linked to Vercel. Linking now..." -ForegroundColor Yellow
    Write-Host "   Project ID: prj_W1LXrkn8rBfGUdRg5tXUEAg3lSCz" -ForegroundColor Gray
    
    # Check if user is logged in
    vercel whoami 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "   🔐 Please log in to Vercel..." -ForegroundColor Yellow
        vercel login
        if ($LASTEXITCODE -ne 0) {
            Write-Host "   ❌ Vercel login failed" -ForegroundColor Red
            exit 1
        }
    }
    
    vercel link --project prj_W1LXrkn8rBfGUdRg5tXUEAg3lSCz --yes
    if ($LASTEXITCODE -ne 0) {
        Write-Host "   ❌ Failed to link project to Vercel" -ForegroundColor Red
        exit 1
    }
    Write-Host "   ✅ Project linked successfully" -ForegroundColor Green
}

# Check if .env file exists
if (-not (Test-Path .env)) {
    Write-Host ""
    Write-Host "⚠️  Warning: .env file not found" -ForegroundColor Yellow
    Write-Host "   Make sure environment variables are set in Vercel dashboard" -ForegroundColor Gray
    Write-Host "   See docs/setup/DEPLOYMENT.md for details" -ForegroundColor Gray
}

# Run linting (optional)
if (-not $SkipLint) {
    Write-Host ""
    Write-Host "🔍 Running linter..." -ForegroundColor Cyan
    npm run lint
    if ($LASTEXITCODE -ne 0) {
        Write-Host "   ⚠️  Linting found issues. Continuing anyway..." -ForegroundColor Yellow
    } else {
        Write-Host "   ✅ Linting passed" -ForegroundColor Green
    }
}

# Run type checking
Write-Host ""
Write-Host "🔍 Running type check..." -ForegroundColor Cyan
npm run type-check
if ($LASTEXITCODE -ne 0) {
    Write-Host "   ⚠️  Type checking found issues. Continuing anyway..." -ForegroundColor Yellow
} else {
    Write-Host "   ✅ Type checking passed" -ForegroundColor Green
}

# Build project (optional)
if (-not $SkipBuild) {
    Write-Host ""
    Write-Host "🔨 Building project locally (for verification)..." -ForegroundColor Cyan
    npm run build
    if ($LASTEXITCODE -ne 0) {
        Write-Host "   ❌ Build failed. Please fix errors before deploying." -ForegroundColor Red
        exit 1
    }
    Write-Host "   ✅ Build successful" -ForegroundColor Green
}

# Deploy to Vercel
Write-Host ""
Write-Host "🚀 Deploying to Vercel ($deploymentType)..." -ForegroundColor Cyan
Write-Host ""

if ($isProduction) {
    vercel --prod
} else {
    vercel
}

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Deployment successful!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📋 Next Steps:" -ForegroundColor Cyan
    Write-Host "   • Check your deployment at: https://vercel.com/dashboard" -ForegroundColor Gray
    Write-Host "   • Monitor logs: vercel logs" -ForegroundColor Gray
    Write-Host "   • View deployment: vercel inspect" -ForegroundColor Gray
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "❌ Deployment failed" -ForegroundColor Red
    Write-Host "   Check the error messages above for details" -ForegroundColor Gray
    exit 1
}

