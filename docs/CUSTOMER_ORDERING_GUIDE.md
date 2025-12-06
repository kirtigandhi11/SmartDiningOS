# 📱 Customer Ordering Guide

This guide explains how customers can place orders in SmartDiningOS.

## 🎯 Ordering Flow Overview

The customer ordering process follows these steps:

```
1. Scan QR Code → 2. Browse Menu → 3. Add Items to Cart → 4. Checkout → 5. OTP Verification → 6. Order Confirmation
```

## 📋 Step-by-Step Process

### Step 1: Access the Menu

**Option A: QR Code Scan**
- Customer scans the QR code on their table
- Automatically redirected to the restaurant menu for that table
- Table number is pre-filled

**Option B: Direct URL**
- Navigate to `/table/[tableNumber]?restaurant=[restaurantId]`
- Menu loads for the specified table

### Step 2: Browse Menu

**Features Available:**
- **Recommendations**: Personalized menu items based on order history (if logged in)
- **Categories**: Swipeable category tabs (mobile) or category filters (desktop)
- **Search**: Search bar to find specific items
- **Dietary Filters**: Filter by Veg, Non-Veg, Vegan
- **Item Details**: Tap/click on items to see:
  - Name and description
  - Price
  - Image
  - Category
  - Dietary type

### Step 3: Add Items to Cart

**How to Add:**
1. Click/tap the **"+ Add"** button on any menu item
2. Item is added to cart with quantity 1
3. Cart icon in header shows item count badge
4. On mobile, cart slides up automatically

**Cart Features:**
- View all items
- Adjust quantities (+/- buttons)
- Remove items
- See total price
- Add special instructions per item

### Step 4: Review Cart

**Desktop:**
- Cart appears in right sidebar (sticky)
- Always visible while browsing

**Mobile:**
- Tap cart icon to open bottom sheet
- Slide up animation
- Full-screen cart view

### Step 5: Checkout Process

When customer clicks **"Place Order"** or **"Continue to Checkout"**:

#### 5.1 Cart Review
- Review all items
- Verify quantities
- Check total amount
- Click "Continue to Checkout"

#### 5.2 OTP Verification
- Enter phone number
- Receive OTP via WhatsApp
- Enter 6-digit OTP code
- **Fallback**: If WhatsApp fails, option to receive voice call

#### 5.3 Order Details
- Phone number (pre-filled, verified)
- Special requests text area (optional)
- Character limit: 500 characters
- Click "Continue"

#### 5.4 Payment Method
- Select payment method:
  - UPI / Digital Payment
  - Credit/Debit Card
  - Cash on Delivery
- Review total amount
- Click "Place Order"

#### 5.5 Order Confirmation
- Success message displayed
- Order number shown
- Automatic redirect to order tracking page
- Real-time order status updates

## 🔐 Authentication Flow

### For New Customers:
1. Enter phone number
2. Receive OTP via WhatsApp
3. Enter OTP
4. Account automatically created
5. Phone number verified

### For Returning Customers:
1. Enter phone number
2. Receive OTP via WhatsApp
3. Enter OTP
4. Logged in automatically
5. Order history and preferences loaded

## 📱 Mobile vs Desktop Experience

### Mobile Features:
- Swipeable category tabs
- Bottom sheet cart
- Floating cart button
- Touch-optimized buttons (48x48px minimum)
- Slide-up animations

### Desktop Features:
- Sidebar cart (always visible)
- Grid layout menu
- Hover effects
- Keyboard navigation support

## 🎨 UI Components Used

1. **Menu View**: `CustomerMenuView`
   - Displays menu items
   - Handles cart interactions
   - Shows recommendations

2. **Cart**: `Cart` component
   - Item management
   - Quantity controls
   - Total calculation

3. **Checkout Flow**: `CheckoutFlow` component
   - Multi-step checkout
   - OTP verification
   - Payment selection

4. **OTP Verification**: `OtpVerification` component
   - Phone number input
   - OTP code input
   - WhatsApp/Voice fallback

## 🔄 Order States

After placing order, customer can track status:

- **PENDING**: Order received, awaiting confirmation
- **CONFIRMED**: Order confirmed by restaurant
- **PREPARING**: Kitchen is preparing the order
- **READY**: Order ready for pickup/serving
- **SERVED**: Order has been served
- **COMPLETED**: Order completed
- **CANCELLED**: Order cancelled

## 💡 Tips for Customers

1. **Quick Reorder**: 
   - Visit `/orders/history`
   - Click "Reorder" on any past order
   - Items added to cart instantly

2. **Preferences**:
   - Set dietary preferences
   - Choose spice level
   - Save favorite items

3. **Recommendations**:
   - System learns from order history
   - Shows personalized suggestions
   - Time-aware recommendations

4. **Special Requests**:
   - Add notes per item or entire order
   - Useful for allergies or modifications

## 🚨 Troubleshooting

### OTP Not Received?
- Check phone number format
- Try "Call me instead" option
- Wait 30 seconds before requesting new OTP

### Cart Empty?
- Ensure items are added
- Check if items are available
- Refresh page if needed

### Order Failed?
- Check internet connection
- Verify all items are still available
- Try again or contact restaurant

## 📞 Support

For issues or questions:
- Contact restaurant staff
- Check order status at `/order/[orderId]`
- View order history at `/orders/history`

