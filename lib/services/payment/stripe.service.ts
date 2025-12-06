/**
 * Stripe Payment Service
 * Handles Stripe payment gateway integration
 */

import Stripe from "stripe";
import crypto from "crypto";

let stripeInstance: Stripe | null = null;

function getStripeInstance(): Stripe {
  if (!stripeInstance) {
    const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

    if (!stripeSecretKey) {
      throw new Error("Stripe credentials not configured");
    }

    stripeInstance = new Stripe(stripeSecretKey, {
      apiVersion: "2025-11-17.clover",
    });
  }

  return stripeInstance;
}

export interface StripePaymentIntentOptions {
  amount: number; // Amount in smallest currency unit (paise for INR)
  currency: string;
  metadata?: Record<string, string>;
  customer_email?: string;
}

/**
 * Create Stripe payment intent
 */
export async function createStripePaymentIntent(
  options: StripePaymentIntentOptions
): Promise<any> {
  try {
    const stripe = await getStripeInstance();
    const paymentIntent = await stripe.paymentIntents.create({
      amount: options.amount,
      currency: options.currency.toLowerCase(),
      metadata: options.metadata || {},
      receipt_email: options.customer_email,
    });

    return paymentIntent;
  } catch (error: any) {
    console.error("Stripe payment intent creation error:", error);
    throw new Error(`Failed to create Stripe payment intent: ${error.message}`);
  }
}

/**
 * Retrieve Stripe payment intent
 */
export async function getStripePaymentIntent(
  paymentIntentId: string
): Promise<any> {
  try {
    const stripe = await getStripeInstance();
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    return paymentIntent;
  } catch (error: any) {
    console.error("Stripe payment intent retrieval error:", error);
    throw new Error(`Failed to retrieve Stripe payment intent: ${error.message}`);
  }
}

/**
 * Process Stripe refund
 */
export async function processStripeRefund(
  paymentIntentId: string,
  amount?: number
): Promise<any> {
  try {
    const stripe = await getStripeInstance();
    const refundOptions: any = {
      payment_intent: paymentIntentId,
    };

    if (amount) {
      refundOptions.amount = amount; // Amount in smallest currency unit
    }

    const refund = await stripe.refunds.create(refundOptions);
    return refund;
  } catch (error: any) {
    console.error("Stripe refund error:", error);
    throw new Error(`Failed to process Stripe refund: ${error.message}`);
  }
}

/**
 * Verify Stripe webhook signature
 */
export async function verifyStripeWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): Promise<boolean> {
  try {
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(secret, { apiVersion: "2025-11-17.clover" });
    const event = stripe.webhooks.constructEvent(payload, signature, secret);
    return !!event;
  } catch (error) {
    return false;
  }
}

