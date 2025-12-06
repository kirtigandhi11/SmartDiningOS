/**
 * TextBee.dev SMS Service
 * Uses your Android phone as SMS gateway
 * Free tier: 50 SMS/day, 300 SMS/month
 * Website: https://textbee.dev
 */

const TEXTBEE_API_URL = process.env.TEXTBEE_API_URL || "https://api.textbee.dev/api/v1";
const TEXTBEE_API_KEY = process.env.TEXTBEE_API_KEY;
const TEXTBEE_DEVICE_ID = process.env.TEXTBEE_DEVICE_ID;

/**
 * Send SMS via TextBee.dev
 * @param phoneNumber Recipient phone number (E.164 format)
 * @param message Message text
 * @returns Success status
 */
export async function sendSMSViaTextBee(
  phoneNumber: string,
  message: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!TEXTBEE_API_KEY || !TEXTBEE_DEVICE_ID) {
      return {
        success: false,
        error: "TextBee API key or Device ID not configured",
      };
    }

    // Format phone number (ensure it starts with +)
    const formattedPhone = phoneNumber.startsWith("+") 
      ? phoneNumber 
      : `+${phoneNumber}`;

    // Send SMS via TextBee API
    const response = await fetch(
      `${TEXTBEE_API_URL}/gateway/devices/${TEXTBEE_DEVICE_ID}/send-sms`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": TEXTBEE_API_KEY,
        },
        body: JSON.stringify({
          recipients: [formattedPhone],
          message: message,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `TextBee API error: ${response.statusText}`
      );
    }

    const result = await response.json();
    console.log(`✅ SMS sent via TextBee to ${formattedPhone}`);
    return { success: true };
  } catch (error: any) {
    console.error("TextBee SMS error:", error);
    return {
      success: false,
      error: error.message || "Failed to send SMS via TextBee",
    };
  }
}

/**
 * Send OTP via TextBee
 * @param phoneNumber Recipient phone number
 * @param otp OTP code
 * @returns Success status
 */
export async function sendOTPViaTextBee(
  phoneNumber: string,
  otp: string
): Promise<boolean> {
  const message = `Your SmartDiningOS verification code is: ${otp}. This code expires in 10 minutes.`;
  const result = await sendSMSViaTextBee(phoneNumber, message);
  return result.success;
}

/**
 * Check if TextBee is configured
 */
export function isTextBeeConfigured(): boolean {
  return !!(TEXTBEE_API_KEY && TEXTBEE_DEVICE_ID);
}

