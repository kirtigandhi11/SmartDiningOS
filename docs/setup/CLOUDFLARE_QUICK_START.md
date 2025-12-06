# ⚡ Cloudflare API - Quick Start Guide

## 🎯 What You Need

- ✅ Zone ID: `4dca478276634dc9a69b51de85530f00`
- ✅ Account ID: `d130e5ca3f42a08b5ab9917e99874c16`
- ⚠️ API Token: **Create one now** (see steps below)

---

## 🚀 5-Minute Setup

### Step 1: Create API Token (2 minutes)

1. **Go to:** <https://dash.cloudflare.com/profile/api-tokens>
2. **Click:** Blue "Create Token" button
3. **Click:** "Create Custom Token" (at bottom)
4. **Add Permissions:**
   ```
   Zone → DNS → Edit
   Zone → Zone Settings → Edit
   Zone → Cache Purge → Edit
   Zone → Zone → Read
   Zone → Analytics → Read
   ```
5. **Set Zone:** Include → Specific zone → `smartdiningos.com`
6. **Name:** `SmartDiningOS API Token`
7. **Click:** "Continue to summary" → "Create Token"
8. **⚠️ COPY TOKEN NOW!** (You won't see it again)

### Step 2: Add to .env File (1 minute)

Open `.env` file and add:

```env
# Cloudflare
CLOUDFLARE_API_TOKEN="paste_your_token_here"
CLOUDFLARE_ZONE_ID="4dca478276634dc9a69b51de85530f00"
CLOUDFLARE_ACCOUNT_ID="d130e5ca3f42a08b5ab9917e99874c16"
```

Replace `paste_your_token_here` with your actual token!

### Step 3: Test (1 minute)

Restart your dev server and test:

```typescript
import { cloudflareService } from '@/lib/services/cloudflare.service';

// Check if configured
console.log(cloudflareService.isConfigured()); // Should be true

// Get zone info
const zone = await cloudflareService.getZoneInfo();
console.log('Zone:', zone.result.name); // Should show smartdiningos.com
```

---

## 📚 Detailed Guides

- **Step-by-Step Token Creation:** [CLOUDFLARE_API_TOKEN_STEPS.md](./CLOUDFLARE_API_TOKEN_STEPS.md)
- **Full API Setup Guide:** [CLOUDFLARE_API_SETUP.md](./CLOUDFLARE_API_SETUP.md)

---

## ✅ Done!

Your Cloudflare API is now configured! 🎉

You can now:
- ✅ Manage DNS records programmatically
- ✅ Purge cache automatically
- ✅ Get analytics data
- ✅ Update zone settings

