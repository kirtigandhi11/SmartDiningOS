# SmartDiningOS - Available URLs & Routes

## 🔐 Authentication Routes

- **`/auth/login`** - Login page
  - Login with email and password
  - OTP verification via WhatsApp/Voice
  - Redirects to dashboard after successful login

---

## 👤 Admin Routes (Requires ADMIN role)

**⚠️ Important**: Routes in `(admin)` route group don't add `/admin` prefix to URLs!

### Dashboard
- **`/dashboard`** - Admin Dashboard
  - Revenue statistics (today, week, month)
  - Pending orders overview
  - Active tables count
  - Top selling items
  - Recent orders
  - Quick actions

### Restaurant Management
- **`/restaurants`** - Restaurant Management Dashboard
  - View all restaurants
  - Create new restaurants
  - Edit restaurant details
  - Delete restaurants
  - Manage restaurant settings (currency, timezone, logo)

### Menu Management (Intelligent Menu System)
- **`/menu`** - Menu Management Dashboard
  - View all menu items with real-time updates
  - Create, edit, and delete menu items
  - **Set preparation time** for each menu item (in minutes)
  - Search and filter by category
  - Enhanced dietary filters with allergen detection
  - Real-time price and availability updates
  - Pagination support
  - Bulk operations
  - Optimized performance with code splitting
  - Image lazy loading

### Table Management
- **`/tables`** - Table Management Dashboard
  - View all tables
  - Create new tables
  - Generate QR codes for tables
  - Delete tables
  - View table status (available/occupied/reserved)

### Kitchen Station Management
- **`/stations`** - Kitchen Station Management
  - View all kitchen stations with categories
  - Create new stations with category selection
  - Edit station details
  - Delete stations
  - **Assign staff to stations** (Click "Staff" button)
  - Assign menu items to stations
  - View station capacity and status
  - See station category badges (ROTI, SABJI, DRINKS, etc.)
  - Accessible to ADMIN and STAFF roles

### Order Management
- **`/orders`** - Order Management Dashboard
  - View all orders
  - Filter orders by status, table, or date
  - Update order status
  - **Order Area Management** (in order details):
    - Assign order items to kitchen stations
    - **Auto-Assign by Category** button
    - Manual station assignment
    - Bulk assign multiple items
    - View preparation status
    - See preparation times
  - Manage orders for restaurant
  - Accessible to ADMIN, STAFF, and KITCHEN roles

### Settings
- **`/settings`** - Admin Settings Page
  - General settings (restaurant info, address, contact)
  - Financial settings (tax rate, service charge)
  - Notification preferences
  - Security settings
  - Restaurant selection for multi-restaurant admins

---

## 👨‍🍳 Kitchen Routes (Requires KITCHEN, STAFF, or ADMIN role)

### Kitchen Display System (KDS)
- **`/kitchen`** - Kitchen Display Dashboard
  - Main kitchen view with all active orders
  - Real-time order updates
  - Filter by status (Pending, Confirmed, Preparing, Ready)
  - Order priority indicators
  - Kitchen timer for each order

- **`/kitchen/orders`** - Active Orders View
  - Same as `/kitchen` (alternative route)

- **`/kitchen/stats`** - Kitchen Performance Statistics
  - Orders per hour
  - Performance metrics
  - Real-time statistics

- **`/kitchen/stations/[id]`** - Station-Specific Order View
  - View orders for a specific kitchen station
  - Real-time order updates
  - Station capacity tracking

---

## 👔 Staff Routes (Requires STAFF, KITCHEN, or ADMIN role)

### Staff Dashboard
- **`/staff`** - Staff Dashboard
  - Main staff overview
  - Real-time table status
  - Active orders list
  - Ready-to-serve orders queue
  - Quick action buttons
  - Notification panel
  - Dashboard statistics

- **`/staff/tables`** - Table Management View
  - Visual table grid
  - Filter by status (All, Available, Occupied, Reserved, Cleaning)
  - Update table status
  - View table details
  - See active orders per table

- **`/staff/orders`** - Order Management View
  - View all active orders
  - Filter by status (All, Pending, Confirmed, Preparing, Ready)
  - Mark orders as served
  - Assign orders to staff
  - Order details and tracking

- **`/staff/profile`** - Staff Profile & Settings
  - Personal information
  - Restaurant details
  - Position and role information

---

## 🍽️ Customer Routes (Public)

### Dashboard
- **`/dashboard`** - Customer Dashboard (when logged in as CUSTOMER)
  - Order statistics (total orders, today's orders)
  - Total spending
  - Loyalty points
  - Recent orders
  - Quick actions (Order History, Preferences, Browse Menu, Rewards)

### Table & Ordering
- **`/table/[tableNumber]`** - Customer Menu View (Intelligent Menu System)
  - Example: `/table/1?restaurant=restaurant-id`
  - Browse menu items with real-time updates
  - Search and filter by category
  - **Enhanced dietary filters:**
    - Basic: Veg, Non-Veg, Vegan, Other
    - Advanced: Allergen filtering (12 common allergens)
    - Vegan-only filter
    - Gluten-free filter
    - Ingredient-level allergen detection
  - Add items to cart
  - **Chef's Recommendations** - AI-powered personalized suggestions
  - Real-time price and availability updates
  - Place orders with OTP verification
  - View restaurant information
  - Mobile-optimized interface
  - Code-split components for optimal performance
  - Lazy-loaded images

### Order Tracking
- **`/order/[orderId]`** - Order Tracking Page
  - Example: `/order/clx1234567890`
  - View order details
  - Track order status in real-time
  - View order items and total
  - See discount/promo applied
  - Cancel order (if pending/confirmed)

### Order History & Preferences
- **`/orders/history`** - Order History Page
  - View past orders
  - Filter by date, restaurant, status
  - Reorder favorite items
  - Order details and receipts
  - Pagination support

### Settings
- **`/settings`** - Customer Settings Page
  - Profile information
  - Preferences (spice level, dietary restrictions)
  - Notification preferences
  - Security settings (password, 2FA)

---

## 🔌 API Routes

### Authentication API
- **`POST /api/auth/otp/send`** - Send OTP via WhatsApp
  - Body: `{ phoneNumber: string }`
  - Returns: `{ message: string }`

- **`POST /api/auth/otp/verify`** - Verify OTP
  - Body: `{ phoneNumber: string, otp: string }`
  - Returns: `{ userId: string, token: string, message: string }`

- **`POST /api/auth/otp/voice`** - Send OTP via voice call
  - Body: `{ phoneNumber: string }`
  - Returns: `{ message: string }`

### Dashboard API
- **`GET /api/dashboard/stats`** - Get dashboard statistics
  - Returns role-specific stats:
    - Customer: totalOrders, todayOrders, totalSpent, recentOrders
    - Admin/Staff: revenue, pendingOrders, activeTables, topItems, etc.

### Menu API
- **`GET /api/menu/items`** - List menu items
  - Query params: `restaurantId`, `category`, `dietaryType`, `available`, `page`, `limit`
  - Returns: `{ items: MenuItem[], total: number, page: number, limit: number, totalPages: number }`
  - Supports real-time updates via Socket.io

- **`POST /api/menu/items`** - Create menu item
  - Body: `{ name, description?, price, category, dietaryType, image?, available?, restaurantId }`
  - Requires: ADMIN role
  - Emits Socket.io event: `menu-item-updated`

- **`GET /api/menu/items/[id]`** - Get menu item details
  - Returns: `{ menuItem: MenuItem }`

- **`PUT /api/menu/items/[id]`** - Update menu item
  - Body: `{ name?, description?, price?, category?, dietaryType?, image?, available? }`
  - Requires: ADMIN role
  - Emits Socket.io events: `menu-item-updated`, `price-updated` (if price changed), `availability-updated` (if availability changed)

- **`DELETE /api/menu/items/[id]`** - Delete menu item
  - Requires: ADMIN role
  - Emits Socket.io event: `menu-item-deleted`

- **`GET /api/menu/categories`** - Get menu categories
  - Query params: `restaurantId`
  - Returns: `{ categories: string[] }`
  - Supports real-time updates via Socket.io

- **`POST /api/menu/categories`** - Create category (Admin)
  - Body: `{ name: string, restaurantId?: string }`
  - Emits Socket.io event: `category-updated`

- **`POST /api/menu/items/bulk-delete`** - Bulk delete menu items
  - Body: `{ ids: string[] }`
  - Requires: ADMIN role
  - Emits Socket.io events for each deleted item

### Orders API
- **`GET /api/orders`** - List orders
  - Query params: `tableId`, `restaurantId`, `status`, `userId`
  - Returns: `{ orders: Order[] }`

- **`POST /api/orders`** - Create new order
  - Body: `{ items: OrderItem[], tableId?, restaurantId, userId?, discountAmount?, finalAmount?, promotionId? }`
  - Returns: `{ order: Order }`

- **`GET /api/orders/[id]`** - Get order details
- **`PUT /api/orders/[id]`** - Update order
- **`PUT /api/orders/[id]/status`** - Update order status
- **`POST /api/orders/[id]/confirm`** - Confirm order
- **`POST /api/orders/[id]/ready`** - Mark order as ready
- **`POST /api/orders/[id]/complete`** - Complete order
- **`POST /api/orders/[id]/cancel`** - Cancel order
- **`PUT /api/orders/[id]/modify`** - Modify order items

- **`GET /api/orders/history`** - Get order history
  - Query params: `userId`, `page`, `limit`
  - Returns: `{ orders: Order[], total: number, page: number, totalPages: number }`

- **`GET /api/orders/queue`** - Get order queue
  - Returns active orders for kitchen/staff

### Admin Order Management API (NEW)
- **`POST /api/admin/orders/[orderId]/assign-station`** - Assign order item to station
  - Body: `{ orderItemId: string, stationId: string }`
  - Returns: `{ success: true, orderItem: OrderItem }`
  - Requires: ADMIN role

- **`DELETE /api/admin/orders/[orderId]/assign-station`** - Remove station assignment
  - Query params: `orderItemId`
  - Returns: `{ success: true }`
  - Requires: ADMIN role

- **`POST /api/admin/orders/auto-assign-stations`** - Auto-assign order items by category
  - Body: `{ orderId: string }`
  - Returns: `{ success: true, assigned: number, failed: number, unassigned: number }`
  - Requires: ADMIN or KITCHEN role
  - Automatically assigns items based on menu category → station category mapping

### Admin Station Staff API (NEW)
- **`POST /api/admin/stations/[stationId]/staff`** - Assign staff to station
  - Body: `{ staffId: string, role?: string }`
  - Returns: `{ success: true, assignment: StationStaff }`
  - Requires: ADMIN role

- **`GET /api/admin/stations/[stationId]/staff`** - Get all staff assigned to station
  - Returns: `{ staff: StationStaff[] }`
  - Requires: ADMIN or KITCHEN role

- **`DELETE /api/admin/stations/[stationId]/staff`** - Remove staff from station
  - Query params: `staffId`
  - Returns: `{ success: true }`
  - Requires: ADMIN role

### Promotions API
- **`POST /api/promotions/apply`** - Apply promotion to order
  - Body: `{ orderAmount: number, restaurantId?, promoCode?, userId?, tableId? }`
  - Returns: `{ applicable: boolean, discountAmount: number, finalAmount: number, promotionId?, promotionName?, message? }`

- **`GET /api/promotions/occasions`** - Get customer occasions
  - Returns: `{ occasions: Occasion[], todayOccasion: Occasion | null }`

- **`GET /api/promotions`** - List promotions (Admin)
  - Query params: `restaurantId`, `isActive`
  - Returns: `{ promotions: Promotion[] }`

- **`POST /api/promotions`** - Create promotion (Admin)
  - Body: Promotion data
  - Returns: `{ promotion: Promotion }`

### Recommendations API (Intelligent Menu System)
- **`GET /api/recommendations`** - Get Chef's AI-powered recommendations
  - Query params: `userId` (required), `restaurantId?`, `limit?` (default: 5)
  - Returns: `Array<{ menuItemId: string, score: number, reason: string }>`
  - Uses collaborative filtering algorithm
  - Falls back to popular items if no user history
  - Example: `/api/recommendations?userId=xxx&restaurantId=yyy&limit=5`

### Customer Preferences API
- **`GET /api/customers/preferences`** - Get customer preferences
  - Returns: `{ preferences: CustomerPreferences }`

- **`PUT /api/customers/preferences`** - Update customer preferences
  - Body: Preferences data
  - Returns: `{ preferences: CustomerPreferences }`

### Tables API
- **`GET /api/tables`** - List tables
  - Query params: `restaurantId`, `status`
  - Returns: `{ tables: Table[] }`

- **`POST /api/tables`** - Create table
- **`GET /api/tables/[id]`** - Get table details
- **`PUT /api/tables/[id]`** - Update table
- **`DELETE /api/tables/[id]`** - Delete table

### QR Code API
- **`POST /api/qr/generate`** - Generate QR code
  - Body: `{ tableId: string }`
  - Returns: `{ qrCode: string, url: string }`

- **`GET /api/qr/table/[number]`** - Get table QR code
  - Returns: `{ qrCode: string, url: string, table: Table }`

### Kitchen API
- **`GET /api/kitchen/orders`** - Get kitchen orders
  - Query params: `status`, `station`
  - Returns: `{ orders: Order[] }`

- **`GET /api/kitchen/stations`** - List kitchen stations
  - Query params: `restaurantId` (required)
  - Returns: `{ stations: KitchenStation[] }`
  - Includes: category, capacity, staff assignments

- **`GET /api/kitchen/stations/[id]`** - Get station details
- **`GET /api/kitchen/stations/[id]/orders`** - Get station orders
- **`GET /api/kitchen/stats`** - Get kitchen statistics

- **`PUT /api/kitchen/orders/[id]/status`** - Update order status
- **`POST /api/kitchen/orders/[id]/assign`** - Assign order to station

### Staff API
- **`GET /api/staff`** - Get all staff members (Admin)
  - Query params: `restaurantId`
  - Returns: `Staff[]`

- **`GET /api/staff/dashboard`** - Get staff dashboard data
  - Returns: `{ dashboard: { tables, activeOrders, readyOrders, stats } }`

- **`GET /api/staff/orders`** - Get staff orders
- **`POST /api/staff/orders/[id]/assign`** - Assign order to staff
- **`POST /api/staff/orders/[id]/serve`** - Mark order as served

- **`GET /api/staff/tables`** - Get staff tables
- **`PUT /api/staff/tables/[id]/status`** - Update table status

- **`GET /api/staff/notifications`** - Get staff notifications

### Restaurants API
- **`GET /api/restaurants`** - List restaurants
- **`POST /api/restaurants`** - Create restaurant
- **`GET /api/restaurants/[id]`** - Get restaurant details
- **`PUT /api/restaurants/[id]`** - Update restaurant
- **`DELETE /api/restaurants/[id]`** - Delete restaurant

### Categories API
- **`GET /api/categories`** - Get categories
  - Query params: `restaurantId`
  - Returns: `{ categories: string[] }`

### Upload API
- **`POST /api/upload`** - Upload file (images)
  - Form data: `file`
  - Returns: `{ url: string }`

### Health Check API
- **`GET /api/health`** - Health check endpoint
  - Returns: `{ status: "ok", timestamp: string }`

### Socket.io API (Real-Time Menu Updates)
- **`GET /api/socket/io`** - Socket.io endpoint for real-time updates
  - Path: `/api/socket`
  - Transports: `websocket`, `polling`
  - Requires: `NEXT_PUBLIC_ENABLE_WEBSOCKET=true` in environment

#### Socket.io Events

**Client → Server:**
- **`join-restaurant`** - Join restaurant room for menu updates
  - Data: `restaurantId: string`
  
- **`leave-restaurant`** - Leave restaurant room
  - Data: `restaurantId: string`

**Server → Client:**
- **`menu-item-updated`** - Menu item created or updated
  - Data: `{ menuItem: MenuItem, timestamp: string }`

- **`menu-item-deleted`** - Menu item deleted
  - Data: `{ menuItemId: string, timestamp: string }`

- **`price-updated`** - Menu item price changed
  - Data: `{ menuItemId: string, newPrice: number, timestamp: string }`

- **`availability-updated`** - Menu item availability changed
  - Data: `{ menuItemId: string, available: boolean, timestamp: string }`

- **`category-updated`** - Category added or updated
  - Data: `{ category: string, timestamp: string }`

#### Usage Example:
```typescript
import { useMenuSocket } from "@/hooks/use-menu-socket";

const { isConnected } = useMenuSocket(restaurantId);
// Automatically receives real-time updates
```

---

## 📱 Mobile-Optimized Routes

All customer-facing routes are mobile-optimized:
- `/table/[tableNumber]` - Mobile-first menu view
- `/order/[orderId]` - Mobile-optimized order tracking
- `/orders/history` - Mobile-friendly order history
- `/dashboard` - Responsive dashboard layout

---

## 🔒 Route Protection

Routes are protected by middleware based on user roles:
- **Public**: `/table/[tableNumber]`, `/order/[orderId]`
- **Customer**: `/dashboard`, `/orders/history`
- **Staff/Kitchen**: `/staff/*`, `/kitchen/*`
- **Admin**: `/restaurants`, `/menu`, `/tables`, `/stations`, `/orders`

---

## 🎯 Quick Navigation

### For Customers:
- Start ordering: `/table/[tableNumber]`
- View dashboard: `/dashboard`
- Order history: `/orders/history`
- Track order: `/order/[orderId]`

### For Staff:
- Staff dashboard: `/staff`
- Kitchen view: `/kitchen`
- Manage tables: `/staff/tables`
- Manage orders: `/staff/orders`

### For Admins:
- Admin dashboard: `/dashboard`
- Manage restaurants: `/restaurants`
- Manage menu: `/menu`
- Manage tables: `/tables`
- View orders: `/orders`
- Kitchen stations: `/stations`

---

## 💳 Payment Routes

### Payment Management
- **`/payments`** - Payment Management Dashboard (Admin)
  - View payment history
  - Process refunds
  - Payment transaction details

### Payment API Endpoints
- **`POST /api/payments/create`** - Create payment intent
- **`POST /api/payments/verify`** - Verify payment transaction
- **`POST /api/payments/refund`** - Process refund (Admin/Staff)
- **`GET /api/payments/[id]`** - Get payment details
- **`GET /api/payments/order/[orderId]`** - Get payments for order
- **`POST /api/payments/webhook/razorpay`** - Razorpay webhook handler
- **`POST /api/payments/webhook/stripe`** - Stripe webhook handler

### Supported Payment Methods
- **Cash** - Cash on delivery/pickup
- **UPI** - Unified Payments Interface
- **Google Pay** - Google Pay API integration
- **PhonePe** - PhonePe UPI
- **Paytm** - Paytm UPI/Wallet
- **Card** - Credit/Debit cards (via Razorpay/Stripe)
- **Razorpay** - Razorpay gateway
- **Stripe** - Stripe gateway

## 📊 Inventory & Analytics Routes

### Inventory Management
- **`/inventory`** - Inventory Management Dashboard (Admin)
  - View all inventory items
  - Low stock alerts
  - Create/edit inventory items
  - Adjust inventory quantities
  - Inventory history

### Analytics Dashboard
- **`/analytics`** - Analytics Dashboard (Admin)
  - Revenue analytics with charts
  - Order trends visualization
  - Menu performance metrics
  - Customer insights
  - Report export (PDF/CSV)

### Inventory API
- **`GET /api/inventory`** - List inventory items
- **`POST /api/inventory`** - Create inventory item
- **`GET /api/inventory/[id]`** - Get inventory item
- **`PUT /api/inventory/[id]`** - Update inventory item
- **`DELETE /api/inventory/[id]`** - Delete inventory item
- **`POST /api/inventory/[id]/adjust`** - Adjust inventory quantity
- **`GET /api/inventory/low-stock`** - Get low stock items
- **`POST /api/inventory/order/[orderId]/deduct`** - Deduct inventory for order

### Analytics API
- **`GET /api/analytics/dashboard`** - Dashboard overview
- **`GET /api/analytics/revenue`** - Revenue analytics
- **`GET /api/analytics/orders`** - Order analytics
- **`GET /api/analytics/menu`** - Menu performance
- **`GET /api/analytics/customers`** - Customer analytics

## 📝 Notes

- All API routes require authentication except `/api/health`
- Customer routes support OTP-based authentication
- **Real-time menu updates** available via Socket.io (requires `NEXT_PUBLIC_ENABLE_WEBSOCKET=true`)
- **Intelligent Menu System** features:
  - Real-time price/availability updates
  - Ingredient-level allergen detection
  - AI-powered Chef's Recommendations (collaborative filtering)
  - Enhanced dietary filters (vegan, gluten-free, allergen filtering)
  - Code-split components for optimal performance
  - Lazy-loaded images with Next.js Image optimization
- **Payment System** features:
  - Multiple payment gateways (Razorpay, Stripe)
  - Google Pay API integration
  - UPI payments (Google Pay, PhonePe, Paytm)
  - Cash payments
  - Payment verification and refunds
  - Webhook support for payment events
- **Inventory Management** features:
  - Automatic stock deduction on order confirmation
  - Low stock alerts
  - Inventory adjustment tracking
  - Integration with menu items
- **Analytics & Reporting** features:
  - Revenue trends and charts
  - Order analytics
  - Menu performance metrics
  - Customer insights
  - Report export (PDF/CSV)
- All routes support responsive design
- Promotional discounts auto-apply based on occasions
- Personalized recommendations available for logged-in customers
- Menu data cached at edge locations (30s stale time)

## 🧠 Intelligent Menu System Features

### Real-Time Updates
- Menu items update automatically when prices or availability change
- No page refresh needed
- Works across all connected clients

### Allergen Detection

Supported allergens:
- Milk, Eggs, Fish, Shellfish
- Tree Nuts, Peanuts
- Wheat, Soybeans, Sesame
- Mustard, Sulfites, Gluten

### Chef's Recommendations

- Collaborative filtering algorithm
- Based on user order history
- Similar user preferences
- Falls back to popular items

### Performance Optimizations

- Code splitting for menu components
- Image lazy loading
- Edge caching (30s stale time)
- Optimized React Query configuration
