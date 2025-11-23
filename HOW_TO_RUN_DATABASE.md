# How to Run the Database

## Quick Start (Windows)

### Step 1: Ensure PostgreSQL is Running

**Option A: Check via Services**
1. Press `Win + R`, type `services.msc`, press Enter
2. Find `postgresql-x64-16` (or similar)
3. Right-click → Start (if stopped)

**Option B: Start via PowerShell (as Administrator)**
```powershell
Start-Service postgresql-x64-16
```

### Step 2: Create the Database

**Option A: Using pgAdmin (Recommended for Windows)**
1. Open pgAdmin (installed with PostgreSQL)
2. Connect to PostgreSQL server (use your postgres password)
3. Right-click "Databases" → "Create" → "Database"
4. Name: `smartdiningos`
5. Click "Save"

**Option B: Using Command Line**
If PostgreSQL bin directory is in PATH:
```powershell
psql -U postgres
# Then in psql:
CREATE DATABASE smartdiningos;
\q
```

**Option C: Let Prisma Create It**
If your DATABASE_URL has proper permissions, Prisma can create it automatically.

### Step 3: Configure Environment Variables

1. Ensure `.env` file exists (copy from `env.example` if needed)
2. Set `DATABASE_URL` in `.env`:
   ```
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/smartdiningos?schema=public"
   ```
   Replace `YOUR_PASSWORD` with your PostgreSQL password.

### Step 4: Run Database Setup Commands

```powershell
# Generate Prisma client
npm run db:generate

# Push schema to database (creates tables)
npm run db:push

# OR use migrations (for production)
npm run db:migrate
```

### Step 5: Verify Database Connection

**Option A: Prisma Studio (GUI)**
```powershell
npm run db:studio
```
Opens at http://localhost:5555

**Option B: Test Connection**
```powershell
npm run dev
```
If the app starts without database errors, connection is working!

## Troubleshooting

### Permission Errors (EPERM)
- Close any running Node.js processes
- Run PowerShell as Administrator
- Temporarily disable antivirus
- Delete `node_modules/.prisma` and try again

### Connection Refused
- Verify PostgreSQL service is running
- Check port 5432 is not blocked by firewall
- Verify password in DATABASE_URL

### Database Does Not Exist
- Create it manually using pgAdmin or psql
- Or ensure postgres user has CREATE DATABASE permission

### psql Not Found
- Add PostgreSQL bin to PATH:
  - Usually: `C:\Program Files\PostgreSQL\16\bin`
  - Or use pgAdmin instead

## Common Commands

```powershell
# Generate Prisma client
npm run db:generate

# Push schema (development)
npm run db:push

# Run migrations (production)
npm run db:migrate

# Open Prisma Studio
npm run db:studio

# Seed database (if seed file exists)
npm run seed
```

## Next Steps

After database is set up:
1. Run `npm run dev` to start the application
2. Access Prisma Studio to view/manage data
3. Create your first admin user
4. Set up your restaurant and menu items

