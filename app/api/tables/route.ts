import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { generateTableURL } from "@/core/services/qr.service";
import { randomUUID } from "crypto";

// GET /api/tables - List all tables (optionally filtered by restaurant)
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const restaurantId = searchParams.get("restaurantId");
    const status = searchParams.get("status");
    const diningArea = searchParams.get("diningArea");

    // Build where clause
    const where: any = {};
    if (restaurantId) {
      // Validate restaurant exists
      const restaurant = await prisma.restaurant.findUnique({
        where: { id: restaurantId },
        select: { id: true },
      });
      
      if (!restaurant) {
        return NextResponse.json(
          { error: "Restaurant not found" },
          { status: 404 }
        );
      }
      
      where.restaurantId = restaurantId;
    }
    if (status) {
      where.status = status;
    }
    if (diningArea) {
      where.diningArea = diningArea;
    }

    // Query tables with restaurant info
    const tables = await prisma.table.findMany({
      where,
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        number: "asc",
      },
    });

    // Add order counts - simplified to avoid query issues
    const tablesWithCount = tables.map((table) => ({
      ...table,
      _count: {
        orders: 0, // Default to 0 - can be enhanced later
      },
    }));

    return NextResponse.json({ tables: tablesWithCount });
  } catch (error: any) {
    console.error("Error fetching tables:", error);
    console.error("Error details:", {
      message: error.message,
      code: error.code,
      meta: error.meta,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
    
    // Return more detailed error in development
    const errorResponse: any = {
      error: "Failed to fetch tables",
    };
    
    if (process.env.NODE_ENV === "development") {
      errorResponse.details = error.message;
      errorResponse.code = error.code;
      if (error.meta) {
        errorResponse.meta = error.meta;
      }
    }
    
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

// POST /api/tables - Create a new table (Admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { number, restaurantId, capacity = 4, diningArea } = body;

    if (!number || !restaurantId) {
      return NextResponse.json(
        { error: "Number and restaurantId are required" },
        { status: 400 }
      );
    }

    // Parse and validate number
    const parsedNumber = parseInt(number);
    if (isNaN(parsedNumber) || parsedNumber <= 0) {
      return NextResponse.json(
        { error: "Table number must be a positive integer" },
        { status: 400 }
      );
    }

    // Parse and validate capacity
    const parsedCapacity = capacity ? parseInt(capacity) : 4;
    if (isNaN(parsedCapacity) || parsedCapacity <= 0) {
      return NextResponse.json(
        { error: "Capacity must be a positive integer" },
        { status: 400 }
      );
    }

    // Check if table number already exists for this restaurant
    const existingTable = await prisma.table.findFirst({
      where: { 
        number: parsedNumber,
        restaurantId: restaurantId,
      },
    });

    if (existingTable) {
      return NextResponse.json(
        { error: "Table number already exists for this restaurant" },
        { status: 400 }
      );
    }

    // Generate unique QR code identifier
    const qrCode = `table-${restaurantId}-${parsedNumber}-${randomUUID()}`;
    const tableUrl = generateTableURL(
      parsedNumber,
      restaurantId,
      process.env.NEXTAUTH_URL
    );

    const tableData: any = {
      number: parsedNumber,
      qrCode,
      restaurantId,
      capacity: parsedCapacity,
      status: "available",
      diningArea: diningArea && diningArea.trim() !== "" ? diningArea.trim() : null,
    };

    const table = await prisma.table.create({
      data: tableData,
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json({
      table: {
        ...table,
        qrUrl: tableUrl,
      },
    });
  } catch (error: any) {
    console.error("Error creating table:", error);

    // Handle Prisma unique constraint error
    if (error.code === "P2002") {
      const target = error.meta?.target;
      if (target?.includes("number") || target?.includes("restaurantId")) {
        return NextResponse.json(
          { error: "Table number already exists for this restaurant" },
          { status: 400 }
        );
      }
      if (target?.includes("qrCode")) {
        return NextResponse.json(
          { error: "QR code already exists. Please try again." },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { error: "A table with this information already exists" },
        { status: 400 }
      );
    }

    // Handle Prisma validation errors
    if (error.code === "P2003") {
      return NextResponse.json(
        { error: "Invalid restaurant ID" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error: "Failed to create table",
        details: process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

