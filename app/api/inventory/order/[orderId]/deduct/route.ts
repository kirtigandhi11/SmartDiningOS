import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { inventoryService } from "@/lib/services/inventory/inventory.service";

/**
 * POST /api/inventory/order/[orderId]/deduct
 * Deduct inventory for an order
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { orderId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as any;
    if (user.role !== "ADMIN" && user.role !== "STAFF" && user.role !== "KITCHEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Check if order can be fulfilled
    const fulfillmentCheck = await inventoryService.canFulfillOrder(params.orderId);
    
    if (!fulfillmentCheck.canFulfill) {
      return NextResponse.json(
        {
          error: "Insufficient inventory",
          missingItems: fulfillmentCheck.missingItems,
        },
        { status: 400 }
      );
    }

    // Deduct inventory
    const results = await inventoryService.deductInventoryForOrder(params.orderId);

    return NextResponse.json({
      success: true,
      deducted: results.length,
    });
  } catch (error: any) {
    console.error("Error deducting inventory:", error);
    return NextResponse.json(
      { error: error.message || "Failed to deduct inventory" },
      { status: 500 }
    );
  }
}

