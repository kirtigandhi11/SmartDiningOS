# API Keys Setup Guide

This guide will help you obtain and configure all the API keys needed for SmartDiningOS.

## Required API Keys

### 1. Resend API Key (for Magic Links)

**Purpose**: Send passwordless magic link emails

**Steps to Get:**

1. **Sign up for Resend**
   - Go to [https://resend.com](https://resend.com)
   - Click "Sign Up" or "Get Started"
   - Create an account (free tier available)

2. **Get Your API Key**
   - After logging in, go to **API Keys** section
   - Click **"Create API Key"**
   - Give it a name (e.g., "SmartDiningOS Production")
   - Copy the API key (starts with `re_`)

3. **Verify Your Domain** (Optional but Recommended)
   - Go to **Domains** section
   - Click **"Add Domain"**
   - Follow DNS verification steps
   - Once verified, you can use emails like `noreply@yourdomain.com`

4. **Add to `.env`**
   ```env
   RESEND_API_KEY="re_your-api-key-here"
   RESEND_FROM_EMAIL="noreply@yourdomain.com"
   # Or use Resend's default: "onboarding@resend.dev"
   ```

**Free Tier Limits:**
- 3,000 emails/month
- 100 emails/day

---

### 2. Encryption Secret

**Purpose**: Encrypt sensitive data (PCI DSS compliant)

**Steps to Generate:**

**Option 1: Using OpenSSL (Recommended)**
```bash
# Generate a secure 32-byte secret
openssl rand -base64 32
```

**Option 2: Using Node.js**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**Option 3: Using PowerShell (Windows)**
```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

**Add to `.env`:**
```env
ENCRYPTION_SECRET="your-generated-secret-here-minimum-32-characters"
```

**Important:** 
- Keep this secret secure and never commit it to version control
- Use different secrets for development and production
- Minimum 32 characters recommended

---

### 3. WhatsApp Business API Key (Optional - for OTP)

**Purpose**: Send OTP via WhatsApp

**Steps to Get:**

1. **Choose a WhatsApp Business API Provider**
   - **Twilio**: [https://www.twilio.com/whatsapp](https://www.twilio.com/whatsapp)
   - **360dialog**: [https://360dialog.com](https://360dialog.com)
   - **Meta Business**: [https://business.facebook.com](https://business.facebook.com)

2. **Example: Twilio Setup**
   - Sign up at [https://www.twilio.com](https://www.twilio.com)
   - Get Account SID and Auth Token from dashboard
   - Enable WhatsApp Sandbox or get approved for production
   - Get WhatsApp number

3. **Add to `.env`:**
   ```env
   WHATSAPP_API_URL="https://api.twilio.com/2010-04-01/Accounts/{AccountSid}/Messages.json"
   WHATSAPP_API_KEY="your-twilio-auth-token"
   TWILIO_ACCOUNT_SID="your-twilio-account-sid"
   TWILIO_AUTH_TOKEN="your-twilio-auth-token"
   TWILIO_PHONE_NUMBER="+1234567890"
   ```

---

### 4. Database URL (PostgreSQL)

**Purpose**: Database connection

**Steps to Get:**

**Option 1: Local PostgreSQL**
```env
DATABASE_URL="postgresql://username:password@localhost:5432/smartdiningos?schema=public"
```

**Option 2: Supabase (Free Tier Available)**
1. Go to [https://supabase.com](https://supabase.com)
2. Create a new project
3. Go to **Settings** → **Database**
4. Copy the **Connection String** (URI)
5. Add to `.env`:
   ```env
   DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres"
   ```

**Option 3: Railway (Free Tier Available)**
1. Go to [https://railway.app](https://railway.app)
2. Create a new PostgreSQL database
3. Copy the connection string from the database settings
4. Add to `.env`

**Option 4: Neon (Free Tier Available)**
1. Go to [https://neon.tech](https://neon.tech)
2. Create a new project
3. Copy the connection string
4. Add to `.env`

---

### 5. NextAuth Secret

**Purpose**: Sign and encrypt JWT tokens

**Steps to Generate:**

Same as Encryption Secret (can use same value or generate separate):

```bash
# Using OpenSSL
openssl rand -base64 32

# Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**Add to `.env`:**
```env
NEXTAUTH_SECRET="your-nextauth-secret-here"
NEXTAUTH_URL="http://localhost:3000"  # Change in production
```

---

### 6. JWT Secret (Optional - defaults to NEXTAUTH_SECRET)

**Purpose**: Sign JWT tokens

**Steps:**

If you want a separate JWT secret:
```bash
openssl rand -base64 32
```

**Add to `.env`:**
```env
JWT_SECRET="your-jwt-secret-here"
```

**Note:** If not set, the system will use `NEXTAUTH_SECRET`

---

## Complete `.env` Example

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/smartdiningos?schema=public"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-nextauth-secret-minimum-32-characters"

# JWT (optional - defaults to NEXTAUTH_SECRET)
JWT_SECRET="your-jwt-secret-minimum-32-characters"

# Encryption (PCI DSS Compliant)
ENCRYPTION_SECRET="your-encryption-secret-minimum-32-characters"

# Resend Email Service (for Magic Links)
RESEND_API_KEY="re_your-resend-api-key"
RESEND_FROM_EMAIL="noreply@yourdomain.com"

# WhatsApp Business API (Optional)
WHATSAPP_API_URL="https://api.whatsapp.com/v1/messages"
WHATSAPP_API_KEY="your-whatsapp-api-key"
WHATSAPP_SESSION_PATH="./whatsapp-sessions"

# Twilio (for voice OTP fallback)
TWILIO_ACCOUNT_SID="your-twilio-account-sid"
TWILIO_AUTH_TOKEN="your-twilio-auth-token"
TWILIO_PHONE_NUMBER="+1234567890"

# Payment Gateways (Optional)
RAZORPAY_KEY_ID="your-razorpay-key-id"
RAZORPAY_KEY_SECRET="your-razorpay-key-secret"

# App Configuration
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Socket.io (Optional)
NEXT_PUBLIC_ENABLE_WEBSOCKET="false"
NEXT_PUBLIC_SOCKET_URL="http://localhost:3000"

# Security Settings
MAX_AUTH_ATTEMPTS="5"
AUTH_LOCKOUT_MINUTES="15"

# Environment
NODE_ENV="development"
```

---

## Quick Setup Script

### Windows (PowerShell)

```powershell
# Generate secrets
$nextAuthSecret = [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
$encryptionSecret = [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
$jwtSecret = [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))

Write-Host "NEXTAUTH_SECRET=$nextAuthSecret"
Write-Host "ENCRYPTION_SECRET=$encryptionSecret"
Write-Host "JWT_SECRET=$jwtSecret"
```

### Linux/Mac (Bash)

```bash
# Generate secrets
echo "NEXTAUTH_SECRET=$(openssl rand -base64 32)"
echo "ENCRYPTION_SECRET=$(openssl rand -base64 32)"
echo "JWT_SECRET=$(openssl rand -base64 32)"
```

---

### 7. Google Maps & Places API (Optional but Recommended)

**Purpose**: 
- Address autocompletion in checkout
- Location tracking for orders
- Map displays

**Steps to Get:**

1. **Go to Google Cloud Console**
   - Visit [https://console.cloud.google.com](https://console.cloud.google.com)
   - Sign in with your Google account

2. **Create or Select a Project**
   - Click "Select a project" → "New Project"
   - Enter project name (e.g., "SmartDiningOS")
   - Click "Create"

3. **Enable Required APIs**
   - Go to "APIs & Services" → "Library"
   - Search and enable:
     - **Places API** (for address autocomplete)
     - **Maps JavaScript API** (for map displays)
     - **Geocoding API** (for address conversion)

4. **Create API Key**
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "API Key"
   - Copy the API key (starts with `AIza...`)

5. **Restrict API Key (Recommended for Production)**
   - Click on the API key to edit
   - Under "API restrictions", select "Restrict key"
   - Choose: "Places API", "Maps JavaScript API", "Geocoding API"
   - Under "Application restrictions", set:
     - HTTP referrers (for web)
     - Add your domain: `localhost:3000/*`, `yourdomain.com/*`

6. **Add to `.env`**
   ```env
   # Same key can be used for both if both APIs are enabled
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="AIzaSyCxU7Ihl7qVY2MQoVkq3F5tb133H7wazQA"
   NEXT_PUBLIC_GOOGLE_PLACES_API_KEY="AIzaSyCxU7Ihl7qVY2MQoVkq3F5tb133H7wazQA"
   # Or use the same key for both:
   # NEXT_PUBLIC_GOOGLE_PLACES_API_KEY="${NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}"
   ```

**Free Tier Limits:**
- $200 free credit per month
- Covers most small to medium applications
- See [Google Maps Platform Pricing](https://mapsplatform.google.com/pricing/)

**Important:**
- Keep API key secure
- Restrict API key to prevent unauthorized use
- Monitor usage in Google Cloud Console
- Set up billing alerts

---

## Verification Checklist

After setting up your `.env` file:

- [ ] `DATABASE_URL` is set and valid
- [ ] `NEXTAUTH_SECRET` is set (minimum 32 characters)
- [ ] `ENCRYPTION_SECRET` is set (minimum 32 characters)
- [ ] `RESEND_API_KEY` is set (if using magic links)
- [ ] `RESEND_FROM_EMAIL` is set (if using magic links)
- [ ] `NEXTAUTH_URL` matches your app URL
- [ ] `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is set (if using maps/places)
- [ ] `NEXT_PUBLIC_GOOGLE_PLACES_API_KEY` is set (if using address autocomplete)
- [ ] All secrets are different from the example values
- [ ] `.env` is in `.gitignore` (never commit secrets!)

---

## Testing Your Setup

### Test Resend API Key

```bash
# Using curl
curl -X POST https://api.resend.com/emails \
  -H "Authorization: Bearer re_your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "onboarding@resend.dev",
    "to": "your-email@example.com",
    "subject": "Test Email",
    "html": "<p>Test email from SmartDiningOS</p>"
  }'
```

### Test Database Connection

```bash
# Using Prisma
npm run db:push
# Or
npm run db:migrate
```

---

## Security Best Practices

1. **Never commit `.env` to version control**
   - Ensure `.env` is in `.gitignore`
   - Use `.env.example` for documentation

2. **Use different secrets for each environment**
   - Development: Local secrets
   - Staging: Staging secrets
   - Production: Production secrets

3. **Rotate secrets periodically**
   - Change secrets every 90 days
   - Rotate immediately if compromised

4. **Use environment-specific values**
   - Development: `http://localhost:3000`
   - Production: `https://yourdomain.com`

5. **Limit API key permissions**
   - Use least privilege principle
   - Revoke unused keys

---

## Troubleshooting

### Resend API Key Not Working

- Verify API key is correct (starts with `re_`)
- Check API key hasn't expired
- Verify domain is verified (if using custom domain)
- Check Resend dashboard for error logs

### Database Connection Failed

- Verify `DATABASE_URL` format is correct
- Check database is running
- Verify credentials are correct
- Check firewall/network settings

### Encryption Errors

- Ensure `ENCRYPTION_SECRET` is at least 32 characters
- Verify secret hasn't changed (will invalidate encrypted data)
- Check secret is properly set in environment

---

## Additional Resources

- **Resend Documentation**: [https://resend.com/docs](https://resend.com/docs)
- **Twilio WhatsApp**: [https://www.twilio.com/whatsapp](https://www.twilio.com/whatsapp)
- **Supabase**: [https://supabase.com/docs](https://supabase.com/docs)
- **NextAuth.js**: [https://next-auth.js.org](https://next-auth.js.org)

---

## Support

If you encounter issues:
1. Check this documentation
2. Review error logs
3. Verify all environment variables are set
4. Check API provider dashboards for errors

