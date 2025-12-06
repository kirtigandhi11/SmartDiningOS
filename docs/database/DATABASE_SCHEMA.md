# Database Schema Documentation

## Overview

SmartDiningOS uses **Prisma ORM** with **PostgreSQL** database. The schema is defined in `prisma/schema.prisma` and includes comprehensive models for restaurant management, orders, payments, and inventory.

---

## Prisma Configuration

### Generator
```prisma
generator client {
  provider = "prisma-client-js"
}
```

### Datasource
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

### Installation
```bash
npm install prisma @prisma/client
npx prisma generate
```

---

## Core Models

### 1. User Model
Base user model with authentication and role-based access.

```prisma
model User {
  id            String    @id @default(cuid())
  email         String?   @unique
  phoneNumber   String?   @unique
  name          String?
  role          UserRole  @default(CUSTOMER)
  password      String?
  emailVerified DateTime?
  phoneVerified Boolean   @default(false)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  // Relations
  admin         Admin?
  customer      Customer?
  staff         Staff?
  orders        Order[]
  sessions      Session[]
}
```

**Fields:**
- `id`: Unique identifier (CUID)
- `email`: Optional unique email
- `phoneNumber`: Optional unique phone number
- `name`: User's display name
- `role`: User role (enum: CUSTOMER, STAFF, KITCHEN, ADMIN)
- `password`: Hashed password
- `emailVerified`: Email verification timestamp
- `phoneVerified`: Phone verification status

**Relations:**
- One-to-one with `Admin`, `Customer`, or `Staff`
- One-to-many with `Order[]` and `Session[]`

---

### 2. Customer Model
Extended profile for customers with loyalty points.

```prisma
model Customer {
  id            String   @id @default(cuid())
  userId        String   @unique
  loyaltyPoints Int      @default(0)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

**Fields:**
- `id`: Unique identifier
- `userId`: Foreign key to User (unique)
- `loyaltyPoints`: Customer loyalty points (default: 0)

**Relations:**
- One-to-one with `User` (cascade delete)

---

### 3. Staff Model
Staff members assigned to restaurants.

```prisma
model Staff {
  id           String     @id @default(cuid())
  userId       String     @unique
  restaurantId String
  position     String?
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt
  
  restaurant   Restaurant @relation(fields: [restaurantId], references: [id])
  user         User       @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

**Fields:**
- `id`: Unique identifier
- `userId`: Foreign key to User (unique)
- `restaurantId`: Foreign key to Restaurant
- `position`: Staff position/title (optional)

**Relations:**
- Many-to-one with `Restaurant`
- One-to-one with `User` (cascade delete)

---

### 4. Admin Model
Administrator profile.

```prisma
model Admin {
  id        String   @id @default(cuid())
  userId    String   @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

**Fields:**
- `id`: Unique identifier
- `userId`: Foreign key to User (unique)

**Relations:**
- One-to-one with `User` (cascade delete)

---

### 5. Restaurant Model
Restaurant information and settings.

```prisma
model Restaurant {
  id        String      @id @default(cuid())
  name      String
  address   String?
  phone     String?
  email     String?
  logo      String?
  settings  Json?
  createdAt DateTime    @default(now())
  updatedAt DateTime    @updatedAt
  
  inventory Inventory[]
  menuItems MenuItem[]
  orders    Order[]
  staff     Staff[]
  tables    Table[]
}
```

**Fields:**
- `id`: Unique identifier
- `name`: Restaurant name
- `address`: Restaurant address (optional)
- `phone`: Contact phone (optional)
- `email`: Contact email (optional)
- `logo`: Logo URL (optional)
- `settings`: JSON settings (currency, timezone, etc.)

**Relations:**
- One-to-many with `Inventory[]`, `MenuItem[]`, `Order[]`, `Staff[]`, `Table[]`

---

### 6. Table Model
Dining tables with QR codes.

```prisma
model Table {
  id           String     @id @default(cuid())
  number       Int        @unique
  qrCode       String     @unique
  restaurantId String
  capacity     Int        @default(4)
  status       String     @default("available")
  diningArea   String?    // Added in migration
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt
  
  orders       Order[]
  restaurant   Restaurant @relation(fields: [restaurantId], references: [id])
}
```

**Fields:**
- `id`: Unique identifier
- `number`: Table number (unique)
- `qrCode`: QR code string (unique)
- `restaurantId`: Foreign key to Restaurant
- `capacity`: Table capacity (default: 4)
- `status`: Table status (available, occupied, reserved)
- `diningArea`: Dining area/zone (optional)

**Relations:**
- Many-to-one with `Restaurant`
- One-to-many with `Order[]`

---

### 7. MenuItem Model
Menu items with pricing and dietary information.

```prisma
model MenuItem {
  id           String           @id @default(cuid())
  name         String
  description  String?
  price        Float
  image        String?
  category     String
  dietaryType  DietaryType      @default(OTHER)
  available    Boolean          @default(true)
  restaurantId String
  createdAt    DateTime         @default(now())
  updatedAt    DateTime         @updatedAt
  
  ingredients  IngredientItem[]
  restaurant   Restaurant       @relation(fields: [restaurantId], references: [id])
  orderItems   OrderItem[]
}
```

**Fields:**
- `id`: Unique identifier
- `name`: Item name
- `description`: Item description (optional)
- `price`: Item price
- `image`: Image URL (optional)
- `category`: Item category
- `dietaryType`: Dietary type (enum: VEG, NON_VEG, VEGAN, OTHER)
- `available`: Availability status (default: true)
- `restaurantId`: Foreign key to Restaurant

**Relations:**
- Many-to-one with `Restaurant`
- One-to-many with `IngredientItem[]` and `OrderItem[]`

---

### 8. Order Model
Customer orders with status tracking.

```prisma
model Order {
  id           String      @id @default(cuid())
  orderNumber  String      @unique
  status       OrderStatus @default(PENDING)
  totalAmount  Float
  tableId      String?
  userId       String?
  restaurantId String
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt
  
  restaurant   Restaurant  @relation(fields: [restaurantId], references: [id])
  table        Table?      @relation(fields: [tableId], references: [id])
  user         User?       @relation(fields: [userId], references: [id])
  items        OrderItem[]
  payment      Payment?
}
```

**Fields:**
- `id`: Unique identifier
- `orderNumber`: Unique order number
- `status`: Order status (enum)
- `totalAmount`: Total order amount
- `tableId`: Foreign key to Table (optional)
- `userId`: Foreign key to User (optional)
- `restaurantId`: Foreign key to Restaurant

**Relations:**
- Many-to-one with `Restaurant`, `Table?`, `User?`
- One-to-many with `OrderItem[]`
- One-to-one with `Payment?`

---

### 9. OrderItem Model
Individual items in an order.

```prisma
model OrderItem {
  id                  String   @id @default(cuid())
  orderId             String
  menuItemId          String
  quantity            Int
  price               Float
  specialInstructions String?
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt
  
  menuItem            MenuItem @relation(fields: [menuItemId], references: [id])
  order               Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
}
```

**Fields:**
- `id`: Unique identifier
- `orderId`: Foreign key to Order
- `menuItemId`: Foreign key to MenuItem
- `quantity`: Item quantity
- `price`: Item price at time of order
- `specialInstructions`: Special instructions (optional)

**Relations:**
- Many-to-one with `Order` (cascade delete)
- Many-to-one with `MenuItem`

---

### 10. Payment Model
Payment information for orders.

```prisma
model Payment {
  id              String        @id @default(cuid())
  orderId         String        @unique
  amount          Float
  status          PaymentStatus @default(PENDING)
  method          PaymentMethod
  transactionId   String?
  gatewayResponse Json?
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt
  
  order           Order         @relation(fields: [orderId], references: [id], onDelete: Cascade)
}
```

**Fields:**
- `id`: Unique identifier
- `orderId`: Foreign key to Order (unique)
- `amount`: Payment amount
- `status`: Payment status (enum)
- `method`: Payment method (enum)
- `transactionId`: Gateway transaction ID (optional)
- `gatewayResponse`: Gateway response JSON (optional)

**Relations:**
- One-to-one with `Order` (cascade delete)

---

### 11. Inventory Model
Restaurant inventory items.

```prisma
model Inventory {
  id              String           @id @default(cuid())
  name            String
  description     String?
  quantity        Float
  unit            String
  minStock        Float            @default(0)
  maxStock        Float?
  restaurantId    String
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt
  
  ingredientItems IngredientItem[]
  restaurant      Restaurant       @relation(fields: [restaurantId], references: [id])
}
```

**Fields:**
- `id`: Unique identifier
- `name`: Inventory item name
- `description`: Description (optional)
- `quantity`: Current quantity
- `unit`: Unit of measurement
- `minStock`: Minimum stock level (default: 0)
- `maxStock`: Maximum stock level (optional)
- `restaurantId`: Foreign key to Restaurant

**Relations:**
- Many-to-one with `Restaurant`
- One-to-many with `IngredientItem[]`

---

### 12. IngredientItem Model
Links menu items to inventory items.

```prisma
model IngredientItem {
  id          String    @id @default(cuid())
  menuItemId  String
  inventoryId String
  quantity    Float
  unit        String
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  
  inventory   Inventory @relation(fields: [inventoryId], references: [id])
  menuItem    MenuItem  @relation(fields: [menuItemId], references: [id], onDelete: Cascade)
}
```

**Fields:**
- `id`: Unique identifier
- `menuItemId`: Foreign key to MenuItem
- `inventoryId`: Foreign key to Inventory
- `quantity`: Required quantity
- `unit`: Unit of measurement

**Relations:**
- Many-to-one with `MenuItem` (cascade delete)
- Many-to-one with `Inventory`

---

### 13. Session Model
User authentication sessions.

```prisma
model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

**Fields:**
- `id`: Unique identifier
- `sessionToken`: Unique session token
- `userId`: Foreign key to User
- `expires`: Session expiration timestamp

**Relations:**
- Many-to-one with `User` (cascade delete)

---

## Enums

### UserRole
User role types for access control.

```prisma
enum UserRole {
  CUSTOMER  // Regular customer
  STAFF     // Restaurant staff
  KITCHEN   // Kitchen staff
  ADMIN     // System administrator
}
```

---

### OrderStatus
Order lifecycle statuses.

```prisma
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

---

### PaymentStatus
Payment processing statuses.

```prisma
enum PaymentStatus {
  PENDING    // Payment initiated
  PROCESSING // Payment being processed
  COMPLETED  // Payment successful
  FAILED     // Payment failed
  REFUNDED   // Payment refunded
}
```

---

### PaymentMethod
Supported payment methods.

```prisma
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

---

### DietaryType
Menu item dietary classifications.

```prisma
enum DietaryType {
  VEG      // Vegetarian
  NON_VEG  // Non-vegetarian
  VEGAN    // Vegan
  OTHER    // Other/Unspecified
}
```

---

## Database Relationships

### User Hierarchy
```
User (1) ──< (1) Admin
User (1) ──< (1) Customer
User (1) ──< (1) Staff
User (1) ──< (*) Order
User (1) ──< (*) Session
```

### Restaurant Structure
```
Restaurant (1) ──< (*) Table
Restaurant (1) ──< (*) MenuItem
Restaurant (1) ──< (*) Order
Restaurant (1) ──< (*) Staff
Restaurant (1) ──< (*) Inventory
```

### Order Flow
```
Order (1) ──< (*) OrderItem ──> (1) MenuItem
Order (1) ──< (1) Payment
Order (*) ──> (1) Restaurant
Order (*) ──> (1) Table?
Order (*) ──> (1) User?
```

### Inventory & Ingredients
```
MenuItem (1) ──< (*) IngredientItem ──> (1) Inventory
Restaurant (1) ──< (*) Inventory
```

---

## Migrations

### Migration History
1. **20251121055421_smart_dining_os** - Initial schema
2. **20251123182209_add_dining_area_and_dietary_type** - Added dining area and dietary type

### Running Migrations
```bash
# Create a new migration
npm run db:migrate

# Apply migrations
npx prisma migrate deploy

# Reset database (development only)
npx prisma migrate reset
```

---

## Database Seeding

The seed file (`prisma/seed.ts`) creates:
- Admin user (email: `admin@smartdiningos.com`, password: `Admin@1234`)
- Test restaurant
- Sample menu items

### Run Seeding
```bash
npm run seed
```

---

## Prisma Client Usage

### Import Prisma Client
```typescript
import { prisma } from "@/lib/prisma";
```

### Example Queries

**Create User:**
```typescript
const user = await prisma.user.create({
  data: {
    email: "user@example.com",
    name: "John Doe",
    role: "CUSTOMER",
  },
});
```

**Find Orders:**
```typescript
const orders = await prisma.order.findMany({
  where: { restaurantId: "restaurant-id" },
  include: {
    items: { include: { menuItem: true } },
    table: true,
    user: true,
  },
});
```

**Update Order Status:**
```typescript
await prisma.order.update({
  where: { id: "order-id" },
  data: { status: "CONFIRMED" },
});
```

---

## Indexes & Constraints

### Unique Constraints
- `User.email` - Unique
- `User.phoneNumber` - Unique
- `Table.number` - Unique
- `Table.qrCode` - Unique
- `Order.orderNumber` - Unique
- `Session.sessionToken` - Unique
- `Payment.orderId` - Unique (one payment per order)

### Foreign Key Constraints
- All foreign keys have proper referential integrity
- Cascade deletes configured where appropriate

---

## Database Management

### Prisma Studio
View and edit database through GUI:
```bash
npm run db:studio
```
Opens at: http://localhost:5555

### Generate Client
```bash
npm run db:generate
```

### Push Schema (Development)
```bash
npm run db:push
```

### Migrate (Production)
```bash
npm run db:migrate
```

---

## Best Practices

1. **Always use migrations** for schema changes in production
2. **Use transactions** for multi-step operations
3. **Index frequently queried fields** (already done for unique fields)
4. **Use cascade deletes** carefully (only where appropriate)
5. **Validate data** at the application level (Zod schemas)
6. **Use Prisma Client** for type-safe database access

---

**Last Updated**: 2025-01-24
**Prisma Version**: 6.16.3
**Database**: PostgreSQL

