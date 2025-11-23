# QR Code System Overview

## 📋 System Components

The QR Code System consists of four main components:

1. **QR Code Generation API** - Server-side QR code creation
2. **QR Scanner Component** - Client-side QR code scanning
3. **QR Display Component** - Display and management of generated QR codes
4. **Table-to-QR Mapping** - Database relationship between tables and QR codes

---

## 1. QR Code Generation API

### Location
- **Service**: `core/services/qr.service.ts`
- **API Route**: `app/api/qr/generate/route.ts`
- **Client API**: `lib/api/tables.ts` (generateTableQR function)

### Features

#### Service Functions (`qr.service.ts`)
- **`generateQRCode(data)`**: Generates QR code as PNG data URL
  - Uses `qrcode` library
  - Configurable width (300px), margin (2)
  - Returns base64 data URL
  
- **`generateQRCodeSVG(data)`**: Generates QR code as SVG string
  - Vector format for better scalability
  - Same configuration as PNG version
  
- **`generateTableURL(tableNumber, restaurantId, baseUrl)`**: Creates table-specific URL
  - Format: `{baseUrl}/table/{tableNumber}?restaurant={restaurantId}`
  - Example: `http://localhost:3000/table/5?restaurant=abc123`

#### API Endpoint (`/api/qr/generate`)
- **Method**: POST
- **Auth**: Admin only
- **Request Body**: `{ tableId: string }`
- **Response**: 
  ```json
  {
    "qrCode": "data:image/png;base64,...",
    "url": "http://localhost:3000/table/5?restaurant=abc123",
    "table": {
      "id": "...",
      "number": 5,
      "restaurantId": "..."
    }
  }
  ```

### Usage Example
```typescript
import { generateTableQR } from "@/lib/api/tables";

const result = await generateTableQR(tableId);
console.log(result.qrCode); // Base64 data URL
console.log(result.url);    // Table URL
```

---

## 2. QR Scanner Component

### Location
- **Component**: `components/qr/qr-scanner.tsx`

### Features
- **Real-time QR Code Scanning**: Uses `html5-qrcode` library
- **Camera Access**: Requests camera permissions automatically
- **Manual Input Fallback**: Allows manual table number entry
- **Error Handling**: Displays camera permission errors
- **Auto-stop**: Stops scanning after successful scan

### Props
```typescript
interface QRScannerProps {
  onScan: (data: string) => void;  // Called when QR code is scanned
  onClose?: () => void;             // Optional close handler
}
```

### Features
- ✅ Camera-based scanning (environment-facing camera)
- ✅ 10 FPS scanning rate
- ✅ 250x250px scan area
- ✅ Manual table number input fallback
- ✅ Automatic scanner cleanup on unmount
- ✅ Error messages for permission issues

### Usage Example
```tsx
<QRScanner 
  onScan={(scannedData) => {
    // Handle scanned QR code URL
    console.log("Scanned:", scannedData);
  }}
  onClose={() => setIsScannerOpen(false)}
/>
```

### Scanner Flow
1. User clicks "Start Scanner"
2. Component requests camera permission
3. Camera feed displays in scanner area
4. When QR code is detected, `onScan` is called
5. Scanner automatically stops
6. Component cleans up camera resources

---

## 3. QR Display Component

### Location
- **Component**: `components/qr/qr-display.tsx`

### Features
- **QR Code Display**: Shows generated QR code image
- **Download Functionality**: Download QR code as PNG
- **Print Support**: Opens print-friendly window
- **Link Copying**: Copy table URL to clipboard
- **Restaurant Branding**: Optional restaurant name display

### Props
```typescript
interface QRDisplayProps {
  qrCode: string;           // Base64 data URL of QR code
  url: string;              // Table URL
  tableNumber: number;      // Table number
  restaurantName?: string;  // Optional restaurant name
}
```

### Actions Available
1. **Download**: Downloads QR code as PNG file
   - Filename: `table-{number}-qr-code.png`
   
2. **Print**: Opens print dialog with formatted QR code
   - Includes table number and restaurant name
   - Optimized for printing
   
3. **Copy Link**: Copies table URL to clipboard
   - Shows toast notification on success

### Usage Example
```tsx
<QRDisplay 
  qrCode={qrData.qrCode}
  url={qrData.url}
  tableNumber={5}
  restaurantName="My Restaurant"
/>
```

---

## 4. Table-to-QR Mapping

### Database Schema

#### Table Model (`prisma/schema.prisma`)
```prisma
model Table {
  id           String     @id @default(cuid())
  number       Int        @unique
  qrCode       String     @unique  // Unique QR code identifier
  restaurantId String
  capacity     Int        @default(4)
  status       String     @default("available")
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt
  orders       Order[]
  restaurant   Restaurant @relation(...)
}
```

### QR Code Mapping Strategy

1. **QR Code Field**: Each table has a unique `qrCode` string
   - Generated on table creation: `table-{restaurantId}-{number}-{uuid}`
   - Stored in database for tracking

2. **URL Structure**: QR codes encode table URLs
   - Format: `/table/{number}?restaurant={restaurantId}`
   - Not dependent on QR code string

3. **Public Endpoint**: `/api/qr/table/[number]`
   - Validates table exists
   - Returns table and restaurant information
   - Used when customer scans QR code

### Table Creation Flow

1. **Create Table** (`POST /api/tables`)
   - Admin creates table with number and restaurant ID
   - System generates unique `qrCode` string
   - Table saved to database

2. **Generate QR Code** (`POST /api/qr/generate`)
   - Admin clicks "Generate QR" for a table
   - System fetches table information
   - Creates table URL using `generateTableURL()`
   - Generates QR code image from URL
   - Returns QR code data URL

3. **Auto-Generation** (Optional)
   - Tables can auto-generate QR codes on creation
   - Implemented in `TableManagement` component

### QR Code Lifecycle

```
┌─────────────┐
│ Create Table│
│   (Admin)   │
└──────┬──────┘
       │
       ▼
┌──────────────────┐
│ Generate QR Code │
│   (Admin)        │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Print/Display   │
│   QR Code        │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│ Customer Scans   │
│   QR Code        │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│ Redirect to      │
│ /table/{number}  │
└──────────────────┘
```

---

## Integration Points

### Table Management Component
- **Location**: `components/tables/table-management.tsx`
- **Features**:
  - List all tables
  - Create new tables
  - Generate/regenerate QR codes
  - Delete tables
  - Display QR codes in modal

### Customer Interface
- When customer scans QR code:
  1. QR code contains: `/table/5?restaurant=abc123`
  2. Browser navigates to that URL
  3. Page fetches table info from `/api/qr/table/5?restaurant=abc123`
  4. Customer sees menu for that table
  5. Orders are associated with table ID

---

## API Endpoints Summary

| Endpoint | Method | Auth | Purpose |
|----------|--------|------|---------|
| `/api/qr/generate` | POST | Admin | Generate QR code for table |
| `/api/qr/table/[number]` | GET | Public | Get table info by number |
| `/api/tables` | POST | Admin | Create table (auto-generates qrCode) |
| `/api/tables` | GET | Admin | List tables |

---

## Environment Variables

Required:
- `NEXTAUTH_URL`: Base URL for generating table URLs
  - Development: `http://localhost:3000`
  - Production: Your production domain

---

## Dependencies

### Packages Used
- `qrcode`: QR code generation (server-side)
- `html5-qrcode`: QR code scanning (client-side)
- `@prisma/client`: Database queries

### Libraries
- Next.js Image component for QR display
- Sonner for toast notifications
- Lucide React for icons

---

## Security Considerations

1. **Admin-Only Generation**: Only admins can generate QR codes
2. **Public Table Access**: Table lookup endpoint is public (required for scanning)
3. **Restaurant Filtering**: Tables are scoped by restaurant ID
4. **Unique Constraints**: Table numbers and QR codes are unique

---

## Future Enhancements

Potential improvements:
- [ ] QR code expiration/rotation
- [ ] QR code analytics (scan count, time)
- [ ] Batch QR code generation
- [ ] Custom QR code styling (colors, logo)
- [ ] QR code PDF export
- [ ] Short URL support for QR codes

