/**
 * Google Pay API Service
 * Handles Google Pay integration for web payments
 */

export interface GooglePayPaymentData {
  paymentMethodData: {
    type: string;
    description: string;
    info: {
      cardNetwork: string;
      cardDetails: string;
      billingAddress?: any;
    };
    tokenizationData: {
      type: string;
      token: string;
    };
  };
  email?: string;
  shippingAddress?: any;
  shippingOptionData?: any;
}

export interface GooglePayConfig {
  merchantId: string; // Google Pay Merchant ID
  merchantName: string;
  environment: "TEST" | "PRODUCTION";
  paymentGateway?: {
    gateway: string; // "stripe" | "razorpay" | "cybersource" | "authorizenet"
    gatewayMerchantId: string;
  };
}

/**
 * Check if Google Pay is available
 */
export function isGooglePayAvailable(): boolean {
  if (typeof window === "undefined") return false;
  
  return (
    "PaymentRequest" in window &&
    "google" in window &&
    (window as any).google?.payments?.api?.PaymentsClient !== undefined
  );
}

/**
 * Initialize Google Pay API
 */
export function initializeGooglePay(config: GooglePayConfig): any {
  if (typeof window === "undefined" || !(window as any).google?.payments) {
    throw new Error("Google Pay API not loaded");
  }

  const paymentsClient = new (window as any).google.payments.api.PaymentsClient({
    environment: config.environment,
  });

  return paymentsClient;
}

/**
 * Create Google Pay payment request
 */
export function createGooglePayPaymentRequest(
  amount: number,
  currency: string,
  merchantInfo: {
    merchantId: string;
    merchantName: string;
  },
  paymentGateway?: {
    gateway: string;
    gatewayMerchantId: string;
  }
): any {
  const baseRequest: any = {
    apiVersion: 2,
    apiVersionMinor: 0,
    allowedPaymentMethods: [
      {
        type: "CARD",
        parameters: {
          allowedAuthMethods: ["PAN_ONLY", "CRYPTOGRAM_3DS"],
          allowedCardNetworks: [
            "AMEX",
            "DISCOVER",
            "JCB",
            "MASTERCARD",
            "VISA",
          ],
        },
        tokenizationSpecification: paymentGateway
          ? {
              type: "PAYMENT_GATEWAY",
              parameters: {
                gateway: paymentGateway.gateway,
                gatewayMerchantId: paymentGateway.gatewayMerchantId,
              },
            }
          : {
              type: "DIRECT",
              parameters: {
                protocolVersion: "ECv2",
                publicKey: process.env.NEXT_PUBLIC_GOOGLE_PAY_PUBLIC_KEY || "",
              },
            },
      },
    ],
    merchantInfo: {
      merchantId: merchantInfo.merchantId,
      merchantName: merchantInfo.merchantName,
    },
    transactionInfo: {
      totalPriceStatus: "FINAL",
      totalPrice: amount.toFixed(2),
      currencyCode: currency,
    },
  };

  return baseRequest;
}

/**
 * Load Google Pay script
 */
export function loadGooglePayScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("Window object not available"));
      return;
    }

    // Check if already loaded
    if ((window as any).google?.payments?.api?.PaymentsClient) {
      resolve();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://pay.google.com/gp/p/js/pay.js";
    script.async = true;
    script.onload = () => {
      // Wait for Google Pay API to be ready
      const checkInterval = setInterval(() => {
        if ((window as any).google?.payments?.api?.PaymentsClient) {
          clearInterval(checkInterval);
          resolve();
        }
      }, 100);

      // Timeout after 5 seconds
      setTimeout(() => {
        clearInterval(checkInterval);
        reject(new Error("Google Pay API failed to load"));
      }, 5000);
    };
    script.onerror = () => {
      reject(new Error("Failed to load Google Pay script"));
    };
    document.head.appendChild(script);
  });
}

/**
 * Check if Google Pay is ready to pay
 */
export async function isReadyToPay(
  paymentsClient: any,
  paymentRequest: any
): Promise<boolean> {
  try {
    const response = await paymentsClient.isReadyToPay(paymentRequest);
    return response.result;
  } catch (error) {
    console.error("Google Pay ready check error:", error);
    return false;
  }
}

/**
 * Process Google Pay payment
 */
export async function processGooglePayPayment(
  paymentsClient: any,
  paymentRequest: any
): Promise<GooglePayPaymentData> {
  try {
    const paymentData = await paymentsClient.loadPaymentData(paymentRequest);
    return paymentData as GooglePayPaymentData;
  } catch (error: any) {
    if (error.statusCode === "CANCELED") {
      throw new Error("Payment canceled by user");
    }
    throw new Error(`Google Pay payment failed: ${error.message}`);
  }
}

/**
 * Extract payment token from Google Pay response
 */
export function extractPaymentToken(paymentData: GooglePayPaymentData): string {
  return paymentData.paymentMethodData.tokenizationData.token;
}

/**
 * Extract card details from Google Pay response
 */
export function extractCardDetails(paymentData: GooglePayPaymentData): {
  cardNetwork: string;
  lastFourDigits: string;
} {
  const info = paymentData.paymentMethodData.info;
  return {
    cardNetwork: info.cardNetwork,
    lastFourDigits: info.cardDetails || "",
  };
}

