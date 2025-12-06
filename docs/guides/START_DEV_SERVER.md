# Start Development Server

## Problem
You're seeing `ERR_CONNECTION_REFUSED` which means the Next.js dev server is not running.

## Solution

### Step 1: Start the Dev Server

Open a terminal in the project directory and run:

```powershell
npm run dev
```

You should see output like:
```
▲ Next.js 14.2.33
- Local:        http://localhost:3000
- Ready in 2.3s
```

### Step 2: Wait for "Ready" Message

Don't try to access the site until you see:
- ✅ "Ready" message
- ✅ Local URL shown (http://localhost:3000)

### Step 3: Access the Application

Once ready, open your browser and go to:
```
http://localhost:3000
```

## Common Issues

### Port 3000 Already in Use

If you see "Port 3000 is already in use":

**Option 1: Kill the process using port 3000**
```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID with the number from above)
taskkill /PID <PID> /F
```

**Option 2: Use a different port**
```powershell
npm run dev -- -p 3001
```

Then access: `http://localhost:3001`

### Server Keeps Crashing

If the server crashes immediately:

1. **Check for errors in terminal**
2. **Clear build cache**:
   ```powershell
   npm run clean
   npm run dev
   ```

3. **Check TypeScript errors**:
   ```powershell
   npm run type-check
   ```

### Multiple Node Processes

If you have multiple Node processes:

```powershell
# Stop all Node processes
Get-Process -Name node | Stop-Process -Force

# Then start fresh
npm run dev
```

## Quick Start Checklist

- [ ] Terminal is in project directory (`D:\Project\SmartDiningOS`)
- [ ] Run `npm run dev`
- [ ] Wait for "Ready" message
- [ ] Open `http://localhost:3000` in browser
- [ ] No errors in terminal

## Keep Server Running

- **Don't close the terminal** where `npm run dev` is running
- The server will auto-reload when you make code changes
- Press `Ctrl+C` to stop the server

## Network Access

To access from other devices on your network:

```powershell
npm run dev:network
```

Then access from other devices using your computer's IP address:
```
http://YOUR_IP_ADDRESS:3000
```

