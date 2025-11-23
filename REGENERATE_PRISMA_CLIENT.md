# 🔧 Regenerate Prisma Client - Quick Fix

## Issue
The Prisma client doesn't recognize the `dietaryType` field because it hasn't been regenerated after the schema change.

## Solution

### Step 1: Stop the Dev Server
Press `Ctrl+C` in the terminal where the dev server is running, or close the terminal.

### Step 2: Regenerate Prisma Client
```bash
npm run db:generate
```

### Step 3: Restart Dev Server
```bash
npm run dev
```

## Alternative: If file is locked
If you get a file lock error, try:
1. Close all terminals/IDE windows that might be using the Prisma client
2. Wait a few seconds
3. Run `npm run db:generate` again

The Prisma client will be automatically regenerated when you restart the dev server (due to the `postinstall` script), but it's better to do it explicitly first.

---

**Note:** The database schema is already updated with the `dietaryType` field. We just need to regenerate the Prisma client to match.

