/**
 * Payment Methods Management API
 * 
 * GET /api/admin/payment-methods?restaurantId=xxx - Get enabled payment methods
 * POST /api/admin/payment-methods - Update enabled payment methods
 */

import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/utils/auth';
import { prisma } from '@/lib/prisma';
import { PaymentMethod } from '@prisma/client';
import { z } from 'zod';

const paymentMethodsSchema = z.object({
  restaurantId: z.string().min(1),
  enabledMethods: z.array(z.nativeEnum(PaymentMethod)).default([]),
});

// Default enabled payment methods (cash is always enabled)
const DEFAULT_ENABLED_METHODS: PaymentMethod[] = [PaymentMethod.CASH];

// GET - Get enabled payment methods for a restaurant
export async function GET(request: NextRequest) {
  const authResult = await requireAdmin();
  if (authResult instanceof NextResponse) {
    return authResult;
  }

  try {
    const { searchParams } = new URL(request.url);
    const restaurantId = searchParams.get('restaurantId');

    if (!restaurantId) {
      return NextResponse.json(
        { error: 'restaurantId is required' },
        { status: 400 }
      );
    }

    // Get restaurant settings
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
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

    // Get all available payment methods
    const allMethods = Object.values(PaymentMethod);

    return NextResponse.json({
      enabledMethods,
      allMethods: allMethods.map((method) => ({
        value: method,
        label: formatPaymentMethodLabel(method),
        description: getPaymentMethodDescription(method),
        requiresGateway: requiresPaymentGateway(method),
        isEnabled: enabledMethods.includes(method),
      })),
    });
  } catch (error) {
    console.error('Error fetching payment methods:', error);
    return NextResponse.json(
      { error: 'Failed to fetch payment methods' },
      { status: 500 }
    );
  }
}

// POST - Update enabled payment methods
export async function POST(request: NextRequest) {
  const authResult = await requireAdmin();
  if (authResult instanceof NextResponse) {
    return authResult;
  }

  try {
    const body = await request.json();
    const validatedData = paymentMethodsSchema.parse(body);

    const restaurant = await prisma.restaurant.findUnique({
      where: { id: validatedData.restaurantId },
      select: { settings: true },
    });

    if (!restaurant) {
      return NextResponse.json(
        { error: 'Restaurant not found' },
        { status: 404 }
      );
    }

    // Ensure CASH is always enabled
    const enabledMethods = validatedData.enabledMethods.includes(PaymentMethod.CASH)
      ? validatedData.enabledMethods
      : [...validatedData.enabledMethods, PaymentMethod.CASH];

    // Update restaurant settings
    const currentSettings = (restaurant.settings as any) || {};
    const updatedSettings = {
      ...currentSettings,
      paymentMethods: {
        enabled: enabledMethods,
        updatedAt: new Date().toISOString(),
      },
    };

    await prisma.restaurant.update({
      where: { id: validatedData.restaurantId },
      data: { settings: updatedSettings },
    });

    return NextResponse.json({
      success: true,
      message: 'Payment methods updated successfully',
      enabledMethods,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error updating payment methods:', error);
    return NextResponse.json(
      { error: 'Failed to update payment methods' },
      { status: 500 }
    );
  }
}

/**
 * Format payment method label for display
 */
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

/**
 * Get payment method description
 */
function getPaymentMethodDescription(method: PaymentMethod): string {
  const descriptions: Record<PaymentMethod, string> = {
    CASH: 'Accept cash payments at the counter',
    CARD: 'Accept debit and credit card payments',
    UPI: 'Accept UPI payments via any UPI app',
    RAZORPAY: 'Online payments via Razorpay gateway',
    STRIPE: 'Online payments via Stripe gateway',
    GOOGLE_PAY: 'Payments via Google Pay',
    PHONE_PAY: 'Payments via PhonePe',
    PAYTM: 'Payments via Paytm',
  };
  return descriptions[method] || 'Payment method';
}

/**
 * Check if payment method requires gateway configuration
 */
function requiresPaymentGateway(method: PaymentMethod): boolean {
  const gatewayMethods: PaymentMethod[] = [
    PaymentMethod.RAZORPAY,
    PaymentMethod.STRIPE,
    PaymentMethod.PHONE_PAY,
    PaymentMethod.PAYTM,
  ];
  return gatewayMethods.includes(method);
}

