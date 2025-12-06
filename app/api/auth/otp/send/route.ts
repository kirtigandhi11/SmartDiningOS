import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAndSendOTP, OtpDeliveryMethod } from "@/core/services/otp.service";

const sendOTPSchema = z.object({
  phoneNumber: z.string().min(10, "Phone number must be at least 10 digits"),
  deliveryMethod: z
    .enum(["WHATSAPP", "SMS", "VOICE"])
    .default("WHATSAPP")
    .optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { phoneNumber, deliveryMethod } = sendOTPSchema.parse(body);

    const result = await createAndSendOTP(
      phoneNumber,
      (deliveryMethod as OtpDeliveryMethod) || OtpDeliveryMethod.WHATSAPP
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to send OTP" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "OTP sent successfully",
      otpId: result.otpId,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error sending OTP:", error);
    return NextResponse.json(
      { error: "Failed to send OTP" },
      { status: 500 }
    );
  }
}

