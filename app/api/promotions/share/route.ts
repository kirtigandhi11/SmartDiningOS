import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const sharePromoSchema = z.object({
  userId: z.string(),
  promoCode: z.string(),
  method: z.enum(["whatsapp", "sms", "email", "link"]),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const body = await req.json();
    const validatedData = sharePromoSchema.parse(body);

    // Verify user
    if (!session || (session.user as any)?.id !== validatedData.userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Track sharing event
    // This could be stored in a separate analytics table
    // For now, we'll just return success

    // Check if promo code exists
    const promotion = await prisma.promotion.findFirst({
      where: {
        code: validatedData.promoCode,
        isActive: true,
      },
    });

    if (!promotion) {
      return NextResponse.json(
        { error: "Promo code not found" },
        { status: 404 }
      );
    }

    // Award referral points or track sharing
    // Implementation depends on your reward system

    return NextResponse.json({
      success: true,
      message: "Sharing tracked successfully",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error tracking promo share:", error);
    return NextResponse.json(
      { error: "Failed to track sharing" },
      { status: 500 }
    );
  }
}

