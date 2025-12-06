import { NextRequest, NextResponse } from "next/server";
import { paymentService } from "@/lib/services/payment/payment.service";
import { verifyRazorpaySignature } from "@/lib/services/payment/razorpay.service";
import crypto from "crypto";

/**
 * POST /api/payments/webhook/razorpay
 * Razorpay webhook handler
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get("x-razorpay-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing signature" },
        { status: 400 }
      );
    }

    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error("Razorpay webhook secret not configured");
      return NextResponse.json(
        { error: "Webhook not configured" },
        { status: 500 }
      );
    }

    // Verify webhook signature
    const generatedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(body)
      .digest("hex");

    if (generatedSignature !== signature) {
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      );
    }

    const event = JSON.parse(body);
    const { event: eventType, payload } = event;

    // Handle different webhook events
    switch (eventType) {
      case "payment.captured":
        // Payment successful
        if (payload.payment?.entity) {
          const payment = payload.payment.entity;
          await paymentService.verifyPayment({
            paymentId: payment.notes?.paymentId || "",
            orderId: payment.notes?.orderId || "",
            razorpayPaymentId: payment.id,
            razorpayOrderId: payment.order_id,
            razorpaySignature: signature,
          });
        }
        break;

      case "payment.failed":
        // Payment failed
        // Update payment status to failed
        break;

      case "refund.created":
        // Refund processed
        break;

      default:
        console.log(`Unhandled webhook event: ${eventType}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Razorpay webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}

