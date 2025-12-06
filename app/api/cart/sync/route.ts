/**
 * Cart Sync API Route (SERVER-ONLY)
 * Handles cart synchronization requests from client
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const body = await req.json();
    const { userId, cartData } = body;

    // Verify user is authenticated and matches userId
    if (!session || (session.user as any)?.id !== userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Emit cart update via Socket.io (server-side only)
    try {
      const { emitCartUpdate } = await import("@/lib/services/cart-sync");
      emitCartUpdate(userId, cartData);
    } catch (error) {
      // Socket.io not initialized, that's okay
      console.debug("Socket.io not available for cart sync");
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error syncing cart:", error);
    return NextResponse.json(
      { error: "Failed to sync cart" },
      { status: 500 }
    );
  }
}

