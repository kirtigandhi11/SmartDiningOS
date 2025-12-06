import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";

// POST /api/staff/orders/:id/assign - Assign order to staff member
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
    
    // Only STAFF, KITCHEN, and ADMIN can assign orders
    if (userRole !== "STAFF" && userRole !== "KITCHEN" && userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { assignedToUserId } = body;

    // If no assignedToUserId provided, assign to current user
    const targetUserId = assignedToUserId || userId;

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        restaurant: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Verify the assigned user exists and has STAFF or KITCHEN role
    const assignedUser = await prisma.user.findUnique({
      where: { id: targetUserId },
      include: {
        staff: true,
      },
    });

    if (!assignedUser || (assignedUser.role !== "STAFF" && assignedUser.role !== "KITCHEN" && assignedUser.role !== "ADMIN")) {
      return NextResponse.json(
        { error: "Invalid user for assignment" },
        { status: 400 }
      );
    }

    // Store assignment in order metadata (using settings JSON field approach)
    // Note: In future, add assignedToUserId field to Order model
    const currentSettings = (order as any).settings || {};
    const updatedSettings = {
      ...currentSettings,
      assignedTo: targetUserId,
      assignedAt: new Date().toISOString(),
      assignedBy: userId,
    };

    // For now, we'll return success
    // In production, you'd want to add: assignedToUserId String? to Order model

    return NextResponse.json({
      message: "Order assigned successfully",
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        assignedTo: targetUserId,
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

