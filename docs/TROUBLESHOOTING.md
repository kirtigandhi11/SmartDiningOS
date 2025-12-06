# Troubleshooting Guide

## HTTP Error 431 - Request Header Fields Too Large

### Problem
You're seeing "HTTP ERROR 431" which means the request headers (especially cookies) are too large.

### Common Causes
1. **Redirect Loop Cookies**: Multiple redirects created too many cookies
2. **Large Session Data**: NextAuth session cookies became too large
3. **Browser Cache**: Old corrupted cookies in browser

### Solutions

#### Solution 1: Clear Browser Cookies (Recommended)
1. **Chrome/Edge**:
   - Press `F12` to open DevTools
   - Go to Application tab → Cookies → `http://localhost:3000`
   - Right-click and "Clear all cookies"
   - Or: Settings → Privacy → Clear browsing data → Cookies

2. **Firefox**:
   - Press `F12` to open DevTools
   - Go to Storage tab → Cookies → `http://localhost:3000`
   - Right-click and "Delete All"
   - Or: Settings → Privacy → Clear Data → Cookies

3. **Safari**:
   - Safari → Preferences → Privacy → Manage Website Data
   - Search for "localhost" and remove

#### Solution 2: Use Incognito/Private Window
- Open a new incognito/private window
- Navigate to `http://localhost:3000`
- This starts with a clean cookie state

#### Solution 3: Clear Cookies via API
1. Visit: `http://localhost:3000/api/auth/clear-cookies`
2. Or use curl:
   ```bash
   curl -X POST http://localhost:3000/api/auth/clear-cookies
   ```

#### Solution 4: Restart Development Server
1. Stop the server (Ctrl+C)
2. Clear `.next` folder:
   ```bash
   rm -rf .next  # Linux/Mac
   Remove-Item -Recurse -Force .next  # Windows PowerShell
   ```
3. Restart:
   ```bash
   npm run dev
   ```

### Prevention
- The middleware has been updated to prevent redirect loops
- NextAuth cookies are now optimized with proper expiration
- Cookie sizes are limited

### Still Having Issues?
1. Check browser console for errors
2. Check server logs for detailed error messages
3. Verify `.env` file has correct `NEXTAUTH_SECRET`
4. Try accessing in a different browser

---

## Build Cache Errors

### Problem
You're seeing errors like:
- `Cannot find module './682.js'`
- `Error: Cannot find module` in `.next/server/`
- Build cache corruption

### Common Causes
1. **Stale Build Cache**: `.next` directory has corrupted files
2. **Dependency Updates**: Packages updated but cache not cleared
3. **File System Issues**: Interrupted builds or disk errors

### Solutions

#### Solution 1: Clean Build Cache (Recommended)
```bash
# PowerShell
npm run clean

# Or manually
Remove-Item -Recurse -Force .next
```

```bash
# Bash/Linux/Mac
npm run clean

# Or manually
rm -rf .next
```

#### Solution 2: Full Clean
```bash
# Remove .next and node_modules cache
npm run clean
Remove-Item -Recurse -Force node_modules/.cache  # PowerShell
# or
rm -rf node_modules/.cache  # Bash
```

#### Solution 3: Complete Reset
```bash
# Remove all build artifacts
npm run clean
npm install
npm run dev
```

### Prevention
- Run `npm run clean` after major dependency updates
- Clear cache if you see module resolution errors
- Restart dev server if build seems corrupted

---

## Content Security Policy (CSP) Warnings

### Problem
You're seeing CSP warnings about `eval()` being blocked:
- "Content Security Policy of your site blocks the use of 'eval' in JavaScript"
- This is a **development-only warning** and doesn't break functionality

### Why This Happens
- Next.js Fast Refresh uses `eval()` for hot module replacement
- Browser warns about `eval()` usage for security reasons
- This is **expected behavior** in development

### Solutions

#### Solution 1: Ignore the Warning (Recommended)
- ✅ **Safe to ignore** - it's informational only
- ✅ Fast Refresh works normally
- ✅ No impact on functionality
- ✅ Production builds don't use `eval()`

#### Solution 2: Clear Browser Cache
1. Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
2. Clear browser cache for localhost:3000
3. Restart dev server: `npm run dev`

### Note
- CSP warnings are **harmless** in development
- They don't affect your application's functionality
- Production builds are secure and don't trigger these warnings

---

## Stylesheet Loading Errors

### Problem
Stylesheet fails to load:
- `layout.css?v=...` not loading
- CSS not applying to pages
- Styles missing

### Common Causes
1. **Build Cache Corruption**: Stale `.next` directory
2. **Dev Server Issues**: Server needs restart
3. **Browser Cache**: Old cached files

### Solutions

#### Solution 1: Clean Build Cache
```bash
npm run clean
npm run dev
```

#### Solution 2: Hard Refresh Browser
- `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
- Or clear browser cache for localhost:3000

#### Solution 3: Restart Dev Server
```bash
# Stop server (Ctrl+C)
npm run clean
npm run dev
```

#### Solution 4: Verify globals.css
- Check that `app/globals.css` exists
- Verify it's imported in `app/layout.tsx`
- Ensure Tailwind directives are present

### Prevention
- Run `npm run clean` if styles seem broken
- Restart dev server after CSS changes
- Clear browser cache periodically

---

## Other Common Issues

### Database Connection Errors
- Verify PostgreSQL is running
- Check `DATABASE_URL` in `.env`
- Test connection: `npm run db:studio`

### Authentication Not Working
- Verify `NEXTAUTH_SECRET` is set in `.env`
- Check that user exists in database
- Verify password is hashed with bcrypt

### Build Errors
- Delete `node_modules` and `.next`
- Run `npm install` again
- Check TypeScript errors: `npm run type-check`

