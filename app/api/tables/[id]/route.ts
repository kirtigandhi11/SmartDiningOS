import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";

// GET /api/tables/[id] - Get table by ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const table = await prisma.table.findUnique({
      where: { id: params.id },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            address: true,
            phone: true,
          },
        },
        orders: {
          where: {
            status: {
              not: "COMPLETED",
            },
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 5,
        },
      },
    });

    if (!table) {
      return NextResponse.json({ error: "Table not found" }, { status: 404 });
    }

    return NextResponse.json({ table });
  } catch (error) {
    console.error("Error fetching table:", error);
    return NextResponse.json(
      { error: "Failed to fetch table" },
      { status: 500 }
    );
  }
}

// PUT /api/tables/[id] - Update table (Admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if table exists
    const existingTable = await prisma.table.findUnique({
      where: { id: params.id },
    });

    if (!existingTable) {
      return NextResponse.json({ error: "Table not found" }, { status: 404 });
    }

    let body;
    try {
      body = await request.json();
    } catch (error) {
      console.error("Error parsing request body:", error);
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }
    
    const { number, capacity, status, diningArea } = body;
    
    console.log("Update request data:", { 
      id: params.id, 
      number, 
      capacity, 
      status, 
      diningArea,
      body 
    });

    // Validate status if provided
    if (status !== undefined && status !== null && !["available", "occupied", "reserved"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid status. Must be 'available', 'occupied', or 'reserved'" },
        { status: 400 }
      );
    }

    // Build update data
    const updateData: any = {};
    
    // Handle number update
    if (number !== undefined && number !== null) {
      const parsedNumber = typeof number === 'string' ? parseInt(number) : Number(number);
      if (isNaN(parsedNumber) || parsedNumber <= 0) {
        return NextResponse.json(
          { error: "Table number must be a positive integer" },
          { status: 400 }
        );
      }
      
      // Only update if number is different
      if (parsedNumber !== existingTable.number) {
        // Check for duplicate table number within the same restaurant
        const duplicateTable = await prisma.table.findFirst({
          where: { 
            number: parsedNumber,
            restaurantId: existingTable.restaurantId,
          },
        });

        if (duplicateTable && duplicateTable.id !== existingTable.id) {
          return NextResponse.json(
            { error: "Table number already exists" },
            { status: 400 }
          );
        }
        updateData.number = parsedNumber;
      }
    }
    
    // Handle capacity update
    if (capacity !== undefined && capacity !== null) {
      const parsedCapacity = typeof capacity === 'string' ? parseInt(capacity) : Number(capacity);
      if (isNaN(parsedCapacity) || parsedCapacity <= 0) {
        return NextResponse.json(
          { error: "Capacity must be a positive number" },
          { status: 400 }
        );
      }
      // Only update if value changed
      if (parsedCapacity !== existingTable.capacity) {
        updateData.capacity = parsedCapacity;
      }
    }
    
    // Handle status update
    if (status !== undefined && status !== null) {
      const statusStr = String(status);
      if (["available", "occupied", "reserved"].includes(statusStr)) {
        // Only update if value changed
        if (statusStr !== existingTable.status) {
          updateData.status = statusStr;
        }
      } else {
        return NextResponse.json(
          { error: "Invalid status. Must be 'available', 'occupied', or 'reserved'" },
          { status: 400 }
        );
      }
    }
    
    // Handle diningArea update
    if (diningArea !== undefined) {
      const currentDiningArea = (existingTable as any).diningArea ?? null;
      let newDiningArea: string | null;
      
      if (diningArea === null || diningArea === "") {
        newDiningArea = null;
      } else if (typeof diningArea === 'string') {
        newDiningArea = diningArea.trim() || null;
      } else {
        newDiningArea = diningArea;
      }
      
      // Only update if value changed
      if (newDiningArea !== currentDiningArea) {
        updateData.diningArea = newDiningArea;
      }
    }

    console.log("Update data to apply:", updateData);

    // If no updates, return existing table
    if (Object.keys(updateData).length === 0) {
      console.log("No changes detected, returning existing table");
      const table = await prisma.table.findUnique({
        where: { id: params.id },
        include: {
          restaurant: {
            select: {
              id: true,
              name: true,
            },
          },
          _count: {
            select: {
              orders: true,
            },
          },
        },
      });
      return NextResponse.json({ table });
    }

    console.log("Attempting Prisma update with data:", JSON.stringify(updateData, null, 2));
    
    let table;
    try {
      table = await prisma.table.update({
        where: { id: params.id },
        data: updateData,
        include: {
          restaurant: {
            select: {
              id: true,
              name: true,
            },
          },
          _count: {
            select: {
              orders: true,
            },
          },
        },
      });
      console.log("Table updated successfully:", table.id);
    } catch (prismaError: any) {
      console.error("Prisma update error:", prismaError);
      console.error("Prisma error code:", prismaError.code);
      console.error("Prisma error meta:", prismaError.meta);
      throw prismaError; // Re-throw to be caught by outer catch
    }

    return NextResponse.json({ table });
  } catch (error: any) {
    console.error("Error updating table:", error);
    console.error("Error details:", {
      code: error.code,
      message: error.message,
      meta: error.meta,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });

    // Handle Prisma unique constraint error
    if (error.code === "P2002") {
      const target = error.meta?.target;
      if (Array.isArray(target) && target.includes("number")) {
        return NextResponse.json(
          { error: "Table number already exists" },
          { status: 400 }
        );
      }
      if (Array.isArray(target) && target.includes("qrCode")) {
        return NextResponse.json(
          { error: "QR code conflict. Please try again." },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { error: "A table with this information already exists" },
        { status: 400 }
      );
    }

    // Handle Prisma not found error
    if (error.code === "P2025") {
      return NextResponse.json(
        { error: "Table not found" },
        { status: 404 }
      );
    }

    // Handle Prisma validation errors
    if (error.code === "P2003") {
      return NextResponse.json(
        { error: "Invalid data provided. Please check your input." },
        { status: 400 }
      );
    }

    // Log full error for debugging
    const errorDetails = {
      message: error.message,
      code: error.code,
      name: error.name,
      meta: error.meta,
    };
    console.error("Full error object:", JSON.stringify(errorDetails, null, 2));

    return NextResponse.json(
      {
        error: "Failed to update table",
        details: process.env.NODE_ENV === "development" ? error.message : undefined,
        code: process.env.NODE_ENV === "development" ? error.code : undefined,
      },
      { status: 500 }
    );
  }
}

// DELETE /api/tables/[id] - Delete table (Admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.table.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Table deleted successfully" });
  } catch (error) {
    console.error("Error deleting table:", error);
    return NextResponse.json(
      { error: "Failed to delete table" },
      { status: 500 }
    );
  }
}

