import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const bulkDeleteSchema = z.object({
  ids: z.array(z.string().cuid()).min(1, "At least one item ID is required"),
});

// POST /api/menu/items/bulk-delete - Bulk delete menu items (Admin only)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const validatedData = bulkDeleteSchema.parse(body);

    const result = await prisma.menuItem.deleteMany({
      where: {
        id: {
          in: validatedData.ids,
        },
      },
    });

    return NextResponse.json({
      message: `Successfully deleted ${result.count} menu item(s)`,
      count: result.count,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error bulk deleting menu items:", error);
    return NextResponse.json(
      { error: "Failed to delete menu items" },
      { status: 500 }
    );
  }
}

