# Fix "Failed to fetch" Error

## Problem
You're seeing "Failed to fetch" errors when trying to load data or make API calls.

## Common Causes & Solutions

### 1. Dev Server Not Running
**Symptom**: All API calls fail with "Failed to fetch"

**Solution**:
```powershell
# Check if server is running
Get-Process -Name node

# If not running, start it
npm run dev
```

### 2. Dev Server Needs Restart (After Adding New Routes)
**Symptom**: New API routes return 404 or "Failed to fetch"

**Solution**:
1. Stop the dev server (Ctrl+C)
2. Restart it: `npm run dev`
3. Wait for "Ready" message
4. Refresh browser

### 3. Network/CORS Issues
**Symptom**: Fetch fails with network error

**Solution**:
- Check browser console for CORS errors
- Verify you're accessing `http://localhost:3000` (not `https://`)
- Try incognito/private window

### 4. Authentication Required
**Symptom**: API returns 401 Unauthorized

**Solution**:
- Make sure you're logged in as ADMIN
- Check browser cookies (Application tab → Cookies)
- Try logging out and back in

### 5. API Route Doesn't Exist
**Symptom**: 404 errors for specific endpoints

**Solution**:
- Check if the route file exists in `app/api/`
- Verify the route path matches the fetch URL
- Restart dev server after creating new routes

## Quick Fix Steps

### Step 1: Restart Dev Server
```powershell
# Stop server (Ctrl+C in terminal)
# Then restart:
npm run dev
```

### Step 2: Clear Browser Cache
1. Open DevTools (F12)
2. Right-click refresh button
3. Select "Empty Cache and Hard Reload"

### Step 3: Check Browser Console
1. Open DevTools (F12)
2. Go to Console tab
3. Look for specific error messages
4. Go to Network tab
5. Check which request is failing

### Step 4: Verify API Endpoint
Test the API directly:
```powershell
# Test restaurants API (after logging in)
curl http://localhost:3000/api/restaurants
```

## Debugging Tips

### Check Network Tab
1. Open DevTools (F12)
2. Go to Network tab
3. Look for failed requests (red)
4. Click on failed request
5. Check:
   - Status code (404, 500, etc.)
   - Response body
   - Request headers

### Check Server Logs
Look at the terminal where `npm run dev` is running for:
- Error messages
- Stack traces
- Route not found errors

### Common Error Codes
- **404**: Route doesn't exist or wrong URL
- **401**: Not authenticated (need to login)
- **500**: Server error (check server logs)
- **Network Error**: Server not running or CORS issue

## For Restaurants API Specifically

If you're getting "Failed to fetch" on `/restaurants` page:

1. **Make sure dev server restarted** after creating the route
2. **Check you're logged in** as ADMIN
3. **Verify the route exists**: `app/api/restaurants/route.ts`
4. **Test the endpoint directly**:
   ```powershell
   # After logging in, test in browser console:
   fetch('/api/restaurants').then(r => r.json()).then(console.log)
   ```

## Still Not Working?

1. **Check server is actually running**:
   - Look for "Ready" message in terminal
   - Check `http://localhost:3000` loads

2. **Check for TypeScript errors**:
   ```powershell
   npm run type-check
   ```

3. **Check for build errors**:
   ```powershell
   npm run build
   ```

4. **Clear everything and restart**:
   ```powershell
   npm run clean
   npm run dev
   ```

