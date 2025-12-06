# Database Quick Reference

## 📋 Model Definitions

### User Models
| Model | Primary Key | Unique Fields | Default Role |
|-------|------------|---------------|--------------|
| **User** | `id` (CUID) | `email`, `phoneNumber` | CUSTOMER |
| **Customer** | `id` | `userId` | - |
| **Staff** | `id` | `userId` | - |
| **Admin** | `id` | `userId` | - |

### Restaurant Models
| Model | Primary Key | Unique Fields | Required Fields |
|-------|------------|---------------|-----------------|
| **Restaurant** | `id` | - | `name` |
| **Table** | `id` | `number`, `qrCode` | `restaurantId`, `number` |
| **MenuItem** | `id` | - | `name`, `price`, `category`, `restaurantId` |

### Order Models
| Model | Primary Key | Unique Fields | Required Fields |
|-------|------------|---------------|-----------------|
| **Order** | `id` | `orderNumber` | `restaurantId`, `totalAmount` |
| **OrderItem** | `id` | - | `orderId`, `menuItemId`, `quantity`, `price` |

### Payment & Inventory
| Model | Primary Key | Unique Fields | Required Fields |
|-------|------------|---------------|-----------------|
| **Payment** | `id` | `orderId` | `orderId`, `amount`, `method` |
| **Inventory** | `id` | - | `name`, `quantity`, `unit`, `restaurantId` |
| **IngredientItem** | `id` | - | `menuItemId`, `inventoryId`, `quantity`, `unit` |

### Authentication
| Model | Primary Key | Unique Fields | Required Fields |
|-------|------------|---------------|-----------------|
| **Session** | `id` | `sessionToken` | `userId`, `sessionToken`, `expires` |

---

## 📝 Field Descriptions

### User Model Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | String (CUID) | ✅ | Unique identifier |
| `email` | String? | ❌ | Email address (unique) |
| `phoneNumber` | String? | ❌ | Phone number (unique) |
| `name` | String? | ❌ | Display name |
| `role` | UserRole | ✅ | User role (default: CUSTOMER) |
| `password` | String? | ❌ | Hashed password |
| `emailVerified` | DateTime? | ❌ | Email verification timestamp |
| `phoneVerified` | Boolean | ✅ | Phone verification (default: false) |
| `createdAt` | DateTime | ✅ | Creation timestamp |
| `updatedAt` | DateTime | ✅ | Last update timestamp |

### Order Model Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | String (CUID) | ✅ | Unique identifier |
| `orderNumber` | String | ✅ | Unique order number |
| `status` | OrderStatus | ✅ | Order status (default: PENDING) |
| `totalAmount` | Float | ✅ | Total order amount |
| `tableId` | String? | ❌ | Associated table ID |
| `userId` | String? | ❌ | Customer user ID |
| `restaurantId` | String | ✅ | Restaurant ID |
| `createdAt` | DateTime | ✅ | Creation timestamp |
| `updatedAt` | DateTime | ✅ | Last update timestamp |

### MenuItem Model Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | String (CUID) | ✅ | Unique identifier |
| `name` | String | ✅ | Item name |
| `description` | String? | ❌ | Item description |
| `price` | Float | ✅ | Item price |
| `image` | String? | ❌ | Image URL |
| `category` | String | ✅ | Item category |
| `dietaryType` | DietaryType | ✅ | Dietary type (default: OTHER) |
| `available` | Boolean | ✅ | Availability (default: true) |
| `restaurantId` | String | ✅ | Restaurant ID |
| `createdAt` | DateTime | ✅ | Creation timestamp |
| `updatedAt` | DateTime | ✅ | Last update timestamp |

### Payment Model Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | String (CUID) | ✅ | Unique identifier |
| `orderId` | String | ✅ | Associated order ID (unique) |
| `amount` | Float | ✅ | Payment amount |
| `status` | PaymentStatus | ✅ | Payment status (default: PENDING) |
| `method` | PaymentMethod | ✅ | Payment method |
| `transactionId` | String? | ❌ | Gateway transaction ID |
| `gatewayResponse` | Json? | ❌ | Gateway response data |
| `createdAt` | DateTime | ✅ | Creation timestamp |
| `updatedAt` | DateTime | ✅ | Last update timestamp |

---

## 🔗 Relationship Mappings

### One-to-One Relationships
```
User (1) ────────< (1) Admin
User (1) ────────< (1) Customer
User (1) ────────< (1) Staff
Order (1) ────────< (1) Payment
```

### One-to-Many Relationships
```
User (1) ────────< (*) Order
User (1) ────────< (*) Session

Restaurant (1) ────────< (*) Table
Restaurant (1) ────────< (*) MenuItem
Restaurant (1) ────────< (*) Order
Restaurant (1) ────────< (*) Staff
Restaurant (1) ────────< (*) Inventory

Order (1) ────────< (*) OrderItem
MenuItem (1) ────────< (*) OrderItem
MenuItem (1) ────────< (*) IngredientItem
Inventory (1) ────────< (*) IngredientItem
```

### Many-to-One Relationships
```
Order (*) ────────> (1) Restaurant
Order (*) ────────> (1) Table? (optional)
Order (*) ────────> (1) User? (optional)

OrderItem (*) ────────> (1) Order
OrderItem (*) ────────> (1) MenuItem

IngredientItem (*) ────────> (1) MenuItem
IngredientItem (*) ────────> (1) Inventory

Staff (*) ────────> (1) Restaurant
Table (*) ────────> (1) Restaurant
MenuItem (*) ────────> (1) Restaurant
Inventory (*) ────────> (1) Restaurant
```

### Cascade Deletes
- `User` deletion → Cascades to `Admin`, `Customer`, `Staff`, `Session`
- `Order` deletion → Cascades to `OrderItem`, `Payment`
- `MenuItem` deletion → Cascades to `IngredientItem`

---

## 🔢 Enum Values

### UserRole
```typescript
enum UserRole {
  CUSTOMER  // Regular customer
  STAFF     // Restaurant staff
  KITCHEN   // Kitchen staff
  ADMIN     // System administrator
}
```

### OrderStatus
```typescript
enum OrderStatus {
  PENDING    // Order placed, awaiting confirmation
  CONFIRMED  // Order confirmed by restaurant
  PREPARING  // Order being prepared
  READY      // Order ready for serving
  SERVED     // Order served to customer
  COMPLETED  // Order completed
  CANCELLED  // Order cancelled
}
```

### PaymentStatus
```typescript
enum PaymentStatus {
  PENDING    // Payment initiated
  PROCESSING // Payment being processed
  COMPLETED  // Payment successful
  FAILED     // Payment failed
  REFUNDED   // Payment refunded
}
```

### PaymentMethod
```typescript
enum PaymentMethod {
  CASH       // Cash payment
  CARD       // Credit/Debit card
  UPI        // UPI payment
  RAZORPAY   // Razorpay gateway
  STRIPE     // Stripe gateway
  GOOGLE_PAY // Google Pay
  PHONE_PAY  // PhonePe
  PAYTM      // Paytm
}
```

### DietaryType
```typescript
enum DietaryType {
  VEG      // Vegetarian
  NON_VEG  // Non-vegetarian
  VEGAN    // Vegan
  OTHER    // Other/Unspecified
}
```

---

## 📜 Migration History

### Migration 1: Initial Schema
**File**: `20251121055421_smart_dining_os/migration.sql`
**Date**: 2025-11-21
**Description**: Initial database schema creation

**Created Tables:**
- ✅ User
- ✅ Customer
- ✅ Staff
- ✅ Admin
- ✅ Restaurant
- ✅ Table
- ✅ MenuItem
- ✅ Order
- ✅ OrderItem
- ✅ Payment
- ✅ Inventory
- ✅ IngredientItem
- ✅ Session

**Created Enums:**
- ✅ UserRole
- ✅ OrderStatus
- ✅ PaymentStatus
- ✅ PaymentMethod

### Migration 2: Dining Area & Dietary Type
**File**: `20251123182209_add_dining_area_and_dietary_type/migration.sql`
**Date**: 2025-11-23
**Description**: Added dining area to Table and dietary type to MenuItem

**Changes:**
- ✅ Added `diningArea` column to `Table` model (optional String)
- ✅ Added `DietaryType` enum (VEG, NON_VEG, VEGAN, OTHER)
- ✅ Added `dietaryType` column to `MenuItem` model (default: OTHER)

---

## 🔍 Quick Lookup

### Find All Models
```typescript
// User models
User, Customer, Staff, Admin

// Restaurant models
Restaurant, Table, MenuItem

// Order models
Order, OrderItem

// Payment & Inventory
Payment, Inventory, IngredientItem

// Authentication
Session
```

### Find All Enums
```typescript
UserRole, OrderStatus, PaymentStatus, PaymentMethod, DietaryType
```

### Find All Relationships
- **One-to-One**: User→Admin, User→Customer, User→Staff, Order→Payment
- **One-to-Many**: Restaurant→Tables/MenuItems/Orders, Order→OrderItems
- **Many-to-One**: OrderItem→Order/MenuItem, IngredientItem→MenuItem/Inventory

---

## 📚 Related Documentation

- **Full Schema**: [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)
- **Setup Guide**: [DATABASE_SETUP.md](./DATABASE_SETUP.md)
- **Summary**: [DATABASE_SUMMARY.md](./DATABASE_SUMMARY.md)

---

**Last Updated**: 2025-01-24

