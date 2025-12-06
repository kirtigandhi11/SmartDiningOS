import { prisma } from "@/lib/prisma";
import { OtpDeliveryMethod } from "@prisma/client";
import { sendOTPViaTextBee, isTextBeeConfigured } from "./textbee.service";
import twilio from "twilio";

// Re-export OtpDeliveryMethod for convenience
export { OtpDeliveryMethod };

/**
 * Generate a random 6-digit OTP
 */
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Send OTP via WhatsApp Business API
 * Supports: Twilio WhatsApp, Generic WhatsApp API, Mock mode
 */
export async function sendOTPViaWhatsApp(
  phoneNumber: string,
  otp: string
): Promise<boolean> {
  try {
    // Development mock mode - log OTP to console
    if (process.env.NODE_ENV === "development" && process.env.MOCK_SMS === "true") {
      console.log(`\n📱 [MOCK] WhatsApp OTP to ${phoneNumber}: ${otp}\n`);
      return true;
    }

    // Try Twilio WhatsApp first (free sandbox available)
    const twilioAccountSid = process.env.TWILIO_ACCOUNT_SID;
    const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

    if (twilioAccountSid && twilioAuthToken && twilioPhoneNumber) {
      try {
        const twilioClient = twilio(twilioAccountSid, twilioAuthToken);
        
        // Format phone number (ensure it starts with +)
        const formattedPhone = phoneNumber.startsWith("+") 
          ? phoneNumber 
          : `+${phoneNumber}`;

        // Send via Twilio WhatsApp
        await twilioClient.messages.create({
          from: `whatsapp:${twilioPhoneNumber}`,
          to: `whatsapp:${formattedPhone}`,
          body: `Your SmartDiningOS verification code is: ${otp}. This code expires in 10 minutes.`,
        });

        console.log(`✅ WhatsApp OTP sent via Twilio to ${formattedPhone}`);
        return true;
      } catch (twilioError: any) {
        console.warn("Twilio WhatsApp failed, trying fallback:", twilioError.message);
        // Fall through to generic WhatsApp API or mock
      }
    }

    // Try generic WhatsApp Business API
    const whatsappApiUrl = process.env.WHATSAPP_API_URL;
    const whatsappApiKey = process.env.WHATSAPP_API_KEY;
    
    if (whatsappApiUrl && whatsappApiKey) {
      const response = await fetch(whatsappApiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${whatsappApiKey}`,
        },
        body: JSON.stringify({
          to: phoneNumber,
          type: "template",
          template: {
            name: "otp_verification",
            language: {
              code: "en",
            },
            components: [
              {
                type: "body",
                parameters: [
                  {
                    type: "text",
                    text: otp,
                  },
                ],
              },
            ],
          },
        }),
      });

      if (response.ok) {
        console.log(`✅ WhatsApp OTP sent via generic API to ${phoneNumber}`);
        return true;
      }
    }

    // Fallback to mock in development
    if (process.env.NODE_ENV === "development") {
      console.warn("⚠️ WhatsApp API credentials not configured, using mock");
      console.log(`📱 [MOCK] WhatsApp OTP to ${phoneNumber}: ${otp}`);
      return true;
    }

    // Production: fail if no service configured
    throw new Error("No WhatsApp service configured");
  } catch (error) {
    console.error("Error sending WhatsApp OTP:", error);
    return false;
  }
}

/**
 * Send OTP via Twilio Voice Call
 */
export async function sendOTPViaVoiceCall(
  phoneNumber: string,
  otp: string
): Promise<boolean> {
  try {
    const twilioAccountSid = process.env.TWILIO_ACCOUNT_SID;
    const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

    if (!twilioAccountSid || !twilioAuthToken || !twilioPhoneNumber) {
      console.warn("Twilio credentials not configured, using mock");
      // Mock: In development, log the OTP
      console.log(`[MOCK] Voice OTP to ${phoneNumber}: ${otp}`);
      return true;
    }

    // Convert OTP to speech-friendly format (e.g., "1 2 3 4 5 6")
    const otpSpeech = otp.split("").join(" ");

    // Twilio Voice API integration
    const twilioClient = twilio(twilioAccountSid, twilioAuthToken);

    await twilioClient.calls.create({
      to: phoneNumber,
      from: twilioPhoneNumber,
      twiml: `<Response>
        <Say voice="alice" language="en-US">
          Your verification code is ${otpSpeech}. I repeat, your verification code is ${otpSpeech}.
        </Say>
      </Response>`,
    });

    return true;
  } catch (error) {
    console.error("Error sending voice OTP:", error);
    return false;
  }
}

/**
 * Create and send OTP
 */
export async function createAndSendOTP(
  phoneNumber: string,
  deliveryMethod: OtpDeliveryMethod = OtpDeliveryMethod.WHATSAPP
): Promise<{ success: boolean; otpId: string; error?: string }> {
  try {
    // Validate phone number format
    const cleanedPhone = phoneNumber.replace(/\D/g, "");
    if (cleanedPhone.length < 10) {
      return {
        success: false,
        otpId: "",
        error: "Invalid phone number format",
      };
    }

    // Generate OTP
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Invalidate any existing unverified OTPs for this phone number
    await prisma.otpVerification.updateMany({
      where: {
        phoneNumber: cleanedPhone,
        verified: false,
        expiresAt: {
          gt: new Date(),
        },
      },
      data: {
        verified: true, // Mark as "used" by invalidating
      },
    });

    // Create OTP record
    const otpRecord = await prisma.otpVerification.create({
      data: {
        phoneNumber: cleanedPhone,
        otp,
        expiresAt,
        deliveryMethod,
        whatsappSent: false,
        voiceCallSent: false,
      },
    });

    // Send OTP based on delivery method
    let sent = false;
    if (deliveryMethod === OtpDeliveryMethod.WHATSAPP) {
      // Try TextBee first (free SMS via Android)
      if (isTextBeeConfigured()) {
        sent = await sendOTPViaTextBee(cleanedPhone, otp);
        if (sent) {
          await prisma.otpVerification.update({
            where: { id: otpRecord.id },
            data: { whatsappSent: true }, // Using SMS field for TextBee
          });
        }
      }
      
      // Fallback to WhatsApp if TextBee fails or not configured
      if (!sent) {
        sent = await sendOTPViaWhatsApp(cleanedPhone, otp);
        if (sent) {
          await prisma.otpVerification.update({
            where: { id: otpRecord.id },
            data: { whatsappSent: true },
          });
        }
      }
    } else if (deliveryMethod === OtpDeliveryMethod.VOICE) {
      sent = await sendOTPViaVoiceCall(cleanedPhone, otp);
      if (sent) {
        await prisma.otpVerification.update({
          where: { id: otpRecord.id },
          data: { voiceCallSent: true },
        });
      }
    } else if (deliveryMethod === OtpDeliveryMethod.SMS) {
      // SMS delivery method
      if (isTextBeeConfigured()) {
        sent = await sendOTPViaTextBee(cleanedPhone, otp);
      }
      // Fallback to WhatsApp if TextBee not configured
      if (!sent) {
        sent = await sendOTPViaWhatsApp(cleanedPhone, otp);
      }
      if (sent) {
        await prisma.otpVerification.update({
          where: { id: otpRecord.id },
          data: { whatsappSent: true }, // Using SMS field
        });
      }
    }

    if (!sent) {
      return {
        success: false,
        otpId: otpRecord.id,
        error: "Failed to send OTP. Please try again.",
      };
    }

    return {
      success: true,
      otpId: otpRecord.id,
    };
  } catch (error) {
    console.error("Error creating OTP:", error);
    return {
      success: false,
      otpId: "",
      error: error instanceof Error ? error.message : "Failed to create OTP",
    };
  }
}

/**
 * Verify OTP
 */
export async function verifyOTP(
  phoneNumber: string,
  otp: string
): Promise<{ success: boolean; userId?: string; error?: string }> {
  try {
    const cleanedPhone = phoneNumber.replace(/\D/g, "");

    // Find the most recent unverified OTP for this phone number
    const otpRecord = await prisma.otpVerification.findFirst({
      where: {
        phoneNumber: cleanedPhone,
        verified: false,
        expiresAt: {
          gt: new Date(),
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!otpRecord) {
      return {
        success: false,
        error: "OTP not found or expired. Please request a new OTP.",
      };
    }

    // Check attempts
    if (otpRecord.attempts >= 5) {
      return {
        success: false,
        error: "Too many failed attempts. Please request a new OTP.",
      };
    }

    // Verify OTP
    if (otpRecord.otp !== otp) {
      await prisma.otpVerification.update({
        where: { id: otpRecord.id },
        data: { attempts: { increment: 1 } },
      });

      return {
        success: false,
        error: "Invalid OTP. Please try again.",
      };
    }

    // Mark OTP as verified
    await prisma.otpVerification.update({
      where: { id: otpRecord.id },
      data: { verified: true },
    });

    // Find or create user
    let user = await prisma.user.findUnique({
      where: { phoneNumber: cleanedPhone },
    });

    if (!user) {
      // Create new user with phone number
      user = await prisma.user.create({
        data: {
          phoneNumber: cleanedPhone,
          role: "CUSTOMER",
          phoneVerified: true,
        },
      });

      // Create customer profile
      await prisma.customer.create({
        data: {
          userId: user.id,
        },
      });
    } else {
      // Update phone verification status
      await prisma.user.update({
        where: { id: user.id },
        data: { phoneVerified: true },
      });
    }

    return {
      success: true,
      userId: user.id,
    };
  } catch (error) {
    console.error("Error verifying OTP:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to verify OTP",
    };
  }
}

