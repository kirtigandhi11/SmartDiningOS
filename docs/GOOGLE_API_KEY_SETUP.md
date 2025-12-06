# Google Maps & Places API Key Setup

## Quick Setup

Your Google Maps API key has been configured. Add it to your `.env` file:

```env
# Google Maps & Places API
# Same API key can be used for both if both APIs are enabled
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="AIzaSyCxU7Ihl7qVY2MQoVkq3F5tb133H7wazQA"
NEXT_PUBLIC_GOOGLE_PLACES_API_KEY="AIzaSyCxU7Ihl7qVY2MQoVkq3F5tb133H7wazQA"
```

Or use the same key for both:

```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="AIzaSyCxU7Ihl7qVY2MQoVkq3F5tb133H7wazQA"
NEXT_PUBLIC_GOOGLE_PLACES_API_KEY="${NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}"
```

## Enable Required APIs

Make sure these APIs are enabled in your Google Cloud Console:

1. **Places API** - For address autocompletion
2. **Maps JavaScript API** - For map displays
3. **Geocoding API** - For address conversion

## Enable APIs

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select your project
3. Navigate to "APIs & Services" → "Library"
4. Search and enable:
   - Places API
   - Maps JavaScript API
   - Geocoding API

## Restrict API Key (Recommended)

1. Go to "APIs & Services" → "Credentials"
2. Click on your API key
3. Under "API restrictions":
   - Select "Restrict key"
   - Choose: Places API, Maps JavaScript API, Geocoding API
4. Under "Application restrictions":
   - Select "HTTP referrers"
   - Add: `localhost:3000/*`, `yourdomain.com/*`

## Test the Setup

After adding the API key to `.env`, restart your dev server:

```bash
npm run dev
```

Then test address autocomplete in the checkout flow:
1. Go to checkout
2. Navigate to address step
3. Start typing an address
4. You should see Google Places suggestions

## Features Enabled

With this API key, you now have:
- ✅ Address autocompletion in checkout
- ✅ Google Maps integration for order tracking
- ✅ Geocoding for address conversion
- ✅ Map displays in order tracking

## Security Notes

⚠️ **Important:**
- Never commit your `.env` file to version control
- Restrict your API key to specific APIs and domains
- Monitor usage in Google Cloud Console
- Set up billing alerts to avoid unexpected charges

## Free Tier

Google Maps Platform provides $200 free credit per month, which covers:
- 28,000 map loads
- 40,000 geocoding requests
- 17,000 Places API requests

This is typically sufficient for small to medium applications.

