# Free WhatsApp & SMS Options for OTP Verification

## Overview

For OTP verification via WhatsApp and SMS, here are free and low-cost options suitable for development and small-scale production.

---

## 🟢 Free Options

### 1. TextBee.dev (FREE - Uses Your Android Phone)

**Best for:** Complete free SMS using your own Android device

**Free Tier:**
- ✅ **50 SMS/day** free
- ✅ **300 SMS/month** free
- ✅ **1 Android device**
- ✅ **No credit card required**
- ✅ **Uses your phone's SMS** (no third-party costs)

**Setup:**
1. Download TextBee app from [https://textbee.dev](https://textbee.dev)
2. Install on Android device (Android 7.0+)
3. Generate API key in app
4. Scan QR code to connect
5. Use REST API to send SMS

**API Integration:**
```typescript
// TextBee API endpoint
POST https://api.textbee.dev/api/v1/gateway/devices/{DEVICE_ID}/send-sms
Headers: { 'x-api-key': 'YOUR_API_KEY' }
Body: {
  recipients: ['+1234567890'],
  message: 'Your OTP is: 123456'
}
```

**Configuration:**
```env
TEXTBEE_API_KEY="your-api-key"
TEXTBEE_DEVICE_ID="your-device-id"
TEXTBEE_API_URL="https://api.textbee.dev/api/v1"
```

**Pros:**
- ✅ Completely free (uses your phone's SMS plan)
- ✅ No credit card required
- ✅ Open source
- ✅ Private (data stays on your device)
- ✅ Easy setup (5 minutes)
- ✅ Works with any Android phone

**Cons:**
- ❌ Requires Android device always connected
- ❌ Limited to 50 SMS/day on free tier
- ❌ Uses your phone's SMS plan (carrier charges may apply)
- ❌ No WhatsApp support

**Pricing:**
- **Free**: 50/day, 300/month, 1 device
- **Pro**: $49.95/year (Black Friday), unlimited daily, 5,000/month, 5 devices

**Website:** [https://textbee.dev](https://textbee.dev)

---

### 2. Twilio (Free Trial - $15.50 Credit)

**Best for:** Production-ready, reliable service

**Free Tier:**
- **$15.50 free credit** when you sign up
- **WhatsApp Sandbox**: Free for testing (limited to verified numbers)
- **SMS**: ~$0.0075 per SMS (very cheap)
- **Voice**: ~$0.013 per minute

**Setup:**
1. Sign up at [https://www.twilio.com](https://www.twilio.com)
2. Get Account SID and Auth Token
3. Enable WhatsApp Sandbox (free for testing)
4. For production, get WhatsApp Business API approval

**Configuration:**
```env
TWILIO_ACCOUNT_SID="your-account-sid"
TWILIO_AUTH_TOKEN="your-auth-token"
TWILIO_PHONE_NUMBER="+1234567890"  # Your Twilio number
```

**Pros:**
- ✅ Reliable and production-ready
- ✅ Free trial credit ($15.50 = ~2,000 SMS)
- ✅ WhatsApp Business API support
- ✅ Voice call fallback
- ✅ Good documentation

**Cons:**
- ❌ Requires credit card (but free trial)
- ❌ WhatsApp Sandbox limited to verified numbers

---

### 2. TextLocal (Free Tier Available)

**Best for:** Indian market, SMS-focused

**Free Tier:**
- **100 SMS/day** free
- **WhatsApp**: Paid plans available
- **India-focused**: Great for Indian phone numbers

**Setup:**
1. Sign up at [https://www.textlocal.in](https://www.textlocal.in)
2. Get API key
3. Verify your mobile number

**Configuration:**
```env
TEXTLOCAL_API_KEY="your-api-key"
TEXTLOCAL_SENDER="TXTLCL"
```

**Pros:**
- ✅ 100 free SMS per day
- ✅ Good for Indian numbers
- ✅ Simple API

**Cons:**
- ❌ Limited to India
- ❌ WhatsApp requires paid plan

---

### 3. MSG91 (Free Tier)

**Best for:** Indian market, enterprise features

**Free Tier:**
- **100 SMS/day** free
- **WhatsApp**: Available on paid plans
- **2FA/OTP**: Optimized for OTP

**Setup:**
1. Sign up at [https://msg91.com](https://msg91.com)
2. Get API key
3. Verify sender ID

**Pros:**
- ✅ 100 free SMS per day
- ✅ OTP-optimized
- ✅ Good for Indian market

**Cons:**
- ❌ Limited to India
- ❌ WhatsApp requires paid plan

---

### 4. Vonage (Nexmo) - Free Trial

**Best for:** International SMS

**Free Tier:**
- **€2 free credit** when you sign up
- **SMS**: ~€0.005 per SMS
- **WhatsApp**: Available via API

**Setup:**
1. Sign up at [https://www.vonage.com](https://www.vonage.com)
2. Get API key and secret
3. Verify phone number

**Pros:**
- ✅ Free trial credit
- ✅ International support
- ✅ Good API

**Cons:**
- ❌ Requires credit card
- ❌ Limited free credit

---

## 🟡 Low-Cost Options (< $10/month)

### 5. AWS SNS (Amazon Simple Notification Service)

**Best for:** If already using AWS

**Pricing:**
- **SMS**: $0.00645 per SMS (very cheap)
- **WhatsApp**: Via Twilio integration
- **Free tier**: 100 SMS/month free (first 12 months)

**Setup:**
1. AWS account required
2. Enable SNS service
3. Configure IAM permissions

**Pros:**
- ✅ Very cheap SMS
- ✅ Scalable
- ✅ AWS integration

**Cons:**
- ❌ Requires AWS account
- ❌ More complex setup

---

### 6. MessageBird (Now Sinch)

**Best for:** International, WhatsApp Business API

**Pricing:**
- **SMS**: ~$0.01 per SMS
- **WhatsApp**: Business API available
- **Free trial**: Limited credits

**Pros:**
- ✅ WhatsApp Business API
- ✅ International support
- ✅ Good documentation

**Cons:**
- ❌ No permanent free tier
- ❌ More expensive than Twilio

---

## 🟢 Completely Free Options (Development Only)

### 7. Twilio WhatsApp Sandbox (Free Testing)

**Best for:** Development and testing

**Features:**
- ✅ Completely free for testing
- ✅ WhatsApp messaging
- ✅ Limited to sandbox numbers
- ✅ No credit card required for sandbox

**Setup:**
1. Sign up for Twilio (free)
2. Go to WhatsApp → Sandbox
3. Join sandbox by sending code to Twilio number
4. Use sandbox for testing

**Limitations:**
- ❌ Only works with verified sandbox numbers
- ❌ Not for production use
- ❌ Limited functionality

---

### 8. Mock SMS Services (Development)

**Best for:** Local development, testing

**Options:**
- **Mailtrap for SMS**: Mock SMS service
- **Local testing**: Log OTP to console
- **Development mode**: Skip actual SMS sending

**Implementation:**
```typescript
// Development mode - log OTP instead of sending
if (process.env.NODE_ENV === 'development') {
  console.log('OTP:', otp);
  return; // Skip actual SMS
}
```

**Pros:**
- ✅ Completely free
- ✅ No API limits
- ✅ Fast development

**Cons:**
- ❌ Not for production
- ❌ No actual delivery

---

## 📊 Comparison Table

| Service | Free Tier | SMS Cost | WhatsApp | Best For |
|---------|-----------|----------|----------|----------|
| **TextBee.dev** | 50/day, 300/month | Free* | ❌ | Free SMS via Android |
| **Twilio** | $15.50 credit | $0.0075/SMS | ✅ Sandbox | Production |
| **TextLocal** | 100 SMS/day | Paid after | ❌ | India |
| **MSG91** | 100 SMS/day | Paid after | ❌ | India |
| **Vonage** | €2 credit | €0.005/SMS | ✅ | International |
| **AWS SNS** | 100 SMS/month | $0.006/SMS | Via Twilio | AWS users |
| **Twilio Sandbox** | Unlimited | Free | ✅ | Testing |

*TextBee uses your Android phone's SMS plan (carrier charges may apply)

---

## 🎯 Recommended Setup for SmartDiningOS

### Development (Free)
```env
# Use Twilio Sandbox (free)
TWILIO_ACCOUNT_SID="your-sandbox-sid"
TWILIO_AUTH_TOKEN="your-sandbox-token"
TWILIO_PHONE_NUMBER="+14155238886"  # Sandbox number

# Or use mock mode
NODE_ENV="development"
MOCK_SMS="true"  # Log OTP to console
```

### Production (Low Cost)
```env
# Twilio (best value)
TWILIO_ACCOUNT_SID="your-production-sid"
TWILIO_AUTH_TOKEN="your-production-token"
TWILIO_PHONE_NUMBER="+1234567890"  # Your Twilio number

# Or TextLocal for India
TEXTLOCAL_API_KEY="your-api-key"
```

---

## 💡 Cost Estimation

### For 1,000 OTP messages/month:

- **Twilio**: ~$7.50/month (after free credit)
- **TextLocal**: Free (100/day = 3,000/month free)
- **MSG91**: Free (100/day = 3,000/month free)
- **AWS SNS**: ~$6.45/month (after free tier)

### For 10,000 OTP messages/month:

- **Twilio**: ~$75/month
- **TextLocal**: ~$500/month (paid plan)
- **MSG91**: ~$500/month (paid plan)
- **AWS SNS**: ~$64.50/month

---

## 🚀 Quick Start with Twilio (Free Trial)

1. **Sign up**: [https://www.twilio.com/try-twilio](https://www.twilio.com/try-twilio)
2. **Get credentials**: Account SID and Auth Token
3. **Enable WhatsApp Sandbox**: 
   - Go to Messaging → Try it out → Send a WhatsApp message
   - Follow instructions to join sandbox
4. **Configure**:
   ```env
   TWILIO_ACCOUNT_SID="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
   TWILIO_AUTH_TOKEN="your_auth_token"
   TWILIO_PHONE_NUMBER="+14155238886"  # Sandbox number
   ```
5. **Test**: Use the test script or API endpoint

---

## 📝 Implementation Notes

### Current SmartDiningOS Implementation

The system already supports:
- ✅ WhatsApp OTP via Twilio
- ✅ Voice call fallback
- ✅ Rate limiting
- ✅ OTP expiration

### To Use Free Options:

1. **Twilio Sandbox** (Free Testing):
   - Already configured in code
   - Just use sandbox credentials
   - Works immediately

2. **TextLocal/MSG91** (India):
   - Need to add API integration
   - Update `core/services/otp.service.ts`
   - Add provider selection logic

3. **Mock Mode** (Development):
   - Add environment variable check
   - Log OTP instead of sending
   - Fastest for development

---

## 🔧 Adding Free SMS Provider

Would you like me to:
1. Add TextLocal integration for free SMS (India)?
2. Add mock mode for development?
3. Set up Twilio Sandbox configuration?
4. Add provider selection (choose SMS/WhatsApp provider)?

---

## 📚 Resources

- **Twilio**: [https://www.twilio.com/docs/whatsapp](https://www.twilio.com/docs/whatsapp)
- **TextLocal**: [https://www.textlocal.in/api-documentation](https://www.textlocal.in/api-documentation)
- **MSG91**: [https://docs.msg91.com](https://docs.msg91.com)
- **Vonage**: [https://developer.vonage.com](https://developer.vonage.com)

---

## ✅ Recommendation

**For Development:**
- Use **Twilio Sandbox** (completely free)
- Or **mock mode** (log to console)

**For Production (India):**
- Use **TextLocal** or **MSG91** (100 free SMS/day)
- Or **Twilio** if international

**For Production (International):**
- Use **Twilio** ($15.50 free credit, then ~$0.0075/SMS)
- Most reliable and feature-rich

