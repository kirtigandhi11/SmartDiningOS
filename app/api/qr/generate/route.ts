import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { generateQRCode, generateTableURL } from "@/core/services/qr.service";

// POST /api/qr/generate - Generate QR code for a table
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { tableId } = body;

    if (!tableId) {
      return NextResponse.json(
        { error: "Table ID is required" },
        { status: 400 }
      );
    }

    const table = await prisma.table.findUnique({
      where: { id: tableId },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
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

    const qrCodeDataUrl = await generateQRCode({
      tableNumber: table.number,
      restaurantId: table.restaurantId,
      url: tableUrl,
    });

    return NextResponse.json({
      qrCode: qrCodeDataUrl,
      url: tableUrl,
      table: {
        id: table.id,
        number: table.number,
        restaurantId: table.restaurantId,
      },
    });
  } catch (error) {
    console.error("Error generating QR code:", error);
    return NextResponse.json(
      { error: "Failed to generate QR code" },
      { status: 500 }
    );
  }
}

