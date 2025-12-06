# Indian Restaurant Ordering Flow

This document explains the ordering flow optimized for Indian restaurants, where customers typically order in multiple rounds throughout their dining experience.

## Overview

Indian restaurants have a unique dining culture where:
- Customers order in multiple rounds (appetizers → main course → desserts → more items)
- Payment happens at the end after all food is served
- Orders can be modified until kitchen starts preparing
- Staff can add items even during preparation if needed

## Order Flow

### 1. **Create Initial Order** (Status: PENDING)
```
Customer orders: 1 Sabji + 2 Roti
Order Status: PENDING
```

**API**: `POST /api/orders`
```typescript
const order = await createOrder({
  restaurantId: "...",
  tableId: "...",
  items: [
    { menuItemId: "sabji-id", quantity: 1 },
    { menuItemId: "roti-id", quantity: 2 }
  ]
});
```

### 2. **Add More Items** (Status: Still PENDING or CONFIRMED)
```
Customer adds: 2 more Roti
Order Status: PENDING (or CONFIRMED if already confirmed)
```

**API**: `POST /api/orders/[id]/add-items`
```typescript
const updatedOrder = await addItemsToOrder(order.id, [
  { menuItemId: "roti-id", quantity: 2 }
]);
```

**Key Features**:
- ✅ Customers can add items until PREPARING starts
- ✅ If same item exists, quantity is incremented automatically
- ✅ Total amount is recalculated automatically
- ✅ Order status remains PENDING or CONFIRMED

### 3. **Confirm Order** (Status: PENDING → CONFIRMED)
```
Staff/Kitchen confirms order
Order Status: CONFIRMED
```

**API**: `POST /api/orders/[id]/confirm`
- Only staff/admin/kitchen can confirm
- Inventory is checked and deducted
- Order moves to CONFIRMED status

**Note**: Even after confirmation, customers can still add items until PREPARING starts!

### 4. **Kitchen Starts Preparing** (Status: CONFIRMED → PREPARING)
```
Kitchen starts preparing food
Order Status: PREPARING
```

**At this point**:
- ❌ Customers **cannot** add items anymore
- ✅ Staff can still add items if needed (emergency cases)
- Order is locked for customer modifications

### 5. **Order Ready** (Status: PREPARING → READY)
```
Food is ready to serve
Order Status: READY
```

### 6. **Order Served** (Status: READY → SERVED)
```
Food is served to customer
Order Status: SERVED
```

**At this point**:
- ✅ **Payment can now be processed**
- Customer can pay the bill
- Order is ready for completion

### 7. **Payment** (After SERVED)
```
Customer pays the bill
Payment Status: COMPLETED
```

**API**: Payment processing
```typescript
// Payment can only be processed when order is SERVED, READY, COMPLETED, or CONFIRMED
// Most common: Pay after SERVED status
```

**Payment Rules**:
- ✅ Can pay when status is: SERVED, COMPLETED, READY, or CONFIRMED
- ❌ Cannot pay when status is: PENDING, PREPARING, or CANCELLED

### 8. **Complete Order** (Status: SERVED → COMPLETED)
```
Staff marks order as completed
Order Status: COMPLETED
```

## Status Flow Diagram

```
PENDING
  ↓ (add items - allowed)
PENDING (can add more items)
  ↓ (confirm order)
CONFIRMED
  ↓ (add items - still allowed until PREPARING)
CONFIRMED (can still add items)
  ↓ (kitchen starts)
PREPARING (customers cannot add, staff can)
  ↓
READY
  ↓
SERVED ← Payment allowed here
  ↓
COMPLETED
```

## Key Features for Indian Restaurants

### ✅ Multiple Rounds of Ordering
- Customers can add items multiple times
- Order stays in PENDING/CONFIRMED until kitchen starts
- Perfect for: Appetizers → Main Course → Desserts → More items

### ✅ Flexible Payment Timing
- Payment happens after food is served (SERVED status)
- Matches Indian restaurant culture where bill is paid at the end
- Can also pay in advance if needed (CONFIRMED status)

### ✅ Smart Item Addition
- If same item exists, quantity is incremented automatically
- No duplicate items in order
- Total amount recalculated automatically

### ✅ Bilingual Error Messages
- Error messages include Hindi translations
- Common phrases used in Indian restaurants
- Better user experience for local customers

## API Endpoints

### Add Items to Order
```typescript
POST /api/orders/[id]/add-items
Body: {
  items: [
    {
      menuItemId: string,
      quantity: number,
      specialInstructions?: string
    }
  ]
}
```

**Response**:
```json
{
  "order": { ... },
  "message": "2 item(s) successfully added to order.",
  "messageHindi": "2 items order mein add kar diye gaye hain.",
  "additionalAmount": 150.00,
  "newTotal": 450.00
}
```

### Modify Order
```typescript
POST /api/orders/[id]/modify
Body: {
  items: [...],  // Replaces all items
  specialInstructions?: string
}
```

## Example Scenario

**Scenario**: Family dining at an Indian restaurant

1. **Initial Order** (7:00 PM)
   - 2 Samosas
   - 1 Paneer Tikka
   - 2 Roti
   - Status: PENDING

2. **Add More Items** (7:15 PM)
   - 2 more Roti
   - 1 Dal Makhani
   - Status: Still PENDING

3. **Confirm Order** (7:20 PM)
   - Staff confirms order
   - Status: CONFIRMED
   - Kitchen notified

4. **Add Dessert** (7:25 PM - before PREPARING)
   - 2 Gulab Jamun
   - Status: Still CONFIRMED ✅ (allowed!)

5. **Kitchen Starts** (7:30 PM)
   - Status: PREPARING
   - Customer cannot add more items ❌

6. **Food Served** (8:00 PM)
   - Status: SERVED
   - Customer enjoys meal

7. **Payment** (8:45 PM)
   - Customer pays bill
   - Payment processed ✅

8. **Complete** (8:50 PM)
   - Staff marks as COMPLETED
   - Table freed up

## Error Messages

### When Adding Items (Customer)
- **Before PREPARING**: ✅ Allowed
- **During PREPARING**: 
  ```
  Error: "Aap abhi items add nahi kar sakte. Order kitchen mein prepare ho raha hai."
  (You cannot add items now. Order is being prepared in the kitchen.)
  ```

### When Paying
- **Before SERVED**:
  ```
  Error: "Abhi payment nahi kar sakte. Pehle order complete karein, phir bill pay karein."
  (Cannot pay now. Please complete your order first, then pay the bill.)
  ```
- **After SERVED**: ✅ Payment allowed

## Best Practices

1. **For Customers**:
   - Add all items you want before kitchen starts preparing
   - You can add items even after confirming order
   - Payment happens at the end after food is served

2. **For Staff**:
   - Confirm orders promptly to notify kitchen
   - Can add items even during PREPARING if needed
   - Mark order as SERVED when food is delivered

3. **For Kitchen**:
   - Start PREPARING only when ready to cook
   - Once PREPARING starts, customers cannot add items
   - Update status promptly for better tracking

## Technical Details

### Status Allowed for Adding Items

**Customers**:
- ✅ PENDING
- ✅ CONFIRMED
- ❌ PREPARING (kitchen started)
- ❌ READY
- ❌ SERVED
- ❌ COMPLETED

**Staff/Admin/Kitchen**:
- ✅ PENDING
- ✅ CONFIRMED
- ✅ PREPARING (emergency additions)
- ❌ READY (too late)

### Status Allowed for Payment

- ✅ SERVED (most common)
- ✅ COMPLETED
- ✅ READY
- ✅ CONFIRMED (advance payment)
- ❌ PENDING
- ❌ PREPARING
- ❌ CANCELLED

## Client-Side Usage

```typescript
import { createOrder, addItemsToOrder } from '@/lib/api/orders';

// Step 1: Create initial order
const order = await createOrder({
  restaurantId: 'rest-123',
  tableId: 'table-5',
  items: [
    { menuItemId: 'sabji-1', quantity: 1 },
    { menuItemId: 'roti-1', quantity: 2 }
  ]
});

// Step 2: Add more items later
const updatedOrder = await addItemsToOrder(order.id, [
  { menuItemId: 'roti-1', quantity: 2 }, // Will increment existing roti
  { menuItemId: 'dal-1', quantity: 1 }   // Will add new item
]);

// Step 3: Pay after order is SERVED
// Payment API will validate status automatically
```

## Summary

This flow is optimized for Indian restaurant culture where:
- ✅ Multiple rounds of ordering are common
- ✅ Payment happens at the end
- ✅ Flexible item addition until kitchen starts
- ✅ Bilingual support for better UX
- ✅ Automatic quantity management
- ✅ Smart total recalculation

The system gracefully handles the typical Indian restaurant dining experience! 🍛

