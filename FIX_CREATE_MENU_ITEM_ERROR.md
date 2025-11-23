# Fix: Failed to Create Menu Item

## Problem
The "Failed to create menu item" error occurs because:
1. Prisma client doesn't recognize the `dietaryType` field (client not regenerated)
2. Database may not have the `dietaryType` column (migration not applied)

## Solution

### Step 1: Stop the Development Server
Press `Ctrl+C` in the terminal where the dev server is running, or:
```powershell
Get-Process -Name node | Where-Object {$_.MainWindowTitle -like "*next*"} | Stop-Process -Force
```

### Step 2: Regenerate Prisma Client
```powershell
npm run db:generate
```

### Step 3: Push Schema to Database
```powershell
npm run db:push
```

Alternatively, create a migration:
```powershell
npm run db:migrate
```

### Step 4: Restart Development Server
```powershell
npm run dev
```

## Verification
After completing the steps:
1. Try creating a menu item again
2. Check that the `dietaryType` field is saved correctly
3. Verify in database that the column exists

## Error Details
The improved error handling will now show:
- More detailed error messages in development mode
- Prisma validation errors if the client is out of sync
- Database constraint errors if migration is missing

