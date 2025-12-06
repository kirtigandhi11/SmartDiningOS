# Kitchen Station Management - Testing Guide

## 🎯 Overview
This guide helps you test the newly implemented Kitchen Station Management features.

## 📋 Prerequisites

1. **Database Migration**: Run the database migration first:
   ```bash
   # Stop dev server (Ctrl+C)
   npm run db:generate
   npm run db:push
   # Restart: npm run dev
   ```

2. **Authentication**: You need to be logged in as ADMIN or STAFF role

3. **Restaurant**: At least one restaurant must exist in the database

## 🧪 Test Scenarios

### Test 1: Access Station Management Page

**Steps:**
1. Log in as ADMIN or STAFF
2. Navigate to: `http://localhost:3000/stations`
3. **Expected**: Should see the Station Management page with "Create Station" button

**Verify:**
- ✅ Page loads without errors
- ✅ "Create Station" button is visible
- ✅ If no stations exist, see "No Stations Found" message

---

### Test 2: Create a New Station

**Steps:**
1. Click "Create Station" button
2. Fill in the form:
   - Name: "Grill Station"
   - Description: "Main grill for burgers and steaks"
   - Capacity: 5
   - Color: Select a color (e.g., #ef4444 for red)
   - Icon: Select "Grill"
   - Active: Toggle ON
3. Click "Create Station"

**Expected:**
- ✅ Success toast notification appears
- ✅ Dialog closes
- ✅ New station appears in the station list
- ✅ Station shows correct name, description, and color

**Verify:**
- ✅ Station card displays with correct information
- ✅ Active badge shows "Active"
- ✅ Menu Items count shows 0

---

### Test 3: Edit a Station

**Steps:**
1. Click "Edit" button on any station
2. Modify:
   - Change description
   - Change capacity
   - Toggle Active to OFF
3. Click "Update Station"

**Expected:**
- ✅ Success toast notification
- ✅ Station updates in the list
- ✅ Changes are reflected immediately

**Verify:**
- ✅ Description updated
- ✅ Capacity updated
- ✅ Badge shows "Inactive" if toggled off

---

### Test 4: Delete a Station

**Steps:**
1. Click "Delete" button on a station
2. Confirm deletion in the alert dialog

**Expected:**
- ✅ Confirmation dialog appears
- ✅ Station is deleted after confirmation
- ✅ Success toast notification
- ✅ Station removed from list

**Verify:**
- ✅ Station no longer appears in the list
- ✅ No errors in console

---

### Test 5: Map Menu Item to Stations

**Steps:**
1. Navigate to Menu Management: `http://localhost:3000/menu`
2. Edit any menu item (or create a new one)
3. Look for "Assign to Kitchen Stations" section (if component is integrated)
4. Select one or more stations
5. Click "Save Mapping"

**Expected:**
- ✅ Stations can be selected/deselected
- ✅ Selected stations show checkmark
- ✅ Success toast on save
- ✅ Mapping is saved

**Verify:**
- ✅ Go back to Stations page
- ✅ Station card shows updated "Menu Items" count

**Note**: The menu item station mapping component needs to be integrated into the menu item edit form. Currently, you can test the API directly:

```bash
# Get menu item ID from database or UI
POST /api/menu/items/[menuItemId]/stations
Body: { "stationIds": ["station-id-1", "station-id-2"] }
```

---

### Test 6: View Station Orders

**Steps:**
1. Create an order with items mapped to a station
2. Navigate to: `http://localhost:3000/kitchen/stations/[stationId]`
   - Replace `[stationId]` with actual station ID
3. **Expected**: See orders that have items from this station

**Verify:**
- ✅ Station name and details displayed
- ✅ Active orders for this station shown
- ✅ Order cards display correctly
- ✅ Capacity tracking works (if capacity set)

**Alternative**: Use the API directly:
```bash
GET /api/kitchen/stations/[stationId]/orders
```

---

### Test 7: Station Filtering in Kitchen View

**Steps:**
1. Navigate to: `http://localhost:3000/kitchen`
2. Use station filter (if implemented in StationFilter component)
3. Select a station from dropdown

**Expected:**
- ✅ Orders filtered by selected station
- ✅ Only orders with items from that station shown

**Note**: This requires updating the StationFilter component to use actual stations instead of categories.

---

## 🔍 API Testing

### Test All Station Endpoints

```bash
# 1. Get all stations
GET /api/kitchen/stations?restaurantId=[restaurantId]

# 2. Create station
POST /api/kitchen/stations
Body: {
  "name": "Test Station",
  "description": "Test description",
  "restaurantId": "[restaurantId]",
  "capacity": 10,
  "color": "#3b82f6",
  "icon": "grill",
  "isActive": true
}

# 3. Get station details
GET /api/kitchen/stations/[stationId]

# 4. Update station
PUT /api/kitchen/stations/[stationId]
Body: {
  "name": "Updated Station",
  "capacity": 15
}

# 5. Get station orders
GET /api/kitchen/stations/[stationId]/orders

# 6. Map menu item to stations
POST /api/menu/items/[menuItemId]/stations
Body: {
  "stationIds": ["station-id-1", "station-id-2"]
}

# 7. Get menu item stations
GET /api/menu/items/[menuItemId]/stations

# 8. Delete station
DELETE /api/kitchen/stations/[stationId]
```

---

## 🐛 Common Issues & Solutions

### Issue 1: "Station not found" error
**Solution**: Make sure you've run the database migration (`npm run db:push`)

### Issue 2: Can't create station - "name already exists"
**Solution**: Station names must be unique per restaurant. Try a different name.

### Issue 3: Stations not showing in kitchen view
**Solution**: 
- Ensure menu items are mapped to stations
- Ensure orders contain items mapped to stations
- Check that stations are marked as "Active"

### Issue 4: Switch component not working
**Solution**: The Switch component uses a simple button implementation. If issues persist, check browser console for errors.

---

## ✅ Success Criteria

All tests should pass:
- ✅ Can create stations
- ✅ Can edit stations
- ✅ Can delete stations
- ✅ Can map menu items to stations
- ✅ Station orders view works
- ✅ Station filtering works (if implemented)
- ✅ Real-time updates work
- ✅ No console errors

---

## 📝 Notes

- Station management is accessible to ADMIN and STAFF roles
- Stations can be active/inactive
- Menu items can be mapped to multiple stations
- Station capacity is optional
- Color and icon are optional but help with visual organization

---

*Last Updated: Phase 3 - Station Management UI Complete*

