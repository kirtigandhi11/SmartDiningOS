# Fix Static Assets MIME Type Error

## Problem
You're seeing errors like:
- `Refused to apply style from '...layout.css' because its MIME type ('text/html') is not a supported stylesheet MIME type`
- `Failed to load resource: the server responded with a status of 404 (Not Found)`
- Static assets (CSS/JS) are returning HTML (404 page) instead of the actual files

## Solution

### Step 1: Stop the Dev Server
Press `Ctrl+C` in the terminal where `npm run dev` is running.

### Step 2: Clear Build Cache
Run this command:
```powershell
npm run clean
```

Or manually:
```powershell
Remove-Item -Recurse -Force .next
```

### Step 3: Restart Dev Server
```powershell
npm run dev
```

### Step 4: Hard Refresh Browser
- **Windows/Linux**: `Ctrl + Shift + R`
- **Mac**: `Cmd + Shift + R`

Or:
1. Open DevTools (F12)
2. Right-click the refresh button
3. Select "Empty Cache and Hard Reload"

### Step 5: Clear Browser Cache (If Still Not Working)
1. Open DevTools (F12)
2. Go to **Application** tab (Chrome) or **Storage** tab (Firefox)
3. Click **Clear storage** or **Clear site data**
4. Check all boxes and click **Clear site data**

## Alternative: Use Incognito/Private Window
Open a new incognito/private window and navigate to `http://localhost:3000`

## Why This Happens
- Next.js build cache (`.next` folder) gets corrupted
- Dev server serves 404 HTML pages instead of static assets
- Browser caches the wrong MIME types

## Prevention
- Run `npm run clean` after major changes
- Restart dev server if you see static asset errors
- Clear browser cache periodically during development

