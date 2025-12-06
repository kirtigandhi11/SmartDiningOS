# Admin Order Area Management & Staff Assignment

## Overview

This feature allows admins to:
1. **Manage which orders are preparing in which kitchen areas (stations)**
2. **Arrange staff according to work** by assigning them to specific kitchen stations
3. **Set preparation time for menu items** to help with order timing and planning

## Features

### 1. Order Area Management

Admins can assign order items to specific kitchen stations for preparation.

**API Endpoints:**
- `POST /api/admin/orders/[orderId]/assign-station` - Assign order item to station
- `DELETE /api/admin/orders/[orderId]/assign-station` - Remove station assignment

**Component:** `components/admin/order-area-management.tsx`

**Features:**
- View all items in an order
- Assign items to kitchen stations
- See preparation status (pending, in-progress, ready)
- View preparation time for each item
- Bulk assign multiple items to a station
- Remove station assignments

### 2. Staff Station Assignment

Admins can assign staff members to specific kitchen stations.

**API Endpoints:**
- `POST /api/admin/stations/[stationId]/staff` - Assign staff to station
- `GET /api/admin/stations/[stationId]/staff` - Get all staff assigned to station
- `DELETE /api/admin/stations/[stationId]/staff` - Remove staff from station

**Component:** `components/admin/staff-station-assignment.tsx`

**Features:**
- View all staff assigned to a station
- Assign new staff members to stations
- Set staff roles (chef, assistant, supervisor, staff)
- Remove staff assignments
- See assignment history

### 3. Menu Item Preparation Time

Menu items can have a preparation time set (in minutes).

**Database Schema:**
```prisma
model MenuItem {
  preparationTime Int? @default(15) // Preparation time in minutes
}
```

**API Updates:**
- `POST /api/menu/items` - Create menu item with preparation time
- `PUT /api/menu/items/[id]` - Update menu item preparation time

**Features:**
- Set default preparation time (15 minutes)
- Update preparation time for existing items
- Display preparation time in order management

## Database Schema Changes

### MenuItem Model
```prisma
model MenuItem {
  preparationTime Int? @default(15) // Preparation time in minutes
}
```

### StationStaff Model (New)
```prisma
model StationStaff {
  id           String         @id @default(cuid())
  stationId    String
  staffId      String         // Staff member ID (userId from Staff model)
  role         String?        // e.g., "chef", "assistant", "supervisor"
  isActive     Boolean        @default(true)
  assignedAt   DateTime       @default(now())
  assignedBy   String?        // Admin/manager who assigned (userId)
  createdAt    DateTime       @default(now())
  updatedAt    DateTime       @updatedAt
  station      KitchenStation @relation(...)
  
  @@unique([stationId, staffId])
}
```

### KitchenStation Model (Updated)
```prisma
model KitchenStation {
  staff        StationStaff[]    // Staff assigned to this station
}
```

## Usage Examples

### Assign Order Item to Station

```typescript
// POST /api/admin/orders/[orderId]/assign-station
{
  "orderItemId": "clx123...",
  "stationId": "clx456..."
}
```

### Assign Staff to Station

```typescript
// POST /api/admin/stations/[stationId]/staff
{
  "staffId": "clx789...",
  "role": "chef"
}
```

### Create Menu Item with Preparation Time

```typescript
// POST /api/menu/items
{
  "name": "Grilled Chicken",
  "price": 25.99,
  "category": "Main Course",
  "preparationTime": 20, // 20 minutes
  "restaurantId": "clx..."
}
```

## Components

### OrderAreaManagement
- Displays order items with current station assignments
- Allows assigning/removing station assignments
- Shows preparation status and time
- Supports bulk operations

### StaffStationAssignment
- Lists all staff assigned to a station
- Allows adding new staff assignments
- Supports role management
- Shows assignment history

## Benefits

1. **Better Kitchen Organization** - Orders are organized by preparation area
2. **Efficient Staff Management** - Staff can be assigned to stations based on workload
3. **Accurate Timing** - Preparation times help estimate order completion
4. **Workload Distribution** - Admins can balance work across stations
5. **Real-time Tracking** - See which items are being prepared where

## Migration Steps

1. **Update Database Schema:**
   ```bash
   npx prisma migrate dev --name add_preparation_time_and_station_staff
   ```

2. **Update Existing Menu Items (Optional):**
   ```sql
   UPDATE "MenuItem" SET "preparationTime" = 15 WHERE "preparationTime" IS NULL;
   ```

3. **Use Components:**
   ```tsx
   import { OrderAreaManagement } from "@/components/admin/order-area-management";
   import { StaffStationAssignment } from "@/components/admin/staff-station-assignment";

   // In admin order page
   <OrderAreaManagement orderId={orderId} />

   // In station management page
   <StaffStationAssignment stationId={stationId} />
   ```

## Future Enhancements

- Automatic station assignment based on menu item stations
- Workload balancing algorithms
- Staff performance tracking per station
- Preparation time analytics
- Station capacity warnings

