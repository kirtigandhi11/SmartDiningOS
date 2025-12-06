/**
 * PhonePe Payment Service
 * 
 * Handles PhonePe payment gateway integration
 * Supports both environment variables and database-stored configurations
 */

import { prisma } from '@/lib/prisma';
import { decryptField } from '@/core/services/encryption.service';
import crypto from 'crypto';

interface PhonePeConfig {
  merchantId: string;
  saltKey: string;
  saltIndex: string;
  webhookUsername: string;
  webhookPassword: string;
  isActive: boolean;
}

interface PhonePePaymentRequest {
  merchantId: string;
  merchantTransactionId: string;
  amount: number; // in paise
  merchantUserId: string;
  redirectUrl: string;
  redirectMode: string;
  callbackUrl: string;
  mobileNumber?: string;
}

/**
 * Get PhonePe configuration
 * Priority: Database config > Environment variables
 */
export async function getPhonePeConfig(restaurantId?: string): Promise<PhonePeConfig | null> {
  // Try to get from database first (if restaurantId provided)
  if (restaurantId) {
    try {
      const restaurant = await prisma.restaurant.findUnique({
        where: { id: restaurantId },
        select: { settings: true },
      });

      if (restaurant) {
        const settings = (restaurant.settings as any) || {};
        const phonepayConfig = settings.paymentGateways?.phonepay;

        if (phonepayConfig && phonepayConfig.isActive) {
          return {
            merchantId: phonepayConfig.merchantId,
            saltKey: decryptField(phonepayConfig.saltKey),
            saltIndex: phonepayConfig.saltIndex || '1',
            webhookUsername: phonepayConfig.webhookUsername,
            webhookPassword: decryptField(phonepayConfig.webhookPassword),
            isActive: phonepayConfig.isActive,
          };
        }
      }
    } catch (error) {
      console.error('Error fetching PhonePe config from database:', error);
    }
  }

  // Fallback to environment variables
  const envConfig = {
    merchantId: process.env.PHONEPE_MERCHANT_ID,
    saltKey: process.env.PHONEPE_SALT_KEY,
    saltIndex: process.env.PHONEPE_SALT_INDEX || '1',
    webhookUsername: process.env.PHONEPE_WEBHOOK_USERNAME,
    webhookPassword: process.env.PHONEPE_WEBHOOK_PASSWORD,
  };

  if (envConfig.merchantId && envConfig.saltKey) {
    return {
      merchantId: envConfig.merchantId,
      saltKey: envConfig.saltKey,
      saltIndex: envConfig.saltIndex,
      webhookUsername: envConfig.webhookUsername || '',
      webhookPassword: envConfig.webhookPassword || '',
      isActive: true,
    };
  }

  return null;
}

/**
 * Generate PhonePe payment request checksum
 */
export function generatePhonePeChecksum(
  payload: string,
  saltKey: string,
  saltIndex: string
): string {
  const checksumString = `${payload}/pg/v1/pay${saltKey}`;
  return crypto
    .createHash('sha256')
    .update(checksumString)
    .digest('hex');
}

/**
 * Verify PhonePe payment response checksum
 */
export function verifyPhonePeChecksum(
  response: any,
  saltKey: string,
  saltIndex: string
): boolean {
  try {
    const { response: responseData } = response;
    const { merchantId, merchantTransactionId, amount, state, responseCode } = responseData;

    const checksumString = `${merchantId}${merchantTransactionId}${amount}${state}${responseCode}/pg/v1/status/${merchantId}${saltKey}`;
    const expectedChecksum = crypto
      .createHash('sha256')
      .update(checksumString)
      .digest('hex');

    return response.checksum === expectedChecksum;
  } catch (error) {
    console.error('Error verifying PhonePe checksum:', error);
    return false;
  }
}

/**
 * Create PhonePe payment request
 */
export async function createPhonePePayment(
  data: PhonePePaymentRequest,
  restaurantId?: string
) {
  const config = await getPhonePeConfig(restaurantId);

  if (!config) {
    throw new Error('PhonePe configuration not found');
  }

  if (!config.isActive) {
    throw new Error('PhonePe payment gateway is not active');
  }

  // PhonePe API endpoint (sandbox for testing)
  const baseUrl = process.env.PHONEPE_API_URL || 'https://api-preprod.phonepe.com/apis/pg-sandbox';
  const apiEndpoint = `${baseUrl}/pg/v1/pay`;

  // Prepare payload
  const payload = {
    merchantId: config.merchantId,
    merchantTransactionId: data.merchantTransactionId,
    amount: data.amount,
    merchantUserId: data.merchantUserId,
    redirectUrl: data.redirectUrl,
    redirectMode: data.redirectMode,
    callbackUrl: data.callbackUrl,
    mobileNumber: data.mobileNumber,
  };

  const payloadString = JSON.stringify(payload);
  const base64Payload = Buffer.from(payloadString).toString('base64');

  // Generate checksum
  const checksum = generatePhonePeChecksum(base64Payload, config.saltKey, config.saltIndex);

  // Make API request
  const response = await fetch(apiEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-VERIFY': `${checksum}###${config.saltIndex}`,
    },
    body: JSON.stringify({
      request: base64Payload,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(`PhonePe API error: ${response.status} - ${JSON.stringify(error)}`);
  }

  const result = await response.json();
  return result;
}

/**
 * Check PhonePe payment status
 */
export async function checkPhonePePaymentStatus(
  merchantTransactionId: string,
  restaurantId?: string
) {
  const config = await getPhonePeConfig(restaurantId);

  if (!config) {
    throw new Error('PhonePe configuration not found');
  }

  const baseUrl = process.env.PHONEPE_API_URL || 'https://api-preprod.phonepe.com/apis/pg-sandbox';
  const apiEndpoint = `${baseUrl}/pg/v1/status/${config.merchantId}/${merchantTransactionId}`;

  // Generate checksum for status check
  const checksumString = `/pg/v1/status/${config.merchantId}/${merchantTransactionId}${config.saltKey}`;
  const checksum = crypto
    .createHash('sha256')
    .update(checksumString)
    .digest('hex');

  const response = await fetch(apiEndpoint, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'X-VERIFY': `${checksum}###${config.saltIndex}`,
      'X-MERCHANT-ID': config.merchantId,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(`PhonePe API error: ${response.status} - ${JSON.stringify(error)}`);
  }

  const result = await response.json();
  
  // Verify checksum
  if (!verifyPhonePeChecksum(result, config.saltKey, config.saltIndex)) {
    throw new Error('Invalid PhonePe response checksum');
  }

  return result;
}

