import { NextRequest, NextResponse } from "next/server";
import { paymentService } from "@/lib/services/payment/payment.service";
import { verifyStripeWebhookSignature } from "@/lib/services/payment/stripe.service";

/**
 * POST /api/payments/webhook/stripe
 * Stripe webhook handler
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing signature" },
        { status: 400 }
      );
    }

    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error("Stripe webhook secret not configured");
      return NextResponse.json(
        { error: "Webhook not configured" },
        { status: 500 }
      );
    }

    // Verify webhook signature
    const isValid = await verifyStripeWebhookSignature(body, signature, webhookSecret);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      );
    }

    const event = JSON.parse(body);

    // Handle different webhook events
    switch (event.type) {
      case "payment_intent.succeeded":
        // Payment successful
        const paymentIntent = event.data.object;
        await paymentService.verifyPayment({
          paymentId: paymentIntent.metadata.paymentId || "",
          orderId: paymentIntent.metadata.orderId || "",
          stripePaymentIntentId: paymentIntent.id,
        });
        break;

      case "payment_intent.payment_failed":
        // Payment failed
        break;

      case "charge.refunded":
        // Refund processed
        break;

      default:
        console.log(`Unhandled webhook event: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Stripe webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}

