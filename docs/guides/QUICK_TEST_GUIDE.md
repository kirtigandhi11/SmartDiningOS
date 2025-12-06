# Quick Test Guide - Customer Interface

## 🚀 Quick Start Testing (5 Minutes)

### Essential Tests to Run

#### 1. Customer Menu View (2 minutes)
```
1. Navigate to: http://localhost:3000/table/5?restaurant=[restaurant-id]
2. ✅ Page loads without errors
3. ✅ Restaurant name and table number display
4. ✅ Menu items are visible
5. ✅ Click "Add to Cart" on an item
6. ✅ Cart count badge updates
7. ✅ Click cart button
8. ✅ Cart opens (drawer on mobile, sidebar on desktop)
9. ✅ Click "Place Order"
10. ✅ Redirects to order tracking page
```

#### 2. Order Tracking (2 minutes)
```
1. After placing order, you should be on: /order/[order-id]
2. ✅ Order details display
   - Order number (e.g., ORD-1763998911427-ECTGVSWR7)
   - Placed date/time (formatted: "24 Nov 2025, 9:21 PM")
   - Restaurant name
   - Table number (if applicable)
3. ✅ Order items list shows correctly
   - Item names
   - Quantities
   - Individual prices
   - Special instructions (if any)
4. ✅ Total amount is correct
   - Subtotal matches sum of items
   - Display format (e.g., ₹199.00)
5. ✅ Status badge shows current status
   - Color-coded badge (Yellow=PENDING, Blue=CONFIRMED, etc.)
   - Status icon (Clock, CheckCircle, ChefHat, Package, etc.)
   - Status label text
6. ✅ Status timeline displays
   - Shows all order statuses
   - Current status highlighted
   - Previous statuses marked as complete
   - Future statuses shown as pending
7. ✅ Connection status shows (Live/Polling)
   - Badge shows "Live" if WebSocket connected
   - Badge shows "Polling" if using HTTP fallback
   - Connection indicator visible
8. ✅ Real-time updates work (if status changes)
   - Open admin panel in another tab
   - Change order status (e.g., PENDING → CONFIRMED)
   - Order tracking page updates automatically
   - Status badge changes color/icon
   - Timeline updates to show new status
   - Toast notification appears (if configured)
```

#### 3. Mobile Responsiveness (1 minute)
```
1. Open browser DevTools (F12)
2. Toggle device toolbar (Ctrl+Shift+M)
3. Select "iPhone 12 Pro" or similar mobile device
4. ✅ Layout adapts to mobile
   - Menu items stack vertically (not grid)
   - Header is compact and sticky
   - Cards use full width
   - Padding adjusts for mobile (px-4 instead of larger)
5. ✅ Cart drawer works (bottom sheet)
   - Floating cart button appears (bottom-right)
   - Click cart button opens drawer from bottom
   - Drawer slides up smoothly
   - Drawer shows cart items, quantities, total
   - "Place Order" button is full-width
   - Close button (X) works
   - Backdrop/dark overlay appears
6. ✅ Text is readable
   - Font sizes: text-sm on mobile, text-base on desktop
   - No text overflow or truncation issues
   - Line heights are appropriate
   - Contrast is sufficient
7. ✅ Buttons are tappable
   - Minimum touch target: 44x44px (Apple) / 48x48px (Android)
   - Adequate spacing between buttons
   - No buttons overlap
   - Quantity controls (+/-) are easily tappable
   - "Add to Cart" buttons are accessible
8. ✅ No horizontal scrolling
   - All content fits within viewport width
   - Images scale properly
   - Cards don't overflow
   - Text wraps correctly
   - No fixed-width elements causing overflow
9. ✅ Additional mobile checks
   - Sticky header stays at top when scrolling
   - Menu search bar is responsive
   - Category filters stack on mobile
   - Order tracking page adapts to mobile
   - Status timeline is readable on small screens
   - Tables use responsive layout (flex-col on mobile)
```

---

## 📱 Mobile Testing Checklist (Quick)

### Test on Real Device
- [ ] Open on iPhone/Android
- [ ] Test touch interactions
- [ ] Test cart drawer
- [ ] Test order placement
- [ ] Test order tracking
- [ ] Check loading states
- [ ] Verify no crashes

---

## 🖥️ Desktop Testing Checklist (Quick)

### Test on Browser
- [ ] Open in Chrome
- [ ] Test sidebar cart
- [ ] Test hover states
- [ ] Test keyboard navigation
- [ ] Test order flow
- [ ] Check console for errors

---

## ⚡ Performance Quick Check

### Load Time
- [ ] Page loads in < 3 seconds
- [ ] Images load quickly
- [ ] No blocking resources

### Runtime
- [ ] Smooth scrolling
- [ ] No lag on interactions
- [ ] Real-time updates work smoothly

---

## 🐛 Common Issues to Check

### If Menu Doesn't Load
- [ ] Check restaurant ID in URL
- [ ] Check browser console for errors
- [ ] Verify API endpoint works
- [ ] Check network tab

### If Cart Doesn't Work
- [ ] Check browser console
- [ ] Verify Zustand store
- [ ] Check localStorage
- [ ] Clear cache and retry

### If Order Tracking Doesn't Update
- [ ] Check Socket.IO connection
- [ ] Verify polling fallback works
- [ ] Check network tab
- [ ] Verify order status in database

### If Kitchen Display Doesn't Work
- [ ] Check user role (must be KITCHEN, STAFF, or ADMIN)
- [ ] Verify restaurant exists in database
- [ ] Check browser console for errors
- [ ] Verify API endpoints work (`/api/kitchen/orders`)
- [ ] Check network tab for failed requests
- [ ] Verify WebSocket connection (if enabled)

### If Kitchen Notifications Don't Work
- [ ] Check WebSocket connection status
- [ ] Verify `NEXT_PUBLIC_ENABLE_WEBSOCKET` is set
- [ ] Check browser console for Socket.io errors
- [ ] Verify audio permissions (for sound notifications)
- [ ] Check if polling fallback is working

---

## ✅ Quick Verification Commands

### Build Check
```bash
npm run build
```
**Expected**: ✅ Compiled successfully

### Type Check
```bash
npm run type-check
```
**Expected**: ✅ No errors

### Lint Check
```bash
npm run lint
```
**Expected**: ✅ No errors

---

## 📊 Test Results Template

```
Date: ___________
Tester: ___________

✅ Customer Menu View: PASS / FAIL
✅ Order Tracking: PASS / FAIL
✅ Mobile Responsive: PASS / FAIL
✅ Desktop Layout: PASS / FAIL
✅ Real-time Updates: PASS / FAIL
✅ Kitchen Display: PASS / FAIL
✅ Kitchen Stats: PASS / FAIL
✅ Kitchen Notifications: PASS / FAIL

Issues Found:
1. _________________________________
2. _________________________________

Notes:
_________________________________
```

---

## 🎯 Priority Tests (Must Pass)

### Critical Path
1. ✅ Menu loads
2. ✅ Add to cart works
3. ✅ Place order works
4. ✅ Order tracking loads
5. ✅ Real-time updates work
6. ✅ Kitchen dashboard loads
7. ✅ Kitchen order status updates work

### High Priority
1. ✅ Mobile layout works
2. ✅ Desktop layout works
3. ✅ Error handling works
4. ✅ Loading states work
5. ✅ No console errors
6. ✅ Kitchen notifications work
7. ✅ Kitchen stats display correctly

---

## 💡 Tips for Testing

1. **Use Browser DevTools**: Check console, network, and responsive mode
2. **Test on Real Devices**: Don't just rely on emulators
3. **Test Different Scenarios**: Empty cart, many items, network errors
4. **Check Edge Cases**: Very long names, high prices, rapid clicks
5. **Verify Real-time**: Change order status in admin panel and watch updates

---

---

## 🍳 Kitchen Display System (KDS) Testing (5 Minutes)

### Quick Test Flow

#### 1. Access Kitchen Dashboard (1 minute)
```
1. Login as KITCHEN, STAFF, or ADMIN role
2. Navigate to: http://localhost:3000/kitchen
3. ✅ Page loads without errors
4. ✅ Kitchen Display shows active orders
5. ✅ Connection status indicator visible (Live/Polling)
6. ✅ Stats toggle button works
7. ✅ Refresh button works
```

#### 2. View Active Orders (2 minutes)
```
1. ✅ Orders are displayed in groups:
   - Confirmed orders
   - Preparing orders
   - Ready orders
2. ✅ Each order card shows:
   - Order number (e.g., ORD-1763998911427-ECTGVSWR7)
   - Table number and capacity
   - Status badge (color-coded)
   - Priority badge (Overdue/Urgent/Normal)
   - Elapsed time and estimated time
   - Order items with quantities
   - Special instructions (if any)
   - Total amount
3. ✅ Order items display correctly:
   - Item names
   - Quantities (e.g., "2x Pizza")
   - Prices
   - Categories
   - Special instructions in italic
4. ✅ Kitchen timer shows:
   - Elapsed minutes
   - Remaining time (if not overdue)
   - "Overdue!" warning if past estimated time
5. ✅ Priority badges work:
   - Red "Overdue" badge if past estimated time
   - Orange "Urgent" badge if >80% of time elapsed
   - Green "Normal" badge otherwise
```

#### 3. Update Order Status (1 minute)
```
1. ✅ For CONFIRMED orders:
   - "Start Preparing" button visible
   - Click button updates status to PREPARING
   - Toast notification appears
   - Order moves to "Preparing" section
2. ✅ For PREPARING orders:
   - "Mark Ready" button visible
   - Click button updates status to READY
   - Toast notification appears
   - Order moves to "Ready" section
3. ✅ Status updates reflect immediately:
   - Order card updates
   - Badge color changes
   - Order moves to correct section
```

#### 4. Filter Orders (30 seconds)
```
1. ✅ Station filter buttons work:
   - "All Orders" shows all active orders
   - "Confirmed" filters to confirmed only
   - "Preparing" filters to preparing only
   - "Ready" filters to ready only
2. ✅ Filter updates order list immediately
3. ✅ Active filter button is highlighted
```

#### 5. Kitchen Statistics (1 minute)
```
1. Click "Show Stats" button
2. ✅ Stats panel displays:
   - Active Orders count
   - Average Preparation Time (minutes)
   - Orders Per Hour
   - Completion Rate (percentage)
3. ✅ Stats update automatically (every 30 seconds)
4. ✅ Stats show breakdown:
   - Confirmed, Preparing, Ready counts
   - Completed vs Total orders
   - Time range (e.g., "24 hours")
```

#### 6. Real-Time Notifications (30 seconds)
```
1. ✅ Connection status indicator shows:
   - "Live" badge if WebSocket connected
   - "Offline" badge if disconnected
2. ✅ New order notifications:
   - Place order from customer interface
   - Kitchen page receives notification
   - Toast notification appears
   - Audio beep plays (if enabled)
   - Order list refreshes automatically
3. ✅ Order status updates:
   - Change status in admin panel
   - Kitchen display updates automatically
   - No page refresh needed
```

#### 7. Kitchen Stats Page (30 seconds)
```
1. Navigate to: http://localhost:3000/kitchen/stats
2. ✅ Page loads without errors
3. ✅ Stats display correctly:
   - All 4 stat cards visible
   - Numbers are accurate
   - Icons display properly
   - Descriptions are clear
4. ✅ Stats auto-refresh every 30 seconds
```

---

## 🍳 Kitchen Testing Checklist

### Essential Tests
- [ ] Kitchen dashboard loads
- [ ] Active orders display correctly
- [ ] Order status updates work
- [ ] Priority badges show correctly
- [ ] Kitchen timer works
- [ ] Filter buttons work
- [ ] Stats display correctly
- [ ] Real-time notifications work
- [ ] Audio notifications play (if enabled)

### Role-Based Access
- [ ] KITCHEN role can access `/kitchen`
- [ ] STAFF role can access `/kitchen`
- [ ] ADMIN role can access `/kitchen`
- [ ] CUSTOMER role redirected from `/kitchen`
- [ ] Unauthenticated users redirected to login

### Edge Cases
- [ ] No orders: Shows "No active orders" message
- [ ] Overdue orders: Red badge and warning visible
- [ ] Many orders: Pagination/performance OK
- [ ] Network errors: Graceful error handling
- [ ] WebSocket offline: Falls back to polling

---

## 🔗 Quick Links

- **Customer Menu**: `http://localhost:3000/table/[number]?restaurant=[id]`
- **Order Tracking**: `http://localhost:3000/order/[id]`
- **Kitchen Dashboard**: `http://localhost:3000/kitchen`
- **Kitchen Stats**: `http://localhost:3000/kitchen/stats`
- **Kitchen Orders**: `http://localhost:3000/kitchen/orders`
- **Full Test Checklist**: See `CUSTOMER_INTERFACE_TEST_CHECKLIST.md`
- **Development Tasks**: See `DEVELOPMENT_TASKS_CHECKLIST.md`

