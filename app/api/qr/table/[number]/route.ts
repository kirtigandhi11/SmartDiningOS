import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateTableURL } from "@/core/services/qr.service";

// GET /api/qr/table/[number] - Get table by number (public endpoint for QR scanning)
export async function GET(
  request: NextRequest,
  { params }: { params: { number: string } }
) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const restaurantId = searchParams.get("restaurant");

    const tableNumber = parseInt(params.number);

    if (isNaN(tableNumber)) {
      return NextResponse.json(
        { error: "Invalid table number" },
        { status: 400 }
      );
    }

    const where: any = { number: tableNumber };
    if (restaurantId) {
      where.restaurantId = restaurantId;
    }

    const table = await prisma.table.findFirst({
      where,
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            address: true,
            phone: true,
            logo: true,
          },
        },
      },
    });

    if (!table) {
      return NextResponse.json({ error: "Table not found" }, { status: 404 });
    }

    const tableUrl = generateTableURL(
      table.number,
      table.restaurantId,
      process.env.NEXTAUTH_URL
    );

    return NextResponse.json({
      table: {
        ...table,
        qrUrl: tableUrl,
      },
    });
  } catch (error) {
    console.error("Error fetching table by number:", error);
    return NextResponse.json(
      { error: "Failed to fetch table" },
      { status: 500 }
    );
  }
}

