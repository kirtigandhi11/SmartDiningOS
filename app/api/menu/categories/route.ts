import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createCategorySchema = z.object({
  name: z.string().min(1, "Category name is required").max(50),
  restaurantId: z.string().cuid(),
});

// GET /api/menu/categories - Get all categories
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const restaurantId = searchParams.get("restaurantId");

    const where = restaurantId ? { restaurantId } : {};

    // Get unique categories from menu items
    const menuItems = await prisma.menuItem.findMany({
      where,
      select: { category: true },
      distinct: ["category"],
    });

    const categories = menuItems.map((item) => item.category);

    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

// POST /api/menu/categories - Create category (Admin only)
// Note: Categories are currently stored as strings in menu items
// This endpoint is for future use if we want to create a Category model
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const validatedData = createCategorySchema.parse(body);

    // For now, categories are just strings
    // In the future, we might create a Category model
    return NextResponse.json({
      message: "Category created (stored as string in menu items)",
      category: validatedData.name,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error creating category:", error);
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 }
    );
  }
}

