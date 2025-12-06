# 🔑 Step-by-Step: Create Cloudflare API Token

Follow these detailed steps to create your Cloudflare API token for SmartDiningOS.

## 📋 Prerequisites

- ✅ Cloudflare account logged in
- ✅ Domain added to Cloudflare (smartdiningos.com)
- ✅ Zone ID: `4dca478276634dc9a69b51de85530f00`
- ✅ Account ID: `d130e5ca3f42a08b5ab9917e99874c16`

---

## 🚀 Step-by-Step Instructions

### Step 1: Navigate to API Tokens Page

1. You're already on the API Tokens page! ✅
   - URL: `dash.cloudflare.com/d130e5ca3f42a08b5ab9917e99874c16/api-tokens`
   - You should see "API Tokens" section with "Create Token" button

### Step 2: Click "Create Token"

1. Look for the blue **"Create Token"** button
2. Click on it
3. You'll see a page with token templates

### Step 3: Choose Token Template

**Option A: Use Custom Token (Recommended for Full Control)**

1. Scroll down past the templates
2. Click **"Create Custom Token"** button at the bottom
3. This gives you full control over permissions

**Option B: Use Template (Faster)**

1. Look for **"Edit zone DNS"** template
2. Click **"Use template"** button
3. This pre-configures DNS permissions

### Step 4: Configure Token Permissions

If using **Custom Token**, configure these permissions:

#### 4.1 Zone Permissions

1. Under **"Permissions"** section, click **"Add"**
2. Select **"Zone"** from the dropdown
3. Add these permissions one by one:

   **Permission 1: DNS - Edit**
   - Type: `Zone`
   - Permission: `DNS` → `Edit`
   - Click **"Add"**

   **Permission 2: Zone Settings - Edit**
   - Type: `Zone`
   - Permission: `Zone Settings` → `Edit`
   - Click **"Add"**

   **Permission 3: Cache Purge - Edit**
   - Type: `Zone`
   - Permission: `Cache Purge` → `Edit`
   - Click **"Add"**

   **Permission 4: Zone - Read**
   - Type: `Zone`
   - Permission: `Zone` → `Read`
   - Click **"Add"**

   **Permission 5: Analytics - Read**
   - Type: `Zone`
   - Permission: `Analytics` → `Read`
   - Click **"Add"**

#### 4.2 Zone Resources

1. Under **"Zone Resources"** section:
2. Select **"Include"** → **"Specific zone"**
3. In the dropdown, select: **`smartdiningos.com`**
   - This limits the token to only your domain

#### 4.3 Account Resources (Optional)

- Leave as default (no account-level permissions needed)

### Step 5: Set Token Name

1. Scroll to the top of the page
2. Find **"Token name"** field
3. Enter a descriptive name:
   ```
   SmartDiningOS API Token
   ```
   or
   ```
   SmartDiningOS - DNS & Cache Management
   ```

### Step 6: Set TTL (Time To Live) - Optional

1. Find **"TTL"** section
2. Leave as **"No expiration"** (recommended)
   - Or set custom expiration if preferred

### Step 7: Review and Create

1. Scroll down to review all settings:
   - ✅ Token name: `SmartDiningOS API Token`
   - ✅ Permissions: 5 Zone permissions added
   - ✅ Zone Resources: `smartdiningos.com` selected
   - ✅ TTL: No expiration

2. Click the blue **"Continue to summary"** button

3. Review the summary page:
   - Check all permissions are correct
   - Verify zone is `smartdiningos.com`

4. Click **"Create Token"** button

### Step 8: Copy Your Token ⚠️ IMPORTANT

1. **⚠️ CRITICAL:** Copy the token immediately!
   - You'll see a long string like: `abc123xyz789...`
   - Click **"Copy"** button or select all and copy
   - **You won't be able to see this token again!**

2. Save it securely:
   - Paste into your `.env` file immediately
   - Or save in a password manager temporarily

3. Click **"OK, I've copied the token"** button

---

## ✅ Verification Steps

### Step 9: Add Token to Your Project

1. Open your `.env` file in the project root

2. Add these lines:
   ```env
   # Cloudflare
   CLOUDFLARE_API_TOKEN="paste_your_token_here"
   CLOUDFLARE_ZONE_ID="4dca478276634dc9a69b51de85530f00"
   CLOUDFLARE_ACCOUNT_ID="d130e5ca3f42a08b5ab9917e99874c16"
   ```

3. Replace `paste_your_token_here` with your actual token

4. Save the file

### Step 10: Test the Token

1. Restart your development server (if running):
   ```bash
   # Stop server (Ctrl+C)
   # Then restart
   npm run dev
   ```

2. Test in your code or create a test file:
   ```typescript
   // test-cloudflare.ts
   import { cloudflareService } from '@/lib/services/cloudflare.service';

   async function test() {
     if (cloudflareService.isConfigured()) {
       console.log('✅ Cloudflare configured!');
       const zoneInfo = await cloudflareService.getZoneInfo();
       console.log('Zone:', zoneInfo.result.name);
     } else {
       console.log('❌ Cloudflare not configured');
     }
   }

   test();
   ```

---

## 📸 Visual Guide Reference

Based on your current page:

1. **Current Location:** ✅ You're on the API Tokens page
2. **Next Action:** Click the blue **"Create Token"** button
3. **You'll see:** Token creation form with templates
4. **Choose:** "Create Custom Token" for full control
5. **Configure:** Add the 5 permissions listed above
6. **Select Zone:** `smartdiningos.com`
7. **Create & Copy:** Token immediately!

---

## 🎯 Quick Reference: Required Permissions

| Permission Type | Permission | Action |
|----------------|------------|--------|
| Zone | DNS | Edit |
| Zone | Zone Settings | Edit |
| Zone | Cache Purge | Edit |
| Zone | Zone | Read |
| Zone | Analytics | Read |

**Zone Resource:** `smartdiningos.com` (Specific zone)

---

## 🔒 Security Notes

1. **Never share your API token** publicly
2. **Never commit** `.env` file to Git
3. **Rotate tokens** periodically (every 90 days recommended)
4. **Use specific zone** (not "All zones") for security
5. **Limit permissions** to only what's needed

---

## 🐛 Troubleshooting

### Token Not Working?

1. **Check token is copied correctly:**
   - No extra spaces
   - Complete token copied

2. **Verify permissions:**
   - Go back to API Tokens page
   - Check token has all 5 permissions

3. **Check zone ID matches:**
   - Zone ID should be: `4dca478276634dc9a69b51de85530f00`
   - Verify in domain overview page

4. **Test token manually:**
   ```bash
   curl -X GET "https://api.cloudflare.com/client/v4/zones/4dca478276634dc9a69b51de85530f00" \
     -H "Authorization: Bearer YOUR_TOKEN_HERE" \
     -H "Content-Type: application/json"
   ```

### Can't See Token After Creation?

- ⚠️ Tokens are only shown once!
- You'll need to create a new token
- Delete the old one if needed

---

## ✅ Success Checklist

- [ ] Token created successfully
- [ ] Token copied and saved
- [ ] Token added to `.env` file
- [ ] Zone ID added: `4dca478276634dc9a69b51de85530f00`
- [ ] Account ID added: `d130e5ca3f42a08b5ab9917e99874c16`
- [ ] Development server restarted
- [ ] Token tested and working

---

## 📚 Next Steps

After creating your token:

1. ✅ Add to `.env` file
2. ✅ Test the connection
3. ✅ Read [Cloudflare API Setup Guide](./CLOUDFLARE_API_SETUP.md)
4. ✅ Start using Cloudflare API in your code!

---

**Need Help?** Check the [Cloudflare API Documentation](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/)

