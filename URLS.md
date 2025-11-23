# SmartDiningOS - Available URLs & Routes

## 🔐 Authentication Routes

- **`/auth/login`** - Login page
  - Login with email and password
  - Redirects to dashboard after successful login

---

## 👤 Admin Routes (Requires ADMIN role)

### Menu Management
- **`/menu`** - Menu Management Dashboard
  - View all menu items
  - Create, edit, and delete menu items
  - Search and filter by category
  - Pagination support

### Table Management
- **`/tables`** - Table Management Dashboard
  - View all tables
  - Create new tables
  - Generate QR codes for tables
  - Delete tables
  - View table status (available/occupied/reserved)

### Order Management
- **`/orders`** - Order Management Dashboard
  - View all orders
  - Filter orders by status, table, or date
  - Update order status
  - Manage orders for restaurant
  - Accessible to ADMIN, STAFF, and KITCHEN roles

### Dashboard
- **`/dashboard`** - Admin Dashboard
  - Overview page
  - Quick actions

---

## 🍽️ Customer Routes (Public)

### Table & Ordering
- **`/table/[tableNumber]`** - Customer Menu View
  - Example: `/table/1?restaurant=restaurant-id`
  - Browse menu items
  - Search and filter by category
  - Add items to cart
  - Place orders
  - View restaurant information

### Order Tracking
- **`/order/[orderId]`** - Order Tracking Page
  - Example: `/order/clx1234567890`
  - View order details
  - Track order status in real-time
  - View order items and total
  - Cancel order (if pending/confirmed)

---

## 🔌 API Routes

### Menu API
- **`GET /api/menu/items`** - List menu items
  - Query params: `restaurantId`, `category`, `available`, `page`, `limit`
- **`GET /api/menu/items/[id]`** - Get single menu item
- **`POST /api/menu/items`** - Create menu item (Admin)
- **`PUT /api/menu/items/[id]`** - Update menu item (Admin)
- **`DELETE /api/menu/items/[id]`** - Delete menu item (Admin)
- **`GET /api/menu/categories`** - Get all categories
  - Query params: `restaurantId`

### Category API
- **`GET /api/categories`** - Get all categories
  - Query params: `restaurantId`
- **`POST /api/categories`** - Create category (Admin)

### Table API
- **`GET /api/tables`** - List tables
  - Query params: `restaurantId`, `status`
- **`POST /api/tables`** - Create table (Admin)
- **`GET /api/tables/[id]`** - Get table details
- **`PUT /api/tables/[id]`** - Update table (Admin)
- **`DELETE /api/tables/[id]`** - Delete table (Admin)

### QR Code API
- **`POST /api/qr/generate`** - Generate QR code for table (Admin)
  - Body: `{ tableId: string }`
- **`GET /api/qr/table/[number]`** - Get table by number (Public)
  - Query params: `restaurant`

### Order API
- **`GET /api/orders`** - List orders
  - Query params: `tableId`, `restaurantId`, `status`, `userId`
- **`POST /api/orders`** - Create new order
  - Body: `{ items: [...], tableId?, restaurantId, userId?, specialInstructions? }`
- **`GET /api/orders/[id]`** - Get order details
- **`PUT /api/orders/[id]`** - Update order (Admin)
- **`PUT /api/orders/[id]/status`** - Update order status
  - Body: `{ status: OrderStatus }`

### Authentication API
- **`POST /api/auth/callback/credentials`** - NextAuth credentials callback
- **`GET /api/auth/session`** - Get current session
- **`POST /api/auth/signout`** - Sign out

---

## 📱 Example URLs

### For Testing

1. **Admin Login:**
   ```
   http://localhost:3000/auth/login
   ```

2. **Menu Management:**
   ```
   http://localhost:3000/menu
   ```

3. **Table Management:**
   ```
   http://localhost:3000/tables
   ```

4. **Order Management:**
   ```
   http://localhost:3000/orders
   ```

5. **Customer Menu (Table 1):**
   ```
   http://localhost:3000/table/1?restaurant=YOUR_RESTAURANT_ID
   ```

6. **Order Tracking:**
   ```
   http://localhost:3000/order/ORDER_ID
   ```

---

## 🔗 Quick Links

### Development URLs (Local)
- Base URL: `http://localhost:3000`
- Admin Dashboard: `http://localhost:3000/dashboard`
- Menu Management: `http://localhost:3000/menu`
- Table Management: `http://localhost:3000/tables`
- Order Management: `http://localhost:3000/orders`

### Production URLs
- Replace `localhost:3000` with your production domain
- Example: `https://yourdomain.com/table/1?restaurant=restaurant-id`

---

## 📝 Notes

- All admin routes require authentication and ADMIN role
- Customer routes (`/table/*` and `/order/*`) are public
- API routes follow RESTful conventions
- Query parameters are optional unless specified
- All dates/times are in ISO 8601 format

---

*Last Updated: Phase 2 Complete*

