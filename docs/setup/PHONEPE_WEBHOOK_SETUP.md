# 📱 PhonePe Webhook Setup Guide

Complete guide for setting up PhonePe payment webhooks in SmartDiningOS.

## 📋 Prerequisites

- PhonePe Business account
- Access to PhonePe Business Dashboard
- Production domain URL for webhook endpoint

## 🔧 Step-by-Step Setup

### 1. Access PhonePe Business Dashboard

1. Go to [PhonePe Business Dashboard](https://www.phonepe.com/business-solutions/payment-gateway)
2. Log in with your business credentials
3. Navigate to **Developer Settings** → **Webhooks**

### 2. Configure Webhook

1. Click **"Create Webhook"**
2. Fill in webhook details:
   - **Webhook URL:** `https://yourdomain.com/api/payments/webhook/phonepay`
   - **Username:** Choose a secure username (e.g., `smartdiningos_webhook`)
   - **Password:** Choose a secure password
   - **Description:** "SmartDiningOS Payment Webhook"

3. **Select Events to Subscribe:**
   - ✅ `checkout.order.completed` - Payment successful
   - ✅ `checkout.order.failed` - Payment failed
   - ✅ `pg.refund.completed` - Refund successful
   - ✅ `pg.refund.failed` - Refund failed

4. Click **"Create"** to save

### 3. Get PhonePe Credentials

From PhonePe Dashboard, get:
- **Merchant ID** (`PHONEPE_MERCHANT_ID`)
- **Salt Key** (`PHONEPE_SALT_KEY`)
- **Salt Index** (`PHONEPE_SALT_INDEX` - usually `1`)

### 4. Configure Environment Variables

Add to your `.env` file:

```env
# PhonePe
PHONEPE_MERCHANT_ID="your_merchant_id"
PHONEPE_SALT_KEY="your_salt_key"
PHONEPE_SALT_INDEX="1"
PHONEPE_WEBHOOK_USERNAME="your_webhook_username"
PHONEPE_WEBHOOK_PASSWORD="your_webhook_password"
```

### 5. Add to Vercel Environment Variables

1. Go to Vercel Dashboard → Your Project → Settings → Environment Variables
2. Add all PhonePe variables:
   - `PHONEPE_MERCHANT_ID`
   - `PHONEPE_SALT_KEY`
   - `PHONEPE_SALT_INDEX`
   - `PHONEPE_WEBHOOK_USERNAME`
   - `PHONEPE_WEBHOOK_PASSWORD`

## 🔒 Webhook Security

PhonePe webhooks use **SHA256(username:password)** authentication:

1. PhonePe sends `Authorization` header with SHA256 hash
2. Server computes SHA256(`username:password`)
3. Compares computed hash with received authorization
4. If match, webhook is authenticated ✅

**Security Features:**
- ✅ SHA256 hash verification
- ✅ No session auth required (webhook-specific)
- ✅ Secure credential storage in environment variables

## 📡 Webhook Events

### `checkout.order.completed`

**Triggered when:** Payment is successfully completed

**Payload:**
```json
{
  "event": "checkout.order.completed",
  "payload": {
    "response": {
      "merchantId": "...",
      "merchantTransactionId": "orderId_timestamp",
      "transactionId": "phonepay_txn_id",
      "amount": 10000,
      "state": "COMPLETED",
      "responseCode": "PAYMENT_SUCCESS",
      "paymentInstrument": {
        "type": "UPI",
        "utr": "unique_transaction_reference"
      }
    }
  }
}
```

**Action:** Updates payment status to `COMPLETED` and order status to `CONFIRMED`

---

### `checkout.order.failed`

**Triggered when:** Payment fails

**Payload:**
```json
{
  "event": "checkout.order.failed",
  "payload": {
    "response": {
      "merchantTransactionId": "orderId_timestamp",
      "responseCode": "PAYMENT_FAILED",
      "state": "FAILED"
    }
  }
}
```

**Action:** Updates payment status to `FAILED`

---

### `pg.refund.completed`

**Triggered when:** Refund is successfully processed

**Payload:**
```json
{
  "event": "pg.refund.completed",
  "payload": {
    "response": {
      "merchantTransactionId": "orderId_timestamp",
      "transactionId": "refund_id",
      "amount": 5000,
      "state": "COMPLETED"
    }
  }
}
```

**Action:** Updates refund status in database

---

### `pg.refund.failed`

**Triggered when:** Refund processing fails

**Action:** Logs error for manual review

## 🧪 Testing

### Test Mode

1. Enable **Test Mode** in PhonePe Dashboard
2. Create test transactions
3. Verify webhook receives events
4. Check server logs for webhook processing

### Verify Webhook

```bash
# Check webhook endpoint is accessible
curl -X POST https://yourdomain.com/api/payments/webhook/phonepay \
  -H "Authorization: SHA256_HASH" \
  -H "Content-Type: application/json" \
  -d '{"event":"test"}'
```

### Test Payment Flow

1. Create order in SmartDiningOS
2. Initiate PhonePe payment
3. Complete payment in PhonePe app
4. Verify webhook received `checkout.order.completed`
5. Check payment status updated in database
6. Verify order status updated to `CONFIRMED`

## 🔍 Troubleshooting

### Webhook Not Received

1. **Check Webhook URL:**
   - Verify URL is correct: `https://yourdomain.com/api/payments/webhook/phonepay`
   - Ensure HTTPS is enabled
   - Check DNS is pointing correctly

2. **Check Authentication:**
   - Verify `PHONEPE_WEBHOOK_USERNAME` and `PHONEPE_WEBHOOK_PASSWORD` are correct
   - Check SHA256 hash computation matches

3. **Check Server Logs:**
   - Look for webhook errors in server logs
   - Check for authentication failures

### Invalid Authorization Error

**Error:** `Invalid authorization`

**Solution:**
1. Verify webhook username/password match PhonePe dashboard
2. Check SHA256 hash computation:
   ```typescript
   const hash = crypto
     .createHash("sha256")
     .update(`${username}:${password}`)
     .digest("hex");
   ```
3. Ensure no extra spaces in credentials

### Payment Not Updating

**Issue:** Webhook received but payment status not updated

**Solution:**
1. Check `merchantTransactionId` format
2. Verify orderId extraction logic
3. Check database connection
4. Review server logs for errors

## 📊 Webhook Endpoint

**URL:** `/api/payments/webhook/phonepay`  
**Method:** `POST`  
**Authentication:** SHA256(username:password)  
**Content-Type:** `application/json`

## ✅ Verification Checklist

- [ ] Webhook created in PhonePe Dashboard
- [ ] Webhook URL configured correctly
- [ ] Username and password set
- [ ] Events subscribed (order.completed, order.failed, refund.completed, refund.failed)
- [ ] Environment variables added to `.env`
- [ ] Environment variables added to Vercel
- [ ] Webhook endpoint tested
- [ ] Test payment completed successfully
- [ ] Payment status updated correctly
- [ ] Order status updated correctly

## 🔗 Resources

- [PhonePe Business Dashboard](https://www.phonepe.com/business-solutions/payment-gateway)
- [PhonePe Webhook Documentation](https://developer.phonepe.com/payment-gateway/mobile-app-integration/standard-checkout-mobile/webhook-handling/)
- [PhonePe API Documentation](https://developer.phonepe.com/)

---

**Last Updated:** 2024  
**Status:** Ready for integration ✅

