import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAndSendOTP, OtpDeliveryMethod } from "@/core/services/otp.service";

const voiceOTPSchema = z.object({
  phoneNumber: z.string().min(10, "Phone number must be at least 10 digits"),
});

/**
 * Fallback endpoint for voice OTP when WhatsApp fails
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { phoneNumber } = voiceOTPSchema.parse(body);

    const result = await createAndSendOTP(
      phoneNumber,
      OtpDeliveryMethod.VOICE
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to send voice OTP" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Voice OTP call initiated",
      otpId: result.otpId,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error sending voice OTP:", error);
    return NextResponse.json(
      { error: "Failed to send voice OTP" },
      { status: 500 }
    );
  }
}

