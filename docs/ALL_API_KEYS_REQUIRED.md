# All Required API Keys - Complete Setup Guide

## 🎯 Priority Levels

### 🔴 **ESSENTIAL** (Required for core functionality)
### 🟡 **IMPORTANT** (Required for specific features)
### 🟢 **OPTIONAL** (Nice to have, can skip for now)

---

## 🔴 ESSENTIAL API Keys

### 1. Database Connection (PostgreSQL)

**Status:** ⚠️ **REQUIRED**

**What it is:** Your PostgreSQL database connection string

**How to get:**

**Option A: Local PostgreSQL**
```env
DATABASE_URL="postgresql://username:password@localhost:5432/smartdiningos?schema=public"
```

**Option B: Supabase (FREE)**
1. Go to https://supabase.com
2. Create account → New Project
3. Go to Settings → Database
4. Copy "Connection String" (URI)
5. Format: `postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres`

**Option C: Railway (FREE)**
1. Go to https://railway.app
2. New Project → Add PostgreSQL
3. Copy connection string from database settings

**Option D: Neon (FREE)**
1. Go to https://neon.tech
2. Create project
3. Copy connection string

**Add to `.env`:**
```env
DATABASE_URL="postgresql://..."
```

---

### 2. NextAuth Secret

**Status:** ⚠️ **REQUIRED**

**What it is:** Secret key for JWT token signing

**How to generate:**

**PowerShell:**
```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

**Bash/Linux:**
```bash
openssl rand -base64 32
```

**Node.js:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**Add to `.env`:**
```env
NEXTAUTH_SECRET="your-generated-secret-here"
NEXTAUTH_URL="http://localhost:3000"  # Change in production
```

---

### 3. Encryption Secret

**Status:** ⚠️ **REQUIRED** (for PCI DSS compliance)

**What it is:** Secret for encrypting sensitive data

**How to generate:** Same as NextAuth Secret (can use same value or generate separate)

**Add to `.env`:**
```env
ENCRYPTION_SECRET="your-generated-secret-here-minimum-32-characters"
```

---

## 🟡 IMPORTANT API Keys (Feature-Specific)

### 4. Resend API Key (Magic Links)

**Status:** ✅ **CONFIGURED**

**Current:** `re_ht7FQgTr_8dpQtmoy4erjkuatPw3Kkj8t`

**What it is:** Email service for passwordless magic link authentication

**Free Tier:** 3,000 emails/month

**How to get:**
1. Go to https://resend.com
2. Sign up (free)
3. Go to API Keys → Create API Key
4. Copy key (starts with `re_`)

**Add to `.env`:**
```env
RESEND_API_KEY="re_your-api-key"
RESEND_FROM_EMAIL="onboarding@resend.dev"  # Or your verified domain
```

---

### 5. TextBee API Key (SMS/OTP)

**Status:** ⚠️ **NEEDS API KEY**

**Device ID:** `9761d0f9-4cce-4015-bfd5-ee06508685db` ✅ Configured

**What it is:** SMS gateway using your Android phone

**Free Tier:** 50 SMS/day, 300/month

**How to get:**
1. Download TextBee app: https://textbee.dev
2. Install on Android device
3. Open app → Generate API Key
4. Copy API key

**Add to `.env`:**
```env
TEXTBEE_API_KEY="your-api-key"
TEXTBEE_DEVICE_ID="9761d0f9-4cce-4015-bfd5-ee06508685db"  # ✅ Already set
TEXTBEE_API_URL="https://api.textbee.dev/api/v1"
```

---

### 6. Twilio (WhatsApp/SMS/Voice - Alternative to TextBee)

**Status:** ⚠️ **OPTIONAL** (if not using TextBee)

**What it is:** SMS/WhatsApp/Voice service

**Free Tier:** $15.50 credit + WhatsApp Sandbox (free)

**How to get:**
1. Sign up: https://www.twilio.com/try-twilio
2. Get Account SID (starts with `AC`)
3. Get Auth Token (click to reveal)
4. For WhatsApp: Go to Messaging → Try it out → Join Sandbox

**Add to `.env`:**
```env
TWILIO_ACCOUNT_SID="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
TWILIO_AUTH_TOKEN="your-auth-token"
TWILIO_PHONE_NUMBER="+14155238886"  # Sandbox: +14155238886
```

---

## 🟢 OPTIONAL API Keys

### 7. JWT Secret (Optional - defaults to NEXTAUTH_SECRET)

**Status:** ⚠️ **OPTIONAL**

**What it is:** Separate secret for JWT tokens (if you want different from NextAuth)

**How to generate:** Same as NextAuth Secret

**Add to `.env`:**
```env
JWT_SECRET="your-jwt-secret"  # Optional, uses NEXTAUTH_SECRET if not set
```

---

### 8. Razorpay (Payment Gateway)

**Status:** ⚠️ **OPTIONAL** (for payments)

**What it is:** Payment processing for orders

**How to get:**
1. Go to https://razorpay.com
2. Sign up → Get API keys
3. Go to Settings → API Keys
4. Generate Key ID and Key Secret

**Add to `.env`:**
```env
RAZORPAY_KEY_ID="your-razorpay-key-id"
RAZORPAY_KEY_SECRET="your-razorpay-key-secret"
```

---

### 9. Stripe (Payment Gateway - Alternative)

**Status:** ⚠️ **OPTIONAL**

**What it is:** Alternative payment processor

**How to get:**
1. Go to https://stripe.com
2. Sign up → Get API keys
3. Dashboard → Developers → API keys

**Add to `.env`:**
```env
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
```

---

## 📋 Complete `.env` Template

```env
# ============================================
# 🔴 ESSENTIAL - REQUIRED
# ============================================

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/smartdiningos?schema=public"

# NextAuth (JWT Signing)
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-nextauth-secret-minimum-32-characters"

# Encryption (PCI DSS)
ENCRYPTION_SECRET="your-encryption-secret-minimum-32-characters"

# ============================================
# 🟡 IMPORTANT - Feature-Specific
# ============================================

# Resend (Email - Magic Links) ✅ CONFIGURED
RESEND_API_KEY="re_ht7FQgTr_8dpQtmoy4erjkuatPw3Kkj8t"
RESEND_FROM_EMAIL="onboarding@resend.dev"

# TextBee (SMS via Android) ⚠️ NEEDS API KEY
TEXTBEE_API_KEY="your-textbee-api-key"
TEXTBEE_DEVICE_ID="9761d0f9-4cce-4015-bfd5-ee06508685db"
TEXTBEE_API_URL="https://api.textbee.dev/api/v1"

# Twilio (Alternative SMS/WhatsApp) - OPTIONAL
TWILIO_ACCOUNT_SID="your-twilio-account-sid"
TWILIO_AUTH_TOKEN="your-twilio-auth-token"
TWILIO_PHONE_NUMBER="+14155238886"

# ============================================
# 🟢 OPTIONAL
# ============================================

# JWT Secret (optional - defaults to NEXTAUTH_SECRET)
JWT_SECRET="your-jwt-secret"

# Payment Gateways
RAZORPAY_KEY_ID="your-razorpay-key-id"
RAZORPAY_KEY_SECRET="your-razorpay-key-secret"

# App Configuration
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Development Settings
NODE_ENV="development"
MOCK_SMS="false"  # Set to "true" to log OTP instead of sending
```

---

## 🚀 Quick Setup Checklist

### Minimum Required (Core Features):
- [ ] `DATABASE_URL` - PostgreSQL connection
- [ ] `NEXTAUTH_SECRET` - Generate secret
- [ ] `ENCRYPTION_SECRET` - Generate secret
- [x] `RESEND_API_KEY` - ✅ Already configured

### For OTP/SMS Features:
- [ ] `TEXTBEE_API_KEY` - Get from TextBee app
- [x] `TEXTBEE_DEVICE_ID` - ✅ Already configured
- OR
- [ ] `TWILIO_ACCOUNT_SID` - Sign up at Twilio
- [ ] `TWILIO_AUTH_TOKEN` - Get from Twilio dashboard

### For Payments (Optional):
- [ ] `RAZORPAY_KEY_ID` - Sign up at Razorpay
- [ ] `RAZORPAY_KEY_SECRET` - Get from Razorpay

---

## 💡 Quick Secret Generator

Run this PowerShell command to generate all secrets at once:

```powershell
Write-Host "`n=== Generated Secrets ===" -ForegroundColor Green
Write-Host "`nNEXTAUTH_SECRET=" -NoNewline
Write-Host ([Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))) -ForegroundColor Yellow
Write-Host "ENCRYPTION_SECRET=" -NoNewline
Write-Host ([Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))) -ForegroundColor Yellow
Write-Host "JWT_SECRET=" -NoNewline
Write-Host ([Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))) -ForegroundColor Yellow
```

---

## 📊 Current Configuration Status

| API Key | Status | Priority |
|---------|--------|----------|
| `DATABASE_URL` | ⚠️ Check | 🔴 Essential |
| `NEXTAUTH_SECRET` | ⚠️ Check | 🔴 Essential |
| `ENCRYPTION_SECRET` | ✅ Generated | 🔴 Essential |
| `RESEND_API_KEY` | ✅ Configured | 🟡 Important |
| `TEXTBEE_API_KEY` | ⚠️ Missing | 🟡 Important |
| `TEXTBEE_DEVICE_ID` | ✅ Configured | 🟡 Important |
| `TWILIO_*` | ⚠️ Optional | 🟡 Important |
| `RAZORPAY_*` | ⚠️ Optional | 🟢 Optional |

---

## 🎯 Next Steps

1. **Check essential keys** - Verify `DATABASE_URL` and `NEXTAUTH_SECRET` are set
2. **Get TextBee API key** - Complete SMS setup
3. **Test configuration** - Run test scripts
4. **Add optional keys** - As needed for features

---

## 📚 Related Documentation

- [API Keys Setup Guide](./API_KEYS_SETUP.md)
- [TextBee Setup](./TEXTBEE_SETUP.md)
- [Free SMS Options](./FREE_SMS_WHATSAPP_OPTIONS.md)
- [Quick Setup Guide](./QUICK_SETUP_FREE_SERVICES.md)

