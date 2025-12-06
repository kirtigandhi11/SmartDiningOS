# Unified Cart & Checkout System

## Overview

The Unified Cart & Checkout system provides a seamless, secure, and intelligent shopping experience with real-time synchronization, advanced fraud prevention, and smart discount detection.

## Features

### 1. Cart Persistence

#### Zustand Store with localStorage Fallback
- Persistent cart storage using Zustand's persist middleware
- Automatic localStorage fallback
- Survives page refreshes and browser restarts
- Custom storage implementation with error handling

**Implementation:**
- Store: `stores/cart-store.ts`
- Storage: Custom localStorage wrapper with quota handling

**Usage:**
```tsx
import { useCartStore } from "@/stores/cart-store";

const { items, addItem, removeItem, getTotal } = useCartStore();
```

#### Guest Cart Migration
- Guest carts automatically migrate to authenticated accounts
- Seamless transition when user logs in
- Preserves cart items and preferences

**Migration Flow:**
1. User adds items as guest
2. User logs in/authenticates
3. Cart automatically migrates to user account
4. Real-time sync enabled across devices

### 2. Real-Time Cart Sync

#### Socket.io Integration
- Real-time cart synchronization across devices
- Automatic updates when cart changes on another device
- Conflict resolution based on last interaction timestamp

**Implementation:**
- Server: `lib/services/cart-sync.ts`
- Client Hook: `hooks/use-cart-socket.ts`

**Socket Events:**
- `join-cart` - Join user's cart room
- `leave-cart` - Leave cart room
- `cart-updated` - Full cart sync
- `cart-item-added` - Item added on another device
- `cart-item-removed` - Item removed on another device
- `cart-cleared` - Cart cleared on another device

**Usage:**
```tsx
import { useCartSocket } from "@/hooks/use-cart-socket";

const { isConnected } = useCartSocket();
// Cart automatically syncs across devices
```

### 3. Progressive Disclosure Checkout

#### Multi-Step Flow
1. **Cart Review** - Review items and apply promo codes
2. **Authentication** - OTP verification
3. **Order Details** - Special requests
4. **Address** - Delivery address with autocomplete
5. **Payment** - Payment method selection
6. **Confirmation** - Order confirmation

**Implementation:**
- Component: `components/checkout/enhanced-checkout-flow.tsx`
- Uses Framer Motion for smooth transitions
- Form validation with React Hook Form + Zod

### 4. Payment Method Detection

#### Card Type Detection from BIN
- Automatic card type detection (Visa, Mastercard, Amex, etc.)
- Real-time card number formatting
- Luhn algorithm validation
- Card number masking

**Supported Card Types:**
- Visa
- Mastercard
- American Express
- Discover
- Diners Club
- JCB
- UnionPay

**Implementation:**
- Service: `lib/services/payment-detection.ts`

**Usage:**
```tsx
import { detectCardType, getCardBrand, formatCardNumber } from "@/lib/services/payment-detection";

const cardType = detectCardType("4111111111111111"); // "visa"
const brand = getCardBrand(cardType); // "Visa"
const formatted = formatCardNumber("4111111111111111"); // "4111 1111 1111 1111"
```

### 5. Address Autocompletion

#### Google Places API Integration
- Real-time address suggestions
- Automatic field population
- Geocoding support
- Country restrictions

**Implementation:**
- Service: `lib/services/address-autocomplete.ts`

**Setup:**
1. Add Google Places API key to `.env`:
   ```
   NEXT_PUBLIC_GOOGLE_PLACES_API_KEY=your_api_key
   ```

2. Use in component:
   ```tsx
   import { initializeGooglePlaces, loadGooglePlacesScript } from "@/lib/services/address-autocomplete";
   
   useEffect(() => {
     loadGooglePlacesScript(apiKey).then(() => {
       initializeGooglePlaces(inputRef.current, (address) => {
         // Handle selected address
       });
     });
   }, []);
   ```

### 6. Special Occasion Discounts

#### Birthday/Anniversary Auto-Detection
- Automatic detection of birthdays and anniversaries
- Special occasion promotions
- Celebration animations

**Implementation:**
- Service: `lib/services/occasion-detection.ts`

**Usage:**
```tsx
import { detectOccasions } from "@/lib/services/occasion-detection";

const occasions = await detectOccasions(userId);
// Returns array of detected occasions
```

#### Viral Promo Sharing
- Share promo codes via WhatsApp, SMS, Email
- Referral tracking
- Reward system integration

**Component:**
- `components/promo/viral-promo-sharing.tsx`

**API:**
- `POST /api/promotions/share` - Track promo sharing

### 7. Fraud Prevention

#### Device Fingerprinting
- Unique device identification
- Browser fingerprint generation
- Fraud pattern detection
- Order validation

**Implementation:**
- Service: `lib/services/device-fingerprint.ts`

**Features:**
- User agent analysis
- Screen resolution tracking
- Timezone detection
- Hardware concurrency
- Device memory
- Cookie support

**Usage:**
```tsx
import { generateDeviceFingerprint, storeDeviceFingerprint } from "@/lib/services/device-fingerprint";

const fingerprint = generateDeviceFingerprint();
storeDeviceFingerprint();
```

**Fraud Checks:**
- Device fingerprint validation
- IP address tracking
- Order amount analysis
- Frequency checks
- Pattern detection

## API Endpoints

### Cart Sync
Socket.io events (see Socket.io API section)

### Order Creation
```
POST /api/orders
Body: {
  items: OrderItem[],
  tableId?: string,
  restaurantId: string,
  userId?: string,
  deviceFingerprint?: string,
  paymentMethod?: "CASH" | "UPI" | "CARD",
  deliveryAddress?: Address,
  paymentDetails?: PaymentDetails,
  discountAmount?: number,
  finalAmount?: number,
  promotionId?: string,
}
```

### Promo Sharing
```
POST /api/promotions/share
Body: {
  userId: string,
  promoCode: string,
  method: "whatsapp" | "sms" | "email" | "link",
}
```

## Components

### EnhancedCheckoutFlow
Complete checkout flow with all features:
- Progressive disclosure
- Payment detection
- Address autocomplete
- Fraud prevention

**Location:** `components/checkout/enhanced-checkout-flow.tsx`

### ViralPromoSharing
Promo code sharing component:
- Multiple sharing methods
- Referral tracking
- Reward display

**Location:** `components/promo/viral-promo-sharing.tsx`

## Setup

### 1. Environment Variables

```env
# Socket.io
NEXT_PUBLIC_ENABLE_WEBSOCKET=true
NEXT_PUBLIC_SOCKET_URL=http://localhost:3000

# Google Places API
NEXT_PUBLIC_GOOGLE_PLACES_API_KEY=your_google_places_api_key
```

### 2. Initialize Socket.io

See `docs/INTELLIGENT_MENU_SETUP.md` for Socket.io server setup.

### 3. Use Enhanced Checkout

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

## Security Features

1. **Device Fingerprinting**
   - Unique device identification
   - Fraud pattern detection
   - Order validation

2. **Payment Security**
   - Card number masking
   - PCI DSS compliance
   - Secure payment processing

3. **Cart Security**
   - User authentication required
   - Session validation
   - Rate limiting

## Performance Optimizations

1. **Cart Persistence**
   - Efficient localStorage usage
   - Quota management
   - Error handling

2. **Real-Time Sync**
   - Debounced updates
   - Conflict resolution
   - Optimistic updates

3. **Checkout Flow**
   - Code splitting
   - Lazy loading
   - Progressive enhancement

## Testing

### Test Cart Persistence
1. Add items to cart
2. Refresh page
3. Verify items persist

### Test Guest Migration
1. Add items as guest
2. Log in
3. Verify cart migrates

### Test Real-Time Sync
1. Open cart in two browser windows
2. Add item in one window
3. Verify other window updates

### Test Payment Detection
1. Enter card number
2. Verify card type detected
3. Verify formatting applied

### Test Address Autocomplete
1. Start typing address
2. Select from suggestions
3. Verify fields populated

## Future Enhancements

1. **Advanced Fraud Detection**
   - Machine learning models
   - Behavioral analysis
   - Risk scoring

2. **Enhanced Sharing**
   - Social media integration
   - QR code generation
   - Deep linking

3. **Cart Analytics**
   - Abandonment tracking
   - Conversion optimization
   - User behavior insights

