# Payment System Setup Guide

## Overview

SmartDiningOS supports multiple payment gateways and methods:
- **Razorpay** - Indian payment gateway (UPI, Cards, Wallets)
- **Stripe** - International payment gateway
- **UPI** - Direct UPI payments (Google Pay, PhonePe, Paytm)
- **Cash** - Cash on delivery/pickup

## Environment Variables

Add these to your `.env` file:

```env
# Razorpay
RAZORPAY_KEY_ID="your_razorpay_key_id"
RAZORPAY_KEY_SECRET="your_razorpay_key_secret"
RAZORPAY_WEBHOOK_SECRET="your_razorpay_webhook_secret"
NEXT_PUBLIC_RAZORPAY_KEY_ID="${RAZORPAY_KEY_ID}"

# Stripe
STRIPE_SECRET_KEY="sk_test_your_stripe_secret_key"
STRIPE_PUBLISHABLE_KEY="pk_test_your_stripe_publishable_key"
STRIPE_WEBHOOK_SECRET="whsec_your_stripe_webhook_secret"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="${STRIPE_PUBLISHABLE_KEY}"
```

## Razorpay Setup

1. **Create Razorpay Account**
   - Go to https://razorpay.com
   - Sign up for an account
   - Complete KYC verification

2. **Get API Keys**
   - Navigate to Settings → API Keys
   - Generate test keys (for development)
   - Copy Key ID and Key Secret

3. **Configure Webhook**
   - Go to Settings → Webhooks
   - Add webhook URL: `https://yourdomain.com/api/payments/webhook/razorpay`
   - Select events: `payment.captured`, `payment.failed`, `refund.created`
   - Copy webhook secret

4. **Update Environment Variables**
   ```env
   RAZORPAY_KEY_ID="rzp_test_xxxxx"
   RAZORPAY_KEY_SECRET="xxxxx"
   RAZORPAY_WEBHOOK_SECRET="xxxxx"
   NEXT_PUBLIC_RAZORPAY_KEY_ID="rzp_test_xxxxx"
   ```

## Stripe Setup

1. **Create Stripe Account**
   - Go to https://stripe.com
   - Sign up for an account
   - Complete account setup

2. **Get API Keys**
   - Navigate to Developers → API Keys
   - Copy Publishable key (starts with `pk_test_`)
   - Copy Secret key (starts with `sk_test_`)

3. **Configure Webhook**
   - Go to Developers → Webhooks
   - Add endpoint: `https://yourdomain.com/api/payments/webhook/stripe`
   - Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`, `charge.refunded`
   - Copy webhook signing secret (starts with `whsec_`)

4. **Update Environment Variables**
   ```env
   STRIPE_SECRET_KEY="sk_test_xxxxx"
   STRIPE_PUBLISHABLE_KEY="pk_test_xxxxx"
   STRIPE_WEBHOOK_SECRET="whsec_xxxxx"
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_xxxxx"
   ```

## Payment Methods Supported

### 1. UPI (Unified Payments Interface)
- Google Pay
- PhonePe
- Paytm
- Any UPI app

### 2. Cards
- Credit Cards (Visa, Mastercard, Amex, etc.)
- Debit Cards
- Via Razorpay or Stripe gateway

### 3. Cash
- Cash on delivery
- Cash at restaurant

### 4. Digital Wallets
- Paytm Wallet
- Other wallet integrations via Razorpay

## API Endpoints

### Create Payment Intent
```
POST /api/payments/create
Body: {
  orderId: string,
  amount: number,
  method: PaymentMethod,
  currency?: string,
  customerEmail?: string,
  customerPhone?: string
}
```

### Verify Payment
```
POST /api/payments/verify
Body: {
  paymentId: string,
  orderId: string,
  razorpayPaymentId?: string,
  razorpayOrderId?: string,
  razorpaySignature?: string,
  stripePaymentIntentId?: string
}
```

### Process Refund
```
POST /api/payments/refund
Body: {
  paymentId: string,
  amount?: number,
  reason?: string
}
```

### Get Payment Details
```
GET /api/payments/[id]
```

### Get Order Payments
```
GET /api/payments/order/[orderId]
```

### Webhooks
- Razorpay: `POST /api/payments/webhook/razorpay`
- Stripe: `POST /api/payments/webhook/stripe`

## Components

### PaymentMethodSelector
Select payment method with visual icons and descriptions.

### PaymentForm
Complete payment form with method-specific fields:
- UPI ID input for UPI payments
- Card details for card payments
- Cash payment confirmation

### PaymentStatus
Display payment status with visual indicators.

### PaymentHistory
Show payment history for an order.

### PaymentReceipt
Generate and download payment receipts.

### PaymentIntegration
Main component that handles the complete payment flow including Razorpay checkout.

## Usage Example

```tsx
import { PaymentIntegration } from "@/components/payment/payment-integration";

<PaymentIntegration
  orderId={order.id}
  amount={order.totalAmount}
  customerEmail={customer.email}
  customerPhone={customer.phone}
  onPaymentComplete={() => {
    // Handle payment completion
  }}
/>
```

## Testing

### Razorpay Test Cards
- Success: `4111 1111 1111 1111`
- Failure: `4000 0000 0000 0002`
- CVV: Any 3 digits
- Expiry: Any future date

### Stripe Test Cards
- Success: `4242 4242 4242 4242`
- Failure: `4000 0000 0000 0002`
- CVV: Any 3 digits
- Expiry: Any future date

## Security Notes

1. **Never expose secret keys** in client-side code
2. **Always verify webhook signatures** before processing
3. **Use HTTPS** in production
4. **Validate payment amounts** server-side
5. **Log all payment transactions** for audit
6. **Implement rate limiting** on payment endpoints
7. **Use PCI DSS compliant** practices for card data

## Troubleshooting

### Razorpay Issues
- Check if API keys are correct
- Verify webhook URL is accessible
- Check webhook secret matches
- Ensure amount is in paise (multiply by 100)

### Stripe Issues
- Verify API keys are correct
- Check webhook endpoint is accessible
- Verify webhook secret
- Ensure amount is in smallest currency unit

### Payment Not Completing
- Check browser console for errors
- Verify Razorpay/Stripe scripts are loaded
- Check network requests in DevTools
- Verify webhook is receiving events

---

*Payment system ready for integration!*

