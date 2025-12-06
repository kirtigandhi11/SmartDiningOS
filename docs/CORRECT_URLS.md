# Correct URLs - SmartDiningOS

## ⚠️ Important Note

In Next.js App Router, route groups like `(admin)` **do NOT** add a URL segment. The routes are accessible directly without the `/admin` prefix.

## ✅ Correct Admin URLs

### Admin Routes (No `/admin` prefix!)

- **`/dashboard`** - Admin Dashboard
  - Revenue statistics, pending orders, active tables
  - Top selling items, recent orders

- **`/restaurants`** - Restaurant Management
  - View all restaurants
  - Create, edit, delete restaurants
  - Manage restaurant settings

- **`/menu`** - Menu Management
  - View all menu items
  - Create, edit, delete menu items
  - **Set preparation time** for items
  - Manage categories

- **`/tables`** - Table Management
  - View all tables
  - Create, edit, delete tables
  - Generate QR codes

- **`/stations`** - Kitchen Station Management
  - View all stations
  - Create stations with **categories** (ROTI, SABJI, DRINKS, etc.)
  - **Assign staff to stations** (Click "Staff" button)
  - Edit, delete stations

- **`/orders`** - Order Management
  - View all orders
  - Filter by status, table, date
  - **Order Area Management** (in order details):
    - **Auto-Assign by Category** button
    - Manual station assignment
    - Bulk assign items

- **`/inventory`** - Inventory Management
  - View inventory items
  - Low stock alerts
  - Adjust quantities

- **`/analytics`** - Analytics Dashboard
  - Revenue analytics
  - Order trends
  - Menu performance

- **`/payments`** - Payment Management
  - View payment history
  - Process refunds

- **`/settings`** - Admin Settings
  - General settings
  - Financial settings
  - Notifications
  - Security

## ✅ Kitchen URLs

- **`/kitchen`** - Kitchen Dashboard
- **`/kitchen/orders`** - Active Orders
- **`/kitchen/stats`** - Kitchen Statistics

## ✅ Staff URLs

- **`/staff`** - Staff Dashboard
- **`/staff/tables`** - Table Management
- **`/staff/orders`** - Order Management
- **`/staff/profile`** - Staff Profile

## ✅ Customer URLs

- **`/dashboard`** - Customer Dashboard (when logged in as CUSTOMER)
- **`/table/[tableNumber]`** - Customer Menu (Public)
- **`/order/[orderId]`** - Order Tracking (Public)
- **`/orders/history`** - Order History
- **`/settings`** - Customer Settings

## ✅ Public URLs

- **`/`** - Home page
- **`/discover`** - Restaurant discovery
- **`/auth/login`** - Login page
- **`/auth/magic-link/verify`** - Magic link verification
- **`/offline`** - Offline page

## 🔑 Key Features URLs

### Category-Based Stations
- **`/stations`** - Create stations with categories
- **`/stations`** - Click "Staff" button to assign staff

### Preparation Time
- **`/menu`** - Edit menu item → Set preparation time

### Order Area Management
- **`/orders`** - View order → Order Area Management section → "Auto-Assign by Category"

## 📝 Route Group Explanation

The `app/(admin)/` folder is a **route group** in Next.js App Router. Route groups:
- Organize routes without affecting the URL structure
- Allow shared layouts
- Do NOT add a URL segment

So:
- `app/(admin)/menu/page.tsx` → `/menu` ✅
- NOT `/admin/menu` ❌

## 🎯 Quick Reference

| Feature | Correct URL |
|---------|------------|
| Admin Dashboard | `/dashboard` |
| Restaurants | `/restaurants` |
| Menu | `/menu` |
| Tables | `/tables` |
| Stations | `/stations` |
| Orders | `/orders` |
| Inventory | `/inventory` |
| Analytics | `/analytics` |
| Payments | `/payments` |
| Settings | `/settings` |

---

**Note**: The routes are protected by middleware based on user roles. Admin routes require ADMIN role and are wrapped in the `(admin)` layout.

