# Database Migration Guide

## Quick Migration Options

### Option 1: Reset Database (Development - Loses All Data)

If you're in development and don't need to preserve data:

```bash
npx prisma migrate reset
```

This will:
- Drop the database
- Create a new database
- Run all migrations
- Seed the database (if seed script exists)

### Option 2: Push Schema Changes (Development - Preserves Data)

If you want to sync schema without creating migration files:

```bash
npm run db:push
```

**Note:** This will prompt you about potential data loss. Review the warnings carefully.

### Option 3: Create Migration (Production - Preserves Data)

For production or when you want to track migrations:

```bash
# Create a new migration
npx prisma migrate dev --name add_security_features

# Or apply existing migrations
npx prisma migrate deploy
```

### Option 4: Manual SQL Migration (Advanced)

If you have existing data and need careful migration:

1. **Backup your database first:**
   ```bash
   pg_dump -U username -d smartdiningos > backup.sql
   ```

2. **Run the migration script:**
   ```bash
   psql -U username -d smartdiningos -f prisma/migrations/migrate_security_features.sql
   ```

3. **Or use Prisma Studio to run SQL:**
   ```bash
   npm run db:studio
   ```
   Then paste the SQL from `prisma/migrations/migrate_security_features.sql`

## Current Migration Status

The new security features require these database changes:

### New Tables
- ✅ `RefreshToken` - For JWT token rotation
- ✅ `AuthAttempt` - For rate limiting
- ✅ `SessionFingerprint` - For device/IP binding
- ✅ `MagicLinkToken` - For passwordless authentication

### Schema Changes
- ✅ `User` model - Added relations to new security tables
- ✅ `Order` model - Added `finalAmount` field (nullable for migration)

## Step-by-Step Migration

### 1. Check Current Database Status

```bash
# Check schema status
npx prisma db pull

# View current migrations
npx prisma migrate status
```

### 2. Backup Database (Important!)

**PostgreSQL:**
```bash
pg_dump -U username -d smartdiningos > backup_$(date +%Y%m%d_%H%M%S).sql
```

**Supabase:**
- Use Supabase dashboard → Database → Backups

**Railway/Neon:**
- Use their backup features in dashboard

### 3. Run Migration

**For Development (no data to preserve):**
```bash
npx prisma migrate reset
```

**For Development (with data):**
```bash
npm run db:push
# Answer 'y' to warnings if acceptable
```

**For Production:**
```bash
# Create migration
npx prisma migrate dev --name add_security_features

# Review the generated migration file
# Then apply to production
npx prisma migrate deploy
```

### 4. Verify Migration

```bash
# Generate Prisma Client
npm run db:generate

# Check schema is in sync
npx prisma db pull

# Open Prisma Studio to verify tables
npm run db:studio
```

## Troubleshooting

### Error: "Drift detected"

This means your database schema doesn't match your migration history.

**Solution:**
```bash
# Option 1: Reset (loses data)
npx prisma migrate reset

# Option 2: Create baseline migration
npx prisma migrate dev --create-only --name baseline
# Then edit the migration file to match current state
npx prisma migrate dev
```

### Error: "Cannot add required column without default"

This happens when adding a required column to a table with existing data.

**Solution:**
1. Make the column nullable first
2. Backfill data
3. Make it required (if needed)

The migration script handles this automatically.

### Error: "Unique constraint violation"

This happens when adding a unique constraint but duplicate data exists.

**Solution:**
1. Check for duplicates:
   ```sql
   SELECT "number", "restaurantId", COUNT(*) 
   FROM "Table" 
   GROUP BY "number", "restaurantId" 
   HAVING COUNT(*) > 1;
   ```

2. Remove duplicates or update data
3. Retry migration

### Error: "Foreign key constraint violation"

This happens when foreign key relationships don't match.

**Solution:**
1. Check orphaned records
2. Clean up or update data
3. Retry migration

## Post-Migration Steps

### 1. Update Application Code

After migration, ensure your code handles:
- New nullable fields (e.g., `finalAmount`)
- New relations (refresh tokens, fingerprints, etc.)

### 2. Test Authentication

```bash
# Test magic link
curl -X POST http://localhost:3000/api/auth/magic-link/send \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'

# Test login
# Use the login page at http://localhost:3000/auth/login
```

### 3. Verify Security Features

- ✅ Rate limiting works (try 5 failed logins)
- ✅ Magic links are sent and verified
- ✅ Refresh tokens are created and rotated
- ✅ Session fingerprints are created

## Rollback (If Needed)

### Development

```bash
# Reset database
npx prisma migrate reset
```

### Production

1. **Restore from backup:**
   ```bash
   psql -U username -d smartdiningos < backup.sql
   ```

2. **Or revert migration:**
   ```bash
   # Manually drop new tables
   psql -U username -d smartdiningos -c "DROP TABLE IF EXISTS RefreshToken, AuthAttempt, SessionFingerprint, MagicLinkToken CASCADE;"
   ```

## Migration Checklist

Before migration:
- [ ] Database backup created
- [ ] Environment variables configured
- [ ] Application stopped (if production)
- [ ] Migration script reviewed

During migration:
- [ ] Migration command executed
- [ ] No errors in output
- [ ] Tables created successfully
- [ ] Indexes created successfully
- [ ] Foreign keys added successfully

After migration:
- [ ] Prisma Client regenerated
- [ ] Application restarted
- [ ] Authentication tested
- [ ] Security features verified
- [ ] No errors in logs

## Need Help?

If you encounter issues:

1. Check Prisma documentation: https://www.prisma.io/docs
2. Review error messages carefully
3. Check database logs
4. Verify environment variables
5. Ensure database connection is working

## Related Documentation

- [API Keys Setup](./API_KEYS_SETUP.md)
- [Authentication & Security](./AUTHENTICATION_SECURITY.md)

