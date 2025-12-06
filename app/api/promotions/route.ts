import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createPromoSchema = z.object({
  code: z.string().optional(),
  name: z.string().min(1),
  description: z.string().optional(),
  type: z.enum([
    "OCCASION",
    "SEASONAL",
    "LOYALTY",
    "REFERRAL",
    "FIRST_ORDER",
    "BULK",
    "TIME_BASED",
    "CUSTOM",
  ]),
  discountType: z.enum(["PERCENTAGE", "FIXED", "FREE_ITEM", "BOGO"]),
  discountValue: z.number().positive(),
  minOrderAmount: z.number().positive().optional(),
  maxDiscount: z.number().positive().optional(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  usageLimit: z.number().int().positive().optional(),
  perUserLimit: z.number().int().positive().optional(),
  occasionType: z
    .enum([
      "BIRTHDAY",
      "ANNIVERSARY",
      "HOLIDAY",
      "FESTIVAL",
      "SEASONAL",
      "CUSTOMER_MILESTONE",
    ])
    .optional(),
  restaurantId: z.string().optional(),
});

// GET /api/promotions - List promotions (Admin only)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const restaurantId = searchParams.get("restaurantId");
    const isActive = searchParams.get("isActive");

    const where: any = {};
    if (restaurantId) where.restaurantId = restaurantId;
    if (isActive !== null) where.isActive = isActive === "true";

    const promotions = await prisma.promotion.findMany({
      where,
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            redemptions: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ promotions });
  } catch (error) {
    console.error("Error fetching promotions:", error);
    return NextResponse.json(
      { error: "Failed to fetch promotions" },
      { status: 500 }
    );
  }
}

// POST /api/promotions - Create promotion (Admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const data = createPromoSchema.parse(body);

    const promotion = await prisma.promotion.create({
      data: {
        code: data.code,
        name: data.name,
        description: data.description,
        type: data.type,
        discountType: data.discountType,
        discountValue: data.discountValue,
        minOrderAmount: data.minOrderAmount,
        maxDiscount: data.maxDiscount,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        usageLimit: data.usageLimit,
        perUserLimit: data.perUserLimit,
        occasionType: data.occasionType || null,
        restaurantId: data.restaurantId || null,
      },
    });

    return NextResponse.json({ promotion }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error creating promotion:", error);
    return NextResponse.json(
      { error: "Failed to create promotion" },
      { status: 500 }
    );
  }
}

