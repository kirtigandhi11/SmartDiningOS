# 🌐 Network Access Guide

Access your SmartDiningOS application from other devices on your local network (phones, tablets, other computers).

## 📋 Quick Setup

### Step 1: Start Dev Server with Network Access

Instead of the regular `npm run dev`, use:

```bash
npm run dev:network
```

This starts the server on `0.0.0.0`, making it accessible from your local network.

### Step 2: Find Your Computer's IP Address

#### Windows (PowerShell)
```powershell
Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.InterfaceAlias -notlike "*Loopback*"} | Select-Object IPAddress, InterfaceAlias
```

#### Windows (Command Prompt)
```cmd
ipconfig
```
Look for "IPv4 Address" under your active network adapter.

#### Mac/Linux
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

Or:
```bash
ip addr show | grep "inet " | grep -v 127.0.0.1
```

### Step 3: Access from Other Devices

On your other device (phone, tablet, another computer):
1. Make sure it's connected to the **same Wi-Fi network**
2. Open a web browser
3. Go to: `http://YOUR_IP_ADDRESS:3000`
   - Example: `http://192.168.1.100:3000`

## 🔧 Configuration

### Updated Scripts

Added new script in `package.json`:
- `npm run dev` - Regular dev server (localhost only)
- `npm run dev:network` - Network-accessible dev server

### Environment Variables

If you need to update your `.env` file for network access:

```env
# For local network access (replace with your actual IP)
NEXTAUTH_URL="http://YOUR_IP_ADDRESS:3000"
NEXT_PUBLIC_APP_URL="http://YOUR_IP_ADDRESS:3000"
NEXT_PUBLIC_SOCKET_URL="http://YOUR_IP_ADDRESS:3000"
```

**Note**: For development, you can use both localhost and network IP. NextAuth and other services should work with either.

## 🔒 Security Notes

### Development Only
- ⚠️ This exposes your dev server to your local network
- ✅ Safe on trusted networks (home Wi-Fi, office network)
- ❌ Do NOT use on public networks

### Firewall
- Windows Firewall may ask for permission - allow it
- Make sure port 3000 is not blocked

## 📱 Testing on Mobile Devices

### QR Code Testing
This is perfect for testing QR code scanning features:
1. Start server: `npm run dev:network`
2. Find your IP address
3. Access from phone: `http://YOUR_IP:3000`
4. Test QR code generation and scanning features
5. Test table management from mobile

### Benefits
- ✅ Test responsive design on real devices
- ✅ Test QR code scanning with phone camera
- ✅ Test touch interactions
- ✅ Test mobile ordering flow

## 🛠️ Troubleshooting

### Can't Access from Other Device

1. **Check Firewall**
   - Windows: Allow Node.js through Windows Firewall
   - Make sure port 3000 is open

2. **Verify Same Network**
   - All devices must be on the same Wi-Fi network
   - Check IP addresses are in the same subnet (e.g., 192.168.1.x)

3. **Check Server Started**
   - Look for: `- Local: http://localhost:3000`
   - Should also show: `- Network: http://YOUR_IP:3000`

4. **Try Ping**
   - From other device, ping your computer's IP
   - If ping fails, check network connection

### Connection Refused

1. **Stop and Restart Server**
   ```bash
   # Stop current server (Ctrl+C)
   npm run dev:network
   ```

2. **Check Port 3000**
   - Make sure nothing else is using port 3000
   - Try a different port: `next dev -H 0.0.0.0 -p 3001`

3. **Check IP Address**
   - Your IP may have changed
   - Get current IP again

### Authentication Issues

If NextAuth doesn't work:
1. Update `NEXTAUTH_URL` in `.env` to use your network IP
2. Restart the dev server
3. Clear browser cookies on the device

## 💡 Tips

### Use Both Addresses
- `localhost:3000` - For development on your computer
- `YOUR_IP:3000` - For access from other devices
- Both work simultaneously

### Keep IP Address Handy
- Your IP may change when you reconnect to Wi-Fi
- Use a note or save the command to get it quickly

### Quick IP Lookup Script
Create a simple script to always get your IP:
```powershell
# Windows PowerShell
Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.InterfaceAlias -notlike "*Loopback*"} | Select-Object IPAddress
```

## 🚀 Production Deployment

For production, use a proper hosting service:
- **Vercel** (recommended for Next.js)
- **Netlify**
- **AWS/Google Cloud/Azure**
- **Digital Ocean**

Production URLs will be automatically accessible from any device on the internet.

