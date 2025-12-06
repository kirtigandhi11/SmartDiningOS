# Development Features Quick Reference

## ✅ Enabled Development Features

### 1. 🔐 Auto-Generated Secrets
**Status:** ✅ Configured  
**Location:** `scripts/setup.ps1`

The setup script automatically generates:
- `NEXTAUTH_SECRET` - 32-character random string
- `ENCRYPTION_SECRET` - 32-character random string

**Verify:**
```bash
# Check .env file
cat .env | grep SECRET
```

**Manual Setup:**
If secrets weren't auto-generated, run:
```bash
npm run dev:setup
```

---

### 2. 📱 Mock SMS (No API Keys Needed)
**Status:** ✅ Enabled by default  
**Environment Variable:** `MOCK_SMS="true"`

**What it does:**
- Logs OTP codes to console instead of sending real SMS
- No Twilio/TextBee API keys required
- Perfect for development and testing

**Verify:**
```bash
# Check .env
echo $MOCK_SMS  # Should output: true

# Or in PowerShell
Get-Content .env | Select-String "MOCK_SMS"
```

**How it works:**
- OTP codes appear in server console when requested
- Look for: `📱 [MOCK SMS] OTP for {email}: {code}`

**Test:**
1. Request OTP login
2. Check server terminal for OTP code
3. Use code to login

**Disable (use real SMS):**
```env
MOCK_SMS="false"
# Then add your Twilio or TextBee API keys
```

---

### 3. 🌐 Network Access Support
**Status:** ✅ Configured  
**Script:** `npm run dev:network`

**What it does:**
- Allows access from other devices on your network
- Server binds to `0.0.0.0` instead of `localhost`
- Accessible via your local IP address

**Setup:**
1. Find your IP:
   ```powershell
   ipconfig  # Windows
   ifconfig  # Mac/Linux
   ```

2. Update `.env`:
   ```env
   NEXTAUTH_URL="http://192.168.1.100:3000"
   NEXT_PUBLIC_APP_URL="http://192.168.1.100:3000"
   NEXT_PUBLIC_URL="http://192.168.1.100:3000"
   NEXT_PUBLIC_SOCKET_URL="http://192.168.1.100:3000"
   ```

3. Start server:
   ```bash
   npm run dev:network
   ```

4. Access from other devices:
   ```
   http://YOUR_IP:3000
   ```

**Verify:**
- Server shows: `Ready on http://0.0.0.0:3000`
- Can access from phone/tablet on same network

**Troubleshooting:**
- Firewall blocking? Allow port 3000
- Can't connect? Check IP address is correct
- See [NETWORK_SETUP.md](./NETWORK_SETUP.md) for details

---

### 4. 🔄 Hot Reload
**Status:** ✅ Enabled by default  
**Framework:** Next.js Fast Refresh

**What it does:**
- Automatically refreshes browser when code changes
- Preserves component state during updates
- Instant feedback during development

**Verify:**
1. Start dev server: `npm run dev`
2. Make a change to any component
3. Browser should auto-refresh

**Features:**
- ✅ Fast Refresh (preserves state)
- ✅ Error overlay (shows errors in browser)
- ✅ Source maps (debug original code)

**Disable:**
Not recommended, but you can disable Fast Refresh in `next.config.js`:
```js
reactStrictMode: false
```

---

### 5. 🔌 WebSocket Enabled
**Status:** ✅ Enabled by default  
**Environment Variable:** `NEXT_PUBLIC_ENABLE_WEBSOCKET="true"`

**What it does:**
- Real-time order updates
- Live menu changes
- Cart synchronization
- Kitchen order notifications
- Staff notifications

**Verify:**
```bash
# Check .env
echo $NEXT_PUBLIC_ENABLE_WEBSOCKET  # Should output: true

# Check browser console
# Should see: "Socket connected" or similar
```

**Test Real-Time Features:**
1. Open app in two browser windows
2. Create order in one window
3. Should see update in other window instantly

**Features Enabled:**
- ✅ Order status updates
- ✅ Menu item availability
- ✅ Cart synchronization
- ✅ Kitchen station assignments
- ✅ Staff notifications

**Disable:**
```env
NEXT_PUBLIC_ENABLE_WEBSOCKET="false"
```

**Troubleshooting:**
- Not connecting? Check `NEXT_PUBLIC_SOCKET_URL` matches server URL
- Connection errors? Check server logs for Socket.io initialization

---

## 🚀 Quick Start Checklist

```bash
# 1. Run setup (generates secrets, configures env)
npm run dev:setup

# 2. Update database URL in .env
# DATABASE_URL="postgresql://user:pass@localhost:5432/smartdiningos"

# 3. Set up database
npm run db:migrate

# 4. Start development server
npm run dev          # Localhost only
npm run dev:network  # Network access
```

## 📋 Feature Status Check

Run this to verify all features:

```powershell
# PowerShell verification script
Write-Host "Checking Development Features..." -ForegroundColor Cyan

# Check NODE_ENV
$nodeEnv = (Get-Content .env | Select-String "NODE_ENV").ToString()
Write-Host "NODE_ENV: $nodeEnv" -ForegroundColor $(if ($nodeEnv -match "development") { "Green" } else { "Yellow" })

# Check MOCK_SMS
$mockSms = (Get-Content .env | Select-String "MOCK_SMS").ToString()
Write-Host "MOCK_SMS: $mockSms" -ForegroundColor $(if ($mockSms -match "true") { "Green" } else { "Yellow" })

# Check WebSocket
$ws = (Get-Content .env | Select-String "NEXT_PUBLIC_ENABLE_WEBSOCKET").ToString()
Write-Host "WebSocket: $ws" -ForegroundColor $(if ($ws -match "true") { "Green" } else { "Yellow" })

# Check secrets
$secrets = Get-Content .env | Select-String "SECRET"
$hasSecrets = $secrets | Where-Object { $_ -notmatch "your-.*-here" }
Write-Host "Secrets Generated: $(if ($hasSecrets) { "Yes" } else { "No - Run npm run dev:setup" })" -ForegroundColor $(if ($hasSecrets) { "Green" } else { "Yellow" })
```

## 🎯 Development Mode Indicators

When everything is configured correctly, you should see:

1. **Server Startup:**
   ```
   ✓ Ready in 2.5s
   ○ Compiling / ...
   ```

2. **Console Logs:**
   - `[MOCK SMS]` messages for OTP codes
   - `Socket.io` connection messages
   - Detailed error messages (not production-safe)

3. **Browser:**
   - Fast Refresh indicator
   - Error overlay on errors
   - WebSocket connection status

4. **Network:**
   - Accessible via `http://localhost:3000`
   - Accessible via `http://YOUR_IP:3000` (if configured)

## 🔧 Troubleshooting

| Feature | Issue | Solution |
|---------|-------|----------|
| Mock SMS | OTP not appearing | Check `MOCK_SMS="true"` in .env |
| WebSocket | Not connecting | Verify `NEXT_PUBLIC_ENABLE_WEBSOCKET="true"` |
| Hot Reload | Not refreshing | Restart dev server |
| Network Access | Can't connect | Check firewall, verify IP in .env |
| Secrets | Using defaults | Run `npm run dev:setup` |

## 📚 Related Documentation

- [Development Setup Guide](./DEVELOPMENT_SETUP.md)
- [Network Setup Guide](./NETWORK_SETUP.md)
- [API Keys Setup](./API_KEYS_SETUP.md)

