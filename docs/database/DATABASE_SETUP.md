# Database Setup Guide

> **📚 For detailed schema documentation, see [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)**

## Prisma ORM

**Status**: ✅ Installed and configured
- **Prisma**: 6.19.0
- **@prisma/client**: 6.19.0
- **Provider**: PostgreSQL

## Step 1: Install PostgreSQL (if not installed)

1. Download PostgreSQL from: https://www.postgresql.org/download/windows/
2. Run the installer and follow the setup wizard
3. Remember the password you set for the `postgres` user
4. Ensure PostgreSQL service is running (check Windows Services)

## Step 2: Create the Database

### Option A: Using Command Line (psql)

Open PowerShell or Command Prompt and run:

```bash
# Connect to PostgreSQL (use the password you set during installation)
psql -U postgres

# Once connected, create the database:
CREATE DATABASE smartdiningos;

# Create a user (optional, but recommended):
CREATE USER smartdining_user WITH PASSWORD 'your_password_here';
GRANT ALL PRIVILEGES ON DATABASE smartdiningos TO smartdining_user;

# Exit psql
\q
```

### Option B: Using pgAdmin (GUI)

1. Open pgAdmin (installed with PostgreSQL)
2. Right-click on "Databases" → "Create" → "Database"
3. Name it: `smartdiningos`
4. Click "Save"

## Step 3: Configure Environment Variables

1. Copy the example environment file:
```bash
copy env.example .env
```

2. Edit `.env` and update the `DATABASE_URL`:

For default postgres user:
```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/smartdiningos?schema=public"
```

Or if you created a custom user:
```
DATABASE_URL="postgresql://smartdining_user:your_password_here@localhost:5432/smartdiningos?schema=public"
```

Replace:
- `YOUR_PASSWORD` with your actual PostgreSQL password
- `smartdining_user` with your username if you created one

## Step 4: Set Up the Database Schema

Run these commands in your project directory:

```bash
# Generate Prisma client
npm run db:generate

# Push the schema to the database (for development)
npm run db:push

# OR run migrations (for production)
npm run db:migrate
```

## Step 5: Seed the Database (Optional)

If you have a seed file:

```bash
npm run seed
```

## Step 6: Verify Database Connection

You can open Prisma Studio to view and manage your database:

```bash
npm run db:studio
```

This will open a GUI at http://localhost:5555 where you can view and edit your database.

## Troubleshooting

### Connection Issues

- **Error: "connection refused"**: 
  - Check if PostgreSQL service is running (Windows Services)
  - Verify the port (default is 5432)
  - Check firewall settings

- **Error: "password authentication failed"**:
  - Verify your password in the DATABASE_URL
  - Try resetting the postgres password

- **Error: "database does not exist"**:
  - Make sure you created the database (Step 2)
  - Check the database name in DATABASE_URL matches exactly

### Reset Database (if needed)

```bash
# Drop and recreate the database
psql -U postgres -c "DROP DATABASE IF EXISTS smartdiningos;"
psql -U postgres -c "CREATE DATABASE smartdiningos;"

# Then run migrations again
npm run db:push
```

## Using Cloud Databases (Alternative)

### Supabase (Free PostgreSQL)

1. Create account at https://supabase.com
2. Create a new project
3. Go to Settings → Database
4. Copy the connection string
5. Update `DATABASE_URL` in `.env` with the Supabase connection string

### Other Options

- **Neon**: https://neon.tech
- **Railway**: https://railway.app
- **Render**: https://render.com

## Quick Setup Script

For Windows PowerShell, you can run:

```powershell
.\scripts\setup.ps1
```

This will:
- Create `.env` file from `env.example`
- Install dependencies
- Generate Prisma client

After that, you still need to:
1. Update `.env` with your database credentials
2. Create the database (Step 2)
3. Run `npm run db:push` or `npm run db:migrate`

