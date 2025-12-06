# 🚀 Phase 2: Core Features - Complete Documentation

## Status: ✅ COMPLETED

This document provides comprehensive documentation for all Phase 2 features that have been implemented in SmartDiningOS.

---

## 📋 Table of Contents

1. [Menu Management System](#1-menu-management-system)
2. [QR Code System](#2-qr-code-system)
3. [Order Management](#3-order-management)
4. [Customer Interface](#4-customer-interface)

---

## 1. Menu Management System

### Overview

Complete CRUD system for managing restaurant menu items with category management, image uploads, and availability controls.

### API Endpoints

#### GET `/api/menu/items`
**Description**: Get all menu items with filtering and pagination

**Query Parameters**:
- `restaurantId` (string, optional) - Filter by restaurant
- `category` (string, optional) - Filter by category (use "all" for all categories)
- `dietaryType` (string, optional) - Filter by dietary type (VEG, NON_VEG, VEGAN, OTHER)
- `available` (boolean, optional) - Filter by availability
- `page` (number, default: 1) - Page number
- `limit` (number, default: 20) - Items per page

**Response**:
```json
{
  "items": [...],
  "total": 100,
  "page": 1,
  "limit": 20,
  "totalPages": 5
}
```

**Location**: `app/api/menu/items/route.ts`

---

#### GET `/api/menu/items/:id`
**Description**: Get single menu item by ID

**Response**:
```json
{
  "id": "clx...",
  "name": "Pizza Margherita",
  "description": "Classic Italian pizza",
  "price": 12.99,
  "category": "Main Course",
  "dietaryType": "VEG",
  "available": true,
  "image": "https://...",
  "restaurantId": "clx...",
  "createdAt": "2025-01-24T...",
  "updatedAt": "2025-01-24T..."
}
```

**Location**: `app/api/menu/items/[id]/route.ts`

---

#### POST `/api/menu/items`
**Description**: Create new menu item (Admin only)

**Authentication**: Required (ADMIN role)

**Request Body**:
```json
{
  "name": "Pizza Margherita",
  "description": "Classic Italian pizza with tomato and mozzarella",
  "price": 12.99,
  "category": "Main Course",
  "dietaryType": "VEG",
  "image": "https://cloudinary.com/...",
  "available": true,
  "restaurantId": "clx..."
}
```

**Validation**:
- `name`: Required, 1-100 characters
- `description`: Optional, max 500 characters
- `price`: Required, positive number
- `category`: Required, non-empty string
- `dietaryType`: Optional, enum (VEG, NON_VEG, VEGAN, OTHER), default: OTHER
- `image`: Optional, valid URL or empty string
- `available`: Optional, boolean, default: true
- `restaurantId`: Required, valid CUID

**Response**: Created menu item object (201 status)

**Location**: `app/api/menu/items/route.ts`

---

#### PUT `/api/menu/items/:id`
**Description**: Update menu item (Admin only)

**Authentication**: Required (ADMIN role)

**Request Body** (all fields optional):
```json
{
  "name": "Updated Name",
  "description": "Updated description",
  "price": 14.99,
  "category": "Appetizers",
  "dietaryType": "NON_VEG",
  "image": "https://...",
  "available": false
}
```

**Response**: Updated menu item object

**Location**: `app/api/menu/items/[id]/route.ts`

---

#### DELETE `/api/menu/items/:id`
**Description**: Delete menu item (Admin only)

**Authentication**: Required (ADMIN role)

**Response**: 204 No Content on success

**Location**: `app/api/menu/items/[id]/route.ts`

---

#### GET `/api/menu/categories`
**Description**: Get all categories for a restaurant

**Query Parameters**:
- `restaurantId` (string, optional) - Filter by restaurant

**Response**:
```json
{
  "categories": ["Appetizers", "Main Course", "Desserts", "Beverages"]
}
```

**Location**: `app/api/menu/categories/route.ts`

---

#### POST `/api/menu/categories`
**Description**: Create new category (Admin only)

**Authentication**: Required (ADMIN role)

**Request Body**:
```json
{
  "name": "Appetizers",
  "restaurantId": "clx..."
}
```

**Response**: Created category name

**Location**: `app/api/menu/categories/route.ts`

---

### Features Implemented

#### ✅ CRUD Operations
- **Create**: Full menu item creation with validation
- **Read**: List and single item retrieval with filtering
- **Update**: Partial updates supported
- **Delete**: Soft delete capability

#### ✅ Category Management
- Dynamic category creation
- Category-based filtering
- Automatic category extraction from menu items
- Category list endpoint

#### ✅ Image Upload and Storage
- Image URL support (Cloudinary recommended)
- Image validation (URL format)
- Image display in menu items
- Image upload component (`components/menu/image-upload.tsx`)

#### ✅ Menu Item Availability Toggle
- Boolean `available` field
- Toggle in admin interface
- Filtering by availability
- Visual indicators (unavailable badge)

#### ✅ Price Management
- Decimal price support
- Price validation (positive numbers)
- Price display formatting
- Currency support (via restaurant settings)

#### ✅ Description and Details
- Optional description field (max 500 chars)
- Dietary type classification (VEG, NON_VEG, VEGAN, OTHER)
- Category assignment
- Timestamps (createdAt, updatedAt)

---

### Components

#### MenuList Component
**Location**: `components/menu/menu-list.tsx`

**Features**:
- Grid layout for menu items
- Category filtering
- Dietary type filtering
- Search functionality
- Pagination support
- Loading and error states

#### MenuItemCard Component
**Location**: `components/menu/menu-item-card.tsx`

**Features**:
- Image display
- Price formatting
- Availability badge
- Dietary type indicators
- Add to cart functionality
- Admin actions (edit, delete, duplicate)

#### MenuForm Component
**Location**: `components/menu/menu-form.tsx`

**Features**:
- Create/Edit form
- Form validation (React Hook Form + Zod)
- Image upload integration
- Category autocomplete
- Dietary type selector
- Price input with validation

#### CategorySelector Component
**Location**: `components/menu/category-selector.tsx`

**Features**:
- Dropdown with existing categories
- New category creation
- Category filtering

#### ImageUpload Component
**Location**: `components/menu/image-upload.tsx`

**Features**:
- Image preview
- URL input
- Cloudinary integration support
- Image validation

---

### Client API Functions

**Location**: `lib/api/menu.ts`

**Functions**:
- `fetchMenuItems(params)` - Get menu items with filters
- `fetchMenuItem(id)` - Get single menu item
- `createMenuItem(data)` - Create menu item
- `updateMenuItem(id, data)` - Update menu item
- `deleteMenuItem(id)` - Delete menu item
- `fetchCategories(restaurantId)` - Get categories

---

## 2. QR Code System

### Overview

Complete QR code generation and table management system for contactless ordering.

### API Endpoints

#### POST `/api/qr/generate`
**Description**: Generate QR code for a table (Admin only)

**Authentication**: Required (ADMIN role)

**Request Body**:
```json
{
  "tableId": "clx..."
}
```

**Response**:
```json
{
  "qrCode": "data:image/png;base64,...",
  "url": "http://localhost:3000/table/1?restaurant=clx...",
  "table": {
    "id": "clx...",
    "number": 1,
    "restaurantId": "clx..."
  }
}
```

**Location**: `app/api/qr/generate/route.ts`

---

#### GET `/api/qr/table/:number`
**Description**: Get table information by table number (Public)

**Query Parameters**:
- `restaurant` (string, optional) - Restaurant ID filter

**Response**:
```json
{
  "table": {
    "id": "clx...",
    "number": 1,
    "qrCode": "unique-qr-string",
    "capacity": 4,
    "status": "available",
    "restaurantId": "clx...",
    "restaurant": {
      "id": "clx...",
      "name": "Restaurant Name",
      "address": "...",
      "phone": "...",
      "logo": "..."
    },
    "qrUrl": "http://localhost:3000/table/1?restaurant=clx..."
  }
}
```

**Location**: `app/api/qr/table/[number]/route.ts`

---

#### GET `/api/tables`
**Description**: Get all tables with filtering

**Query Parameters**:
- `restaurantId` (string, optional) - Filter by restaurant
- `status` (string, optional) - Filter by status

**Response**:
```json
{
  "tables": [
    {
      "id": "clx...",
      "number": 1,
      "qrCode": "unique-qr-string",
      "capacity": 4,
      "status": "available",
      "restaurantId": "clx...",
      "restaurant": {...},
      "_count": {
        "orders": 0
      }
    }
  ]
}
```

**Location**: `app/api/tables/route.ts`

---

#### POST `/api/tables`
**Description**: Create new table (Admin only)

**Authentication**: Required (ADMIN role)

**Request Body**:
```json
{
  "number": 1,
  "restaurantId": "clx...",
  "capacity": 4,
  "diningArea": "Main Hall"
}
```

**Response**: Created table with QR code

**Location**: `app/api/tables/route.ts`

---

#### PUT `/api/tables/:id`
**Description**: Update table (Admin only)

**Authentication**: Required (ADMIN role)

**Request Body** (all fields optional):
```json
{
  "number": 2,
  "capacity": 6,
  "status": "occupied",
  "diningArea": "Outdoor"
}
```

**Response**: Updated table object

**Location**: `app/api/tables/[id]/route.ts`

---

### Features Implemented

#### ✅ Unique QR Code Per Table
- Auto-generated unique QR code string
- QR code stored in database
- One-to-one table-to-QR mapping

#### ✅ Table-to-QR Mapping
- Table number to QR code lookup
- Restaurant-scoped QR codes
- URL generation with restaurant parameter

#### ✅ QR Code Scanning
- Public endpoint for QR scanning
- Table information retrieval
- Restaurant context included

#### ✅ Dynamic Menu Loading by Table
- Table-specific menu view
- Restaurant context from table
- Menu filtered by restaurant

#### ✅ Table Status Management
- Status field (available, occupied, reserved)
- Status updates via API
- Status filtering

---

### Components

#### QRDisplay Component
**Location**: `components/qr/qr-display.tsx`

**Features**:
- QR code image display
- Print functionality
- Download QR code
- Table information display
- Restaurant branding

#### QRScanner Component
**Location**: `components/qr/qr-scanner.tsx`

**Features**:
- Camera-based QR scanning
- Manual QR code entry
- Table lookup
- Navigation to menu view

#### TableManagement Component
**Location**: `components/tables/table-management.tsx`

**Features**:
- Table list display
- Create new tables
- Generate QR codes
- Update table status
- Delete tables
- Table capacity management

---

### Services

#### QR Service
**Location**: `core/services/qr.service.ts`

**Functions**:
- `generateQRCode(data)` - Generate QR code image
- `generateTableURL(tableNumber, restaurantId, baseUrl)` - Generate table URL

---

## 3. Order Management

### Overview

Complete order management system with cart functionality, order creation, and status tracking.

### API Endpoints

#### POST `/api/orders`
**Description**: Create new order

**Request Body**:
```json
{
  "items": [
    {
      "menuItemId": "clx...",
      "quantity": 2,
      "specialInstructions": "No onions"
    }
  ],
  "tableId": "clx...",
  "restaurantId": "clx...",
  "userId": "clx...",
  "specialInstructions": "Please serve quickly"
}
```

**Response**:
```json
{
  "order": {
    "id": "clx...",
    "orderNumber": "ORD-20250124-001",
    "status": "PENDING",
    "totalAmount": 25.98,
    "items": [...],
    "table": {...},
    "restaurant": {...},
    "createdAt": "2025-01-24T..."
  }
}
```

**Location**: `app/api/orders/route.ts`

---

#### GET `/api/orders/:id`
**Description**: Get order details

**Query Parameters**: None

**Response**: Full order object with items, table, restaurant, payment

**Location**: `app/api/orders/[id]/route.ts`

---

#### PUT `/api/orders/:id/status`
**Description**: Update order status

**Authentication**: Required (ADMIN, STAFF, or KITCHEN role)

**Request Body**:
```json
{
  "status": "CONFIRMED"
}
```

**Valid Statuses**:
- `PENDING` - Order placed, awaiting confirmation
- `CONFIRMED` - Order confirmed by restaurant
- `PREPARING` - Order being prepared
- `READY` - Order ready for serving
- `SERVED` - Order served to customer
- `COMPLETED` - Order completed
- `CANCELLED` - Order cancelled

**Response**: Updated order object

**Location**: `app/api/orders/[id]/status/route.ts`

---

#### GET `/api/orders`
**Description**: Get orders with filtering

**Query Parameters**:
- `tableId` (string, optional) - Filter by table
- `restaurantId` (string, optional) - Filter by restaurant
- `status` (string, optional) - Filter by status
- `userId` (string, optional) - Filter by user

**Response**:
```json
{
  "orders": [...]
}
```

**Note**: Non-admin users only see their own orders

**Location**: `app/api/orders/route.ts`

---

### Features Implemented

#### ✅ Add Items to Cart
- Add menu items with quantity
- Special instructions per item
- Cart persistence (localStorage)
- Duplicate item handling (quantity increment)

#### ✅ Modify Quantities
- Increase/decrease quantity
- Remove item when quantity reaches 0
- Real-time total calculation
- Quantity validation

#### ✅ Remove Items
- Remove individual items
- Clear entire cart
- Cart state management

#### ✅ Order Creation
- Convert cart to order
- Order number generation
- Total amount calculation
- Order item creation
- Table and restaurant association

#### ✅ Order Status Updates
- Status transition management
- Role-based status updates
- Real-time status updates (via WebSocket or polling)
- Status history tracking

#### ✅ Order History
- Filter orders by various criteria
- Order details retrieval
- User-specific order filtering
- Restaurant-specific order filtering

#### ✅ Cart Store (Zustand with Persistence)
- Persistent cart storage (localStorage)
- Table and restaurant context
- Loading and error states
- Checkout functionality

---

### Cart Store

**Location**: `stores/cart-store.ts`

**Interface**:
```typescript
interface CartStore {
  items: CartItem[];
  tableId?: string;
  restaurantId?: string;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  addItem: (menuItem, quantity?, specialInstructions?) => void;
  removeItem: (menuItemId) => void;
  updateQuantity: (menuItemId, quantity) => void;
  updateSpecialInstructions: (menuItemId, instructions) => void;
  clearCart: () => void;
  setTable: (tableId, restaurantId) => void;
  getTotal: () => number;
  getItemCount: () => number;
  checkout: (userId?) => Promise<OrderResponse>;
}
```

**Features**:
- ✅ Zustand state management
- ✅ Persistence middleware (localStorage)
- ✅ Cart operations (add, remove, update)
- ✅ Special instructions per item
- ✅ Table and restaurant context
- ✅ Total and item count calculations
- ✅ Checkout functionality
- ✅ Loading and error states

**Storage Key**: `smart-dining-cart`

---

### Components

#### Cart Component
**Location**: `components/cart/cart.tsx`

**Features**:
- Cart item list
- Quantity controls
- Item removal
- Special instructions editing
- Total calculation
- Checkout button
- Empty cart state
- Mobile-optimized design

#### OrderTracking Component
**Location**: `components/orders/order-tracking.tsx`

**Features**:
- Order details display
- Status visualization
- Real-time status updates
- Order items list
- Total amount display
- Cancel order (if pending/confirmed)
- Connection status indicator (Live/Polling)

#### OrderManagement Component
**Location**: `components/orders/order-management.tsx`

**Features**:
- Order list with filtering
- Status updates
- Order details view
- Search functionality
- Pagination

---

### Client API Functions

**Location**: `lib/api/orders.ts`

**Functions**:
- `createOrder(data)` - Create new order
- `getOrder(id)` - Get order details
- `getOrders(params)` - Get filtered orders
- `updateOrderStatus(id, status)` - Update order status

---

## 4. Customer Interface

### Overview

Complete customer-facing interface for browsing menus, managing cart, and tracking orders.

### Pages

#### `/table/[tableNumber]`
**Description**: Table-specific menu view

**Route Parameters**:
- `tableNumber` (string) - Table number

**Query Parameters**:
- `restaurant` (string, optional) - Restaurant ID

**Features**:
- ✅ Restaurant information display
- ✅ Menu browsing by category
- ✅ Search functionality
- ✅ Dietary type filtering
- ✅ Add to cart functionality
- ✅ Cart sidebar (desktop)
- ✅ Cart drawer (mobile)
- ✅ Mobile-first responsive design
- ✅ QR code context (table number)

**Component**: `CustomerMenuView`
**Location**: `components/customer/customer-menu-view.tsx`
**Page**: `app/table/[tableNumber]/page.tsx`

---

#### `/order/[orderId]`
**Description**: Order tracking page

**Route Parameters**:
- `orderId` (string) - Order ID

**Features**:
- ✅ Order details display
- ✅ Order items list
- ✅ Status tracking
- ✅ Real-time status updates
- ✅ Order cancellation (if pending/confirmed)
- ✅ Connection status (Live/Polling)
- ✅ Mobile-optimized design

**Component**: `OrderTracking`
**Location**: `components/orders/order-tracking.tsx`
**Page**: `app/order/[id]/page.tsx`

---

### Features Implemented

#### ✅ Mobile-First Responsive Design
- Responsive grid layouts
- Mobile cart drawer
- Touch-friendly controls
- Optimized for small screens
- Desktop sidebar cart

#### ✅ QR Code Scanning
- QR scanner component
- Table lookup by QR
- Automatic navigation to menu
- Manual table number entry

#### ✅ Menu Browsing by Category
- Category filtering
- Category selector component
- All categories option
- Category-based menu display

#### ✅ Cart Management
- Add items to cart
- Remove items
- Update quantities
- Special instructions
- Cart persistence
- Cart total calculation

#### ✅ Order Placement
- Checkout process
- Order creation
- Order confirmation
- Redirect to order tracking
- Error handling

#### ✅ Real-Time Order Tracking
- Order status display
- Status progress indicator
- Real-time updates (WebSocket or polling)
- Connection status indicator
- Status change notifications

#### ✅ Order History
- Order list retrieval
- Order filtering
- Order details view
- Status filtering

#### ✅ Real-Time Order Status Polling
- Fallback polling when WebSocket unavailable
- Configurable polling interval (5 seconds)
- Automatic polling stop on completion
- Connection status display

---

### Components

#### CustomerMenuView Component
**Location**: `components/customer/customer-menu-view.tsx`

**Features**:
- Restaurant header with logo
- Menu list integration
- Cart integration
- Mobile cart drawer
- Desktop cart sidebar
- Order creation
- Loading states
- Error handling

#### MenuList Component
**Location**: `components/menu/menu-list.tsx`

**Features**:
- Menu item grid
- Category filtering
- Dietary type filtering
- Search functionality
- Pagination
- Loading states

#### Cart Component
**Location**: `components/cart/cart.tsx`

**Features**:
- Cart item display
- Quantity controls
- Item removal
- Special instructions
- Total calculation
- Checkout button
- Empty state

---

## 📊 Implementation Summary

### API Endpoints Summary

| Feature | Endpoints | Status |
|---------|-----------|--------|
| Menu Management | 7 endpoints | ✅ Complete |
| QR Code System | 2 endpoints | ✅ Complete |
| Table Management | 4 endpoints | ✅ Complete |
| Order Management | 4 endpoints | ✅ Complete |

### Components Summary

| Component | Location | Status |
|-----------|----------|--------|
| MenuList | `components/menu/menu-list.tsx` | ✅ Complete |
| MenuItemCard | `components/menu/menu-item-card.tsx` | ✅ Complete |
| MenuForm | `components/menu/menu-form.tsx` | ✅ Complete |
| CategorySelector | `components/menu/category-selector.tsx` | ✅ Complete |
| ImageUpload | `components/menu/image-upload.tsx` | ✅ Complete |
| QRDisplay | `components/qr/qr-display.tsx` | ✅ Complete |
| QRScanner | `components/qr/qr-scanner.tsx` | ✅ Complete |
| TableManagement | `components/tables/table-management.tsx` | ✅ Complete |
| Cart | `components/cart/cart.tsx` | ✅ Complete |
| OrderTracking | `components/orders/order-tracking.tsx` | ✅ Complete |
| OrderManagement | `components/orders/order-management.tsx` | ✅ Complete |
| CustomerMenuView | `components/customer/customer-menu-view.tsx` | ✅ Complete |

### State Management

| Store | Location | Status |
|-------|----------|--------|
| Cart Store | `stores/cart-store.ts` | ✅ Complete |

---

## 🔗 Related Documentation

- **Features Overview**: See `FEATURES_DOCUMENTATION.md`
- **API Reference**: See `URLS.md`
- **Database Schema**: See `DATABASE_SCHEMA.md`
- **Project Status**: See `PROJECT_STATUS.md`

---

**Last Updated**: 2025-01-24  
**Phase Status**: ✅ COMPLETED  
**Next Phase**: Phase 3 - Advanced Features

