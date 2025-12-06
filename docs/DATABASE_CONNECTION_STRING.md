# How to Get DATABASE_URL from pgAdmin 4

This guide shows you how to find your PostgreSQL connection details in pgAdmin 4 and construct the `DATABASE_URL` connection string.

## Method 1: From Server Properties

### Step 1: Open pgAdmin 4
1. Launch pgAdmin 4
2. Connect to your PostgreSQL server (if not already connected)

### Step 2: View Server Properties
1. **Right-click** on your server name in the left sidebar
2. Select **Properties** from the context menu
3. Go to the **Connection** tab

### Step 3: Note the Connection Details
You'll see:
- **Host name/address**: Usually `localhost` or `127.0.0.1`
- **Port**: Usually `5432` (default PostgreSQL port)
- **Maintenance database**: Usually `postgres`
- **Username**: Your PostgreSQL username
- **Password**: (You'll need to enter this)

### Step 4: Create Your Database
If you haven't created the database yet:
1. Right-click on **Databases** in the left sidebar
2. Select **Create** → **Database...**
3. Enter database name: `smartdiningos`
4. Click **Save**

### Step 5: Construct DATABASE_URL
Use this format:
```
postgresql://USERNAME:PASSWORD@HOST:PORT/DATABASE_NAME?schema=public
```

**Example:**
```
postgresql://postgres:mypassword@localhost:5432/smartdiningos?schema=public
```

---

## Method 2: From Connection Dialog

### Step 1: View Connection Details
1. Right-click on your server
2. Select **Properties**
3. Go to **Connection** tab
4. Note all the details

### Step 2: Build Connection String
Replace these values:
- `USERNAME` = Your PostgreSQL username
- `PASSWORD` = Your PostgreSQL password
- `HOST` = Host address (usually `localhost`)
- `PORT` = Port number (usually `5432`)
- `DATABASE_NAME` = `smartdiningos`

---

## Method 3: Using pgAdmin Query Tool

### Step 1: Open Query Tool
1. Right-click on your database (`smartdiningos` or `postgres`)
2. Select **Query Tool**

### Step 2: Run Query to Get Connection Info
```sql
SELECT 
    current_database() as database_name,
    current_user as username,
    inet_server_addr() as host,
    inet_server_port() as port;
```

This will show you:
- Database name
- Current username
- Server address
- Server port

---

## Common Connection String Examples

### Local Development (Default)
```env
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/smartdiningos?schema=public"
```

### With Custom Username
```env
DATABASE_URL="postgresql://myuser:mypassword@localhost:5432/smartdiningos?schema=public"
```

### Different Port
```env
DATABASE_URL="postgresql://postgres:password@localhost:5433/smartdiningos?schema=public"
```

### Remote Server
```env
DATABASE_URL="postgresql://user:password@192.168.1.100:5432/smartdiningos?schema=public"
```

### With SSL (Production)
```env
DATABASE_URL="postgresql://user:password@host:5432/smartdiningos?schema=public&sslmode=require"
```

---

## Step-by-Step: Complete Setup

### 1. Find Your Connection Details in pgAdmin 4

**Server Properties → Connection Tab:**
```
Host: localhost
Port: 5432
Username: postgres
Password: [your password]
```

### 2. Create Database (if not exists)

**In pgAdmin 4:**
1. Right-click **Databases** → **Create** → **Database...**
2. Name: `smartdiningos`
3. Owner: `postgres` (or your username)
4. Click **Save**

### 3. Construct DATABASE_URL

**Format:**
```
postgresql://USERNAME:PASSWORD@HOST:PORT/DATABASE_NAME?schema=public
```

**Example with actual values:**
```
postgresql://postgres:MySecurePass123@localhost:5432/smartdiningos?schema=public
```

### 4. Add to .env File

Open your `.env` file and update:
```env
DATABASE_URL="postgresql://postgres:MySecurePass123@localhost:5432/smartdiningos?schema=public"
```

**⚠️ Important:** 
- Replace `MySecurePass123` with your actual password
- Use quotes around the connection string
- Keep the `?schema=public` part

### 5. Test Connection

```bash
# Test with Prisma
npm run db:generate

# Or test connection directly
npm run db:studio
```

---

## Troubleshooting

### Can't Find Password?
- Check if you saved it in pgAdmin's password manager
- Or reset PostgreSQL password:
  ```sql
  ALTER USER postgres WITH PASSWORD 'newpassword';
  ```

### Connection Refused?
- Check PostgreSQL is running
- Verify port number (default is 5432)
- Check firewall settings

### Authentication Failed?
- Verify username and password
- Check `pg_hba.conf` file for authentication settings
- Try connecting via pgAdmin first to verify credentials

### Database Doesn't Exist?
- Create it in pgAdmin 4:
  1. Right-click **Databases** → **Create** → **Database...**
  2. Name: `smartdiningos`
  3. Click **Save**

### Special Characters in Password?
If your password contains special characters, URL-encode them:
- `@` becomes `%40`
- `#` becomes `%23`
- `$` becomes `%24`
- `%` becomes `%25`
- `&` becomes `%26`
- `+` becomes `%2B`
- `=` becomes `%3D`

**Example:**
```
Password: My@Pass#123
Encoded: My%40Pass%23123
DATABASE_URL="postgresql://postgres:My%40Pass%23123@localhost:5432/smartdiningos?schema=public"
```

---

## Quick Reference

| Component | Description | Example |
|-----------|-------------|---------|
| `postgresql://` | Protocol | Always starts with this |
| `USERNAME` | PostgreSQL user | `postgres` |
| `PASSWORD` | User password | `mypassword` |
| `@` | Separator | Required |
| `HOST` | Server address | `localhost` |
| `:` | Port separator | Required |
| `PORT` | Port number | `5432` |
| `/` | Database separator | Required |
| `DATABASE_NAME` | Database name | `smartdiningos` |
| `?schema=public` | Schema parameter | Always include this |

---

## Security Notes

⚠️ **Never commit your `.env` file to Git!**

- The `.env` file contains sensitive credentials
- It's already in `.gitignore`
- Use different credentials for development and production
- Consider using environment-specific `.env` files:
  - `.env.development`
  - `.env.production`
  - `.env.local`

---

## Next Steps

After setting up your DATABASE_URL:

1. **Test the connection:**
   ```bash
   npm run db:generate
   ```

2. **Run migrations:**
   ```bash
   npm run db:migrate
   ```

3. **Open Prisma Studio (optional):**
   ```bash
   npm run db:studio
   ```

4. **Start development:**
   ```bash
   npm run dev
   ```

