# Google Pay API - Quick Start Guide

## Overview

Google Pay API integration allows customers to pay quickly using their saved payment methods in Google account. This guide provides a quick start for integrating Google Pay into your website.

## Quick Setup (5 Minutes)

### Step 1: Get Google Pay Merchant ID

1. Go to [Google Pay Business Console](https://pay.google.com/business/console)
2. Sign in with your Google account
3. Complete merchant registration
4. Copy your Merchant ID (e.g., `12345678901234567890`)

### Step 2: Add Environment Variables

Add to your `.env` file:

```env
NEXT_PUBLIC_GOOGLE_PAY_MERCHANT_ID="your_merchant_id"
NEXT_PUBLIC_GOOGLE_PAY_ENVIRONMENT="TEST"
```

### Step 3: Use the Component

The Google Pay button is automatically integrated into the payment form:

```tsx
import { PaymentForm } from "@/components/payment/payment-form";

<PaymentForm
  orderId={order.id}
  amount={order.totalAmount}
  onSuccess={(paymentId, gatewayResponse) => {
    // Payment successful!
  }}
/>
```

When users select "Google Pay" as the payment method, the Google Pay button will automatically appear.

## How It Works

1. **User selects Google Pay** → Google Pay button appears
2. **User clicks button** → Google Pay modal opens
3. **User authenticates** → Payment processed via gateway
4. **Payment completed** → Order confirmed

## Payment Gateway Options

### Option 1: Razorpay (Recommended for India)

```env
NEXT_PUBLIC_RAZORPAY_KEY_ID="rzp_test_xxxxx"
```

Google Pay will use Razorpay as the payment gateway.

### Option 2: Stripe (International)

```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_xxxxx"
```

Google Pay will use Stripe as the payment gateway.

## Standalone Usage

You can also use the Google Pay button standalone:

```tsx
import { GooglePayButton } from "@/components/payment/google-pay-button";

<GooglePayButton
  amount={1000}
  currency="INR"
  merchantId="your_merchant_id"
  merchantName="Your Restaurant"
  environment="TEST"
  paymentGateway={{
    gateway: "razorpay",
    gatewayMerchantId: "rzp_test_xxxxx",
  }}
  onSuccess={(paymentData) => {
    console.log("Token:", paymentData.token);
    console.log("Card:", paymentData.cardDetails);
    // Process payment
  }}
  onError={(error) => {
    console.error("Error:", error);
  }}
/>
```

## Testing

1. Set `NEXT_PUBLIC_GOOGLE_PAY_ENVIRONMENT="TEST"`
2. Use test cards from your payment gateway
3. Test in Chrome browser (Google Pay works best in Chrome)

## Browser Support

- ✅ Chrome (Desktop & Mobile)
- ✅ Safari (iOS 11+)
- ✅ Edge (Chromium)
- ✅ Samsung Internet

## Common Issues

### Button Not Showing

- Check if Google Pay is available in your browser
- Verify Merchant ID is correct
- Ensure script loaded successfully

### Payment Fails

- Check payment gateway configuration
- Verify gateway merchant ID
- Check browser console for errors

## Next Steps

- Read [Full Integration Guide](./GOOGLE_PAY_INTEGRATION.md) for advanced features
- Configure production environment
- Set up webhook handling
- Test with real cards

---

*Google Pay integration ready to use!*

