# Category-Based Kitchen Stations

## Overview

Kitchen stations can now be organized by category (Roti, Sabji, Drinks, etc.), allowing automatic assignment of order items based on their menu category.

## Features

### Station Categories

Available station categories:
- **ROTI** - Roti/Bread station (Naan, Paratha, Chapati, etc.)
- **SABJI** - Sabji/Curry station (Vegetables, Dal, Gravy, etc.)
- **DRINKS** - Beverages station (Juice, Tea, Coffee, Soft Drinks)
- **RICE** - Rice station (Biryani, Pulao, etc.)
- **DESSERT** - Desserts station (Sweets, Ice Cream, etc.)
- **APPETIZER** - Appetizers/Starters station
- **SALAD** - Salads station
- **GRILL** - Grilled items station (Tandoor, etc.)
- **FRY** - Fried items station
- **GENERAL** - General purpose station (default)

### Auto-Assignment Logic

When you click "Auto-Assign by Category", the system:

1. **Checks explicit menu item assignments** - If a menu item is explicitly assigned to a station
2. **Checks station auto-assign categories** - If station has menu categories configured
3. **Uses category mapping** - Maps menu item categories to station categories:
   - Roti/Bread → ROTI station
   - Sabji/Curry/Vegetable → SABJI station
   - Drinks/Beverages → DRINKS station
   - Rice/Biryani → RICE station
   - etc.

### Category Mapping

The system automatically maps menu categories to stations:

```typescript
"Roti" → ROTI station
"Bread" → ROTI station
"Naan" → ROTI station
"Paratha" → ROTI station
"Chapati" → ROTI station

"Sabji" → SABJI station
"Curry" → SABJI station
"Vegetable" → SABJI station
"Dal" → SABJI station
"Gravy" → SABJI station

"Drinks" → DRINKS station
"Beverages" → DRINKS station
"Juice" → DRINKS station
"Tea" → DRINKS station
"Coffee" → DRINKS station

"Rice" → RICE station
"Biryani" → RICE station
"Pulao" → RICE station

"Dessert" → DESSERT station
"Sweet" → DESSERT station
"Ice Cream" → DESSERT station
```

## Usage

### Creating a Category-Based Station

1. Go to Station Management
2. Click "Create Station"
3. Fill in station details:
   - **Name**: e.g., "Roti Station"
   - **Category**: Select "Roti/Bread Station"
   - **Description**: Optional
   - **Color**: Choose a color for visual identification
4. Save the station

### Auto-Assigning Orders

1. Open an order in Order Area Management
2. Click "Auto-Assign by Category" button
3. System automatically assigns:
   - Roti items → Roti Station
   - Sabji items → Sabji Station
   - Drinks → Drinks Station
   - etc.

### Manual Assignment

You can still manually assign items to any station using the dropdown selector.

## Database Schema

```prisma
enum StationCategory {
  ROTI
  SABJI
  DRINKS
  RICE
  DESSERT
  APPETIZER
  SALAD
  GRILL
  FRY
  GENERAL
}

model KitchenStation {
  category     StationCategory @default(GENERAL)
  autoAssignCategories String[] @default([])
}
```

## API Endpoints

### Auto-Assign Stations
```
POST /api/admin/orders/auto-assign-stations
Body: { orderId: "..." }
```

Returns:
```json
{
  "success": true,
  "assigned": 5,
  "failed": 0,
  "unassigned": 1,
  "unassignedItems": [...]
}
```

## Benefits

1. **Organized Kitchen** - Items prepared in their designated areas
2. **Faster Assignment** - One-click auto-assignment
3. **Consistent Workflow** - Same items always go to same stations
4. **Better Tracking** - Know exactly where each item is being prepared
5. **Efficient Staffing** - Assign staff to specific category stations

## Example Workflow

1. **Setup Stations**:
   - Create "Roti Station" (category: ROTI)
   - Create "Sabji Station" (category: SABJI)
   - Create "Drinks Station" (category: DRINKS)

2. **Assign Staff**:
   - Assign roti chef to Roti Station
   - Assign curry chef to Sabji Station
   - Assign bartender to Drinks Station

3. **Receive Order**:
   - Order contains: 2 Roti, 1 Sabji, 1 Drink

4. **Auto-Assign**:
   - Click "Auto-Assign by Category"
   - Roti → Roti Station
   - Sabji → Sabji Station
   - Drink → Drinks Station

5. **Kitchen Prepares**:
   - Each station sees only their assigned items
   - Staff work on their specialized items
   - Faster preparation, better quality

## Future Enhancements

- Custom category mappings per restaurant
- Workload balancing across stations
- Station capacity warnings
- Preparation time estimation based on station

