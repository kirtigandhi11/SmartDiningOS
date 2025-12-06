import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";

// PUT /api/staff/tables/:id/status - Update table status
export async function PUT(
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
    
    // Only STAFF, KITCHEN, and ADMIN can update table status
    if (userRole !== "STAFF" && userRole !== "KITCHEN" && userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { status } = body;

    // Validate status
    const validStatuses = ["available", "occupied", "reserved", "cleaning"];
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: `Status must be one of: ${validStatuses.join(", ")}` },
        { status: 400 }
      );
    }

    const table = await prisma.table.findUnique({
      where: { id: params.id },
      include: {
        restaurant: true,
      },
    });

    if (!table) {
      return NextResponse.json({ error: "Table not found" }, { status: 404 });
    }

    const updatedTable = await prisma.table.update({
      where: { id: params.id },
      data: { status },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
          },
        },
        orders: {
          where: {
            status: {
              notIn: ["COMPLETED", "CANCELLED"],
            },
          },
          take: 1,
        },
      },
    });

    // Emit Socket.io event for table status update (if Socket.io is available)
    try {
      const { getIO } = await import("@/lib/socket/server");
      const io = getIO();
      if (io) {
        io.to(`staff-${table.restaurantId}`).emit("table-status-updated", {
          tableId: updatedTable.id,
          status: updatedTable.status,
        });
      }
    } catch (error) {
      // Socket.io may not be initialized, that's okay
      console.log("Socket.io not available, skipping table status update");
    }

    return NextResponse.json({ table: updatedTable });
  } catch (error) {
    console.error("Error updating table status:", error);
    return NextResponse.json(
      { error: "Failed to update table status" },
      { status: 500 }
    );
  }
}

