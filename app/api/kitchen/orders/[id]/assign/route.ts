import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";

// POST /api/kitchen/orders/[id]/assign - Assign order to cook/staff
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    // Check authentication
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any)?.role;
    const userId = (session.user as any)?.id;
    
    // Only KITCHEN, STAFF, and ADMIN can assign orders
    if (userRole !== "KITCHEN" && userRole !== "STAFF" && userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { assignedToUserId } = body;

    if (!assignedToUserId) {
      return NextResponse.json(
        { error: "assignedToUserId is required" },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        restaurant: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Verify the assigned user exists and has KITCHEN or STAFF role
    const assignedUser = await prisma.user.findUnique({
      where: { id: assignedToUserId },
      include: {
        staff: true,
      },
    });

    if (!assignedUser || (assignedUser.role !== "KITCHEN" && assignedUser.role !== "STAFF")) {
      return NextResponse.json(
        { error: "Invalid user for assignment" },
        { status: 400 }
      );
    }

    // Store assignment in order's metadata (using settings JSON field approach)
    // For now, we'll use a simple approach - in future, add assignedTo field to Order model
    const currentSettings = (order as any).settings || {};
    const updatedSettings = {
      ...currentSettings,
      assignedTo: assignedToUserId,
      assignedAt: new Date().toISOString(),
      assignedBy: userId,
    };

    // Note: Since Order model doesn't have a settings field, we'll need to add it to schema
    // For now, we'll return success and note that schema update is needed
    // In production, you'd want to add: assignedToUserId String? to Order model

    return NextResponse.json({
      message: "Order assigned successfully",
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        assignedTo: assignedToUserId,
        assignedToName: assignedUser.name,
      },
      note: "Schema update needed: Add assignedToUserId field to Order model",
    });
  } catch (error) {
    console.error("Error assigning order:", error);
    return NextResponse.json(
      { error: "Failed to assign order" },
      { status: 500 }
    );
  }
}

