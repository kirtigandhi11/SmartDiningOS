# Quick Reference: Layout Structure

## 🎯 Overview

Each role now has its own dedicated layout with role-specific navigation.

## 📁 Layout Files

### Admin Layout
**File:** `app/(admin)/layout.tsx`
- **Navigation:** Sidebar with Dashboard, Restaurants, Menu, Tables, Stations, Orders, Settings
- **Theme:** Light background with blue accent
- **Access:** ADMIN role only
- **Pages:** All routes under `/menu`, `/tables`, `/restaurants`, `/stations`, `/orders`, `/settings`

### Customer Layout
**File:** `app/(customer)/layout.tsx`
- **Navigation:** Desktop sidebar + Mobile bottom bar
- **Theme:** Customer-friendly navigation
- **Access:** Public (no auth required)
- **Pages:** Routes under `(customer)` route group

### Kitchen Layout
**File:** `app/(kitchen)/layout.tsx`
- **Navigation:** Header with time display
- **Theme:** Dark theme (gray-900 background)
- **Access:** KITCHEN, STAFF, ADMIN roles
- **Pages:** All routes under `/kitchen/*`

### Staff Layout
**File:** `app/(staff)/layout.tsx`
- **Navigation:** Sidebar with Dashboard, Tables, Orders, Profile
- **Theme:** Light background with green accent
- **Access:** STAFF, KITCHEN, ADMIN roles
- **Pages:** All routes under `/staff/*`

## 🔧 Navigation Components

### Admin Sidebar
**File:** `components/navigation/admin-sidebar.tsx`
- Dashboard
- Restaurants
- Menu
- Tables
- Stations
- Orders
- Settings
- Logout

### Customer Navigation
**File:** `components/navigation/customer-navigation.tsx`
- Wrapper for desktop sidebar + mobile bottom bar
- Menu, Search, Orders, Cart

### Kitchen Header
**File:** `components/navigation/kitchen-header.tsx`
- Kitchen Display title
- Current time display
- Notifications button

### Staff Navigation
**File:** `components/navigation/staff-navigation.tsx`
- Dashboard
- Tables
- Orders
- Profile
- Logout

## 📝 Usage Notes

### For Developers

1. **Adding Admin Pages:**
   - Place in `app/(admin)/your-page/page.tsx`
   - Layout automatically applies
   - No need to add container/padding (handled by layout)

2. **Adding Customer Pages:**
   - Place in `app/(customer)/your-page/page.tsx`
   - Customer navigation automatically applies

3. **Adding Kitchen Pages:**
   - Place in `app/(kitchen)/your-page/page.tsx`
   - Dark theme header automatically applies

4. **Adding Staff Pages:**
   - Place in `app/(staff)/your-page/page.tsx`
   - Staff sidebar automatically applies

### Page Structure

**Before (old way):**
```tsx
export default function MyPage() {
  return (
    <div className="container mx-auto p-6">
      <h1>My Page</h1>
      {/* content */}
    </div>
  );
}
```

**After (new way - Admin/Staff):**
```tsx
export default function MyPage() {
  return (
    <>
      <h1>My Page</h1>
      {/* content - container/padding handled by layout */}
    </>
  );
}
```

**After (new way - Kitchen):**
```tsx
export default function MyPage() {
  return (
    <div className="container mx-auto p-6">
      {/* Kitchen pages keep their own container */}
      <h1>My Page</h1>
    </div>
  );
}
```

## ✅ Benefits

1. **Consistent UI** - Each role has consistent navigation
2. **Less Code** - No need to repeat container/padding in every page
3. **Easy Updates** - Change navigation in one place
4. **Role Isolation** - Clear separation between roles
5. **Better UX** - Role-specific navigation improves user experience

## 🚀 Testing

To test each layout:

1. **Admin:** Login as ADMIN → Visit `/menu` or `/tables`
2. **Customer:** Visit `/` (public) or any customer route
3. **Kitchen:** Login as KITCHEN/STAFF/ADMIN → Visit `/kitchen`
4. **Staff:** Login as STAFF/KITCHEN/ADMIN → Visit `/staff`

## 📚 Related Documentation

- `docs/CODE_ORGANIZATION_IMPROVEMENTS.md` - Full details on improvements
- `docs/ARCHITECTURE_SEPARATION_ANALYSIS.md` - Architecture analysis

