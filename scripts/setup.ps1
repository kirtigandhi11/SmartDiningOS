# SmartDiningOS Development Setup Script (PowerShell)
Write-Host "🚀 Setting up SmartDiningOS for Development..." -ForegroundColor Green
Write-Host ""

# Function to generate random secret
function Generate-Secret {
    param([int]$Length = 32)
    $chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    $random = New-Object System.Random
    $secret = ""
    for ($i = 0; $i -lt $Length; $i++) {
        $secret += $chars[$random.Next(0, $chars.Length)]
    }
    return $secret
}

# Function to get local IP address
function Get-LocalIP {
    $ipAddresses = Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*" }
    if ($ipAddresses) {
        return $ipAddresses[0].IPAddress
    }
    return "localhost"
}

# Check if .env exists
if (-not (Test-Path .env)) {
    Write-Host "📝 Creating .env file from .env.example..." -ForegroundColor Yellow
    Copy-Item .env.example .env
    
    # Generate development secrets
    Write-Host "🔐 Generating development secrets..." -ForegroundColor Cyan
    $nextAuthSecret = Generate-Secret -Length 32
    $encryptionSecret = Generate-Secret -Length 32
    
    # Get local IP for network access
    $localIP = Get-LocalIP
    
    # Update .env with development values
    $envContent = Get-Content .env -Raw
    
    # Replace secrets
    $envContent = $envContent -replace 'your-secret-key-here', $nextAuthSecret
    $envContent = $envContent -replace 'your-32-character-encryption-key-here', $encryptionSecret
    
    # Set development URLs
    $envContent = $envContent -replace 'NEXTAUTH_URL="http://localhost:3000"', "NEXTAUTH_URL=`"http://localhost:3000`""
    $envContent = $envContent -replace 'NEXT_PUBLIC_APP_URL="http://localhost:3000"', "NEXT_PUBLIC_APP_URL=`"http://localhost:3000`""
    $envContent = $envContent -replace 'NEXT_PUBLIC_URL="http://localhost:3000"', "NEXT_PUBLIC_URL=`"http://localhost:3000`""
    $envContent = $envContent -replace 'NEXT_PUBLIC_SOCKET_URL="http://localhost:3000"', "NEXT_PUBLIC_SOCKET_URL=`"http://localhost:3000`""
    
    # Ensure MOCK_SMS is enabled for development
    $envContent = $envContent -replace 'MOCK_SMS="false"', 'MOCK_SMS="true"'
    if ($envContent -notmatch 'MOCK_SMS=') {
        $envContent += "`nMOCK_SMS=`"true`""
    }
    
    # Set NODE_ENV if not set
    if ($envContent -notmatch 'NODE_ENV=') {
        $envContent += "`nNODE_ENV=`"development`""
    }
    
    Set-Content -Path .env -Value $envContent -NoNewline
    
    Write-Host "✅ Generated secrets and configured for development" -ForegroundColor Green
    Write-Host ""
} else {
    Write-Host "⚠️  .env file already exists. Skipping creation." -ForegroundColor Yellow
    Write-Host "   If you want to regenerate, delete .env and run this script again." -ForegroundColor Gray
    Write-Host ""
}

# Check Node.js version
Write-Host "🔍 Checking Node.js version..." -ForegroundColor Cyan
$nodeVersion = node --version
Write-Host "   Node.js: $nodeVersion" -ForegroundColor Gray
$majorVersion = [int]($nodeVersion -replace 'v(\d+)\..*', '$1')
if ($majorVersion -lt 18) {
    Write-Host "⚠️  Warning: Node.js 18+ is recommended. Current version: $nodeVersion" -ForegroundColor Yellow
}

# Install dependencies
Write-Host ""
Write-Host "📦 Installing dependencies..." -ForegroundColor Cyan
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

# Generate Prisma client
Write-Host ""
Write-Host "🔧 Generating Prisma client..." -ForegroundColor Cyan
npm run db:generate
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to generate Prisma client" -ForegroundColor Red
    exit 1
}

# Vercel Connection (Optional)
Write-Host ""
Write-Host "🔗 Connecting to Vercel..." -ForegroundColor Cyan
Write-Host "   Checking if Vercel CLI is installed..." -ForegroundColor Gray

# Check if Vercel CLI is installed
$vercelInstalled = $false
try {
    $vercelVersion = vercel --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        $vercelInstalled = $true
        Write-Host "   ✅ Vercel CLI found: $vercelVersion" -ForegroundColor Green
    }
} catch {
    $vercelInstalled = $false
}

if (-not $vercelInstalled) {
    Write-Host "   📦 Installing Vercel CLI..." -ForegroundColor Yellow
    npm install -g vercel
    if ($LASTEXITCODE -ne 0) {
        Write-Host "   ⚠️  Failed to install Vercel CLI. Skipping Vercel connection." -ForegroundColor Yellow
        Write-Host "   💡 You can install it manually: npm install -g vercel" -ForegroundColor Gray
    } else {
        Write-Host "   ✅ Vercel CLI installed successfully" -ForegroundColor Green
        $vercelInstalled = $true
    }
}

if ($vercelInstalled) {
    # Check if already linked
    if (Test-Path .vercel) {
        Write-Host "   ℹ️  Project already linked to Vercel" -ForegroundColor Cyan
    } else {
        Write-Host "   🔐 Logging in to Vercel..." -ForegroundColor Yellow
        Write-Host "   (This will open your browser for authentication)" -ForegroundColor Gray
        vercel login
        if ($LASTEXITCODE -eq 0) {
            Write-Host "   🔗 Linking project to Vercel..." -ForegroundColor Yellow
            Write-Host "   Project ID: prj_W1LXrkn8rBfGUdRg5tXUEAg3lSCz" -ForegroundColor Gray
            vercel link --project prj_W1LXrkn8rBfGUdRg5tXUEAg3lSCz --yes
            if ($LASTEXITCODE -eq 0) {
                Write-Host "   ✅ Successfully linked to Vercel project" -ForegroundColor Green
            } else {
                Write-Host "   ⚠️  Failed to link project. You can link manually later." -ForegroundColor Yellow
                Write-Host "   💡 Run: vercel link --project prj_W1LXrkn8rBfGUdRg5tXUEAg3lSCz" -ForegroundColor Gray
            }
        } else {
            Write-Host "   ⚠️  Vercel login failed. Skipping project linking." -ForegroundColor Yellow
        }
    }
}

# Display setup summary
Write-Host ""
Write-Host "✅ Development setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Configuration Summary:" -ForegroundColor Cyan
Write-Host "   • Environment: Development" -ForegroundColor Gray
Write-Host "   • Mock SMS: Enabled (MOCK_SMS=true)" -ForegroundColor Gray
Write-Host "   • WebSocket: Enabled" -ForegroundColor Gray
if ($localIP -ne "localhost") {
    Write-Host "   • Local IP: $localIP" -ForegroundColor Gray
    Write-Host "   • Network URL: http://$localIP`:3000" -ForegroundColor Gray
}
Write-Host ""
Write-Host "🚀 Next Steps:" -ForegroundColor Yellow
Write-Host "1. Update .env with your DATABASE_URL:" -ForegroundColor White
Write-Host "   DATABASE_URL=`"postgresql://user:password@localhost:5432/smartdiningos?schema=public`"" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Set up your database:" -ForegroundColor White
Write-Host "   npm run db:migrate" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Start development server:" -ForegroundColor White
Write-Host "   npm run dev          # Localhost only" -ForegroundColor Gray
Write-Host "   npm run dev:network  # Accessible from network" -ForegroundColor Gray
Write-Host ""
Write-Host "4. Access the application:" -ForegroundColor White
Write-Host "   http://localhost:3000" -ForegroundColor Gray
if ($localIP -ne "localhost") {
    Write-Host "   http://$localIP`:3000 (from other devices)" -ForegroundColor Gray
}
Write-Host ""
Write-Host "💡 Tip: For network access, update NEXTAUTH_URL and NEXT_PUBLIC_* URLs in .env" -ForegroundColor Cyan
Write-Host "   with your IP address (http://$localIP`:3000) if needed." -ForegroundColor Gray
Write-Host ""

