# Quick Testing Guide - SmartDiningOS

## 🚀 Quick Start Testing

### 1. Start the Application

```bash
# Install dependencies
npm install

# Setup database
npx prisma generate
npx prisma migrate dev

# Start development server
npm run dev
```

### 2. Test URLs

Open these URLs in your browser:

#### Customer Flow
- **Menu View**: `http://localhost:3000/table/1?restaurant=YOUR_RESTAURANT_ID`
- **Order Tracking**: `http://localhost:3000/order/ORDER_ID`
- **Order History**: `http://localhost:3000/orders/history`

#### Admin Flow
- **Dashboard**: `http://localhost:3000/dashboard`
- **Menu Management**: `http://localhost:3000/menu`
- **Table Management**: `http://localhost:3000/tables`
- **Inventory**: `http://localhost:3000/inventory`
- **Analytics**: `http://localhost:3000/analytics`
- **Payments**: `http://localhost:3000/payments`

#### Kitchen Flow
- **Kitchen Display**: `http://localhost:3000/kitchen`
- **Kitchen Stats**: `http://localhost:3000/kitchen/stats`

#### Staff Flow
- **Staff Dashboard**: `http://localhost:3000/staff`
- **Staff Tables**: `http://localhost:3000/staff/tables`
- **Staff Orders**: `http://localhost:3000/staff/orders`

### 3. Test API Endpoints

#### Health Check
```bash
curl http://localhost:3000/api/health
```

#### Authentication
```bash
# Send OTP
curl -X POST http://localhost:3000/api/auth/otp/send \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890"}'

# Verify OTP
curl -X POST http://localhost:3000/api/auth/otp/verify \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890", "otp": "123456"}'
```

#### Menu
```bash
# Get menu items
curl http://localhost:3000/api/menu/items?restaurantId=YOUR_RESTAURANT_ID

# Get categories
curl http://localhost:3000/api/menu/categories?restaurantId=YOUR_RESTAURANT_ID
```

#### Orders
```bash
# Create order
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "items": [
      {"menuItemId": "ITEM_ID", "quantity": 2, "price": 100}
    ],
    "restaurantId": "RESTAURANT_ID",
    "tableId": "TABLE_ID"
  }'

# Get orders
curl http://localhost:3000/api/orders?restaurantId=YOUR_RESTAURANT_ID
```

#### Payments
```bash
# Create payment intent
curl -X POST http://localhost:3000/api/payments/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "orderId": "ORDER_ID",
    "amount": 1000,
    "method": "RAZORPAY"
  }'

# Verify payment
curl -X POST http://localhost:3000/api/payments/verify \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "paymentId": "PAYMENT_ID",
    "orderId": "ORDER_ID",
    "razorpayPaymentId": "PAYMENT_ID",
    "razorpayOrderId": "ORDER_ID",
    "razorpaySignature": "SIGNATURE"
  }'
```

#### Inventory
```bash
# Get inventory
curl http://localhost:3000/api/inventory?restaurantId=YOUR_RESTAURANT_ID

# Get low stock items
curl http://localhost:3000/api/inventory/low-stock?restaurantId=YOUR_RESTAURANT_ID
```

#### Analytics
```bash
# Dashboard overview
curl http://localhost:3000/api/analytics/dashboard?restaurantId=YOUR_RESTAURANT_ID

# Revenue analytics
curl http://localhost:3000/api/analytics/revenue?restaurantId=YOUR_RESTAURANT_ID&period=week
```

### 4. Test Payment Methods

#### Test Cards

**Razorpay Test Cards:**
- Success: `4111 1111 1111 1111`
- Failure: `4000 0000 0000 0002`
- CVV: Any 3 digits
- Expiry: Any future date

**Stripe Test Cards:**
- Success: `4242 4242 4242 4242`
- Failure: `4000 0000 0000 0002`
- CVV: Any 3 digits
- Expiry: Any future date

#### Google Pay Testing
1. Ensure `NEXT_PUBLIC_GOOGLE_PAY_ENVIRONMENT="TEST"`
2. Use Chrome browser
3. Select Google Pay as payment method
4. Test payment flow

### 5. Test Real-Time Features

1. Open two browser windows
2. In one window, update menu item price (Admin)
3. In other window, verify price updates automatically
4. Test order status updates in real-time

### 6. Test Mobile Responsiveness

1. Open browser DevTools
2. Toggle device toolbar
3. Test on mobile viewport
4. Verify all features work on mobile

### 7. Common Test Scenarios

#### Scenario 1: Complete Order Flow
1. Scan QR code or visit `/table/1`
2. Add items to cart
3. Apply promotion code
4. Proceed to checkout
5. Select payment method
6. Complete payment
7. Track order status
8. Verify order in kitchen display

#### Scenario 2: Admin Menu Management
1. Login as admin
2. Go to `/menu`
3. Create new menu item
4. Edit menu item price
5. Verify real-time update
6. Delete menu item

#### Scenario 3: Inventory & Analytics
1. Create inventory item
2. Create order using inventory
3. Confirm order (inventory deducted)
4. Check low stock alerts
5. View analytics dashboard
6. Export report

### 8. Debugging Tips

#### Check Console Logs
- Browser console for client errors
- Server logs for API errors
- Socket.io connection status

#### Verify Environment Variables
```bash
# Check if variables are set
echo $DATABASE_URL
echo $RAZORPAY_KEY_ID
echo $NEXT_PUBLIC_ENABLE_WEBSOCKET
```

#### Database Queries
```bash
# Open Prisma Studio
npx prisma studio

# Or use psql
psql $DATABASE_URL
```

#### Socket.io Debugging
- Check browser Network tab for WebSocket connection
- Verify `NEXT_PUBLIC_ENABLE_WEBSOCKET=true`
- Check Socket.io server logs

### 9. Performance Testing

```bash
# Check page load times
# Use browser DevTools Performance tab

# Test API response times
time curl http://localhost:3000/api/menu/items

# Check bundle sizes
npm run build
# Check .next/analyze for bundle analysis
```

### 10. Security Testing

- [ ] Test unauthorized access (should be blocked)
- [ ] Test role-based access (ADMIN vs STAFF vs CUSTOMER)
- [ ] Test payment token security
- [ ] Test webhook signature verification
- [ ] Test input validation
- [ ] Test SQL injection prevention
- [ ] Test XSS prevention

---

## 📋 Quick Checklist

- [ ] Application starts without errors
- [ ] Database connection works
- [ ] Authentication works
- [ ] Menu displays correctly
- [ ] Cart functionality works
- [ ] Payment processing works
- [ ] Order creation works
- [ ] Real-time updates work
- [ ] Admin features work
- [ ] Mobile responsive
- [ ] No console errors
- [ ] No build errors

---

*Quick testing guide ready!*

