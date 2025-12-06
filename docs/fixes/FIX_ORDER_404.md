# Fix Order 404 Error

## Issue
`GET http://localhost:3000/order/cmidben8c000dvpishughange 404 (Not Found)`

## Root Cause
The order page (`app/order/[id]/page.tsx`) was using `getOrder()` from `lib/api/orders.ts`, which is a client-side fetch function. Server components cannot use client-side fetch to call their own API routes - they should fetch directly from the database.

## Solution
Updated `app/order/[id]/page.tsx` to:
1. Fetch order directly from Prisma (server-side)
2. Use the same query structure as the API route
3. Transform the Prisma result to match the `OrderResponse` interface

## Changes Made

### 1. `app/order/[id]/page.tsx`
- ✅ Removed `getOrder()` import
- ✅ Added direct Prisma query
- ✅ Added proper error handling
- ✅ Transform Prisma result to match expected format

### 2. `components/menu/menu-form.tsx`
- ✅ Removed duplicate `name` attribute (react-hook-form adds it automatically)

## Testing
1. Create an order from the customer menu
2. Verify redirect to `/order/[id]` works
3. Verify order details display correctly
4. Verify 404 shows for invalid order IDs

## Status
✅ **Fixed** - Order page now fetches directly from database

---

**Note**: The remaining warnings (parallel route, CSP eval, favicon) are harmless development-only messages.

