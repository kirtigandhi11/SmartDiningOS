import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const preferencesSchema = z.object({
  favoriteItems: z.array(z.string()).optional(),
  dietaryRestrictions: z.array(z.string()).optional(),
  favoriteCategories: z.array(z.string()).optional(),
  priceRange: z
    .object({
      min: z.number().optional(),
      max: z.number().optional(),
    })
    .optional(),
  allergies: z.array(z.string()).optional(),
  spiceLevel: z.enum(["MILD", "MEDIUM", "SPICY"]).optional(),
});

// GET /api/customers/preferences - Get user preferences
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;

    // Find customer
    const customer = await prisma.customer.findUnique({
      where: { userId },
      include: { preferences: true },
    });

    if (!customer) {
      return NextResponse.json({ preferences: null });
    }

    return NextResponse.json({ preferences: customer.preferences });
  } catch (error) {
    console.error("Error fetching preferences:", error);
    return NextResponse.json(
      { error: "Failed to fetch preferences" },
      { status: 500 }
    );
  }
}

// PUT /api/customers/preferences - Update user preferences
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const body = await request.json();
    const preferencesData = preferencesSchema.parse(body);

    // Find or create customer
    let customer = await prisma.customer.findUnique({
      where: { userId },
    });

    if (!customer) {
      // Create customer if doesn't exist
      customer = await prisma.customer.create({
        data: {
          userId,
        },
      });
    }

    // Update or create preferences
    const preferences = await prisma.customerPreferences.upsert({
      where: { customerId: customer.id },
      update: {
        favoriteItems: preferencesData.favoriteItems
          ? JSON.parse(JSON.stringify(preferencesData.favoriteItems))
          : undefined,
        dietaryRestrictions: preferencesData.dietaryRestrictions
          ? JSON.parse(JSON.stringify(preferencesData.dietaryRestrictions))
          : undefined,
        favoriteCategories: preferencesData.favoriteCategories
          ? JSON.parse(JSON.stringify(preferencesData.favoriteCategories))
          : undefined,
        priceRange: preferencesData.priceRange
          ? JSON.parse(JSON.stringify(preferencesData.priceRange))
          : undefined,
        allergies: preferencesData.allergies
          ? JSON.parse(JSON.stringify(preferencesData.allergies))
          : undefined,
        spiceLevel: preferencesData.spiceLevel,
      },
      create: {
        customerId: customer.id,
        favoriteItems: preferencesData.favoriteItems
          ? JSON.parse(JSON.stringify(preferencesData.favoriteItems))
          : null,
        dietaryRestrictions: preferencesData.dietaryRestrictions
          ? JSON.parse(JSON.stringify(preferencesData.dietaryRestrictions))
          : null,
        favoriteCategories: preferencesData.favoriteCategories
          ? JSON.parse(JSON.stringify(preferencesData.favoriteCategories))
          : null,
        priceRange: preferencesData.priceRange
          ? JSON.parse(JSON.stringify(preferencesData.priceRange))
          : null,
        allergies: preferencesData.allergies
          ? JSON.parse(JSON.stringify(preferencesData.allergies))
          : null,
        spiceLevel: preferencesData.spiceLevel || null,
      },
    });

    return NextResponse.json({ preferences });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error updating preferences:", error);
    return NextResponse.json(
      { error: "Failed to update preferences" },
      { status: 500 }
    );
  }
}

