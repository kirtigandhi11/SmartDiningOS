# Customer Experience Suite - Table-Based Menu Discovery

## Overview

A comprehensive table-based menu discovery system with QR code scanning, offline support, and graceful degradation for the best customer experience.

## Features

### 1. Dynamic QR Code Generation

**Enhanced QR Code Service:**
- High error correction (up to 30% damage tolerance)
- Dynamic generation with customizable options
- Table mapping database integration
- Physical → digital relationship tracking

**API Endpoints:**
- `POST /api/qr/generate` - Generate QR code for table
- `POST /api/qr/scan` - Process scanned QR code
- `GET /api/qr/table/[number]` - Get table by number

**Usage:**
```typescript
import { generateQRCode, generateRobustQRCode } from "@/core/services/qr.service";

// Standard QR code
const qrCode = await generateQRCode({
  tableNumber: 5,
  restaurantId: "rest-123",
  url: "/table/5?restaurant=rest-123"
});

// Robust QR code (high error correction)
const robustQR = await generateRobustQRCode({
  tableNumber: 5,
  restaurantId: "rest-123",
  url: "/table/5?restaurant=rest-123"
});
```

### 2. Table Mapping Database

**Physical → Digital Relationships:**
- Table ID mapping
- Physical location tracking
- Dining area association
- QR code storage and validation

**Database Schema:**
```prisma
model Table {
  id           String   @id @default(cuid())
  number       Int
  qrCode       String   @unique  // QR code data/reference
  restaurantId String
  diningArea   String?  // Physical location
  capacity     Int      @default(4)
  status       String   @default("available")
}
```

**Service Functions:**
- `createTableMapping()` - Create/update table mapping
- `getTableMapping()` - Get table by QR code or number
- `getRestaurantTables()` - Get all tables for fallback

### 3. Fallback Table Selection UI

**Component:** `TableFallbackSelector`

**Features:**
- Browse available tables
- Search by table number or dining area
- Visual table selection grid
- Manual table number entry
- Animated selection feedback

**Usage:**
```tsx
<TableFallbackSelector
  restaurantId="rest-123"
  restaurantName="The Gourmet Kitchen"
  onTableSelect={(tableNumber) => {
    router.push(`/table/${tableNumber}?restaurant=rest-123`);
  }}
/>
```

**When to Use:**
- QR code is damaged or unreadable
- Camera not available
- User prefers manual selection
- Network issues preventing QR scan

### 4. Mobile-Optimized QR Scanner

**Component:** `EnhancedQRScanner`

**Features:**
- Mobile-first design
- Back camera preference (better for QR scanning)
- Adaptive scanning area (larger on mobile)
- Visual scanning overlay
- Error handling with retry
- Success feedback animation
- Fallback options integrated

**Mobile Optimizations:**
- Larger scanning area on smaller screens
- Touch-friendly controls
- Portrait/landscape support
- Camera permission handling
- Low-light detection hints

**Usage:**
```tsx
<EnhancedQRScanner
  onScan={(data) => {
    // Handle scanned QR code
    router.push(data);
  }}
  restaurantId="rest-123"
  restaurantName="The Gourmet Kitchen"
  showFallback={true}
/>
```

### 5. Offline Capability

**Service Worker:** `public/offline-sw.js`

**Features:**
- Menu data caching
- Table information caching
- Automatic cache updates
- IndexedDB fallback
- Network-first strategy with cache fallback

**Offline Manager:** `lib/offline/offline-manager.ts`

**Functions:**
- `registerServiceWorker()` - Register SW
- `cacheMenuData()` - Cache menu for offline
- `getCachedMenuData()` - Retrieve cached data
- `isOnline()` - Check online status
- `setupOfflineListeners()` - Listen for online/offline events

**Usage:**
```typescript
import { 
  registerServiceWorker, 
  cacheMenuData, 
  getCachedMenuData 
} from "@/lib/offline/offline-manager";

// Register service worker (done automatically in layout)
await registerServiceWorker();

// Cache menu data when online
await cacheMenuData({
  menuItems: [...],
  tables: [...],
  restaurant: {...}
});

// Get cached data when offline
const cached = await getCachedMenuData();
if (cached) {
  // Use cached menu
}
```

### 6. Graceful Degradation

**Offline Page:** `app/offline/page.tsx`

**Features:**
- Friendly offline message
- Cached data availability indicator
- Retry connection button
- Use cached menu option
- Home navigation

**Degradation Strategy:**
1. **Online:** Full functionality with live data
2. **Offline with Cache:** Use cached menu data
3. **Offline without Cache:** Show offline page with options
4. **Network Error:** Automatic fallback to cache

**Implementation:**
- Service Worker intercepts requests
- Cache API for menu data
- IndexedDB for reliable storage
- Automatic retry on reconnection

## User Flow

### Standard Flow (QR Code)
```
1. Customer sits at table
2. Sees QR code on table
3. Opens camera/scanner
4. Scans QR code
5. Redirected to table menu
6. Menu loads (cached if offline)
```

### Fallback Flow (Damaged QR)
```
1. Customer sits at table
2. QR code is damaged/unreadable
3. Clicks "Can't scan? Select table"
4. Sees table selection UI
5. Selects table number
6. Redirected to table menu
```

### Offline Flow
```
1. Customer scans QR code
2. Network unavailable
3. Service Worker serves cached menu
4. Menu displays with offline indicator
5. Customer can browse and add to cart
6. Order submission queued for when online
```

## Components

### `EnhancedQRScanner`
- Mobile-optimized QR code scanner
- Error handling and retry
- Fallback options
- Visual feedback

### `TableFallbackSelector`
- Table browsing interface
- Search functionality
- Visual selection grid
- Manual entry option

### `ServiceWorkerRegister`
- Automatic service worker registration
- Online/offline event handling
- Cache management

### `OfflinePage`
- Offline state UI
- Cached data access
- Connection retry

## API Routes

### QR Code
- `POST /api/qr/generate` - Generate QR code (Admin)
- `POST /api/qr/scan` - Process scanned QR code
- `GET /api/qr/table/[number]` - Get table info

### Tables
- `GET /api/tables` - List tables
- `GET /api/tables?restaurantId=xxx` - Filter by restaurant

## Pages

### `/discover`
- Table discovery landing page
- QR scanner integration
- Table selector integration
- Restaurant info display

### `/table/[tableNumber]`
- Table-specific menu view
- Offline support
- Pre-caching on load

### `/offline`
- Offline state page
- Cached data access
- Connection status

## Configuration

### Service Worker
Service Worker is automatically registered via `ServiceWorkerRegister` component in root layout.

### Cache Strategy
- **Menu Data:** Network-first, cache fallback
- **Static Assets:** Cache-first
- **API Calls:** Network-first, cache fallback

### Offline Detection
- Browser `navigator.onLine` API
- Network event listeners
- Service Worker fetch interception

## Best Practices

### QR Code Generation
1. Use high error correction for physical QR codes
2. Include restaurant ID in URL
3. Store QR code reference in database
4. Regenerate if table number changes

### Offline Support
1. Pre-cache menu when user visits online
2. Cache table information
3. Show offline indicator
4. Queue actions for when online

### Mobile Optimization
1. Use back camera for QR scanning
2. Larger touch targets (48x48px minimum)
3. Responsive scanning area
4. Clear visual feedback

### Fallback UI
1. Always provide manual entry option
2. Show available tables clearly
3. Search functionality for large restaurants
4. Visual table selection grid

## Testing

### QR Scanner
```bash
# Test QR code generation
curl -X POST http://localhost:3000/api/qr/generate \
  -H "Content-Type: application/json" \
  -d '{"tableId": "table-123"}'

# Test QR scan processing
curl -X POST http://localhost:3000/api/qr/scan \
  -H "Content-Type: application/json" \
  -d '{"qrData": "/table/5?restaurant=rest-123"}'
```

### Offline Testing
1. Open DevTools → Application → Service Workers
2. Check "Offline" checkbox
3. Navigate to menu page
4. Verify cached menu loads
5. Test offline page appears when no cache

### Mobile Testing
1. Use Chrome DevTools device emulation
2. Test QR scanner on real device
3. Test camera permissions
4. Test offline mode on mobile

## Troubleshooting

### QR Scanner Not Working
- Check camera permissions
- Verify HTTPS (required for camera)
- Check browser compatibility
- Try fallback table selector

### Offline Not Working
- Verify Service Worker registered
- Check cache in DevTools
- Verify IndexedDB available
- Check browser support

### Table Not Found
- Verify table exists in database
- Check restaurant ID matches
- Verify QR code URL format
- Use fallback selector

## Related Documentation

- [QR Code System](./QR_CODE_SYSTEM.md)
- [Offline Support](./OFFLINE_SUPPORT.md)
- [Mobile Optimization](./MOBILE_OPTIMIZATION.md)

