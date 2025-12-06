# Quick IP Address Lookup Script for Network Access
# Usage: .\get-ip.ps1

Write-Host "`n🌐 Finding Your Local IP Address...`n" -ForegroundColor Cyan

$ipAddress = Get-NetIPAddress -AddressFamily IPv4 | 
    Where-Object {
        $_.InterfaceAlias -notlike "*Loopback*" -and 
        $_.IPAddress -notlike "169.254.*" -and
        $_.IPAddress -notlike "127.0.0.1"
    } | 
    Select-Object -First 1

if ($ipAddress) {
    $ip = $ipAddress.IPAddress
    Write-Host "✅ Your Local IP Address: " -NoNewline -ForegroundColor Green
    Write-Host "$ip" -ForegroundColor Yellow -BackgroundColor DarkBlue
    Write-Host "`n📱 Access from other devices:" -ForegroundColor Cyan
    Write-Host "   http://$ip:3000`n" -ForegroundColor White
    Write-Host "💡 Make sure to run: " -NoNewline -ForegroundColor Gray
    Write-Host "npm run dev:network" -ForegroundColor Green
    Write-Host ""
} else {
    Write-Host "❌ Could not find IP address. Make sure you're connected to a network." -ForegroundColor Red
}

