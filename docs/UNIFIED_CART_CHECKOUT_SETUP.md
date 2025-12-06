# Unified Cart & Checkout - Setup Guide

## Quick Start

### 1. Environment Variables

Add to `.env`:

```env
# Socket.io Configuration
NEXT_PUBLIC_ENABLE_WEBSOCKET=true
NEXT_PUBLIC_SOCKET_URL=http://localhost:3000

# Google Places API (Optional but recommended)
NEXT_PUBLIC_GOOGLE_PLACES_API_KEY=your_google_places_api_key
```

### 2. Install Dependencies

All required dependencies are already in `package.json`:
- `zustand` - State management
- `socket.io-client` - Real-time sync
- `react-hook-form` - Form handling
- `zod` - Validation
- `framer-motion` - Animations

### 3. Initialize Socket.io Server

The cart sync uses the same Socket.io server as menu updates. See `docs/INTELLIGENT_MENU_SETUP.md` for setup instructions.

### 4. Use Enhanced Checkout

Replace existing checkout component:

```tsx
// Before
import { CheckoutFlow } from "@/components/checkout/checkout-flow";

// After
import { EnhancedCheckoutFlow } from "@/components/checkout/enhanced-checkout-flow";

<EnhancedCheckoutFlow
  tableId={tableId}
  restaurantId={restaurantId}
  onComplete={handleComplete}
/>
```

### 5. Enable Cart Sync

The cart automatically syncs when:
- User is authenticated
- Socket.io is enabled
- `useCartSocket` hook is used

Add to your cart component:

```tsx
import { useCartSocket } from "@/hooks/use-cart-socket";

function CartComponent() {
  const { isConnected } = useCartSocket();
  // Cart automatically syncs
}
```

## Features Implemented

✅ **Cart Persistence** - Zustand with localStorage fallback  
✅ **Guest Cart Migration** - Automatic migration on login  
✅ **Real-Time Sync** - Socket.io cross-device synchronization  
✅ **Progressive Checkout** - Multi-step flow with smooth transitions  
✅ **Payment Detection** - Card type detection from BIN  
✅ **Address Autocomplete** - Google Places API integration  
✅ **Occasion Detection** - Birthday/anniversary auto-detection  
✅ **Viral Promo Sharing** - Share promo codes and earn rewards  
✅ **Fraud Prevention** - Device fingerprinting  

## Google Places API Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable "Places API"
4. Create API key
5. Restrict API key to Places API only
6. Add to `.env`:
   ```
   NEXT_PUBLIC_GOOGLE_PLACES_API_KEY=your_api_key
   ```

## Testing

### Test Cart Persistence
1. Add items to cart
2. Refresh page
3. Verify items persist

### Test Guest Migration
1. Add items as guest
2. Log in
3. Verify cart migrates automatically

### Test Real-Time Sync
1. Open cart in two browser windows/tabs
2. Add item in one window
3. Verify other window updates automatically

### Test Payment Detection
1. Enter card number starting with 4 (Visa)
2. Verify "Visa" badge appears
3. Verify card number formatting

### Test Address Autocomplete
1. Start typing address in address field
2. Select from Google Places suggestions
3. Verify all fields populate automatically

## Troubleshooting

**Cart not persisting:**
- Check localStorage is enabled
- Check browser storage quota
- Verify Zustand persist middleware is working

**Cart sync not working:**
- Verify `NEXT_PUBLIC_ENABLE_WEBSOCKET=true`
- Check Socket.io server is running
- Verify user is authenticated

**Address autocomplete not working:**
- Verify Google Places API key is set
- Check API key has Places API enabled
- Check browser console for errors

**Payment detection not working:**
- Verify card number has at least 4 digits
- Check card number format is correct

## File Structure

```
stores/
  cart-store.ts              # Enhanced cart store with migration

hooks/
  use-cart-socket.ts         # Real-time cart sync hook

lib/services/
  cart-sync.ts               # Socket.io cart sync service
  payment-detection.ts       # Card type detection
  address-autocomplete.ts   # Google Places integration
  device-fingerprint.ts      # Fraud prevention
  occasion-detection.ts      # Birthday/anniversary detection

components/
  checkout/
    enhanced-checkout-flow.tsx  # Complete checkout flow
  promo/
    viral-promo-sharing.tsx    # Promo sharing component

app/api/
  orders/
    route.ts                 # Updated with fraud prevention
  promotions/
    share/
      route.ts              # Promo sharing tracking
```

