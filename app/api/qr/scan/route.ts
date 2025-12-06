import { NextRequest, NextResponse } from "next/server";
import { parseTableURL, getTableMapping } from "@/core/services/qr.service";

/**
 * POST /api/qr/scan
 * Process scanned QR code and return table information
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { qrData } = body;

    if (!qrData) {
      return NextResponse.json(
        { error: "QR code data is required" },
        { status: 400 }
      );
    }

    // Parse QR code URL
    const parsed = parseTableURL(qrData);
    if (!parsed) {
      return NextResponse.json(
        { error: "Invalid QR code format" },
        { status: 400 }
      );
    }

    // Get table mapping
    const mapping = await getTableMapping(
      parsed.tableNumber,
      parsed.restaurantId
    );

    if (!mapping) {
      return NextResponse.json(
        { error: "Table not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      table: {
        id: mapping.tableId,
        number: mapping.tableNumber,
        restaurantId: mapping.restaurantId,
        diningArea: mapping.diningArea,
      },
      url: `/table/${mapping.tableNumber}?restaurant=${mapping.restaurantId}`,
    });
  } catch (error) {
    console.error("Error processing QR scan:", error);
    return NextResponse.json(
      { error: "Failed to process QR code" },
      { status: 500 }
    );
  }
}

