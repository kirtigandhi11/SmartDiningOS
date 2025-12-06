/**
 * Get available payment methods for a restaurant
 * Public endpoint for customers to see enabled payment methods
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { PaymentMethod } from '@prisma/client';

const DEFAULT_ENABLED_METHODS: PaymentMethod[] = [PaymentMethod.CASH];

// GET - Get enabled payment methods for a restaurant
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: params.id },
      select: { settings: true },
    });

    if (!restaurant) {
      return NextResponse.json(
        { error: 'Restaurant not found' },
        { status: 404 }
      );
    }

    const settings = (restaurant.settings as any) || {};
    const enabledMethods = settings.paymentMethods?.enabled || DEFAULT_ENABLED_METHODS;

    // Format payment methods for frontend
    const formattedMethods = enabledMethods.map((method: PaymentMethod) => ({
      value: method,
      label: formatPaymentMethodLabel(method),
      description: getPaymentMethodDescription(method),
    }));

    return NextResponse.json({
      paymentMethods: formattedMethods,
    });
  } catch (error) {
    console.error('Error fetching payment methods:', error);
    return NextResponse.json(
      { error: 'Failed to fetch payment methods' },
      { status: 500 }
    );
  }
}

function formatPaymentMethodLabel(method: PaymentMethod): string {
  const labels: Record<PaymentMethod, string> = {
    CASH: 'Cash',
    CARD: 'Card (Debit/Credit)',
    UPI: 'UPI',
    RAZORPAY: 'Razorpay',
    STRIPE: 'Stripe',
    GOOGLE_PAY: 'Google Pay',
    PHONE_PAY: 'PhonePe',
    PAYTM: 'Paytm',
  };
  return labels[method] || method;
}

function getPaymentMethodDescription(method: PaymentMethod): string {
  const descriptions: Record<PaymentMethod, string> = {
    CASH: 'Pay with cash at the counter',
    CARD: 'Pay with debit or credit card',
    UPI: 'Pay with any UPI app',
    RAZORPAY: 'Pay online via Razorpay',
    STRIPE: 'Pay online via Stripe',
    GOOGLE_PAY: 'Pay with Google Pay',
    PHONE_PAY: 'Pay with PhonePe',
    PAYTM: 'Pay with Paytm',
  };
  return descriptions[method] || 'Payment method';
}

