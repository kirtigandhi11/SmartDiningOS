# Quick Setup Guide: Free Services

Get SmartDiningOS running with **100% free services** for development and testing!

## ✅ Free Services Summary

| Service | Free Tier | What You Get |
|---------|-----------|--------------|
| **Resend** | ✅ Free | 3,000 emails/month (Magic Links) |
| **TextBee.dev** | ✅ Free | 50 SMS/day, 300/month (via Android) |
| **Twilio** | ✅ Free Trial | $15.50 credit + WhatsApp Sandbox |
| **PostgreSQL** | ✅ Free | Supabase/Railway/Neon free tier |

---

## 🚀 Quick Setup (5 Minutes)

### 1. Resend (Email - Magic Links) ✅ Already Done!

**Status:** ✅ Configured
- API Key: `re_ht7FQgTr_8dpQtmoy4erjkuatPw3Kkj8t`
- From Email: `onboarding@resend.dev`
- **Free:** 3,000 emails/month

**Test it:**
```bash
npx tsx scripts/test-resend.ts
```

---

### 2. TextBee.dev (SMS - OTP) - COMPLETELY FREE! 🎉

**Best Option:** Uses your Android phone - no third-party costs!

**Free Tier:**
- ✅ **50 SMS/day** free
- ✅ **300 SMS/month** free
- ✅ **No credit card required**
- ✅ **Uses your phone's SMS** (carrier charges may apply)

**Quick Setup:**

1. **Download TextBee app:**
   - Go to: https://textbee.dev
   - Download Android app (Android 7.0+)
   - Install on your Android device

2. **Generate API key:**
   - Open TextBee app
   - Generate API key
   - Copy API key and Device ID

3. **Connect device:**
   - Scan QR code in app
   - Device is now connected

4. **Add to `.env`:**
   ```env
   TEXTBEE_API_KEY="your-api-key"
   TEXTBEE_DEVICE_ID="your-device-id"
   TEXTBEE_API_URL="https://api.textbee.dev/api/v1"
   ```

5. **Test it:**
   ```bash
   npx tsx scripts/test-textbee.ts
   ```

**Cost:** $0 (uses your Android phone's SMS plan)

**Pros:**
- ✅ Completely free (no API costs)
- ✅ Private (data stays on your device)
- ✅ Open source
- ✅ Easy setup (5 minutes)

**Cons:**
- ❌ Requires Android device always connected
- ❌ Limited to 50 SMS/day on free tier
- ❌ Uses your phone's SMS plan

---

### 3. Twilio (WhatsApp/SMS - OTP) - FREE Setup

**Free Tier:**
- ✅ **$15.50 free credit** (enough for ~2,000 SMS)
- ✅ **WhatsApp Sandbox** (completely free for testing)
- ✅ **Voice calls** (~$0.013/minute)

**Quick Setup:**

1. **Sign up** (free, no credit card needed for sandbox):
   - Go to: https://www.twilio.com/try-twilio
   - Create account

2. **Get credentials:**
   - Dashboard → Account SID (starts with `AC`)
   - Dashboard → Auth Token (click to reveal)

3. **Enable WhatsApp Sandbox** (free):
   - Go to: Messaging → Try it out → Send a WhatsApp message
   - You'll see: "Join [code] to +1 415 523 8886"
   - Send that code from your WhatsApp to join sandbox
   - Now you can send WhatsApp messages for free!

4. **Add to `.env`:**
   ```env
   TWILIO_ACCOUNT_SID="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
   TWILIO_AUTH_TOKEN="your_auth_token_here"
   TWILIO_PHONE_NUMBER="+14155238886"  # Sandbox number (free)
   TEST_PHONE_NUMBER="+your-verified-number"  # Your WhatsApp number
   ```

5. **Test it:**
   ```bash
   npx tsx scripts/test-twilio-whatsapp.ts
   ```

**Cost:** $0 (free sandbox) → ~$0.0075/SMS after free credit

---

### 3. Development Mock Mode (100% Free)

**For local development, you can skip SMS/WhatsApp entirely:**

Add to `.env`:
```env
NODE_ENV="development"
MOCK_SMS="true"
```

**What happens:**
- OTP is logged to console instead of sending
- No API calls made
- Fast development
- **Completely free!**

**Example output:**
```
[MOCK] WhatsApp OTP to +1234567890: 123456
```

---

## 📊 Cost Comparison

### Development (Free)
- **Resend**: Free (3,000 emails/month)
- **Twilio Sandbox**: Free (unlimited testing)
- **Mock Mode**: Free (logs to console)
- **Total: $0/month** ✅

### Small Production (< 1,000 OTP/month)
- **Resend**: Free (3,000 emails/month)
- **Twilio**: ~$7.50/month (after free credit)
- **Total: ~$7.50/month** ✅

### Medium Production (1,000-5,000 OTP/month)
- **Resend**: Free (3,000 emails/month)
- **Twilio**: ~$37.50/month
- **Total: ~$37.50/month** ✅

---

## 🎯 Recommended Setup

### For Development:
```env
NODE_ENV="development"
MOCK_SMS="true"  # Logs OTP to console
RESEND_API_KEY="re_ht7FQgTr_8dpQtmoy4erjkuatPw3Kkj8t"  # Already set
```

### For Testing (Free):
```env
NODE_ENV="development"
MOCK_SMS="false"
# Option 1: TextBee (recommended - completely free)
TEXTBEE_API_KEY="your-api-key"
TEXTBEE_DEVICE_ID="your-device-id"
# Option 2: Twilio Sandbox
TWILIO_ACCOUNT_SID="your-sandbox-sid"
TWILIO_AUTH_TOKEN="your-sandbox-token"
TWILIO_PHONE_NUMBER="+14155238886"  # Sandbox (free)
RESEND_API_KEY="re_ht7FQgTr_8dpQtmoy4erjkuatPw3Kkj8t"
```

### For Production:
```env
NODE_ENV="production"
MOCK_SMS="false"
TWILIO_ACCOUNT_SID="your-production-sid"
TWILIO_AUTH_TOKEN="your-production-token"
TWILIO_PHONE_NUMBER="+your-twilio-number"  # Your Twilio number
RESEND_API_KEY="re_ht7FQgTr_8dpQtmoy4erjkuatPw3Kkj8t"
```

---

## 🧪 Testing Your Setup

### Test Resend (Email):
```bash
npx tsx scripts/test-resend.ts
```

### Test Twilio WhatsApp:
```bash
# First, join Twilio Sandbox:
# Send code from Twilio dashboard to +1 415 523 8886

# Then test:
npx tsx scripts/test-twilio-whatsapp.ts
```

### Test OTP Flow:
1. Start dev server: `npm run dev`
2. Go to: `http://localhost:3000/auth/login`
3. Try magic link (email) or OTP (WhatsApp/SMS)
4. Check console for mock output or check your phone

---

## 💡 Tips

1. **Use Mock Mode for Development**
   - Fastest development
   - No API calls
   - OTP visible in console

2. **Use Twilio Sandbox for Testing**
   - Free WhatsApp testing
   - Real delivery
   - Limited to verified numbers

3. **Upgrade When Needed**
   - Start with free tier
   - Upgrade only when you exceed limits
   - Twilio: $15.50 credit = ~2,000 SMS

---

## 📚 Resources

- **Resend**: https://resend.com (3,000 emails/month free)
- **Twilio**: https://www.twilio.com/try-twilio ($15.50 credit)
- **Twilio WhatsApp Sandbox**: Free for testing
- **Full Guide**: See `docs/FREE_SMS_WHATSAPP_OPTIONS.md`

---

## ✅ Checklist

- [x] Resend API key configured
- [ ] Twilio account created (optional)
- [ ] Twilio Sandbox joined (optional)
- [ ] Mock mode tested (development)
- [ ] OTP flow tested

---

**You're all set!** Start with mock mode for development, then add Twilio when you need real SMS/WhatsApp delivery.

