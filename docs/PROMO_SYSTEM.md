# 🎉 Promotional & Occasion-Based Discount System

## Overview

The SmartDiningOS promotional system automatically detects special occasions and applies relevant discounts to increase order value, boost customer retention, and drive off-peak traffic.

## 🎯 Key Features

### 1. Occasion Detection Engine
- **Birthday Detection**: Automatically detects customer birthdays from user profile
- **Anniversary Tracking**: Tracks customer anniversaries and milestones
- **Holiday Recognition**: Detects major holidays (New Year, Diwali, Christmas, etc.)
- **Festival Awareness**: Recognizes cultural festivals
- **Custom Occasions**: Supports restaurant-defined special occasions

### 2. Promo Engine
- **Auto-Apply**: Automatically applies relevant promotions
- **Multi-Type Support**: 
  - Occasion-based (birthday, anniversary)
  - Seasonal campaigns
  - Time-based (happy hour, off-peak)
  - First-order discounts
  - Loyalty rewards
  - Referral bonuses
  - Bulk discounts

### 3. Discount Calculator
- **Percentage Discounts**: X% off orders
- **Fixed Amount**: ₹X off orders
- **Maximum Cap**: Prevents excessive discounts
- **Minimum Order**: Requires minimum order amount
- **Smart Application**: Applies best available discount

### 4. Redemption Tracker
- **Usage Limits**: Per-promotion and per-user limits
- **Fraud Prevention**: 
  - IP address tracking
  - User agent tracking
  - Rate limiting (max 5 redemptions/hour)
- **Analytics**: Track redemption patterns

## 📊 System Flow

```
Customer Views Menu
    ↓
Occasion Engine Checks:
  - Birthday?
  - Anniversary?
  - Holiday?
  - Festival?
    ↓
Promo Engine Finds Applicable Promotions
    ↓
Auto-Apply Best Discount
    ↓
Show Celebration Animation + Promo Banner
    ↓
Customer Adds Items to Cart
    ↓
Cart Shows Discount Badge
    ↓
Checkout Applies Discount Before Payment
    ↓
Order Confirmation Highlights Savings
    ↓
Redemption Tracker Records Usage
```

## 🗄️ Database Schema

### Promotion Model
```prisma
model Promotion {
  id              String
  code            String?  @unique
  name            String
  type            PromotionType
  discountType    DiscountType
  discountValue   Float
  minOrderAmount  Float?
  maxDiscount     Float?
  startDate       DateTime
  endDate         DateTime
  usageLimit      Int?
  perUserLimit    Int?
  occasionType    OccasionType?
}
```

### Promotion Types
- `OCCASION`: Birthday, anniversary, holiday
- `SEASONAL`: Seasonal campaigns
- `TIME_BASED`: Happy hour, off-peak
- `FIRST_ORDER`: First order discount
- `LOYALTY`: Loyalty program rewards
- `REFERRAL`: Referral bonuses
- `BULK`: Bulk order discounts
- `CUSTOM`: Custom campaigns

### Discount Types
- `PERCENTAGE`: Percentage off (e.g., 20% off)
- `FIXED`: Fixed amount off (e.g., ₹100 off)
- `FREE_ITEM`: Free item with order
- `BOGO`: Buy one get one

## 🔌 API Endpoints

### Apply Promotion
```
POST /api/promotions/apply
Body: {
  orderAmount: number,
  restaurantId?: string,
  promoCode?: string,
  userId?: string,
  tableId?: string
}
```

### Get Customer Occasions
```
GET /api/promotions/occasions
Returns: {
  occasions: Occasion[],
  todayOccasion: Occasion | null
}
```

### Manage Promotions (Admin)
```
GET /api/promotions
POST /api/promotions
```

## 🎨 UI Components

### PromoBanner
Displays promotional offers with animations:
- Celebration variant for special occasions
- Time-based variant for off-peak discounts
- Auto-dismissible

### PromoBadge
Shows applied discount badge:
- "Applied" variant (green)
- "Available" variant (outline)
- Displays discount amount

### CelebrationAnimation
Full-screen celebration animation:
- Confetti effect
- Occasion-specific messaging
- Auto-dismiss after 2 seconds

## 💡 Usage Examples

### Creating an Occasion-Based Promotion

```typescript
// Birthday promotion - 15% off, max ₹200
{
  name: "Birthday Special",
  type: "OCCASION",
  occasionType: "BIRTHDAY",
  discountType: "PERCENTAGE",
  discountValue: 15,
  maxDiscount: 200,
  minOrderAmount: 500,
  startDate: "2024-01-01T00:00:00Z",
  endDate: "2024-12-31T23:59:59Z",
  perUserLimit: 1, // Once per year
}
```

### Creating a Time-Based Promotion

```typescript
// Off-peak discount - 10% off weekdays 2-5 PM
{
  name: "Afternoon Delight",
  type: "TIME_BASED",
  discountType: "PERCENTAGE",
  discountValue: 10,
  minOrderAmount: 300,
  startDate: "2024-01-01T00:00:00Z",
  endDate: "2024-12-31T23:59:59Z",
}
```

### Creating a First-Order Promotion

```typescript
// Welcome discount - ₹50 off first order
{
  name: "Welcome Bonus",
  type: "FIRST_ORDER",
  discountType: "FIXED",
  discountValue: 50,
  minOrderAmount: 200,
  perUserLimit: 1,
}
```

## 📈 Business Impact

### Expected Results:
- **18% increase** in average order value during slow periods
- **Higher customer retention** through personalized occasion recognition
- **Off-peak traffic boost** with targeted campaigns
- **Viral sharing** through "gift discount" mechanics

### Analytics Tracked:
- Redemption rates per promotion
- Average discount per order
- Time-based redemption patterns
- Customer lifetime value impact

## 🔒 Fraud Prevention

1. **Rate Limiting**: Max 5 redemptions per user per hour
2. **IP Tracking**: Records IP address for suspicious activity detection
3. **User Agent Tracking**: Tracks device/browser information
4. **Usage Limits**: Per-promotion and per-user limits enforced
5. **Validation**: Checks order amount, date ranges, restaurant match

## 🎯 Integration Points

### Checkout Flow
1. Cart review → Auto-check for promotions
2. OTP verification → Re-check after authentication
3. Payment step → Show final discount amount
4. Order creation → Track redemption

### Customer Menu View
- Shows occasion banner if today is special day
- Displays promo badge when discount applied
- Celebration animation on promo application

### Order Confirmation
- Highlights savings amount
- Shows promotion name
- Displays discount breakdown

## 🚀 Future Enhancements

- [ ] Gift discount sharing (send promo to friends)
- [ ] Referral program integration
- [ ] Loyalty points conversion to discounts
- [ ] A/B testing for promo effectiveness
- [ ] Machine learning for optimal discount amounts
- [ ] Seasonal campaign automation
- [ ] Multi-restaurant promo campaigns

