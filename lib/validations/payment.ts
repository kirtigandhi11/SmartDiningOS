import { z } from "zod";

export const createPaymentIntentSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  amount: z.number().positive("Amount must be positive"),
  method: z.enum([
    "CASH",
    "CARD",
    "UPI",
    "RAZORPAY",
    "STRIPE",
    "GOOGLE_PAY",
    "PHONE_PAY",
    "PAYTM",
  ]),
  currency: z.string().default("INR"),
  customerId: z.string().optional(),
  customerEmail: z.string().email().optional(),
  customerPhone: z.string().optional(),
});

export const verifyPaymentSchema = z.object({
  paymentId: z.string().min(1, "Payment ID is required"),
  orderId: z.string().min(1, "Order ID is required"),
  razorpayPaymentId: z.string().optional(),
  razorpayOrderId: z.string().optional(),
  razorpaySignature: z.string().optional(),
  stripePaymentIntentId: z.string().optional(),
  phonepayTransactionId: z.string().optional(),
  phonepayMerchantTransactionId: z.string().optional(),
});

export const refundPaymentSchema = z.object({
  paymentId: z.string().min(1, "Payment ID is required"),
  amount: z.number().positive().optional(), // Partial refund if provided
  reason: z.string().optional(),
});

export type CreatePaymentIntentInput = z.infer<typeof createPaymentIntentSchema>;
export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>;
export type RefundPaymentInput = z.infer<typeof refundPaymentSchema>;

