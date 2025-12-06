import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { inventoryService } from "@/lib/services/inventory/inventory.service";
import { adjustInventorySchema } from "@/lib/validations/inventory";

/**
 * POST /api/inventory/[id]/adjust
 * Adjust inventory quantity
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as any;
    if (user.role !== "ADMIN" && user.role !== "STAFF") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const validatedData = adjustInventorySchema.parse(body);

    const inventory = await inventoryService.adjustInventory(
      params.id,
      validatedData,
      user.id
    );

    return NextResponse.json(inventory);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Error adjusting inventory:", error);
    return NextResponse.json(
      { error: error.message || "Failed to adjust inventory" },
      { status: 500 }
    );
  }
}

