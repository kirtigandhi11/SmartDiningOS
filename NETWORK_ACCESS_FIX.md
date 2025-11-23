# 🔧 Network Access - Correct Addresses

## ⚠️ Important: `0.0.0.0` is NOT a Browser Address

**`0.0.0.0`** is a **server binding address**, not an address you can use in your browser.

## ✅ Correct Addresses to Use

### From the Same Computer (Development Machine)
```
http://localhost:3000
```
- Works when accessing from the same computer running the server
- Use this for regular development

### From Other Devices on Your Network
```
http://YOUR_LOCAL_IP:3000
```
- Replace `YOUR_LOCAL_IP` with your actual IP address
- Example: `http://192.168.1.4:3000`

## 🔍 How to Find Your IP Address

### Quick Method (PowerShell)
```powershell
.\get-ip.ps1
```

### Manual Method (PowerShell)
```powershell
Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.InterfaceAlias -notlike "*Loopback*"} | Select-Object IPAddress
```

### Windows Command Prompt
```cmd
ipconfig
```
Look for "IPv4 Address" under your active network adapter.

## 📋 Step-by-Step Guide

### Step 1: Start Server with Network Access
```bash
npm run dev:network
```

When it starts, you'll see:
```
- Local:        http://localhost:3000
- Network:      http://YOUR_IP:3000
```

### Step 2: Choose the Right Address

**From the SAME computer:**
- Open browser: `http://localhost:3000`

**From OTHER devices (phone, tablet, another computer):**
- Make sure device is on the same Wi-Fi network
- Open browser: `http://YOUR_IP:3000`
- Example: `http://192.168.1.4:3000`

## 🎯 Common Mistakes

### ❌ Wrong
- `http://0.0.0.0:3000` - This won't work!
- `http://127.0.0.1:3000` - Only works on same computer
- Using IP from different network

### ✅ Correct
- `http://localhost:3000` - Same computer
- `http://192.168.1.4:3000` - Other devices (use your actual IP)

## 🔄 What Does `0.0.0.0` Mean?

When you run `npm run dev:network`, Next.js binds to `0.0.0.0`:
- This means "listen on all network interfaces"
- It makes the server accessible from your local network
- But you still need to use the actual IP address to access it

**Think of it like this:**
- `0.0.0.0` = "I'm listening everywhere on this computer"
- `192.168.1.4` = "This is how others can reach me"

## 📱 Testing QR Codes on Mobile

1. Start server: `npm run dev:network`
2. Get your IP: `.\get-ip.ps1` (e.g., `192.168.1.4`)
3. On your phone (same Wi-Fi):
   - Open browser
   - Go to: `http://192.168.1.4:3000`
4. Test QR code scanning features

## 🛠️ Troubleshooting

### "This site can't be reached"
- ✅ Make sure server is running (`npm run dev:network`)
- ✅ Check you're using the correct IP (not `0.0.0.0`)
- ✅ Verify devices are on same Wi-Fi network
- ✅ Check Windows Firewall allows Node.js

### Can't Access from Phone
1. Verify same Wi-Fi network
2. Check IP address hasn't changed
3. Try `http://localhost:3000` on computer first
4. Make sure firewall isn't blocking port 3000

### IP Address Changed
- Your IP may change when reconnecting to Wi-Fi
- Just run `.\get-ip.ps1` again to get new IP
- Update the address you're using

## 💡 Quick Reference

| Access From | Use This Address |
|-------------|------------------|
| Same Computer | `http://localhost:3000` |
| Phone/Tablet | `http://YOUR_IP:3000` |
| Other Computer | `http://YOUR_IP:3000` |

**Remember:** Replace `YOUR_IP` with your actual local IP address!

