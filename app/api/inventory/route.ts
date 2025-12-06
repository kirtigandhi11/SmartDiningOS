import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { inventoryService } from "@/lib/services/inventory/inventory.service";
import { createInventorySchema } from "@/lib/validations/inventory";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/inventory
 * Get all inventory items for a restaurant
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as any;
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");
    const includeLowStock = req.nextUrl.searchParams.get("lowStock") === "true";

    // Get user's restaurant
    let userRestaurantId = restaurantId;
    if (!userRestaurantId) {
      if (user.role === "ADMIN") {
        // Admin can access first restaurant (for now)
        const firstRestaurant = await prisma.restaurant.findFirst();
        userRestaurantId = firstRestaurant?.id || null;
      } else if (user.role === "STAFF") {
        const staff = await prisma.staff.findUnique({
          where: { userId: user.id },
        });
        userRestaurantId = staff?.restaurantId || null;
      }
    }

    if (!userRestaurantId) {
      return NextResponse.json(
        { error: "Restaurant ID is required" },
        { status: 400 }
      );
    }

    const inventory = await inventoryService.getInventory(
      userRestaurantId,
      includeLowStock
    );

    return NextResponse.json(inventory);
  } catch (error: any) {
    console.error("Error fetching inventory:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch inventory" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/inventory
 * Create new inventory item
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as any;
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const validatedData = createInventorySchema.parse(body);

    const inventory = await inventoryService.createInventory(validatedData);

    return NextResponse.json(inventory, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Error creating inventory:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create inventory item" },
      { status: 500 }
    );
  }
}

