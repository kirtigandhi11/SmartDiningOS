# Complete URL Reference - SmartDiningOS

## 📋 Table of Contents
1. [Public Routes](#public-routes)
2. [Admin Routes](#admin-routes)
3. [Kitchen Routes](#kitchen-routes)
4. [Staff Routes](#staff-routes)
5. [Customer Routes](#customer-routes)
6. [API Routes](#api-routes)

---

## 🌐 Public Routes

### Home & Discovery
- **`/`** - Home page
- **`/discover`** - Restaurant discovery page

### Authentication
- **`/auth/login`** - Login page (Email/Password, OTP)
- **`/auth/magic-link/verify`** - Magic link verification page

### Public Order Pages
- **`/table/[tableNumber]`** - Customer menu view (Public)
  - Example: `/table/1?restaurant=restaurant-id`
  - Browse menu, add to cart, place orders
  - No authentication required

- **`/order/[orderId]`** - Order tracking page (Public)
  - Example: `/order/clx1234567890`
  - Track order status
  - No authentication required

### Offline
- **`/offline`** - Offline page (PWA)

---

## 👨‍💼 Admin Routes (Route Group: `(admin)`)

**⚠️ Note**: Route groups `(admin)` don't add `/admin` prefix in Next.js App Router!

### Dashboard
- **`/dashboard`** - Admin dashboard
  - Revenue stats, pending orders, active tables
  - Top selling items, recent orders

### Restaurant Management
- **`/restaurants`** - Restaurant management
  - Create, edit, delete restaurants
  - Manage restaurant settings

### Menu Management
- **`/menu`** - Menu management
  - Create, edit, delete menu items
  - **Set preparation time** for items
  - Manage categories
  - Bulk operations

### Table Management
- **`/tables`** - Table management
  - Create, edit, delete tables
  - Generate QR codes
  - View table status

### Kitchen Station Management
- **`/stations`** - Kitchen station management
  - Create stations with **categories** (ROTI, SABJI, DRINKS, etc.)
  - Edit station details
  - **Assign staff to stations** (Click "Staff" button)
  - Delete stations
  - View station capacity

### Order Management
- **`/orders`** - Order management
  - View all orders
  - Filter by status, table, date
  - **Order Area Management** (in order details):
    - **Auto-Assign by Category** button
    - Manual station assignment
    - Bulk assign items
    - View preparation status

### Inventory Management
- **`/inventory`** - Inventory management
  - View inventory items
  - Low stock alerts
  - Adjust quantities

### Analytics
- **`/analytics`** - Analytics dashboard
  - Revenue analytics
  - Order trends
  - Menu performance
  - Customer insights

### Payments
- **`/payments`** - Payment management
  - View payment history
  - Process refunds

### Settings
- **`/settings`** - Admin settings
  - General settings
  - Financial settings
  - Notifications
  - Security

---

## 👨‍🍳 Kitchen Routes (`/kitchen/*`)

### Kitchen Dashboard
- **`/kitchen`** - Kitchen display dashboard
  - View all active orders
  - Real-time updates
  - Filter by status

- **`/kitchen/orders`** - Active orders view
  - Same as `/kitchen`

- **`/kitchen/stats`** - Kitchen statistics
  - Performance metrics
  - Orders per hour

---

## 👔 Staff Routes (`/staff/*`)

### Staff Dashboard
- **`/staff`** - Staff dashboard
  - Table status overview
  - Active orders
  - Ready-to-serve queue
  - Notifications

- **`/staff/tables`** - Table management
  - Visual table grid
  - Update table status
  - View table details

- **`/staff/orders`** - Order management
  - View active orders
  - Mark orders as served
  - Assign orders

- **`/staff/profile`** - Staff profile
  - Personal information
  - Restaurant details

---

## 🍽️ Customer Routes

### Dashboard
- **`/dashboard`** - Customer dashboard (when logged in as CUSTOMER)
  - Order statistics
  - Total spending
  - Loyalty points
  - Recent orders

### Order History
- **`/orders/history`** - Order history
  - View past orders
  - Filter by date, restaurant, status
  - Reorder items

### Settings
- **`/settings`** - Customer settings
  - Profile information
  - Preferences
  - Notifications
  - Security

---

## 🔌 API Routes

### Authentication API
- **`POST /api/auth/otp/send`** - Send OTP via WhatsApp
- **`POST /api/auth/otp/verify`** - Verify OTP
- **`POST /api/auth/otp/voice`** - Send OTP via voice call
- **`POST /api/auth/magic-link/send`** - Send magic link
- **`GET /api/auth/magic-link/verify`** - Verify magic link
- **`POST /api/auth/logout`** - Logout
- **`POST /api/auth/refresh`** - Refresh token
- **`POST /api/auth/clear-cookies`** - Clear cookies
- **`GET/POST /api/auth/[...nextauth]`** - NextAuth handler

### Dashboard API
- **`GET /api/dashboard/stats`** - Get dashboard statistics

### Menu API
- **`GET /api/menu/items`** - List menu items
  - Query: `restaurantId`, `category`, `dietaryType`, `available`, `page`, `limit`
- **`POST /api/menu/items`** - Create menu item
  - Body: `{ name, price, category, preparationTime?, ... }`
- **`GET /api/menu/items/[id]`** - Get menu item
- **`PUT /api/menu/items/[id]`** - Update menu item
  - Body: `{ preparationTime?, ... }`
- **`DELETE /api/menu/items/[id]`** - Delete menu item
- **`POST /api/menu/items/bulk-delete`** - Bulk delete
- **`GET /api/menu/categories`** - Get categories
- **`POST /api/menu/categories`** - Create category
- **`GET /api/menu/items/[id]/stations`** - Get item stations

### Orders API
- **`GET /api/orders`** - List orders
  - Query: `tableId`, `restaurantId`, `status`, `userId`
- **`POST /api/orders`** - Create order
- **`GET /api/orders/[id]`** - Get order details
- **`PUT /api/orders/[id]`** - Update order
- **`PUT /api/orders/[id]/status`** - Update status
- **`POST /api/orders/[id]/confirm`** - Confirm order
- **`POST /api/orders/[id]/ready`** - Mark ready
- **`POST /api/orders/[id]/complete`** - Complete order
- **`POST /api/orders/[id]/cancel`** - Cancel order
- **`PUT /api/orders/[id]/modify`** - Modify order
- **`GET /api/orders/history`** - Order history
- **`GET /api/orders/queue`** - Order queue
- **`GET /api/orders/[id]/status-history`** - Status history
- **`GET /api/orders/[id]/messages`** - Order messages
- **`POST /api/orders/[id]/messages`** - Send message
- **`GET /api/orders/[id]/attachments`** - Get attachments
- **`POST /api/orders/[id]/attachments`** - Upload attachment

### Admin Order Management API ⭐ NEW
- **`POST /api/admin/orders/[orderId]/assign-station`** - Assign item to station
  - Body: `{ orderItemId, stationId }`
- **`DELETE /api/admin/orders/[orderId]/assign-station`** - Remove assignment
  - Query: `orderItemId`
- **`POST /api/admin/orders/auto-assign-stations`** - Auto-assign by category
  - Body: `{ orderId }`

### Kitchen Stations API
- **`GET /api/kitchen/stations`** - List stations
  - Query: `restaurantId` (required)
- **`POST /api/kitchen/stations`** - Create station
  - Body: `{ name, category, restaurantId, color?, capacity?, ... }`
- **`GET /api/kitchen/stations/[id]`** - Get station
- **`PUT /api/kitchen/stations/[id]`** - Update station
- **`DELETE /api/kitchen/stations/[id]`** - Delete station
- **`GET /api/kitchen/stations/[id]/orders`** - Get station orders
- **`GET /api/kitchen/station/[station]`** - Get station by name
- **`GET /api/kitchen/orders`** - Get kitchen orders
- **`GET /api/kitchen/orders/[id]`** - Get order details
- **`PUT /api/kitchen/orders/[id]/status`** - Update order status
- **`POST /api/kitchen/orders/[id]/assign`** - Assign to station
- **`GET /api/kitchen/stats`** - Kitchen statistics

### Admin Station Staff API ⭐ NEW
- **`POST /api/admin/stations/[stationId]/staff`** - Assign staff
  - Body: `{ staffId, role? }`
- **`GET /api/admin/stations/[stationId]/staff`** - Get station staff
- **`DELETE /api/admin/stations/[stationId]/staff`** - Remove staff
  - Query: `staffId`

### Staff API
- **`GET /api/staff`** - List all staff (Admin)
  - Query: `restaurantId`
- **`GET /api/staff/dashboard`** - Staff dashboard data
- **`GET /api/staff/orders`** - Staff orders
- **`POST /api/staff/orders/[id]/assign`** - Assign order
- **`POST /api/staff/orders/[id]/serve`** - Mark served
- **`GET /api/staff/tables`** - Staff tables
- **`PUT /api/staff/tables/[id]/status`** - Update table status
- **`GET /api/staff/notifications`** - Get notifications

### Tables API
- **`GET /api/tables`** - List tables
  - Query: `restaurantId`, `status`, `diningArea`
- **`POST /api/tables`** - Create table
- **`GET /api/tables/[id]`** - Get table
- **`PUT /api/tables/[id]`** - Update table
- **`DELETE /api/tables/[id]`** - Delete table
- **`POST /api/tables/assign`** - Assign table
- **`POST /api/tables/[id]/clean`** - Mark table clean

### QR Code API
- **`POST /api/qr/generate`** - Generate QR code
  - Body: `{ tableId }`
- **`GET /api/qr/table/[number]`** - Get table QR
  - Query: `restaurant`
- **`POST /api/qr/scan`** - Scan QR code

### Restaurants API
- **`GET /api/restaurants`** - List restaurants
- **`POST /api/restaurants`** - Create restaurant
- **`GET /api/restaurants/[id]`** - Get restaurant
- **`PUT /api/restaurants/[id]`** - Update restaurant
- **`DELETE /api/restaurants/[id]`** - Delete restaurant

### Categories API
- **`GET /api/categories`** - Get categories
  - Query: `restaurantId`
- **`POST /api/categories`** - Create category

### Promotions API
- **`GET /api/promotions`** - List promotions
- **`POST /api/promotions`** - Create promotion
- **`POST /api/promotions/apply`** - Apply promotion
- **`GET /api/promotions/occasions`** - Get occasions
- **`POST /api/promotions/share`** - Share promotion

### Payments API
- **`POST /api/payments/create`** - Create payment
- **`POST /api/payments/verify`** - Verify payment
- **`POST /api/payments/refund`** - Process refund
- **`GET /api/payments/[id]`** - Get payment
- **`GET /api/payments/order/[orderId]`** - Get order payments
- **`POST /api/payments/webhook/razorpay`** - Razorpay webhook
- **`POST /api/payments/webhook/stripe`** - Stripe webhook

### Inventory API
- **`GET /api/inventory`** - List inventory
- **`POST /api/inventory`** - Create inventory item
- **`GET /api/inventory/[id]`** - Get inventory item
- **`PUT /api/inventory/[id]`** - Update inventory
- **`DELETE /api/inventory/[id]`** - Delete inventory
- **`POST /api/inventory/[id]/adjust`** - Adjust quantity
- **`GET /api/inventory/low-stock`** - Get low stock items
- **`POST /api/inventory/order/[orderId]/deduct`** - Deduct for order

### Analytics API
- **`GET /api/analytics/dashboard`** - Dashboard analytics
- **`GET /api/analytics/revenue`** - Revenue analytics
- **`GET /api/analytics/orders`** - Order analytics
- **`GET /api/analytics/menu`** - Menu performance
- **`GET /api/analytics/customers`** - Customer analytics

### Customer API
- **`GET /api/customers/preferences`** - Get preferences
- **`PUT /api/customers/preferences`** - Update preferences

### Recommendations API
- **`GET /api/recommendations`** - Get recommendations
  - Query: `userId` (required), `restaurantId?`, `limit?`

### Cart API
- **`POST /api/cart/sync`** - Sync cart

### Upload API
- **`POST /api/upload`** - Upload file (images)

### Socket API
- **`GET /api/socket/io`** - Socket.io endpoint

### Health API
- **`GET /api/health`** - Health check

### Test API
- **`POST /api/test/resend`** - Test Resend email

---

## 🎯 Quick Reference by Role

### Admin URLs (No `/admin` prefix!)
```
/dashboard               - Dashboard
/restaurants             - Restaurants
/menu                    - Menu (with prep time)
/tables                  - Tables
/stations                - Stations (with categories & staff)
/orders                  - Orders (with area management)
/inventory               - Inventory
/analytics               - Analytics
/payments                - Payments
/settings                - Settings
```

### Kitchen URLs
```
/kitchen                 - Kitchen dashboard
/kitchen/orders          - Active orders
/kitchen/stats           - Statistics
```

### Staff URLs
```
/staff                   - Staff dashboard
/staff/tables            - Table management
/staff/orders            - Order management
/staff/profile           - Profile
```

### Customer URLs
```
/dashboard               - Customer dashboard
/table/[number]          - Menu view (public)
/order/[id]              - Order tracking (public)
/orders/history          - Order history
/settings                - Settings
```

---

## 🔑 Key Features by URL

### Category-Based Stations
- **`/admin/stations`** - Create stations with categories
- **`/admin/stations`** - Click "Staff" to assign staff
- **`/admin/orders`** - View order → "Auto-Assign by Category"

### Preparation Time
- **`/admin/menu`** - Edit menu item → Set preparation time

### Order Area Management
- **`/admin/orders`** - View order → Order Area Management section

---

## 📝 Notes

- All admin routes require ADMIN role
- Kitchen routes require KITCHEN, STAFF, or ADMIN role
- Staff routes require STAFF, KITCHEN, or ADMIN role
- Customer routes require CUSTOMER role or are public
- API routes require authentication (except `/api/health`)
- Dynamic routes use `[param]` notation
- Query parameters shown with `?param=value`

---

**Last Updated**: Includes all category-based station features and order area management

