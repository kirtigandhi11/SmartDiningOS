# Quick Start: Category-Based Kitchen Stations

## 🚀 5-Minute Setup Guide

### Step 1: Create Stations (2 minutes)

1. **Navigate**: Admin Dashboard → **Stations** (`/admin/stations`)

2. **Click**: "Create Station" button

3. **Create these stations**:

   **Roti Station:**
   - Name: `Roti Station`
   - Category: `Roti/Bread Station`
   - Color: Orange (#FFA500)
   - Capacity: 10

   **Sabji Station:**
   - Name: `Sabji Station`
   - Category: `Sabji/Curry Station`
   - Color: Green (#00FF00)
   - Capacity: 15

   **Drinks Station:**
   - Name: `Drinks Station`
   - Category: `Drinks Station`
   - Color: Blue (#0000FF)
   - Capacity: 20

### Step 2: Assign Staff (1 minute)

1. **Click "Staff" button** on any station card

2. **Assign staff members**:
   - Roti Station → Assign roti chef
   - Sabji Station → Assign curry chef
   - Drinks Station → Assign bartender

3. **Set roles**: Chef, Assistant, Supervisor, or Staff

### Step 3: Set Preparation Times (1 minute)

1. **Navigate**: Admin Dashboard → **Menu** (`/admin/menu`)

2. **Edit menu items** and add preparation time:
   - Roti items: 5-10 minutes
   - Sabji items: 15-20 minutes
   - Biryani: 25-30 minutes
   - Drinks: 2-5 minutes

### Step 4: Use Auto-Assign (1 minute)

1. **Navigate**: Admin Dashboard → **Orders** (`/admin/orders`)

2. **Click**: "View Details" on any order

3. **Click**: "Auto-Assign by Category" button

4. **Done!** Items are automatically assigned to correct stations:
   - Roti → Roti Station ✅
   - Sabji → Sabji Station ✅
   - Drinks → Drinks Station ✅

## 📍 Where to Find Everything

### Create Stations
- **URL**: `/admin/stations`
- **Action**: Click "Create Station"
- **Feature**: Category selector in form

### Assign Staff
- **URL**: `/admin/stations`
- **Action**: Click "Staff" button on station card
- **Feature**: Staff assignment dialog

### Set Preparation Time
- **URL**: `/admin/menu`
- **Action**: Create/Edit menu item
- **Feature**: "Preparation Time" field

### Auto-Assign Orders
- **URL**: `/admin/orders`
- **Action**: View order → "Auto-Assign by Category"
- **Feature**: One-click assignment

## ✅ Checklist

- [ ] Created Roti Station
- [ ] Created Sabji Station
- [ ] Created Drinks Station
- [ ] Assigned staff to stations
- [ ] Set preparation times for menu items
- [ ] Tested auto-assign on an order

## 🎯 Expected Result

When you receive an order with:
- 2x Naan (Roti category)
- 1x Dal Makhani (Sabji category)
- 1x Mango Lassi (Drinks category)

After clicking "Auto-Assign by Category":
- ✅ 2x Naan → Roti Station
- ✅ 1x Dal Makhani → Sabji Station
- ✅ 1x Mango Lassi → Drinks Station

## 💡 Tips

1. **Use consistent category names** in menu items for best auto-assignment
2. **Set realistic preparation times** for accurate order estimates
3. **Assign staff early** so stations are ready when orders come in
4. **Use colors** to visually distinguish stations

## 🆘 Troubleshooting

**Items not auto-assigning?**
- Check menu item category matches station category
- Ensure station is active
- Verify station belongs to same restaurant

**Station not showing?**
- Check station is active
- Refresh the page

**Staff assignment fails?**
- Verify staff belongs to same restaurant
- Check admin permissions

---

**Ready to go!** Your kitchen is now organized by category. 🎉

