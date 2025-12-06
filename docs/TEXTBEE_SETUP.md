# TextBee.dev Setup Guide

## Quick Setup Steps

### 1. Device ID Configured ✅

Your TextBee Device ID has been added to `.env`:
```
TEXTBEE_DEVICE_ID="9761d0f9-4cce-4015-bfd5-ee06508685db"
```

### 2. Get Your API Key

1. **Open TextBee app** on your Android device
2. **Go to Settings** → **API Keys**
3. **Generate new API key** (or copy existing one)
4. **Copy the API key**

### 3. Add API Key to `.env`

Add this line to your `.env` file:
```env
TEXTBEE_API_KEY="your-api-key-here"
```

### 4. Complete `.env` Configuration

Your `.env` should have:
```env
# TextBee.dev SMS Gateway
TEXTBEE_API_KEY="your-api-key-here"
TEXTBEE_DEVICE_ID="9761d0f9-4cce-4015-bfd5-ee06508685db"
TEXTBEE_API_URL="https://api.textbee.dev/api/v1"
```

### 5. Test the Setup

```bash
npx tsx scripts/test-textbee.ts
```

Or set `TEST_PHONE_NUMBER` in `.env`:
```env
TEST_PHONE_NUMBER="+1234567890"  # Your phone number
```

## Troubleshooting

### Device Not Connected

If you get "Device not found" error:
1. Open TextBee app on Android
2. Make sure device is online
3. Check device is connected (green indicator)
4. Verify Device ID matches in app

### API Key Invalid

If you get authentication error:
1. Regenerate API key in TextBee app
2. Update `.env` with new key
3. Restart your application

### SMS Not Sending

1. Check Android device is online
2. Verify phone has SMS plan active
3. Check TextBee app is running
4. Verify phone number format (+country code)

## Free Tier Limits

- ✅ **50 SMS/day** free
- ✅ **300 SMS/month** free
- ✅ **1 device** on free tier

## Next Steps

Once configured:
1. Test SMS sending
2. Integrate with OTP flow
3. Monitor usage in TextBee app

## Support

- **TextBee Website**: https://textbee.dev
- **API Docs**: https://api.textbee.dev
- **GitHub**: Check TextBee GitHub for issues

