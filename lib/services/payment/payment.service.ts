/**
 * Payment Service
 * Unified payment service that handles multiple payment gateways
 */

import { prisma } from "@/lib/prisma";
import { PaymentMethod, PaymentStatus } from "@prisma/client";
import {
  createRazorpayOrder,
  verifyRazorpaySignature,
  getRazorpayPayment,
  processRazorpayRefund,
} from "./razorpay.service";
import {
  createStripePaymentIntent,
  getStripePaymentIntent,
  processStripeRefund,
} from "./stripe.service";
import { CreatePaymentIntentInput, VerifyPaymentInput, RefundPaymentInput } from "@/lib/validations/payment";

export class PaymentService {
  /**
   * Check if a payment method is enabled for a restaurant
   */
  async isPaymentMethodEnabled(
    restaurantId: string,
    method: PaymentMethod
  ): Promise<boolean> {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: { settings: true },
    });

    if (!restaurant) {
      return false;
    }

    const settings = (restaurant.settings as any) || {};
    const enabledMethods = settings.paymentMethods?.enabled || [PaymentMethod.CASH];

    return enabledMethods.includes(method);
  }

  /**
   * Create payment intent based on payment method
   */
  async createPaymentIntent(data: CreatePaymentIntentInput) {
    const order = await prisma.order.findUnique({
      where: { id: data.orderId },
    });

    if (!order) {
      throw new Error("Order not found");
    }

    // Indian Restaurant Flow: Payment happens at the end after food is served
    // Customers can pay after order is SERVED or COMPLETED
    // This matches the typical Indian restaurant flow where bill is paid after dining
    const allowedStatusesForPayment = [
      "SERVED",      // Most common - pay after food is served
      "COMPLETED",   // Can pay even if order is completed
      "CONFIRMED",   // Allow advance payment if needed
      "READY",       // Allow payment when order is ready (before serving)
    ];

    if (!allowedStatusesForPayment.includes(order.status)) {
      if (order.status === "CANCELLED") {
        throw new Error(
          `Payment nahi kar sakte - order cancel ho gaya hai. (Cannot process payment - order has been cancelled.)`
        );
      }
      if (order.status === "PENDING" || order.status === "PREPARING") {
        throw new Error(
          `Abhi payment nahi kar sakte. Pehle order complete karein, phir bill pay karein. (Cannot pay now. Please complete your order first, then pay the bill.)`
        );
      }
      throw new Error(
        `Payment nahi kar sakte - order status: ${order.status}. Bill tab pay karein jab order serve ho jaye. (Cannot process payment. Please pay the bill when order is served.)`
      );
    }

    // Check if payment method is enabled
    const isEnabled = await this.isPaymentMethodEnabled(
      order.restaurantId,
      data.method
    );

    if (!isEnabled) {
      throw new Error(
        `Payment method ${data.method} is not enabled for this restaurant`
      );
    }

    // Convert amount to smallest currency unit (paise for INR)
    const amountInPaise = Math.round(data.amount * 100);

    let gatewayResponse: any = {};
    let transactionId: string | null = null;

    // Create payment intent based on method
    switch (data.method) {
      case "RAZORPAY":
        const razorpayOrder = await createRazorpayOrder({
          amount: amountInPaise,
          currency: data.currency,
          receipt: data.orderId,
          notes: {
            orderId: data.orderId,
            customerId: data.customerId,
          },
        });
        gatewayResponse = razorpayOrder;
        transactionId = razorpayOrder.id;
        break;

      case "STRIPE":
        const stripeIntent = await createStripePaymentIntent({
          amount: amountInPaise,
          currency: data.currency,
          metadata: {
            orderId: data.orderId,
            customerId: data.customerId || "",
          },
          customer_email: data.customerEmail,
        });
        gatewayResponse = stripeIntent;
        transactionId = stripeIntent.id;
        break;

      case "CASH":
        // Cash payments don't need gateway integration
        break;

      case "UPI":
      case "GOOGLE_PAY":
      case "PHONE_PAY":
      case "PAYTM":
        // UPI payments can use Razorpay UPI or direct UPI
        // For now, we'll use Razorpay for UPI payments
        const upiOrder = await createRazorpayOrder({
          amount: amountInPaise,
          currency: data.currency,
          receipt: data.orderId,
          notes: {
            orderId: data.orderId,
            method: data.method,
          },
        });
        gatewayResponse = upiOrder;
        transactionId = upiOrder.id;
        break;

      default:
        throw new Error(`Unsupported payment method: ${data.method}`);
    }

    // Create payment record in database
    const payment = await prisma.payment.create({
      data: {
        orderId: data.orderId,
        amount: data.amount,
        method: data.method as PaymentMethod,
        status: PaymentStatus.PENDING,
        transactionId,
        gatewayResponse: gatewayResponse as any,
      },
    });

    return {
      payment,
      gatewayResponse,
      clientSecret: gatewayResponse.client_secret || null,
      orderId: gatewayResponse.id || transactionId,
    };
  }

  /**
   * Verify payment transaction
   */
  async verifyPayment(data: VerifyPaymentInput) {
    const payment = await prisma.payment.findUnique({
      where: { id: data.paymentId },
      include: { order: true },
    });

    if (!payment) {
      throw new Error("Payment not found");
    }

    let isVerified = false;
    let gatewayResponse: any = {};

    // Verify based on payment method
    switch (payment.method) {
      case "RAZORPAY":
        if (!data.razorpayPaymentId || !data.razorpaySignature) {
          throw new Error("Razorpay verification data missing");
        }

        isVerified = verifyRazorpaySignature(
          data.razorpayOrderId || payment.transactionId || "",
          data.razorpayPaymentId,
          data.razorpaySignature
        );

        if (isVerified) {
          gatewayResponse = await getRazorpayPayment(data.razorpayPaymentId);
        }
        break;

      case "STRIPE":
        if (!data.stripePaymentIntentId) {
          throw new Error("Stripe payment intent ID missing");
        }

        gatewayResponse = await getStripePaymentIntent(data.stripePaymentIntentId);
        isVerified = gatewayResponse.status === "succeeded";
        break;

      case "CASH":
        // Cash payments are verified manually
        isVerified = true;
        break;

      case "PHONE_PAY":
        // PhonePe payment verification via webhook
        if (data.phonepayTransactionId && data.phonepayMerchantTransactionId) {
          // PhonePe webhook already verified the payment
          // We just need to mark it as verified
          isVerified = true;
          gatewayResponse = {
            id: data.phonepayTransactionId,
            merchantTransactionId: data.phonepayMerchantTransactionId,
            status: "COMPLETED",
          };
        } else if (data.razorpayPaymentId && data.razorpaySignature) {
          // Fallback to Razorpay if PhonePe was processed via Razorpay
          isVerified = verifyRazorpaySignature(
            data.razorpayOrderId || payment.transactionId || "",
            data.razorpayPaymentId,
            data.razorpaySignature
          );
          if (isVerified) {
            gatewayResponse = await getRazorpayPayment(data.razorpayPaymentId);
          }
        }
        break;

      case "UPI":
      case "GOOGLE_PAY":
      case "PAYTM":
        // UPI payments verification
        if (data.razorpayPaymentId && data.razorpaySignature) {
          isVerified = verifyRazorpaySignature(
            data.razorpayOrderId || payment.transactionId || "",
            data.razorpayPaymentId,
            data.razorpaySignature
          );
          if (isVerified) {
            gatewayResponse = await getRazorpayPayment(data.razorpayPaymentId);
          }
        }
        break;

      default:
        throw new Error(`Unsupported payment method: ${payment.method}`);
    }

    // Update payment status
    const updatedPayment = await prisma.payment.update({
      where: { id: data.paymentId },
      data: {
        status: isVerified ? PaymentStatus.COMPLETED : PaymentStatus.FAILED,
        gatewayResponse: gatewayResponse as any,
        transactionId: gatewayResponse.id || payment.transactionId,
      },
    });

    // Update order status if payment successful
    if (isVerified && payment.order) {
      await prisma.order.update({
        where: { id: payment.orderId },
        data: {
          status: "CONFIRMED",
        },
      });
    }

    return {
      payment: updatedPayment,
      verified: isVerified,
    };
  }

  /**
   * Update payment status (for webhook handlers)
   */
  async updatePaymentStatus(data: {
    orderId: string;
    status: PaymentStatus;
    failureReason?: string;
  }) {
    const payment = await prisma.payment.findFirst({
      where: { orderId: data.orderId },
      orderBy: { createdAt: "desc" },
    });

    if (!payment) {
      throw new Error("Payment not found");
    }

    const updatedPayment = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: data.status,
        gatewayResponse: {
          ...(payment.gatewayResponse as any),
          failureReason: data.failureReason,
        } as any,
      },
    });

    return updatedPayment;
  }

  /**
   * Process refund
   */
  async processRefund(data: RefundPaymentInput) {
    const payment = await prisma.payment.findUnique({
      where: { id: data.paymentId },
    });

    if (!payment) {
      throw new Error("Payment not found");
    }

    if (payment.status !== PaymentStatus.COMPLETED) {
      throw new Error("Only completed payments can be refunded");
    }

    const refundAmount = data.amount || payment.amount;
    let refundResponse: any = {};

    // Process refund based on payment method
    switch (payment.method) {
      case "RAZORPAY":
        if (!payment.transactionId) {
          throw new Error("Transaction ID not found");
        }
        refundResponse = await processRazorpayRefund(
          payment.transactionId,
          data.amount ? Math.round(data.amount * 100) : undefined
        );
        break;

      case "STRIPE":
        if (!payment.transactionId) {
          throw new Error("Transaction ID not found");
        }
        refundResponse = await processStripeRefund(
          payment.transactionId,
          data.amount ? Math.round(data.amount * 100) : undefined
        );
        break;

      case "CASH":
        // Cash refunds are processed manually
        refundResponse = { id: `cash-refund-${Date.now()}`, status: "processed" };
        break;

      default:
        throw new Error(`Refund not supported for payment method: ${payment.method}`);
    }

    // Update payment status
    const updatedPayment = await prisma.payment.update({
      where: { id: data.paymentId },
      data: {
        status: PaymentStatus.REFUNDED,
        refundAmount: refundAmount,
        refundedAt: new Date(),
        refundReason: data.reason || null,
        gatewayResponse: {
          ...(payment.gatewayResponse as any),
          refund: refundResponse,
        } as any,
      },
    });

    return {
      payment: updatedPayment,
      refund: refundResponse,
    };
  }

  /**
   * Get payment details
   */
  async getPayment(paymentId: string) {
    return prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        order: {
          include: {
            items: {
              include: {
                menuItem: true,
              },
            },
          },
        },
      },
    });
  }

  /**
   * Get payments for an order
   */
  async getPaymentsByOrder(orderId: string) {
    return prisma.payment.findMany({
      where: { orderId },
      orderBy: { createdAt: "desc" },
    });
  }
}

export const paymentService = new PaymentService();

