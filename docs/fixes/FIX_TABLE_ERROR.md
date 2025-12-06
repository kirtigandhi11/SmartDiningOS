# Fix Table API 500 Error

## Problem
The `/api/tables` endpoint is returning a 500 Internal Server Error because:
1. The database schema doesn't match the updated Prisma schema
2. The Prisma client needs to be regenerated
3. A database migration needs to be run

## Solution

### Quick Fix (PowerShell Script)
Run the automated fix script:
```powershell
.\fix-table-migration.ps1
```

### Manual Steps

#### Step 1: Stop the Development Server
**CRITICAL**: Stop your Next.js dev server (Ctrl+C in the terminal where it's running)
- The Prisma client files are locked while the server is running
- You'll get `EPERM: operation not permitted` if the server is still running

#### Step 2: Regenerate Prisma Client
```bash
npm run db:generate
```

#### Step 3: Run Database Migration
You have two options:

**Option A: Push schema directly (Recommended for quick fix)**
```bash
npm run db:push
```
This will:
- Directly update your database schema
- Faster and simpler
- Good for development

**Option B: Create a migration (For production)**
```bash
npm run db:migrate
```
This will:
- Create a migration file
- Apply the changes to your database
- Update the unique constraint on table numbers
- Better for version control and production

### Step 4: Restart Development Server
```bash
npm run dev
```

## Troubleshooting

### If you get `EPERM: operation not permitted`
1. **Make absolutely sure the dev server is stopped**
   - Check all terminal windows
   - Look for any `next dev` processes
   - On Windows, you can check Task Manager for Node.js processes

2. **Kill any stuck processes** (Windows PowerShell):
   ```powershell
   Get-Process node | Stop-Process -Force
   ```

3. **Wait a few seconds** for file locks to release

4. **Try again**:
   ```bash
   npm run db:generate
   npm run db:push
   ```

## What Changed

1. **Table Schema Update**:
   - Changed from `number Int @unique` (globally unique)
   - To `@@unique([number, restaurantId])` (unique per restaurant)
   - Added `diningArea String?` field

2. **API Updates**:
   - Updated error handling for composite unique constraint
   - Fixed table number duplicate check to be restaurant-specific

## If Migration Fails

If you get errors about existing data:
1. Check if you have tables with duplicate numbers across restaurants
2. You may need to manually fix data before running migration
3. Or drop and recreate the Table table (if no important data)

## Verify Fix

After migration:
1. Try accessing `/api/tables` - should return 200 OK
2. Try creating a table - should work without errors
3. Check browser console - no more 500 errors

