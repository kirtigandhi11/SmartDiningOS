/**
 * Payment API Client
 */

export interface PaymentIntentResponse {
  payment: {
    id: string;
    orderId: string;
    amount: number;
    method: string;
    status: string;
    transactionId?: string;
  };
  gatewayResponse: any;
  clientSecret?: string | null;
  orderId: string;
}

export interface VerifyPaymentResponse {
  payment: any;
  verified: boolean;
}

export interface RefundResponse {
  payment: any;
  refund: any;
}

export type PaymentMethod =
  | "CASH"
  | "CARD"
  | "UPI"
  | "RAZORPAY"
  | "STRIPE"
  | "GOOGLE_PAY"
  | "PHONE_PAY"
  | "PAYTM";

export interface CreatePaymentRequest {
  orderId: string;
  amount: number;
  method: PaymentMethod;
  currency?: string;
  customerId?: string;
  customerEmail?: string;
  customerPhone?: string;
}

export interface VerifyPaymentRequest {
  paymentId: string;
  orderId: string;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  razorpaySignature?: string;
  stripePaymentIntentId?: string;
}

export interface RefundPaymentRequest {
  paymentId: string;
  amount?: number;
  reason?: string;
}

/**
 * Create payment intent
 */
export async function createPaymentIntent(
  data: CreatePaymentRequest
): Promise<PaymentIntentResponse> {
  const response = await fetch("/api/payments/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create payment intent");
  }

  return response.json();
}

/**
 * Verify payment
 */
export async function verifyPayment(
  data: VerifyPaymentRequest
): Promise<VerifyPaymentResponse> {
  const response = await fetch("/api/payments/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to verify payment");
  }

  return response.json();
}

/**
 * Process refund
 */
export async function refundPayment(
  data: RefundPaymentRequest
): Promise<RefundResponse> {
  const response = await fetch("/api/payments/refund", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to process refund");
  }

  return response.json();
}

/**
 * Get payment details
 */
export async function getPayment(paymentId: string): Promise<any> {
  const response = await fetch(`/api/payments/${paymentId}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch payment");
  }

  return response.json();
}

/**
 * Get payments for an order
 */
export async function getOrderPayments(orderId: string): Promise<{ payments: any[] }> {
  const response = await fetch(`/api/payments/order/${orderId}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch payments");
  }

  return response.json();
}

