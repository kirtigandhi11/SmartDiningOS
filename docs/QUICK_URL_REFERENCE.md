# Quick URL Reference - SmartDiningOS

## ✅ CORRECT URLs (Use These!)

### Admin Routes (No `/admin` prefix!)
```
/dashboard          - Admin Dashboard
/restaurants        - Restaurant Management
/menu               - Menu Management (with preparation time)
/tables             - Table Management
/stations           - Station Management (with categories & staff)
/orders             - Order Management (with area management)
/inventory          - Inventory Management
/analytics          - Analytics Dashboard
/payments           - Payment Management
/settings           - Admin Settings
```

### Kitchen Routes
```
/kitchen            - Kitchen Dashboard
/kitchen/orders     - Active Orders
/kitchen/stats      - Kitchen Statistics
```

### Staff Routes
```
/staff              - Staff Dashboard
/staff/tables       - Table Management
/staff/orders       - Order Management
/staff/profile      - Staff Profile
```

### Customer Routes
```
/dashboard          - Customer Dashboard (when logged in as CUSTOMER)
/table/[number]     - Customer Menu (Public)
/order/[id]         - Order Tracking (Public)
/orders/history     - Order History
/settings           - Customer Settings
```

### Public Routes
```
/                   - Home Page
/discover           - Restaurant Discovery
/auth/login         - Login Page
/auth/magic-link/verify - Magic Link Verification
/offline            - Offline Page
```

## ❌ INCORRECT URLs (Don't Use!)

These URLs **DO NOT EXIST**:
```
/admin/dashboard     ❌
/admin/restaurants   ❌
/admin/menu          ❌
/admin/tables        ❌
/admin/stations      ❌
/admin/orders        ❌
/admin/inventory     ❌
/admin/analytics     ❌
/admin/payments      ❌
/admin/settings      ❌
```

## 🔑 Why?

In Next.js App Router:
- `app/(admin)/menu/page.tsx` → `/menu` ✅
- Route groups `(admin)` organize files but **don't add URL segments**
- They're used for shared layouts, not URL prefixes

## 📍 Key Feature URLs

### Category-Based Stations
- **Create Stations**: `/stations`
- **Assign Staff**: `/stations` → Click "Staff" button

### Preparation Time
- **Set Prep Time**: `/menu` → Edit menu item

### Order Area Management
- **Auto-Assign**: `/orders` → View order → "Auto-Assign by Category"

---

**Use the URLs without `/admin` prefix!**

