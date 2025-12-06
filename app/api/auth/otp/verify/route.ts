import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyOTP } from "@/core/services/otp.service";
import { signIn } from "next-auth/react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";

const verifyOTPSchema = z.object({
  phoneNumber: z.string().min(10, "Phone number must be at least 10 digits"),
  otp: z.string().length(6, "OTP must be 6 digits"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { phoneNumber, otp } = verifyOTPSchema.parse(body);

    const result = await verifyOTP(phoneNumber, otp);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to verify OTP" },
        { status: 400 }
      );
    }

    // Create a session token for the user
    // In a real implementation, you might want to use NextAuth's signIn
    // For now, we'll return the userId and let the client handle session creation

    return NextResponse.json({
      success: true,
      message: "OTP verified successfully",
      userId: result.userId,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error verifying OTP:", error);
    return NextResponse.json(
      { error: "Failed to verify OTP" },
      { status: 500 }
    );
  }
}

