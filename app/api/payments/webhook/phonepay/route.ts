import { NextRequest, NextResponse } from "next/server";
import { paymentService } from "@/lib/services/payment/payment.service";
import { PaymentStatus } from "@prisma/client";
import crypto from "crypto";

/**
 * POST /api/payments/webhook/phonepay
 * PhonePe webhook handler
 * 
 * PhonePe webhook authentication uses SHA256(username:password)
 * Webhook URL should be configured in PhonePe Business Dashboard
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const authorization = req.headers.get("authorization");

    if (!authorization) {
      return NextResponse.json(
        { error: "Missing authorization header" },
        { status: 400 }
      );
    }

    // Get webhook credentials from environment
    const webhookUsername = process.env.PHONEPE_WEBHOOK_USERNAME;
    const webhookPassword = process.env.PHONEPE_WEBHOOK_PASSWORD;

    if (!webhookUsername || !webhookPassword) {
      console.error("PhonePe webhook credentials not configured");
      return NextResponse.json(
        { error: "Webhook not configured" },
        { status: 500 }
      );
    }

    // Verify webhook signature
    // PhonePe uses SHA256(username:password) for authorization
    const expectedAuth = crypto
      .createHash("sha256")
      .update(`${webhookUsername}:${webhookPassword}`)
      .digest("hex");

    // PhonePe sends authorization as SHA256 hash (without "SHA256" prefix)
    if (authorization !== expectedAuth && authorization !== `SHA256 ${expectedAuth}`) {
      console.error("PhonePe webhook authorization mismatch");
      return NextResponse.json(
        { error: "Invalid authorization" },
        { status: 401 }
      );
    }

    const event = JSON.parse(body);

    // PhonePe webhook event structure
    // {
    //   "event": "checkout.order.completed",
    //   "payload": {
    //     "response": {
    //       "merchantId": "...",
    //       "merchantTransactionId": "...",
    //       "transactionId": "...",
    //       "amount": 10000,
    //       "state": "COMPLETED",
    //       "responseCode": "PAYMENT_SUCCESS",
    //       "paymentInstrument": {
    //         "type": "UPI",
    //         "utr": "..."
    //       }
    //     }
    //   }
    // }

    const { event: eventType, payload } = event;

    // Handle different webhook events
    switch (eventType) {
      case "checkout.order.completed":
        // Payment successful
        if (payload?.response) {
          const response = payload.response;
          const merchantTransactionId = response.merchantTransactionId || "";
          const transactionId = response.transactionId || "";

          // Extract orderId from merchantTransactionId (usually formatted as orderId_timestamp)
          // Or from metadata if available
          const orderId = merchantTransactionId.split("_")[0] || "";

          if (orderId && transactionId) {
            await paymentService.verifyPayment({
              paymentId: merchantTransactionId,
              orderId: orderId,
              phonepayTransactionId: transactionId,
              phonepayMerchantTransactionId: merchantTransactionId,
            });
          } else {
            console.error("PhonePe webhook: Missing orderId or transactionId", {
              merchantTransactionId,
              transactionId,
            });
          }
        }
        break;

      case "checkout.order.failed":
        // Payment failed
        if (payload?.response) {
          const response = payload.response;
          const merchantTransactionId = response.merchantTransactionId || "";
          const orderId = merchantTransactionId.split("_")[0] || "";

          if (orderId) {
            // Update payment status to failed
            try {
              await paymentService.updatePaymentStatus({
                orderId,
                status: PaymentStatus.FAILED,
                failureReason: response.responseCode || "Payment failed",
              });
            } catch (error) {
              console.error("Failed to update payment status:", error);
            }
          }
        }
        break;

      case "pg.refund.completed":
        // Refund processed successfully
        if (payload?.response) {
          const response = payload.response;
          const merchantTransactionId = response.merchantTransactionId || "";
          const refundId = response.transactionId || "";

          console.log("PhonePe refund completed:", {
            merchantTransactionId,
            refundId,
            amount: response.amount,
          });

          // Update refund status in database
          // You may want to add refund handling to paymentService
        }
        break;

      case "pg.refund.failed":
        // Refund failed
        if (payload?.response) {
          const response = payload.response;
          console.error("PhonePe refund failed:", {
            merchantTransactionId: response.merchantTransactionId,
            reason: response.responseCode,
          });
        }
        break;

      default:
        console.log(`Unhandled PhonePe webhook event: ${eventType}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("PhonePe webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}

