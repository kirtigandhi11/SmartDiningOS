# Google Pay API Integration Guide

## Overview

Google Pay API allows customers to pay quickly and securely using their saved payment methods in their Google account. This guide explains how to integrate Google Pay into SmartDiningOS.

## Prerequisites

1. **Google Pay Business Account**
   - Register at [Google Pay Business Console](https://pay.google.com/business/console)
   - Complete merchant verification
   - Get your Merchant ID

2. **Payment Gateway Setup**
   - Razorpay account (for Indian payments)
   - Stripe account (for international payments)
   - Or direct gateway integration

## Setup Steps

### 1. Register with Google Pay Business

1. Go to [Google Pay Business Console](https://pay.google.com/business/console)
2. Sign in with your Google account
3. Complete merchant registration
4. Get your Merchant ID (format: `12345678901234567890`)

### 2. Configure Environment Variables

Add to your `.env` file:

```env
# Google Pay
NEXT_PUBLIC_GOOGLE_PAY_MERCHANT_ID="your_merchant_id"
NEXT_PUBLIC_GOOGLE_PAY_PUBLIC_KEY="your_public_key" # For DIRECT tokenization
NEXT_PUBLIC_GOOGLE_PAY_ENVIRONMENT="TEST" # or "PRODUCTION"
```

### 3. Payment Gateway Configuration

#### Option A: Using Razorpay (Recommended for India)

```env
NEXT_PUBLIC_RAZORPAY_KEY_ID="rzp_test_xxxxx"
```

The Google Pay button will automatically use Razorpay as the payment gateway.

#### Option B: Using Stripe

```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_xxxxx"
```

The Google Pay button will use Stripe as the payment gateway.

#### Option C: Direct Tokenization

For direct tokenization, you need to:
1. Generate a public key using Google Pay's key generation tool
2. Add it to `NEXT_PUBLIC_GOOGLE_PAY_PUBLIC_KEY`
3. Handle token decryption on your server

## Implementation

### Basic Usage

```tsx
import { GooglePayButton } from "@/components/payment/google-pay-button";

<GooglePayButton
  amount={1000}
  currency="INR"
  merchantId="your_merchant_id"
  merchantName="SmartDiningOS"
  environment="TEST"
  paymentGateway={{
    gateway: "razorpay",
    gatewayMerchantId: "rzp_test_xxxxx",
  }}
  onSuccess={(paymentData) => {
    console.log("Payment token:", paymentData.token);
    console.log("Card details:", paymentData.cardDetails);
    // Process payment
  }}
  onError={(error) => {
    console.error("Payment failed:", error);
  }}
/>
```

### Integration with Payment Form

The `PaymentForm` component automatically shows the Google Pay button when `GOOGLE_PAY` is selected as the payment method.

```tsx
import { PaymentForm } from "@/components/payment/payment-form";

<PaymentForm
  orderId={order.id}
  amount={order.totalAmount}
  onSuccess={(paymentId, gatewayResponse) => {
    // Handle success
  }}
  onError={(error) => {
    // Handle error
  }}
/>
```

## Payment Flow

1. **User Selects Google Pay**
   - Google Pay button appears
   - Button checks if Google Pay is available

2. **User Clicks Button**
   - Google Pay modal opens
   - User selects payment method
   - User authenticates (fingerprint, PIN, etc.)

3. **Payment Processing**
   - Google Pay returns encrypted payment token
   - Token sent to payment gateway (Razorpay/Stripe)
   - Gateway processes payment
   - Payment verified and completed

4. **Completion**
   - Payment status updated
   - Order confirmed
   - Receipt generated

## Tokenization Methods

### 1. Payment Gateway Tokenization (Recommended)

Uses Razorpay or Stripe as the payment gateway. The gateway handles token decryption and payment processing.

**Advantages:**
- Simpler implementation
- Gateway handles PCI compliance
- Automatic fraud detection

**Configuration:**
```tsx
paymentGateway={{
  gateway: "razorpay", // or "stripe"
  gatewayMerchantId: "your_gateway_merchant_id",
}}
```

### 2. Direct Tokenization

You handle token decryption and payment processing directly.

**Advantages:**
- Full control over payment flow
- No gateway fees (if using direct bank integration)

**Disadvantages:**
- More complex implementation
- PCI DSS compliance required
- Need to handle token decryption

**Configuration:**
```tsx
// No paymentGateway parameter
// Requires NEXT_PUBLIC_GOOGLE_PAY_PUBLIC_KEY
```

## Testing

### Test Cards

Google Pay uses the same test cards as your payment gateway:

**Razorpay Test Cards:**
- Success: `4111 1111 1111 1111`
- Failure: `4000 0000 0000 0002`

**Stripe Test Cards:**
- Success: `4242 4242 4242 4242`
- Failure: `4000 0000 0000 0002`

### Test Environment

Set `NEXT_PUBLIC_GOOGLE_PAY_ENVIRONMENT="TEST"` for testing.

### Browser Support

Google Pay works on:
- Chrome (Desktop & Mobile)
- Safari (iOS 11+)
- Edge (Chromium-based)
- Samsung Internet

## Security Considerations

1. **Never expose private keys** in client-side code
2. **Always verify payment tokens** server-side
3. **Use HTTPS** in production
4. **Validate payment amounts** server-side
5. **Implement rate limiting** on payment endpoints
6. **Log all payment transactions** for audit

## Troubleshooting

### Google Pay Button Not Showing

1. Check if Google Pay is available:
   ```tsx
   import { isGooglePayAvailable } from "@/lib/services/payment/google-pay.service";
   console.log("Available:", isGooglePayAvailable());
   ```

2. Verify script is loaded:
   - Check browser console for errors
   - Verify `https://pay.google.com/gp/p/js/pay.js` is accessible

3. Check merchant ID:
   - Verify Merchant ID is correct
   - Ensure merchant account is active

### Payment Fails

1. Check payment gateway configuration
2. Verify gateway merchant ID is correct
3. Check browser console for errors
4. Verify payment gateway API keys

### Token Decryption Issues

If using direct tokenization:
1. Verify public key is correct
2. Check token format
3. Ensure decryption library is properly configured

## API Reference

### GooglePayButton Props

```typescript
interface GooglePayButtonProps {
  amount: number; // Payment amount
  currency?: string; // Currency code (default: "INR")
  merchantId: string; // Google Pay Merchant ID
  merchantName: string; // Merchant name
  environment?: "TEST" | "PRODUCTION"; // Environment
  paymentGateway?: {
    gateway: string; // "razorpay" | "stripe" | etc.
    gatewayMerchantId: string; // Gateway merchant ID
  };
  onSuccess: (paymentData: {
    token: string;
    cardDetails: { cardNetwork: string; lastFourDigits: string };
  }) => void;
  onError?: (error: string) => void;
  disabled?: boolean;
}
```

### Service Functions

```typescript
// Check availability
isGooglePayAvailable(): boolean

// Load script
loadGooglePayScript(): Promise<void>

// Initialize client
initializeGooglePay(config: GooglePayConfig): PaymentsClient

// Create payment request
createGooglePayPaymentRequest(
  amount: number,
  currency: string,
  merchantInfo: { merchantId: string; merchantName: string },
  paymentGateway?: { gateway: string; gatewayMerchantId: string }
): PaymentRequest

// Process payment
processGooglePayPayment(
  paymentsClient: PaymentsClient,
  paymentRequest: PaymentRequest
): Promise<GooglePayPaymentData>

// Extract token
extractPaymentToken(paymentData: GooglePayPaymentData): string

// Extract card details
extractCardDetails(paymentData: GooglePayPaymentData): {
  cardNetwork: string;
  lastFourDigits: string;
}
```

## Resources

- [Google Pay API Documentation](https://developers.google.com/pay/api/web/overview)
- [Google Pay Business Console](https://pay.google.com/business/console)
- [Razorpay Google Pay Integration](https://razorpay.com/docs/payments/payment-gateways/google-pay/)
- [Stripe Google Pay Integration](https://stripe.com/docs/payments/google-pay)

---

*Google Pay integration ready!*

