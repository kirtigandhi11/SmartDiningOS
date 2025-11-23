import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";

// GET /api/categories - Get all categories with optional restaurant filter
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const restaurantId = searchParams.get("restaurantId");

    const where: any = {};
    if (restaurantId) {
      where.restaurantId = restaurantId;
    }

    const categories = await prisma.menuItem.findMany({
      where,
      select: {
        category: true,
      },
      distinct: ["category"],
      orderBy: {
        category: "asc",
      },
    });

    const categoryList = categories.map((c) => c.category);

    return NextResponse.json({ categories: categoryList });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

// POST /api/categories - Create a new category (Admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, restaurantId } = body;

    if (!name || !restaurantId) {
      return NextResponse.json(
        { error: "Name and restaurantId are required" },
        { status: 400 }
      );
    }

    // Categories are stored as strings in MenuItem.category
    // This endpoint is mainly for validation/management purposes
    // Actual category creation happens when creating menu items

    return NextResponse.json({
      message: "Category will be created when a menu item uses it",
      category: name,
    });
  } catch (error) {
    console.error("Error creating category:", error);
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 }
    );
  }
}

