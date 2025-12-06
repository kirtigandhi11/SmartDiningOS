# How to Use Category-Based Kitchen Stations

## Quick Start Guide

### Step 1: Create Kitchen Stations by Category

1. **Go to Admin Dashboard** → **Stations** (or Kitchen Management)

2. **Click "Create Station"**

3. **Fill in the form:**
   - **Name**: e.g., "Roti Station", "Sabji Station", "Drinks Station"
   - **Category**: Select from dropdown:
     - **Roti/Bread Station** - For roti, naan, paratha, chapati
     - **Sabji/Curry Station** - For vegetables, dal, curry, gravy
     - **Drinks Station** - For beverages, juice, tea, coffee
     - **Rice Station** - For biryani, pulao, rice dishes
     - **Dessert Station** - For sweets, ice cream
     - **Appetizer Station** - For starters
     - **Salad Station** - For salads
     - **Grill Station** - For tandoor, grilled items
     - **Fry Station** - For fried items
     - **General Purpose** - For mixed items
   - **Description**: Optional description
   - **Color**: Choose a color for visual identification
   - **Capacity**: Maximum concurrent orders (optional)
   - **Active**: Toggle to enable/disable

4. **Click "Create Station"**

### Step 2: Assign Staff to Stations

1. **Go to Station Management** → Select a station

2. **Click "Assign Staff"** button

3. **Select Staff Member** from dropdown

4. **Choose Role**: Chef, Assistant, Supervisor, or Staff

5. **Click "Assign"**

**Example:**
- Assign roti chef to "Roti Station"
- Assign curry chef to "Sabji Station"
- Assign bartender to "Drinks Station"

### Step 3: Set Preparation Time for Menu Items

1. **Go to Menu Management** → **Menu Items**

2. **Create or Edit a menu item**

3. **Add Preparation Time** (in minutes):
   - Roti: 5-10 minutes
   - Sabji: 15-20 minutes
   - Biryani: 25-30 minutes
   - Drinks: 2-5 minutes

4. **Save** the menu item

### Step 4: Manage Orders with Category-Based Assignment

#### Option A: Auto-Assign by Category (Recommended)

1. **Go to Orders** → Select an order

2. **Open "Order Area Management"** component

3. **Click "Auto-Assign by Category"** button

4. **System automatically assigns:**
   - Roti items → Roti Station
   - Sabji items → Sabji Station
   - Drinks → Drinks Station
   - Rice → Rice Station
   - etc.

#### Option B: Manual Assignment

1. **Go to Orders** → Select an order

2. **Open "Order Area Management"** component

3. **For each order item:**
   - Click the **Station dropdown**
   - Select the appropriate station
   - Item is assigned immediately

4. **Bulk Assignment:**
   - Select multiple items (click the chef hat icon)
   - Choose a station from bulk assign dropdown
   - All selected items assigned at once

### Step 5: View Station Workload

1. **Go to Kitchen Dashboard** → **Stations**

2. **View each station:**
   - Assigned staff members
   - Current orders
   - Capacity status
   - Active items

## Detailed Examples

### Example 1: Setting Up a Roti Station

```typescript
// 1. Create Station
Station Name: "Roti Station"
Category: ROTI
Color: #FFA500 (Orange)
Capacity: 10 orders

// 2. Assign Staff
Staff: "Chef Ram" 
Role: "Chef"

// 3. Menu Items (automatically map)
- Naan → Roti Station
- Paratha → Roti Station
- Chapati → Roti Station
- Roti → Roti Station
```

### Example 2: Setting Up a Sabji Station

```typescript
// 1. Create Station
Station Name: "Sabji Station"
Category: SABJI
Color: #00FF00 (Green)
Capacity: 15 orders

// 2. Assign Staff
Staff: "Chef Priya"
Role: "Chef"
Staff: "Assistant Kumar"
Role: "Assistant"

// 3. Menu Items (automatically map)
- Dal Makhani → Sabji Station
- Paneer Curry → Sabji Station
- Mixed Vegetables → Sabji Station
```

### Example 3: Processing an Order

**Order Contains:**
- 2x Naan (Roti category)
- 1x Dal Makhani (Sabji category)
- 1x Mango Lassi (Drinks category)

**Auto-Assign Process:**
1. Click "Auto-Assign by Category"
2. System assigns:
   - 2x Naan → Roti Station
   - 1x Dal Makhani → Sabji Station
   - 1x Mango Lassi → Drinks Station

**Result:**
- Roti Station sees 2x Naan order
- Sabji Station sees 1x Dal Makhani order
- Drinks Station sees 1x Mango Lassi order

## Category Mapping Reference

### Roti Station (ROTI)
- Roti
- Bread
- Naan
- Paratha
- Chapati
- Kulcha

### Sabji Station (SABJI)
- Sabji
- Curry
- Vegetable
- Dal
- Gravy
- Paneer dishes

### Drinks Station (DRINKS)
- Drinks
- Beverages
- Juice
- Soft Drinks
- Tea
- Coffee
- Lassi
- Shake

### Rice Station (RICE)
- Rice
- Biryani
- Pulao
- Fried Rice

### Dessert Station (DESSERT)
- Dessert
- Sweet
- Ice Cream
- Kulfi
- Gulab Jamun

## API Usage Examples

### Create Station with Category

```typescript
POST /api/kitchen/stations
{
  "name": "Roti Station",
  "category": "ROTI",
  "restaurantId": "clx...",
  "color": "#FFA500",
  "capacity": 10
}
```

### Auto-Assign Order Items

```typescript
POST /api/admin/orders/auto-assign-stations
{
  "orderId": "clx..."
}
```

### Assign Staff to Station

```typescript
POST /api/admin/stations/[stationId]/staff
{
  "staffId": "clx...",
  "role": "chef"
}
```

### Assign Order Item to Station

```typescript
POST /api/admin/orders/[orderId]/assign-station
{
  "orderItemId": "clx...",
  "stationId": "clx..."
}
```

## Best Practices

1. **Create Stations First**
   - Set up all stations before processing orders
   - Use descriptive names and colors

2. **Assign Staff Early**
   - Assign staff when creating stations
   - Update assignments as needed

3. **Set Preparation Times**
   - Add realistic preparation times to menu items
   - Helps with order timing estimates

4. **Use Auto-Assign**
   - Use "Auto-Assign by Category" for speed
   - Manually adjust if needed

5. **Monitor Capacity**
   - Set station capacity limits
   - Monitor workload distribution

6. **Category Naming**
   - Use consistent menu category names
   - Matches station categories for auto-assignment

## Troubleshooting

### Items Not Auto-Assigning

**Problem**: Items don't auto-assign to stations

**Solutions**:
1. Check menu item category matches station category
2. Ensure station is active
3. Verify station category is set correctly
4. Check if item is already assigned

### Station Not Showing

**Problem**: Station doesn't appear in dropdown

**Solutions**:
1. Check station is active
2. Verify station belongs to same restaurant
3. Refresh the page

### Staff Assignment Fails

**Problem**: Can't assign staff to station

**Solutions**:
1. Verify staff belongs to same restaurant
2. Check staff user exists
3. Ensure admin permissions

## Component Usage

### OrderAreaManagement Component

```tsx
import { OrderAreaManagement } from "@/components/admin/order-area-management";

<OrderAreaManagement 
  orderId={orderId} 
  onUpdate={() => {
    // Refresh order data
    refetch();
  }} 
/>
```

### StaffStationAssignment Component

```tsx
import { StaffStationAssignment } from "@/components/admin/staff-station-assignment";

<StaffStationAssignment stationId={stationId} />
```

## Next Steps

1. **Create your stations** with appropriate categories
2. **Assign staff** to each station
3. **Set preparation times** for menu items
4. **Test auto-assignment** with a sample order
5. **Monitor** station workload and adjust as needed

For more details, see:
- [Category-Based Stations Documentation](./CATEGORY_BASED_STATIONS.md)
- [Admin Order Management](./ADMIN_ORDER_MANAGEMENT.md)

