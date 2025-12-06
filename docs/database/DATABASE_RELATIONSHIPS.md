# Database Relationships - Visual Guide

## 🔗 Complete Relationship Map

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER HIERARCHY                          │
└─────────────────────────────────────────────────────────────────┘

                    ┌─────────┐
                    │  User   │
                    └────┬────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
        ▼                ▼                ▼
   ┌────────┐      ┌─────────┐      ┌────────┐
   │ Admin  │      │Customer │      │ Staff  │
   └────────┘      └─────────┘      └────┬───┘
                                         │
                                         ▼
                                  ┌─────────────┐
                                  │ Restaurant  │
                                  └─────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      RESTAURANT STRUCTURE                       │
└─────────────────────────────────────────────────────────────────┘

                    ┌─────────────┐
                    │ Restaurant  │
                    └──────┬──────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
   ┌────────┐        ┌─────────┐        ┌──────────┐
   │ Table  │        │MenuItem │        │ Inventory│
   └────┬───┘        └────┬────┘        └────┬─────┘
        │                 │                   │
        │                 │                   │
        │                 ▼                   │
        │            ┌──────────┐             │
        │            │Ingredient│             │
        │            │  Item    │─────────────┘
        │            └──────────┘
        │
        ▼
   ┌────────┐
   │ Order  │
   └────┬───┘
        │
        ├──────────────┐
        │              │
        ▼              ▼
   ┌──────────┐   ┌─────────┐
   │OrderItem │   │ Payment │
   └────┬─────┘   └─────────┘
        │
        ▼
   ┌─────────┐
   │MenuItem │
   └─────────┘
```

## 📊 Detailed Relationship Tables

### One-to-One Relationships

| Parent Model | Child Model | Foreign Key | Cascade Delete | Notes |
|-------------|-------------|-------------|----------------|-------|
| `User` | `Admin` | `userId` | ✅ Yes | One user can be one admin |
| `User` | `Customer` | `userId` | ✅ Yes | One user can be one customer |
| `User` | `Staff` | `userId` | ✅ Yes | One user can be one staff |
| `Order` | `Payment` | `orderId` | ✅ Yes | One order has one payment |

### One-to-Many Relationships

| Parent Model | Child Model | Foreign Key | Cascade Delete | Notes |
|-------------|-------------|-------------|----------------|-------|
| `User` | `Order` | `userId` | ❌ No | One user can have many orders |
| `User` | `Session` | `userId` | ✅ Yes | One user can have many sessions |
| `Restaurant` | `Table` | `restaurantId` | ❌ No | One restaurant has many tables |
| `Restaurant` | `MenuItem` | `restaurantId` | ❌ No | One restaurant has many menu items |
| `Restaurant` | `Order` | `restaurantId` | ❌ No | One restaurant has many orders |
| `Restaurant` | `Staff` | `restaurantId` | ❌ No | One restaurant has many staff |
| `Restaurant` | `Inventory` | `restaurantId` | ❌ No | One restaurant has many inventory items |
| `Order` | `OrderItem` | `orderId` | ✅ Yes | One order has many order items |
| `MenuItem` | `OrderItem` | `menuItemId` | ❌ No | One menu item can be in many orders |
| `MenuItem` | `IngredientItem` | `menuItemId` | ✅ Yes | One menu item has many ingredients |
| `Inventory` | `IngredientItem` | `inventoryId` | ❌ No | One inventory item used in many menu items |

### Many-to-One Relationships

| Child Model | Parent Model | Foreign Key | Optional | Notes |
|-------------|--------------|-------------|----------|-------|
| `Order` | `Restaurant` | `restaurantId` | ❌ No | Many orders belong to one restaurant |
| `Order` | `Table` | `tableId` | ✅ Yes | Many orders can be from one table |
| `Order` | `User` | `userId` | ✅ Yes | Many orders can be from one user |
| `OrderItem` | `Order` | `orderId` | ❌ No | Many order items belong to one order |
| `OrderItem` | `MenuItem` | `menuItemId` | ❌ No | Many order items reference one menu item |
| `IngredientItem` | `MenuItem` | `menuItemId` | ❌ No | Many ingredients belong to one menu item |
| `IngredientItem` | `Inventory` | `inventoryId` | ❌ No | Many ingredients reference one inventory item |
| `Staff` | `Restaurant` | `restaurantId` | ❌ No | Many staff belong to one restaurant |
| `Table` | `Restaurant` | `restaurantId` | ❌ No | Many tables belong to one restaurant |
| `MenuItem` | `Restaurant` | `restaurantId` | ❌ No | Many menu items belong to one restaurant |
| `Inventory` | `Restaurant` | `restaurantId` | ❌ No | Many inventory items belong to one restaurant |

## 🔄 Cascade Delete Rules

### Full Cascade (Delete Parent → Delete Child)
- `User` → `Admin`, `Customer`, `Staff`, `Session`
- `Order` → `OrderItem`, `Payment`
- `MenuItem` → `IngredientItem`

### Restrict Delete (Cannot delete if children exist)
- `Restaurant` → `Table`, `MenuItem`, `Order`, `Staff`, `Inventory`
- `MenuItem` → `OrderItem`
- `Inventory` → `IngredientItem`

### Set Null (Delete parent → Set child FK to null)
- `User` → `Order.userId` (optional)
- `Table` → `Order.tableId` (optional)

## 📋 Relationship Examples

### Example 1: User with Orders
```typescript
const userWithOrders = await prisma.user.findUnique({
  where: { id: userId },
  include: {
    orders: {
      include: {
        items: { include: { menuItem: true } },
        table: true,
        restaurant: true,
      },
    },
  },
});
```

### Example 2: Restaurant with All Related Data
```typescript
const restaurant = await prisma.restaurant.findUnique({
  where: { id: restaurantId },
  include: {
    tables: true,
    menuItems: {
      include: {
        ingredients: { include: { inventory: true } },
      },
    },
    orders: {
      include: {
        items: true,
        user: true,
        table: true,
      },
    },
    staff: { include: { user: true } },
    inventory: true,
  },
});
```

### Example 3: Order with Full Details
```typescript
const order = await prisma.order.findUnique({
  where: { id: orderId },
  include: {
    items: {
      include: {
        menuItem: true,
      },
    },
    payment: true,
    table: true,
    user: true,
    restaurant: true,
  },
});
```

## 🎯 Relationship Patterns

### Pattern 1: User Role Polymorphism
```
User (base) → Admin | Customer | Staff (specific roles)
```
- One User can have ONE role-specific profile
- Uses one-to-one relationship with unique constraint

### Pattern 2: Restaurant Aggregation
```
Restaurant → Tables, MenuItems, Orders, Staff, Inventory
```
- Restaurant is the central entity
- All restaurant-related entities reference it

### Pattern 3: Order Composition
```
Order → OrderItems → MenuItem
Order → Payment (1:1)
Order → Table, User (optional)
```
- Order is composed of OrderItems
- Each OrderItem references a MenuItem
- Order has optional relationships to Table and User

### Pattern 4: Inventory Tracking
```
MenuItem → IngredientItems → Inventory
```
- MenuItems are composed of Ingredients
- Ingredients reference Inventory items
- Enables stock tracking and recipe management

---

**See Also:**
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) - Full schema documentation
- [DATABASE_QUICK_REFERENCE.md](./DATABASE_QUICK_REFERENCE.md) - Quick lookup tables

