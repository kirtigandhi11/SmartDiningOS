# Network Access Setup Guide

This guide helps you access SmartDiningOS from other devices on your local network.

## Quick Setup

### 1. Find Your IP Address

**Windows:**
```powershell
ipconfig
```
Look for `IPv4 Address` under your active network adapter (usually `192.168.x.x`)

**Mac/Linux:**
```bash
ifconfig
# or
ip addr
```

### 2. Update Environment Variables

Edit your `.env` file and update these variables with your IP address:

```env
# Replace 192.168.1.100 with your actual IP address
NEXTAUTH_URL="http://192.168.1.100:3000"
NEXT_PUBLIC_APP_URL="http://192.168.1.100:3000"
NEXT_PUBLIC_URL="http://192.168.1.100:3000"
NEXT_PUBLIC_SOCKET_URL="http://192.168.1.100:3000"
```

### 3. Start Server on Network

```bash
npm run dev:network
```

### 4. Access from Other Devices

Open `http://YOUR_IP:3000` in any browser on devices connected to the same network.

## Troubleshooting

### Error: "Invalid URL" or "NEXTAUTH_URL mismatch"

**Solution:** Make sure `NEXTAUTH_URL` in your `.env` file matches the URL you're accessing from:
- If accessing via `http://192.168.1.100:3000`, set `NEXTAUTH_URL="http://192.168.1.100:3000"`
- Restart the dev server after changing `.env`

### Error: "Connection refused" or "Can't connect"

**Check:**
1. Is the server running with `npm run dev:network`?
2. Is your firewall blocking port 3000?
3. Are both devices on the same network?
4. Is the IP address correct?

**Windows Firewall Fix:**
```powershell
# Allow port 3000 through firewall
New-NetFirewallRule -DisplayName "Next.js Dev Server" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
```

### Error: Cookies not working / Session issues

**Solution:** 
- Clear browser cookies for the IP address
- Make sure you're using `http://` not `https://` in development
- Try accessing in incognito/private mode first

### Error: WebSocket connection failed

**Solution:**
- Make sure `NEXT_PUBLIC_SOCKET_URL` matches your IP address
- Check that Socket.io is enabled: `NEXT_PUBLIC_ENABLE_WEBSOCKET="true"`

### Still having issues?

1. **Check server logs** - Look for errors in the terminal where `npm run dev:network` is running
2. **Verify IP address** - Make sure you're using the correct IP (not `127.0.0.1` or `localhost`)
3. **Test connectivity** - Try `ping YOUR_IP` from another device
4. **Check port** - Verify nothing else is using port 3000: `netstat -ano | findstr :3000` (Windows)

## Security Notes

⚠️ **Development Only:** Network access is for development/testing only. For production:
- Use HTTPS
- Configure proper domain names
- Set up reverse proxy (nginx/Apache)
- Use environment-specific configurations

## Alternative: Use ngrok for External Access

If you need to access from outside your local network:

```bash
# Install ngrok
npm install -g ngrok

# Start your dev server
npm run dev

# In another terminal, expose port 3000
ngrok http 3000
```

Then update your `.env` with the ngrok URL (e.g., `https://abc123.ngrok.io`).

