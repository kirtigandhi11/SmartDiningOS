# Order Management Documentation

## Overview

SmartDiningOS provides a comprehensive order management system with cart functionality, order creation, status tracking, and history management.

---

## 🔌 API Endpoints

### 1. Create New Order
**POST** `/api/orders`

Creates a new order from cart items.

**Request Body:**
```typescript
{
  items: Array<{
    menuItemId: string;
    quantity: number;
    specialInstructions?: string;
  }>;
  tableId?: string;
  restaurantId: string;
  userId?: string;
  specialInstructions?: string;
}
```

**Response:**
```typescript
{
  order: {
    id: string;
    orderNumber: string;
    status: OrderStatus;
    totalAmount: number;
    tableId?: string;
    userId?: string;
    restaurantId: string;
    items: OrderItem[];
    table?: { id: string; number: number };
    restaurant: { id: string; name: string };
    createdAt: string;
    updatedAt: string;
  }
}
```

**Status Codes:**
- `201` - Order created successfully
- `400` - Invalid request (missing items, invalid menu items)
- `500` - Server error

**Features:**
- ✅ Validates menu items exist and are available
- ✅ Calculates total amount automatically
- ✅ Generates unique order number
- ✅ Updates table status to "occupied" if tableId provided
- ✅ Creates order items in transaction

---

### 2. Get Order Details
**GET** `/api/orders/:id`

Retrieves detailed information about a specific order.

**Response:**
```typescript
{
  order: {
    id: string;
    orderNumber: string;
    status: OrderStatus;
    totalAmount: number;
    items: Array<{
      id: string;
      quantity: number;
      price: number;
      specialInstructions?: string;
      menuItem: {
        id: string;
        name: string;
        price: number;
        image?: string;
        description?: string;
      };
    }>;
    table?: { id: string; number: number };
    restaurant: {
      id: string;
      name: string;
      address?: string;
      phone?: string;
    };
    payment?: Payment;
    user?: { id: string; name: string; email: string };
    createdAt: string;
    updatedAt: string;
  }
}
```

**Status Codes:**
- `200` - Order found
- `404` - Order not found
- `403` - Unauthorized (if user tries to access another user's order)
- `500` - Server error

**Access Control:**
- ✅ Public access for order tracking (no authentication required)
- ✅ Users can only access their own orders (unless ADMIN)
- ✅ Admins can access all orders

---

### 3. Update Order Status
**PUT** `/api/orders/:id/status`

Updates the status of an order.

**Request Body:**
```typescript
{
  status: OrderStatus; // PENDING | CONFIRMED | PREPARING | READY | SERVED | COMPLETED | CANCELLED
}
```

**Response:**
```typescript
{
  order: OrderResponse
}
```

**Status Codes:**
- `200` - Status updated successfully
- `400` - Invalid status
- `403` - Unauthorized
- `404` - Order not found
- `500` - Server error

**Permissions:**
- ✅ **ADMIN, STAFF, KITCHEN**: Can update to any status
- ✅ **CUSTOMER**: Can only cancel their own orders
- ✅ Automatically updates table status when order completed/cancelled

**Table Status Updates:**
- When order is `COMPLETED` or `CANCELLED`:
  - Checks if table has other active orders
  - If no active orders, sets table status to "available"

---

### 4. Get Orders (Filtered)
**GET** `/api/orders`

Retrieves a list of orders with optional filters.

**Query Parameters:**
- `tableId` (optional) - Filter by table
- `restaurantId` (optional) - Filter by restaurant
- `status` (optional) - Filter by order status
- `userId` (optional) - Filter by user (Admin only)

**Response:**
```typescript
{
  orders: OrderResponse[]
}
```

**Status Codes:**
- `200` - Success
- `500` - Server error

**Access Control:**
- ✅ Non-admin users: Only see their own orders
- ✅ Admin users: See all orders (can filter by userId)
- ✅ Returns up to 50 most recent orders
- ✅ Ordered by creation date (newest first)

**Example:**
```
GET /api/orders?restaurantId=abc123&status=PENDING
GET /api/orders?tableId=xyz789
GET /api/orders?userId=user123
```

---

### 5. Update Order (Admin Only)
**PUT** `/api/orders/:id`

Updates order details (Admin only).

**Request Body:**
```typescript
{
  totalAmount?: number;
  // Note: Items cannot be updated after order creation
}
```

**Response:**
```typescript
{
  order: OrderResponse
}
```

**Status Codes:**
- `200` - Order updated
- `401` - Unauthorized (not admin)
- `404` - Order not found
- `500` - Server error

---

## 🛒 Cart Management (Zustand Store)

### Cart Store Location
`stores/cart-store.ts`

### Features

#### ✅ Add Items to Cart
```typescript
const { addItem } = useCartStore();

addItem(menuItem, quantity, specialInstructions);
```

**Behavior:**
- If item already exists, increases quantity
- If item is new, adds to cart
- Supports special instructions per item

#### ✅ Modify Quantities
```typescript
const { updateQuantity } = useCartStore();

updateQuantity(menuItemId, newQuantity);
```

**Behavior:**
- Updates quantity for specific item
- If quantity <= 0, automatically removes item

#### ✅ Remove Items
```typescript
const { removeItem } = useCartStore();

removeItem(menuItemId);
```

**Behavior:**
- Removes item from cart completely

#### ✅ Update Special Instructions
```typescript
const { updateSpecialInstructions } = useCartStore();

updateSpecialInstructions(menuItemId, instructions);
```

#### ✅ Clear Cart
```typescript
const { clearCart } = useCartStore();

clearCart();
```

**Behavior:**
- Removes all items
- Clears table and restaurant associations

#### ✅ Set Table & Restaurant
```typescript
const { setTable } = useCartStore();

setTable(tableId, restaurantId);
```

**Behavior:**
- Associates cart with a table and restaurant
- Required before checkout

#### ✅ Get Cart Totals
```typescript
const { getTotal, getItemCount } = useCartStore();

const total = getTotal(); // Total price
const count = getItemCount(); // Total item quantity
```

#### ✅ Checkout
```typescript
const { checkout } = useCartStore();

const order = await checkout(userId);
```

**Behavior:**
- Validates cart is not empty
- Validates restaurant ID is set
- Creates order via API
- Clears cart on success
- Returns created order

### Cart Persistence

**Storage:** LocalStorage (via Zustand persist middleware)
**Key:** `smart-dining-cart`

**Persisted Data:**
- Cart items
- Table ID
- Restaurant ID

**Note:** Cart persists across page refreshes and browser sessions.

---

## 📦 Order Status Flow

```
PENDING → CONFIRMED → PREPARING → READY → SERVED → COMPLETED
   ↓
CANCELLED
```

### Status Descriptions

| Status | Description | Who Can Set |
|--------|-------------|-------------|
| **PENDING** | Order placed, awaiting confirmation | System (default) |
| **CONFIRMED** | Order confirmed by restaurant | Admin, Staff |
| **PREPARING** | Order being prepared in kitchen | Admin, Staff, Kitchen |
| **READY** | Order ready for serving | Admin, Staff, Kitchen |
| **SERVED** | Order served to customer | Admin, Staff |
| **COMPLETED** | Order completed | Admin, Staff |
| **CANCELLED** | Order cancelled | Admin, Staff, Customer (own orders) |

---

## 🔄 Order Creation Flow

### 1. Customer Adds Items to Cart
```typescript
// Customer browses menu and adds items
addItem(menuItem, 2, "No onions");
addItem(anotherMenuItem, 1);
```

### 2. Customer Reviews Cart
```typescript
// View cart items, quantities, and total
const items = useCartStore(state => state.items);
const total = useCartStore(state => state.getTotal());
```

### 3. Customer Checks Out
```typescript
// Checkout creates order
const order = await checkout(userId);
// Cart is automatically cleared
// Redirects to order tracking page
```

### 4. Order Processing
```typescript
// Restaurant staff updates order status
await updateOrderStatus(orderId, "CONFIRMED");
await updateOrderStatus(orderId, "PREPARING");
await updateOrderStatus(orderId, "READY");
```

### 5. Order Completion
```typescript
// Mark order as served and completed
await updateOrderStatus(orderId, "SERVED");
await updateOrderStatus(orderId, "COMPLETED");
// Table status automatically updated to "available"
```

---

## 📊 Order History

### Get Order History

Use the filtered orders endpoint:

```typescript
// Get all orders for a user
const { orders } = await getOrders({ userId: userId });

// Get orders by status
const { orders } = await getOrders({ status: "COMPLETED" });

// Get orders for a restaurant
const { orders } = await getOrders({ restaurantId: restaurantId });
```

### Order History Features

- ✅ Filter by user, restaurant, table, or status
- ✅ Returns up to 50 most recent orders
- ✅ Includes full order details (items, payment, etc.)
- ✅ Ordered by creation date (newest first)

---

## 🎯 Usage Examples

### Example 1: Create Order from Cart
```typescript
import { useCartStore } from "@/stores/cart-store";

function CheckoutButton() {
  const { checkout, items, restaurantId } = useCartStore();
  
  const handleCheckout = async () => {
    if (!restaurantId) {
      alert("Please select a restaurant");
      return;
    }
    
    try {
      const order = await checkout();
      router.push(`/order/${order.id}`);
    } catch (error) {
      console.error("Checkout failed:", error);
    }
  };
  
  return (
    <button onClick={handleCheckout} disabled={items.length === 0}>
      Place Order
    </button>
  );
}
```

### Example 2: Update Order Status
```typescript
import { updateOrderStatus } from "@/lib/api/orders";
import { OrderStatus } from "@prisma/client";

async function confirmOrder(orderId: string) {
  try {
    const order = await updateOrderStatus(orderId, OrderStatus.CONFIRMED);
    console.log("Order confirmed:", order);
  } catch (error) {
    console.error("Failed to confirm order:", error);
  }
}
```

### Example 3: Get Order History
```typescript
import { getOrders } from "@/lib/api/orders";

async function loadOrderHistory(userId: string) {
  try {
    const { orders } = await getOrders({ userId });
    return orders;
  } catch (error) {
    console.error("Failed to load history:", error);
    return [];
  }
}
```

### Example 4: Cart Management
```typescript
import { useCartStore } from "@/stores/cart-store";

function CartComponent() {
  const {
    items,
    addItem,
    removeItem,
    updateQuantity,
    getTotal,
    clearCart,
  } = useCartStore();
  
  return (
    <div>
      {items.map(item => (
        <div key={item.menuItem.id}>
          <span>{item.menuItem.name}</span>
          <button onClick={() => updateQuantity(item.menuItem.id, item.quantity - 1)}>
            -
          </button>
          <span>{item.quantity}</span>
          <button onClick={() => updateQuantity(item.menuItem.id, item.quantity + 1)}>
            +
          </button>
          <button onClick={() => removeItem(item.menuItem.id)}>
            Remove
          </button>
        </div>
      ))}
      <div>Total: ${getTotal()}</div>
      <button onClick={clearCart}>Clear Cart</button>
    </div>
  );
}
```

---

## 🔐 Access Control

### Order Creation
- ✅ **Public** - Anyone can create an order
- ✅ Requires valid restaurant ID
- ✅ Validates menu items exist and are available

### Order Viewing
- ✅ **Public** - Order tracking pages are public
- ✅ Users can only view their own orders (unless ADMIN)
- ✅ Admins can view all orders

### Order Status Updates
- ✅ **ADMIN, STAFF, KITCHEN**: Can update to any status
- ✅ **CUSTOMER**: Can only cancel their own orders

### Order Updates
- ✅ **ADMIN only**: Can update order details

---

## 📝 Order Number Format

Order numbers are generated automatically:
```
ORD-{timestamp}-{randomString}
```

Example: `ORD-1763998911427-ECTGVSWR7`

---

## 🗂️ Related Files

### API Routes
- `app/api/orders/route.ts` - List and create orders
- `app/api/orders/[id]/route.ts` - Get and update order
- `app/api/orders/[id]/status/route.ts` - Update order status

### Client Functions
- `lib/api/orders.ts` - Order API client functions

### State Management
- `stores/cart-store.ts` - Cart store with Zustand

### Components
- `components/cart/cart.tsx` - Cart UI component
- `components/orders/order-management.tsx` - Order management UI
- `components/orders/order-tracking.tsx` - Order tracking UI
- `components/customer/customer-menu-view.tsx` - Customer menu with cart

---

## ✅ Feature Checklist

- ✅ Add items to cart
- ✅ Modify quantities
- ✅ Remove items
- ✅ Special instructions per item
- ✅ Order creation
- ✅ Order status updates
- ✅ Order history (via filtered GET)
- ✅ Cart store (Zustand with persistence)
- ✅ Table status updates
- ✅ Access control
- ✅ Order validation
- ✅ Real-time order tracking

---

## 🚀 Future Enhancements

- [ ] Order history endpoint (`GET /api/orders/history`)
- [ ] Order cancellation with refunds
- [ ] Order modification (before confirmation)
- [ ] Bulk order operations
- [ ] Order analytics
- [ ] Order notifications (WebSocket)

---

**Last Updated**: 2025-01-24
**Status**: ✅ Fully Implemented

