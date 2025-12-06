import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { TableStatus } from "@prisma/client";

/**
 * POST /api/tables/[id]/clean
 * Mark table as cleaned (quick clean workflow)
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any).role;
    if (userRole !== "STAFF" && userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const userId = (session.user as any).id;

    // Update table status to available and record cleaning time
    const table = await prisma.table.update({
      where: { id: params.id },
      data: {
        status: TableStatus.AVAILABLE,
        lastCleanedAt: new Date(),
        assignedTo: null, // Clear assignment
      },
    });

    // Emit Socket.io event for real-time update
    try {
      const { emitOrderUpdate } = await import("@/lib/socket/server");
      // Note: This is a table update, not an order update, but we can use similar pattern
      // You might want to create a separate emitTableUpdate function
    } catch (error) {
      // Socket.io may not be initialized
    }

    return NextResponse.json({ table });
  } catch (error) {
    console.error("Error cleaning table:", error);
    return NextResponse.json(
      { error: "Failed to clean table" },
      { status: 500 }
    );
  }
}

