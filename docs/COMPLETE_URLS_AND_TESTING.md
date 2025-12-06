# SmartDiningOS - Complete URLs & Testing Guide

## 📋 Table of Contents

1. [All URLs & Routes](#all-urls--routes)
2. [API Endpoints](#api-endpoints)
3. [Testing Checklist](#testing-checklist)
4. [Test Scenarios](#test-scenarios)
5. [Setup Instructions](#setup-instructions)
6. [Common Issues & Solutions](#common-issues--solutions)

---

## 🌐 All URLs & Routes

### 🔐 Authentication Routes

| Route | Description | Access |
|-------|-------------|--------|
| `/auth/login` | Login page with OTP | Public |
| `/auth/magic-link/verify` | Magic link verification | Public |

### 👤 Admin Routes (Requires ADMIN role)

| Route | Description | Features |
|-------|-------------|----------|
| `/dashboard` | Admin Dashboard | Revenue stats, pending orders, active tables, top items |
| `/restaurants` | Restaurant Management | CRUD operations, settings |
| `/menu` | Menu Management | CRUD, real-time updates, dietary filters |
| `/tables` | Table Management | Create, edit, QR codes, status |
| `/stations` | Kitchen Stations | Station management, capacity |
| `/orders` | Order Management | View, filter, update status |
| `/inventory` | Inventory Management | Stock tracking, low stock alerts |
| `/analytics` | Analytics Dashboard | Revenue, orders, menu, customer analytics |
| `/payments` | Payment Management | View payment history, refunds |
| `/settings` | Admin Settings | Restaurant info, financial, notifications |

### 👨‍🍳 Kitchen Routes (Requires KITCHEN/STAFF/ADMIN)

| Route | Description | Features |
|-------|-------------|----------|
| `/kitchen` | Kitchen Display | Active orders, real-time updates |
| `/kitchen/orders` | Active Orders View | Filter by status |
| `/kitchen/stats` | Kitchen Statistics | Performance metrics |
| `/kitchen/stations/[id]` | Station Orders | Station-specific view |

### 👔 Staff Routes (Requires STAFF/KITCHEN/ADMIN)

| Route | Description | Features |
|-------|-------------|----------|
| `/staff` | Staff Dashboard | Table status, active orders, notifications |
| `/staff/tables` | Table Management | Visual grid, status updates |
| `/staff/orders` | Order Management | View, assign, mark served |
| `/staff/profile` | Staff Profile | Personal info, restaurant details |

### 🍽️ Customer Routes (Public)

| Route | Description | Features |
|-------|-------------|----------|
| `/dashboard` | Customer Dashboard | Order stats, spending, loyalty points |
| `/table/[tableNumber]` | Menu View | Browse menu, add to cart, order |
| `/order/[orderId]` | Order Tracking | Real-time status, details |
| `/orders/history` | Order History | Past orders, reorder |
| `/settings` | Customer Settings | Profile, preferences, notifications |

---

## 🔌 API Endpoints

### Authentication API

```
POST   /api/auth/otp/send              - Send OTP via WhatsApp/SMS
POST   /api/auth/otp/verify            - Verify OTP
POST   /api/auth/otp/voice             - Send OTP via voice call
POST   /api/auth/magic-link/send       - Send magic link
GET    /api/auth/magic-link/verify      - Verify magic link
POST   /api/auth/logout                 - Logout user
POST   /api/auth/refresh                - Refresh token
POST   /api/auth/clear-cookies          - Clear auth cookies
```

### Dashboard API

```
GET    /api/dashboard/stats            - Get dashboard statistics
```

### Menu API

```
GET    /api/menu/items                  - List menu items (query: restaurantId, category, dietaryType, page, limit)
POST   /api/menu/items                  - Create menu item (Admin)
GET    /api/menu/items/[id]             - Get menu item details
PUT    /api/menu/items/[id]             - Update menu item (Admin)
DELETE /api/menu/items/[id]             - Delete menu item (Admin)
POST   /api/menu/items/bulk-delete      - Bulk delete (Admin)
GET    /api/menu/categories             - Get categories
POST   /api/menu/categories             - Create category (Admin)
GET    /api/categories                  - Get all categories
```

### Orders API

```
GET    /api/orders                      - List orders (query: tableId, restaurantId, status, userId)
POST   /api/orders                      - Create new order
GET    /api/orders/[id]                 - Get order details
PUT    /api/orders/[id]                 - Update order
PUT    /api/orders/[id]/status          - Update order status
POST   /api/orders/[id]/confirm         - Confirm order (deducts inventory)
POST   /api/orders/[id]/ready          - Mark order as ready
POST   /api/orders/[id]/complete        - Complete order
POST   /api/orders/[id]/cancel          - Cancel order
PUT    /api/orders/[id]/modify          - Modify order items
GET    /api/orders/history              - Get order history (query: userId, page, limit)
GET    /api/orders/queue                - Get order queue
GET    /api/orders/[id]/status-history  - Get status history
POST   /api/orders/[id]/messages       - Add order message
POST   /api/orders/[id]/attachments    - Upload order attachment
POST   /api/orders/[id]/items/[itemId]/request - Request item modification
```

### Payment API

```
POST   /api/payments/create             - Create payment intent
POST   /api/payments/verify             - Verify payment
POST   /api/payments/refund             - Process refund (Admin/Staff)
GET    /api/payments/[id]               - Get payment details
GET    /api/payments/order/[orderId]    - Get payments for order
POST   /api/payments/webhook/razorpay   - Razorpay webhook
POST   /api/payments/webhook/stripe     - Stripe webhook
```

### Inventory API

```
GET    /api/inventory                   - List inventory items (query: restaurantId)
POST   /api/inventory                   - Create inventory item (Admin)
GET    /api/inventory/[id]              - Get inventory item
PUT    /api/inventory/[id]              - Update inventory item (Admin)
DELETE /api/inventory/[id]             - Delete inventory item (Admin)
POST   /api/inventory/[id]/adjust       - Adjust inventory quantity
GET    /api/inventory/low-stock         - Get low stock items
POST   /api/inventory/order/[orderId]/deduct - Deduct inventory for order
```

### Analytics API

```
GET    /api/analytics/dashboard         - Dashboard overview
GET    /api/analytics/revenue           - Revenue analytics (query: period, startDate, endDate)
GET    /api/analytics/orders            - Order analytics (query: period)
GET    /api/analytics/menu               - Menu performance (query: restaurantId, period)
GET    /api/analytics/customers          - Customer analytics (query: restaurantId)
```

### Tables API

```
GET    /api/tables                      - List tables (query: restaurantId, status)
POST   /api/tables                      - Create table (Admin)
GET    /api/tables/[id]                 - Get table details
PUT    /api/tables/[id]                 - Update table (Admin)
DELETE /api/tables/[id]                 - Delete table (Admin)
POST   /api/tables/assign               - Assign table to staff
POST   /api/tables/[id]/clean           - Mark table as cleaned
```

### QR Code API

```
POST   /api/qr/generate                 - Generate QR code for table
GET    /api/qr/table/[number]           - Get table by QR code
POST   /api/qr/scan                     - Scan QR code
```

### Kitchen API

```
GET    /api/kitchen/orders              - Get kitchen orders (query: status, station)
GET    /api/kitchen/stations            - List kitchen stations
GET    /api/kitchen/stations/[id]       - Get station details
GET    /api/kitchen/stations/[id]/orders - Get station orders
GET    /api/kitchen/stats               - Get kitchen statistics
PUT    /api/kitchen/orders/[id]/status  - Update order status
POST   /api/kitchen/orders/[id]/assign - Assign order to station
```

### Staff API

```
GET    /api/staff/dashboard             - Get staff dashboard data
GET    /api/staff/orders                - Get staff orders
POST   /api/staff/orders/[id]/assign    - Assign order to staff
POST   /api/staff/orders/[id]/serve     - Mark order as served
GET    /api/staff/tables                - Get staff tables
PUT    /api/staff/tables/[id]/status    - Update table status
GET    /api/staff/notifications         - Get staff notifications
```

### Restaurants API

```
GET    /api/restaurants                 - List restaurants
POST   /api/restaurants                 - Create restaurant (Admin)
GET    /api/restaurants/[id]            - Get restaurant details
PUT    /api/restaurants/[id]            - Update restaurant (Admin)
DELETE /api/restaurants/[id]            - Delete restaurant (Admin)
```

### Promotions API

```
GET    /api/promotions                  - List promotions (query: restaurantId, isActive)
POST   /api/promotions                  - Create promotion (Admin)
POST   /api/promotions/apply            - Apply promotion to order
GET    /api/promotions/occasions        - Get customer occasions
POST   /api/promotions/share            - Track promo sharing
```

### Recommendations API

```
GET    /api/recommendations             - Get Chef's recommendations (query: userId, restaurantId, limit)
```

### Customer Preferences API

```
GET    /api/customers/preferences       - Get customer preferences
PUT    /api/customers/preferences       - Update customer preferences
```

### Cart API

```
POST   /api/cart/sync                   - Sync cart across devices
```

### Upload API

```
POST   /api/upload                      - Upload file (images)
```

### Health Check API

```
GET    /api/health                      - Health check endpoint
```

### Socket.io API

```
GET    /api/socket/io                   - Socket.io endpoint
```

---

## ✅ Testing Checklist

### 🔧 Pre-Testing Setup

- [ ] Database configured and migrated
- [ ] Environment variables set (.env file)
- [ ] Payment gateway credentials configured (Razorpay/Stripe)
- [ ] Google Pay merchant ID configured (if using)
- [ ] Google Maps API key configured
- [ ] Socket.io enabled (`NEXT_PUBLIC_ENABLE_WEBSOCKET=true`)
- [ ] OTP service configured (Twilio/TextBee)
- [ ] Firebase configured (for FCM notifications)

### 🔐 Authentication Testing

- [ ] **OTP Login**
  - [ ] Send OTP via WhatsApp
  - [ ] Send OTP via SMS
  - [ ] Send OTP via voice call
  - [ ] Verify OTP successfully
  - [ ] Handle invalid OTP
  - [ ] Handle expired OTP
  - [ ] Rate limiting works

- [ ] **Magic Link**
  - [ ] Send magic link email
  - [ ] Verify magic link
  - [ ] Handle expired link
  - [ ] Handle invalid token

- [ ] **Session Management**
  - [ ] Login creates session
  - [ ] Logout clears session
  - [ ] Token refresh works
  - [ ] Session expires correctly

### 📱 Customer Flow Testing

- [ ] **Table & Menu**
  - [ ] Scan QR code
  - [ ] Load menu by table number
  - [ ] Browse menu items
  - [ ] Filter by category
  - [ ] Search menu items
  - [ ] View menu item details
  - [ ] Dietary filters work (Veg, Non-Veg, Vegan, Gluten-free)
  - [ ] Allergen filtering works
  - [ ] Chef's Recommendations appear
  - [ ] Real-time price updates
  - [ ] Real-time availability updates

- [ ] **Cart & Checkout**
  - [ ] Add items to cart
  - [ ] Update item quantity
  - [ ] Remove items from cart
  - [ ] Cart persists on refresh
  - [ ] Guest cart migration to account
  - [ ] Apply promotion code
  - [ ] Special occasion discounts apply
  - [ ] Checkout flow works
  - [ ] Address autocompletion works
  - [ ] Payment method selection works

- [ ] **Payment**
  - [ ] Cash payment works
  - [ ] UPI payment works
  - [ ] Google Pay button appears
  - [ ] Google Pay payment processes
  - [ ] PhonePe payment works
  - [ ] Paytm payment works
  - [ ] Card payment works (Razorpay)
  - [ ] Card payment works (Stripe)
  - [ ] Payment verification works
  - [ ] Payment receipt generated

- [ ] **Order Tracking**
  - [ ] Order created successfully
  - [ ] Order status updates in real-time
  - [ ] Order history displays correctly
  - [ ] Order cancellation works
  - [ ] Order details accurate

### 👤 Admin Testing

- [ ] **Dashboard**
  - [ ] Revenue statistics display
  - [ ] Pending orders count accurate
  - [ ] Active tables count accurate
  - [ ] Top selling items display
  - [ ] Recent orders list works

- [ ] **Menu Management**
  - [ ] Create menu item
  - [ ] Edit menu item
  - [ ] Delete menu item
  - [ ] Bulk delete works
  - [ ] Image upload works
  - [ ] Category management works
  - [ ] Real-time updates work
  - [ ] Price updates reflect immediately
  - [ ] Availability toggles work

- [ ] **Table Management**
  - [ ] Create table
  - [ ] Generate QR code
  - [ ] Edit table details
  - [ ] Delete table
  - [ ] Table status updates
  - [ ] QR code links correctly

- [ ] **Order Management**
  - [ ] View all orders
  - [ ] Filter orders by status
  - [ ] Filter orders by table
  - [ ] Update order status
  - [ ] Confirm order (inventory deducted)
  - [ ] Cancel order
  - [ ] Modify order

- [ ] **Inventory Management**
  - [ ] Create inventory item
  - [ ] Update inventory quantity
  - [ ] Adjust inventory
  - [ ] Low stock alerts appear
  - [ ] Inventory deducted on order confirmation
  - [ ] Inventory history tracks correctly

- [ ] **Analytics**
  - [ ] Revenue charts display
  - [ ] Order trends chart works
  - [ ] Menu performance chart works
  - [ ] Customer insights display
  - [ ] Date range filtering works
  - [ ] Export reports (PDF/CSV)

- [ ] **Payment Management**
  - [ ] View payment history
  - [ ] Process refund
  - [ ] Payment status accurate
  - [ ] Transaction details correct

### 👨‍🍳 Kitchen Testing

- [ ] **Kitchen Display**
  - [ ] Active orders display
  - [ ] Real-time order updates
  - [ ] Filter by status works
  - [ ] Station filtering works
  - [ ] Order priority indicators
  - [ ] Kitchen timer works
  - [ ] Update order status
  - [ ] Assign order to station

- [ ] **Kitchen Stations**
  - [ ] Create station
  - [ ] Edit station details
  - [ ] Assign menu items to station
  - [ ] View station orders
  - [ ] Station capacity tracking

### 👔 Staff Testing

- [ ] **Staff Dashboard**
  - [ ] Table status displays
  - [ ] Active orders list
  - [ ] Ready-to-serve queue
  - [ ] Notifications appear
  - [ ] Quick actions work

- [ ] **Table Management**
  - [ ] Visual table grid displays
  - [ ] Filter by status works
  - [ ] Update table status
  - [ ] View table details
  - [ ] See active orders per table

- [ ] **Order Management**
  - [ ] View all orders
  - [ ] Filter by status
  - [ ] Assign order to staff
  - [ ] Mark order as served
  - [ ] Order details accurate

### 🔄 Real-Time Features Testing

- [ ] **Socket.io**
  - [ ] Menu updates broadcast
  - [ ] Price changes reflect immediately
  - [ ] Availability changes reflect immediately
  - [ ] Order status updates in real-time
  - [ ] Cart syncs across devices
  - [ ] Connection reconnects on disconnect

### 💳 Payment Gateway Testing

- [ ] **Razorpay**
  - [ ] Test mode works
  - [ ] Payment intent created
  - [ ] Payment verification works
  - [ ] Refund processing works
  - [ ] Webhook receives events

- [ ] **Stripe**
  - [ ] Test mode works
  - [ ] Payment intent created
  - [ ] Payment verification works
  - [ ] Refund processing works
  - [ ] Webhook receives events

- [ ] **Google Pay**
  - [ ] Button appears when available
  - [ ] Payment modal opens
  - [ ] Payment processes successfully
  - [ ] Token extraction works

### 📊 Performance Testing

- [ ] **Page Load**
  - [ ] Dashboard loads < 2s
  - [ ] Menu loads < 3s
  - [ ] Images lazy load
  - [ ] Code splitting works

- [ ] **Real-Time Updates**
  - [ ] Updates appear < 1s
  - [ ] No performance degradation
  - [ ] Multiple clients sync correctly

### 🔒 Security Testing

- [ ] **Authentication**
  - [ ] Unauthorized access blocked
  - [ ] Role-based access works
  - [ ] Session expires correctly
  - [ ] CSRF protection works

- [ ] **Payment Security**
  - [ ] Payment tokens encrypted
  - [ ] Webhook signatures verified
  - [ ] Amount validation server-side
  - [ ] No sensitive data in client

### 📱 Mobile Testing

- [ ] **Responsive Design**
  - [ ] Menu view works on mobile
  - [ ] Cart works on mobile
  - [ ] Checkout flow mobile-friendly
  - [ ] Order tracking mobile-friendly
  - [ ] Admin dashboard responsive

- [ ] **Mobile Features**
  - [ ] QR code scanning works
  - [ ] Touch interactions work
  - [ ] Swipe gestures work
  - [ ] Mobile keyboard handling

---

## 🧪 Test Scenarios

### Scenario 1: Complete Order Flow

1. Customer scans QR code
2. Menu loads with real-time updates
3. Customer adds items to cart
4. Applies promotion code
5. Proceeds to checkout
6. Selects payment method (Google Pay)
7. Payment processes successfully
8. Order created and confirmed
9. Inventory deducted automatically
10. Order appears in kitchen display
11. Kitchen updates order status
12. Order marked as ready
13. Staff serves order
14. Order completed

### Scenario 2: Admin Menu Management

1. Admin logs in
2. Navigates to menu management
3. Creates new menu item
4. Uploads image
5. Sets price and category
6. Saves menu item
7. Real-time update appears in customer view
8. Edits menu item price
9. Price update reflects immediately
10. Toggles availability
11. Availability update reflects immediately
12. Deletes menu item
13. Item removed from customer view

### Scenario 3: Inventory & Analytics

1. Admin creates inventory item
2. Sets minimum stock level
3. Creates order that uses inventory
4. Order confirmed
5. Inventory automatically deducted
6. Stock falls below minimum
7. Low stock alert appears
8. Admin views analytics dashboard
9. Revenue charts display correctly
10. Menu performance shows item usage
11. Exports report as PDF

### Scenario 4: Multi-Device Cart Sync

1. Customer adds items on mobile
2. Opens same cart on desktop
3. Cart syncs automatically
4. Adds more items on desktop
5. Mobile cart updates automatically
6. Completes checkout on mobile
7. Cart clears on both devices

---

## 🚀 Setup Instructions

### 1. Environment Variables

Create `.env` file with:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/smartdiningos"

# NextAuth
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Payment Gateways
RAZORPAY_KEY_ID="rzp_test_xxxxx"
RAZORPAY_KEY_SECRET="xxxxx"
RAZORPAY_WEBHOOK_SECRET="xxxxx"
NEXT_PUBLIC_RAZORPAY_KEY_ID="rzp_test_xxxxx"

STRIPE_SECRET_KEY="sk_test_xxxxx"
STRIPE_PUBLISHABLE_KEY="pk_test_xxxxx"
STRIPE_WEBHOOK_SECRET="whsec_xxxxx"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_xxxxx"

# Google Pay
NEXT_PUBLIC_GOOGLE_PAY_MERCHANT_ID="your_merchant_id"
NEXT_PUBLIC_GOOGLE_PAY_ENVIRONMENT="TEST"

# Google Maps
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="your_api_key"
NEXT_PUBLIC_GOOGLE_PLACES_API_KEY="your_api_key"

# Socket.io
NEXT_PUBLIC_ENABLE_WEBSOCKET="true"
NEXT_PUBLIC_SOCKET_URL="http://localhost:3000"

# OTP Service
TWILIO_ACCOUNT_SID="your_sid"
TWILIO_AUTH_TOKEN="your_token"
TWILIO_PHONE_NUMBER="+1234567890"

# Or TextBee
TEXTBEE_API_KEY="your_key"
TEXTBEE_DEVICE_ID="your_device_id"
```

### 2. Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database (optional)
npx prisma db seed
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run Development Server

```bash
npm run dev
```

### 5. Run Tests

```bash
# Run all tests
npm test

# Run specific test suite
npm test -- --testPathPattern=auth
```

---

## 🐛 Common Issues & Solutions

### Issue 1: Socket.io Not Connecting

**Symptoms:** Real-time updates not working

**Solutions:**
- Check `NEXT_PUBLIC_ENABLE_WEBSOCKET=true` in .env
- Verify Socket.io server is running
- Check browser console for connection errors
- Ensure WebSocket ports are not blocked

### Issue 2: Payment Gateway Errors

**Symptoms:** Payment fails or button doesn't appear

**Solutions:**
- Verify API keys are correct
- Check if using test/production keys correctly
- Verify webhook URLs are accessible
- Check payment gateway dashboard for errors

### Issue 3: Google Pay Button Not Showing

**Symptoms:** Google Pay button doesn't appear

**Solutions:**
- Check if Google Pay is available in browser
- Verify Merchant ID is correct
- Check browser console for errors
- Ensure Google Pay script loaded

### Issue 4: Inventory Not Deducting

**Symptoms:** Inventory not updating on order confirmation

**Solutions:**
- Check order confirmation endpoint
- Verify inventory deduction logic
- Check database for inventory records
- Verify order status is CONFIRMED

### Issue 5: Real-Time Updates Not Working

**Symptoms:** Changes don't reflect immediately

**Solutions:**
- Check Socket.io connection status
- Verify event emission in server code
- Check client-side event listeners
- Ensure room joining logic works

### Issue 6: Cart Not Persisting

**Symptoms:** Cart clears on refresh

**Solutions:**
- Check localStorage implementation
- Verify Zustand persist middleware
- Check cart sync API endpoint
- Verify guest cart migration logic

---

## 📝 Testing Notes

- Use test payment cards for payment testing
- Test in multiple browsers (Chrome, Safari, Firefox)
- Test on mobile devices (iOS and Android)
- Test with multiple users simultaneously
- Test network interruptions and reconnections
- Test with slow network connections
- Test error scenarios (invalid inputs, network failures)

---

## 🎯 Quick Test Commands

```bash
# Health check
curl http://localhost:3000/api/health

# Test authentication
curl -X POST http://localhost:3000/api/auth/otp/send \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890"}'

# Test menu API
curl http://localhost:3000/api/menu/items?restaurantId=xxx

# Test order creation
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"items": [...], "restaurantId": "xxx"}'
```

---

*Complete testing guide ready!*

