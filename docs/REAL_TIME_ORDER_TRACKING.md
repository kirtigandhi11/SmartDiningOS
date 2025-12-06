# Real-Time Order Tracking System

## Overview

A comprehensive real-time order tracking system with live status updates, push notifications, haptic feedback, timeline visualization, kitchen progress tracking, map integration, in-app messaging, and photo upload capabilities.

## Features

### 1. Live Status Updates

- **Socket.io Events**: Real-time order status changes broadcasted to all connected clients
- **Push Notifications**: Firebase Cloud Messaging (FCM) for mobile push notifications
- **Haptic Feedback**: Vibration feedback for critical status changes
- **Fallback Polling**: Automatic fallback to HTTP polling if WebSocket is unavailable

### 2. Visual Tracking Interface

- **Timeline Visualization**: Visual timeline showing order status progression with estimated times
- **Kitchen View**: Real-time preparation progress bars for each order item
- **Map Integration**: Google Maps integration for pickup/delivery location tracking

### 3. Communication Tools

- **In-App Messaging**: Real-time chat between customers and restaurant staff
- **Special Request Modification**: Ability to modify special requests before preparation starts
- **Photo Upload**: Upload photos for issues/complaints with order items

## Technical Implementation

### Database Schema

#### Order Model Extensions
```prisma
model Order {
  // ... existing fields
  estimatedReadyAt DateTime?  // Estimated completion time
  estimatedPrepTime Int?       // Estimated prep time in minutes
  messages        OrderMessage[]
  statusHistory   OrderStatusHistory[]
  attachments     OrderAttachment[]
}
```

#### Order Status History
```prisma
model OrderStatusHistory {
  id          String      @id @default(cuid())
  orderId     String
  status      OrderStatus
  changedBy   String?     // User ID who changed status
  notes       String?     // Optional notes about status change
  createdAt   DateTime    @default(now())
  order       Order       @relation(...)
}
```

#### Order Messages
```prisma
model OrderMessage {
  id          String   @id @default(cuid())
  orderId     String
  senderId    String   // User ID (customer or staff)
  senderRole  UserRole
  message     String
  isRead      Boolean  @default(false)
  createdAt   DateTime @default(now())
  order       Order    @relation(...)
  sender      User     @relation(...)
}
```

#### Order Attachments
```prisma
model OrderAttachment {
  id          String   @id @default(cuid())
  orderId     String
  uploadedBy  String   // User ID
  fileUrl     String   // URL to uploaded file
  fileType    String   // image/jpeg, image/png, etc.
  fileName    String
  description String?  // Optional description
  createdAt   DateTime @default(now())
  order       Order    @relation(...)
}
```

### Socket.io Events

#### Server Events (`lib/socket/server.ts`)

**Enhanced Order Update Event:**
```typescript
emitOrderUpdate(orderId, status, restaurantId, {
  order?: OrderResponse,
  estimatedReadyAt?: Date,
  estimatedPrepTime?: number,
  changedBy?: string,
  notes?: string,
});
```

**Order Item Progress:**
```typescript
emitOrderItemProgress(orderId, itemId, {
  status: "pending" | "in-progress" | "ready",
  progress: number, // 0-100
}, restaurantId);
```

**Order Message:**
```typescript
emitOrderMessage(orderId, {
  id: string,
  senderId: string,
  senderRole: string,
  message: string,
  createdAt: Date,
}, restaurantId);
```

#### Client Events (`hooks/use-socket.ts`)

- `status-updated`: Order status changed
- `critical-status-update`: Critical status (READY, CANCELLED)
- `item-progress`: Item preparation progress update
- `new-message`: New message in order chat

### Push Notifications (FCM)

**Service:** `core/services/fcm.service.ts`

**Send Order Status Notification:**
```typescript
await sendOrderStatusNotification(
  fcmToken: string,
  orderNumber: string,
  status: OrderStatus,
  orderId: string
);
```

**Status Messages:**
- `CONFIRMED`: "Order Confirmed!"
- `PREPARING`: "Order Being Prepared"
- `READY`: "Order Ready! 🎉"
- `SERVED`: "Order Served"
- `COMPLETED`: "Order Completed"
- `CANCELLED`: "Order Cancelled"

### Haptic Feedback

**Service:** `lib/haptics/haptic-feedback.ts`

**Types:**
- `light`: 10ms vibration
- `medium`: 20ms vibration
- `heavy`: 50ms vibration
- `success`: [10, 50, 10]ms pattern
- `warning`: [20, 30, 20]ms pattern
- `error`: [50, 100, 50]ms pattern

**Auto-triggered for:**
- Order status changes
- Critical updates (READY, CANCELLED)
- New messages

### Components

#### Enhanced Order Tracking
**File:** `components/orders/enhanced-order-tracking.tsx`

Main component integrating all tracking features with tabbed interface:
- Timeline
- Kitchen Progress
- Messages
- Location
- Special Requests
- Photo Uploads

#### Order Timeline
**File:** `components/orders/order-timeline.tsx`

Visual timeline showing:
- Status progression
- Timestamps for each status change
- Estimated ready time
- Notes for status changes

#### Kitchen Progress View
**File:** `components/orders/kitchen-progress-view.tsx`

Real-time kitchen preparation tracking:
- Overall progress percentage
- Individual item progress bars
- Preparation status (pending, in-progress, ready)
- Special instructions display

#### Order Messaging
**File:** `components/orders/order-messaging.tsx`

In-app chat features:
- Real-time message delivery via Socket.io
- Role-based message styling
- Auto-scroll to latest message
- Read/unread status

#### Map Tracking
**File:** `components/orders/order-map-tracking.tsx`

Location features:
- Restaurant address display
- Google Maps embed
- Directions integration
- Estimated arrival time

#### Special Request Modifier
**File:** `components/orders/special-request-modifier.tsx`

Request modification:
- Edit special instructions before preparation
- Only available for PENDING/CONFIRMED orders
- Real-time updates

#### Photo Upload
**File:** `components/orders/order-attachment-upload.tsx`

Photo upload for issues:
- Image file selection
- Preview before upload
- Description field
- Max 5MB file size

## API Endpoints

### Order Status
- `PUT /api/orders/[id]/status` - Update order status with estimated times
- `GET /api/orders/[id]/status-history` - Get status history timeline

### Messages
- `GET /api/orders/[id]/messages` - Get all messages
- `POST /api/orders/[id]/messages` - Send a message

### Special Requests
- `PUT /api/orders/[id]/items/[itemId]/request` - Update special request

### Attachments
- `GET /api/orders/[id]/attachments` - Get all attachments
- `POST /api/orders/[id]/attachments` - Upload photo

## Environment Variables

```env
# WebSocket
NEXT_PUBLIC_ENABLE_WEBSOCKET="true"
NEXT_PUBLIC_SOCKET_URL="http://localhost:3000"

# Firebase Cloud Messaging
FIREBASE_PROJECT_ID="your-firebase-project-id"
FIREBASE_PRIVATE_KEY="your-firebase-private-key"
FIREBASE_CLIENT_EMAIL="your-firebase-client-email"

# Google Maps
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="your-google-maps-api-key"
```

## Setup Instructions

### 1. Database Migration

```bash

npm run db:push
```

### 2. Firebase Setup

1. Create a Firebase project at https://console.firebase.google.com
2. Enable Cloud Messaging
3. Download service account key
4. Add credentials to `.env`

### 3. Google Maps Setup

1. Create API key at https://console.cloud.google.com
2. Enable Maps JavaScript API and Embed API
3. Add API key to `.env`

### 4. Socket.io Server

Socket.io server is initialized automatically when Next.js server starts. Ensure `NEXT_PUBLIC_ENABLE_WEBSOCKET` is set to `"true"`.

## Usage Examples

### Update Order Status with Estimated Time

```typescript
await fetch(`/api/orders/${orderId}/status`, {
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    status: "PREPARING",
    estimatedPrepTime: 15, // minutes
    estimatedReadyAt: new Date(Date.now() + 15 * 60 * 1000),
    notes: "Started preparation",
  }),
});
```

### Send Message

```typescript
await fetch(`/api/orders/${orderId}/messages`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    message: "Can I get extra napkins?",
  }),
});
```

### Upload Photo

```typescript
const formData = new FormData();
formData.append("file", file);
formData.append("description", "Item arrived damaged");

await fetch(`/api/orders/${orderId}/attachments`, {
  method: "POST",
  body: formData,
});
```

## Mobile Optimization

- Responsive design for mobile/tablet
- Touch-friendly interface
- Haptic feedback for critical updates
- Push notifications for status changes
- Offline support with service worker

## Security

- Role-based access control for all endpoints
- Customers can only access their own orders
- File upload validation (type, size)
- Secure file storage in `public/uploads/orders/`
- Socket.io room-based isolation

## Performance

- Efficient Socket.io room management
- Polling fallback for unreliable connections
- Optimistic UI updates
- Image optimization for uploads
- Lazy loading for map components

