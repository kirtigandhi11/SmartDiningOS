import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { applyPromotions } from "@/core/services/promo-engine.service";
import { z } from "zod";

const applyPromoSchema = z.object({
  orderAmount: z.number().positive(),
  restaurantId: z.string().optional(),
  promoCode: z.string().optional(),
  tableId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const body = await req.json();
    const { orderAmount, restaurantId, promoCode, tableId } =
      applyPromoSchema.parse(body);

    const userId = session?.user ? (session.user as any).id : undefined;

    const result = await applyPromotions({
      orderAmount,
      userId,
      restaurantId,
      promoCode,
      tableId,
    });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error applying promotion:", error);
    return NextResponse.json(
      { error: "Failed to apply promotion" },
      { status: 500 }
    );
  }
}

