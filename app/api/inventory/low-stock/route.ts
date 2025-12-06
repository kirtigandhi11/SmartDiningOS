import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { inventoryService } from "@/lib/services/inventory/inventory.service";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/inventory/low-stock
 * Get low stock items for a restaurant
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as any;
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");
    const threshold = req.nextUrl.searchParams.get("threshold")
      ? parseFloat(req.nextUrl.searchParams.get("threshold")!)
      : undefined;

    // Get user's restaurant
    let userRestaurantId: string | null = restaurantId || null;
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

    const lowStockItems = await inventoryService.getLowStockItems(
      userRestaurantId,
      threshold
    );

    return NextResponse.json(lowStockItems);
  } catch (error: any) {
    console.error("Error fetching low stock items:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch low stock items" },
      { status: 500 }
    );
  }
}

