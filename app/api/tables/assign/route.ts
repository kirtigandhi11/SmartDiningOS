import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { TableStatus } from "@prisma/client";

/**
 * POST /api/tables/assign
 * Automatically assign table based on party size
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { restaurantId, partySize } = body;

    if (!restaurantId || !partySize) {
      return NextResponse.json(
        { error: "restaurantId and partySize are required" },
        { status: 400 }
      );
    }

    // Find available table that fits the party size
    // Prefer tables that are just big enough, then slightly larger
    const availableTables = await prisma.table.findMany({
      where: {
        restaurantId,
        status: TableStatus.AVAILABLE,
        capacity: {
          gte: partySize, // At least party size
        },
      },
      orderBy: [
        { capacity: "asc" }, // Prefer smallest table that fits
        { turnoverTime: "asc" }, // Then prefer faster turnover
      ],
    });

    if (availableTables.length === 0) {
      return NextResponse.json(
        { error: "No available tables for this party size" },
        { status: 404 }
      );
    }

    // Assign the first suitable table
    const assignedTable = availableTables[0];
    const userId = (session.user as any).id;

    const updatedTable = await prisma.table.update({
      where: { id: assignedTable.id },
      data: {
        status: TableStatus.RESERVED,
        assignedTo: userId,
      },
    });

    return NextResponse.json({ table: updatedTable });
  } catch (error) {
    console.error("Error assigning table:", error);
    return NextResponse.json(
      { error: "Failed to assign table" },
      { status: 500 }
    );
  }
}

