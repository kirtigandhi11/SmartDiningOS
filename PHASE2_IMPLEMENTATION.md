# 🚀 Phase 2: Core Features - Detailed Implementation Plan

## Overview

Phase 2 focuses on building the core functionality that makes SmartDiningOS operational. This includes menu management, QR code ordering, order processing, and the customer interface.

**Timeline**: 4-6 weeks (solo developer) | 2-3 weeks (team)

---

## 📋 Implementation Roadmap

### Week 1: Menu Management System

#### Day 1-2: Menu API Endpoints

**Tasks:**
1. Create menu items API routes
2. Implement CRUD operations
3. Add validation with Zod
4. Set up image upload handling

**Files to Create:**
- `app/api/menu/items/route.ts` - GET (list), POST (create)
- `app/api/menu/items/[id]/route.ts` - GET (single), PUT (update), DELETE
- `app/api/menu/categories/route.ts` - GET, POST
- `lib/validations/menu.ts` - Zod schemas

**API Endpoints:**
```
GET    /api/menu/items           - List all menu items
GET    /api/menu/items/:id       - Get single menu item
POST   /api/menu/items           - Create menu item (Admin)
PUT    /api/menu/items/:id       - Update menu item (Admin)
DELETE /api/menu/items/:id       - Delete menu item (Admin)
GET    /api/menu/categories      - Get all categories
POST   /api/menu/categories      - Create category (Admin)
```

#### Day 3-4: Menu Components

**Tasks:**
1. Build menu list component
2. Create menu item card
3. Build menu form (create/edit)
4. Add category selector

**Files to Create:**
- `components/menu/menu-list.tsx`
- `components/menu/menu-item-card.tsx`
- `components/menu/menu-form.tsx`
- `components/menu/category-selector.tsx`
- `components/menu/image-upload.tsx`

#### Day 5: Admin Menu Management Page

**Tasks:**
1. Create admin menu management page
2. Integrate all components
3. Add filtering and search
4. Implement pagination

**Files to Create:**
- `app/(admin)/menu/page.tsx`
- `app/(admin)/menu/new/page.tsx`
- `app/(admin)/menu/[id]/edit/page.tsx`

---

### Week 2: QR Code System

#### Day 1-2: QR Code Generation & Table Management

**Tasks:**
1. Create QR code generation API
2. Build table management system
3. Link QR codes to tables
4. Create table CRUD operations

**Files to Create:**
- `app/api/qr/generate/route.ts`
- `app/api/tables/route.ts` - GET, POST
- `app/api/tables/[id]/route.ts` - GET, PUT, DELETE
- `core/services/qr.service.ts`
- `core/services/table.service.ts`

**API Endpoints:**
```
POST   /api/qr/generate          - Generate QR code for table
GET    /api/tables               - List all tables
POST   /api/tables               - Create table (Admin)
GET    /api/tables/:id           - Get table details
PUT    /api/tables/:id           - Update table (Admin)
GET    /api/qr/table/:number     - Get table by QR code
```

#### Day 3-4: QR Scanner & Table Pages

**Tasks:**
1. Build QR scanner component
2. Create table-specific menu view
3. Implement QR code display
4. Add table status management

**Files to Create:**
- `components/qr/qr-scanner.tsx`
- `components/qr/qr-display.tsx`
- `app/table/[tableNumber]/page.tsx`
- `components/tables/table-manager.tsx`

---

### Week 3: Order Management

#### Day 1-2: Order API & Cart System

**Tasks:**
1. Create order API endpoints
2. Build client-side cart (Zustand)
3. Implement cart operations
4. Add order creation logic

**Files to Create:**
- `app/api/orders/route.ts` - GET, POST
- `app/api/orders/[id]/route.ts` - GET, PUT
- `app/api/orders/[id]/status/route.ts` - PUT
- `stores/cart-store.ts` - Zustand store
- `lib/validations/order.ts` - Zod schemas

**API Endpoints:**
```
GET    /api/orders               - List orders (filtered)
POST   /api/orders               - Create new order
GET    /api/orders/:id           - Get order details
PUT    /api/orders/:id           - Update order
PUT    /api/orders/:id/status    - Update order status
GET    /api/orders/history       - Get order history
```

#### Day 3-4: Order Components

**Tasks:**
1. Build cart component
2. Create order summary
3. Build order card
4. Implement order status badge

**Files to Create:**
- `components/orders/cart.tsx`
- `components/orders/cart-item.tsx`
- `components/orders/order-summary.tsx`
- `components/orders/order-card.tsx`
- `components/orders/order-status-badge.tsx`

#### Day 5: Order Tracking

**Tasks:**
1. Create order tracking page
2. Implement real-time updates (Socket.io)
3. Build order history view
4. Add order status updates

**Files to Create:**
- `app/order/[orderId]/page.tsx`
- `app/order/history/page.tsx`
- `components/orders/order-tracker.tsx`
- `hooks/use-order-status.ts`

---

### Week 4: Customer Interface

#### Day 1-2: Customer Menu View

**Tasks:**
1. Create mobile-optimized menu view
2. Implement category filtering
3. Add search functionality
4. Build menu item details modal

**Files to Create:**
- `app/(customer)/menu/page.tsx`
- `components/customer/menu-view.tsx`
- `components/customer/menu-filters.tsx`
- `components/customer/menu-item-details.tsx`

#### Day 3-4: Cart & Checkout

**Tasks:**
1. Build cart page
2. Create checkout form
3. Implement order placement
4. Add payment integration (basic)

**Files to Create:**
- `app/(customer)/cart/page.tsx`
- `app/(customer)/checkout/page.tsx`
- `components/customer/checkout-form.tsx`
- `components/customer/payment-method-selector.tsx`

#### Day 5: Integration & Testing

**Tasks:**
1. Integrate all components
2. Test complete order flow
3. Fix bugs and edge cases
4. Optimize performance

---

## 🛠️ Technical Implementation Details

### 1. Menu Management API

#### Request/Response Types

```typescript
// GET /api/menu/items
interface MenuItemsResponse {
  items: MenuItem[];
  total: number;
  page: number;
  limit: number;
}

// POST /api/menu/items
interface CreateMenuItemRequest {
  name: string;
  description?: string;
  price: number;
  category: string;
  image?: string;
  available: boolean;
  restaurantId: string;
}

// PUT /api/menu/items/:id
interface UpdateMenuItemRequest {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  image?: string;
  available?: boolean;
}
```

#### Validation Schema

```typescript
// lib/validations/menu.ts
import { z } from "zod";

export const menuItemSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(500).optional(),
  price: z.number().positive("Price must be positive"),
  category: z.string().min(1, "Category is required"),
  image: z.string().url().optional(),
  available: z.boolean().default(true),
  restaurantId: z.string().cuid(),
});
```

### 2. QR Code System

#### QR Code Generation

```typescript
// core/services/qr.service.ts
import QRCode from "qrcode";

export class QRCodeService {
  async generateTableQR(tableNumber: number, restaurantId: string): Promise<string> {
    const url = `${process.env.NEXT_PUBLIC_APP_URL}/table/${tableNumber}`;
    return await QRCode.toDataURL(url);
  }
  
  async generateQRCode(data: string): Promise<string> {
    return await QRCode.toDataURL(data);
  }
}
```

#### Table Management

```typescript
// API: POST /api/tables
interface CreateTableRequest {
  number: number;
  restaurantId: string;
  capacity?: number;
}

// Response includes QR code
interface TableResponse {
  id: string;
  number: number;
  qrCode: string;
  qrCodeImage: string; // Base64 data URL
  capacity: number;
  status: "available" | "occupied" | "reserved";
}
```

### 3. Order Management

#### Cart Store (Zustand)

```typescript
// stores/cart-store.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CartItem {
  menuItemId: string;
  menuItem: MenuItem;
  quantity: number;
  specialInstructions?: string;
}

interface CartStore {
  items: CartItem[];
  tableId?: string;
  addItem: (item: MenuItem, quantity?: number) => void;
  removeItem: (menuItemId: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item, quantity = 1) => {
        // Implementation
      },
      // ... other methods
    }),
    { name: "cart-storage" }
  )
);
```

#### Order Creation

```typescript
// POST /api/orders
interface CreateOrderRequest {
  tableId?: string;
  items: {
    menuItemId: string;
    quantity: number;
    specialInstructions?: string;
  }[];
  restaurantId: string;
}

interface OrderResponse {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  totalAmount: number;
  items: OrderItem[];
  createdAt: Date;
}
```

### 4. Customer Interface

#### Menu View Component Structure

```typescript
// components/customer/menu-view.tsx
export function MenuView({ tableNumber }: { tableNumber?: number }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: menuItems, isLoading } = useQuery({
    queryKey: ["menu-items", selectedCategory, searchQuery],
    queryFn: () => fetchMenuItems({ category: selectedCategory, search: searchQuery }),
  });
  
  // Render menu items
}
```

---

## 📁 File Structure After Phase 2

```
app/
├── (admin)/
│   └── menu/
│       ├── page.tsx
│       ├── new/
│       └── [id]/
│           └── edit/
├── (customer)/
│   ├── menu/
│   ├── cart/
│   └── checkout/
├── table/
│   └── [tableNumber]/
│       └── page.tsx
├── order/
│   ├── [orderId]/
│   └── history/
└── api/
    ├── menu/
    │   ├── items/
    │   └── categories/
    ├── qr/
    ├── tables/
    └── orders/

components/
├── menu/
│   ├── menu-list.tsx
│   ├── menu-item-card.tsx
│   ├── menu-form.tsx
│   └── category-selector.tsx
├── qr/
│   ├── qr-scanner.tsx
│   └── qr-display.tsx
├── orders/
│   ├── cart.tsx
│   ├── order-card.tsx
│   └── order-tracker.tsx
└── customer/
    ├── menu-view.tsx
    └── checkout-form.tsx

stores/
└── cart-store.ts

lib/
├── validations/
│   ├── menu.ts
│   └── order.ts
└── api/
    ├── menu.ts
    └── orders.ts

core/
└── services/
    ├── qr.service.ts
    └── table.service.ts
```

---

## ✅ Success Criteria

### Menu Management
- [ ] Admin can create, read, update, and delete menu items
- [ ] Menu items can be organized by categories
- [ ] Images can be uploaded and displayed
- [ ] Menu items can be filtered and searched

### QR Code System
- [ ] QR codes can be generated for each table
- [ ] QR codes link to table-specific menu views
- [ ] Tables can be managed (create, update, delete)
- [ ] QR codes can be scanned and displayed

### Order Management
- [ ] Customers can add items to cart
- [ ] Orders can be created from cart
- [ ] Order status can be tracked in real-time
- [ ] Order history is available

### Customer Interface
- [ ] Mobile-responsive menu view
- [ ] Cart functionality works correctly
- [ ] Checkout process is smooth
- [ ] Order tracking displays correctly

---

## 🚀 Getting Started

### Step 1: Menu Management API

Start by creating the menu items API endpoint:

```bash
# Create the API route
touch app/api/menu/items/route.ts
```

### Step 2: Build Components

Create the menu components one by one, starting with the menu list.

### Step 3: Test Each Feature

Test each feature thoroughly before moving to the next.

---

## 📝 Notes

- Use React Query for all server state
- Use Zustand for client state (cart)
- Implement optimistic updates for better UX
- Add loading states and error handling
- Ensure mobile-first responsive design
- Test on multiple devices

---

*Ready to begin implementation!*

