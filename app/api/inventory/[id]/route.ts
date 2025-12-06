import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { inventoryService } from "@/lib/services/inventory/inventory.service";
import { updateInventorySchema } from "@/lib/validations/inventory";

/**
 * GET /api/inventory/[id]
 * Get single inventory item
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const inventory = await inventoryService.getInventoryItem(params.id);

    if (!inventory) {
      return NextResponse.json(
        { error: "Inventory item not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(inventory);
  } catch (error: any) {
    console.error("Error fetching inventory item:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch inventory item" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/inventory/[id]
 * Update inventory item
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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
    const validatedData = updateInventorySchema.parse({
      ...body,
      id: params.id,
    });

    const inventory = await inventoryService.updateInventory(
      params.id,
      validatedData
    );

    return NextResponse.json(inventory);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Error updating inventory:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update inventory item" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/inventory/[id]
 * Delete inventory item
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as any;
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await inventoryService.deleteInventory(params.id);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting inventory:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete inventory item" },
      { status: 500 }
    );
  }
}

