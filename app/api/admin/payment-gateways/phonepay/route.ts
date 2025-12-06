/**
 * PhonePe Payment Gateway Configuration API
 * 
 * GET /api/admin/payment-gateways/phonepay - Get PhonePe configuration
 * POST /api/admin/payment-gateways/phonepay - Update PhonePe configuration
 */

import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/utils/auth';
import { prisma } from '@/lib/prisma';
import { encryptField } from '@/core/services/encryption.service';
import { z } from 'zod';

const phonepeConfigSchema = z.object({
  merchantId: z.string().min(1, 'Merchant ID is required'),
  saltKey: z.string().min(1, 'Salt Key is required'),
  saltIndex: z.string().default('1'),
  webhookUsername: z.string().min(1, 'Webhook username is required'),
  webhookPassword: z.string().min(1, 'Webhook password is required'),
  isActive: z.boolean().default(true),
});

// GET - Get PhonePe configuration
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
    const phonepeConfig = settings.paymentGateways?.phonepay || null;

    // Don't return sensitive data, only return if configured
    return NextResponse.json({
      configured: !!phonepeConfig,
      isActive: phonepeConfig?.isActive || false,
      merchantId: phonepeConfig?.merchantId || null,
      saltIndex: phonepeConfig?.saltIndex || '1',
      // Don't return saltKey, webhookUsername, webhookPassword
    });
  } catch (error) {
    console.error('Error fetching PhonePe config:', error);
    return NextResponse.json(
      { error: 'Failed to fetch PhonePe configuration' },
      { status: 500 }
    );
  }
}

// POST - Update PhonePe configuration
export async function POST(request: NextRequest) {
  const authResult = await requireAdmin();
  if (authResult instanceof NextResponse) {
    return authResult;
  }

  try {
    const body = await request.json();
    const { restaurantId, ...config } = body;

    if (!restaurantId) {
      return NextResponse.json(
        { error: 'restaurantId is required' },
        { status: 400 }
      );
    }

    // Validate configuration
    const validatedConfig = phonepeConfigSchema.parse(config);

    // Get restaurant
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

    // Encrypt sensitive fields
    const encryptedSaltKey = encryptField(validatedConfig.saltKey);
    const encryptedWebhookPassword = encryptField(validatedConfig.webhookPassword);

    // Update restaurant settings
    const currentSettings = (restaurant.settings as any) || {};
    const updatedSettings = {
      ...currentSettings,
      paymentGateways: {
        ...currentSettings.paymentGateways,
        phonepay: {
          merchantId: validatedConfig.merchantId,
          saltKey: encryptedSaltKey, // Encrypted
          saltIndex: validatedConfig.saltIndex,
          webhookUsername: validatedConfig.webhookUsername,
          webhookPassword: encryptedWebhookPassword, // Encrypted
          isActive: validatedConfig.isActive,
          updatedAt: new Date().toISOString(),
        },
      },
    };

    await prisma.restaurant.update({
      where: { id: restaurantId },
      data: { settings: updatedSettings },
    });

    return NextResponse.json({
      success: true,
      message: 'PhonePe configuration updated successfully',
      config: {
        merchantId: validatedConfig.merchantId,
        saltIndex: validatedConfig.saltIndex,
        isActive: validatedConfig.isActive,
        // Don't return sensitive data
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error updating PhonePe config:', error);
    return NextResponse.json(
      { error: 'Failed to update PhonePe configuration' },
      { status: 500 }
    );
  }
}

// DELETE - Remove PhonePe configuration
export async function DELETE(request: NextRequest) {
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

    const currentSettings = (restaurant.settings as any) || {};
    const updatedSettings = {
      ...currentSettings,
      paymentGateways: {
        ...currentSettings.paymentGateways,
        phonepay: null,
      },
    };

    await prisma.restaurant.update({
      where: { id: restaurantId },
      data: { settings: updatedSettings },
    });

    return NextResponse.json({
      success: true,
      message: 'PhonePe configuration removed successfully',
    });
  } catch (error) {
    console.error('Error deleting PhonePe config:', error);
    return NextResponse.json(
      { error: 'Failed to remove PhonePe configuration' },
      { status: 500 }
    );
  }
}

