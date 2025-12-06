import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { emitOrderMessage } from "@/lib/socket/server";

/**
 * GET /api/orders/[id]/messages
 * Get all messages for an order
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const messages = await prisma.orderMessage.findMany({
      where: {
        orderId: params.id,
      },
      orderBy: {
        createdAt: "asc",
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    // Transform messages to include senderId and senderRole for frontend compatibility
    const transformedMessages = messages.map((msg) => ({
      ...msg,
      senderId: msg.userId || undefined,
      senderRole: msg.user?.role || undefined,
    }));

    return NextResponse.json({ messages: transformedMessages });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json(
      { error: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/orders/[id]/messages
 * Send a message in order chat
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

    const body = await request.json();
    const { message } = body;

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const userId = (session.user as any).id;
    const userRole = (session.user as any).role;

    // Verify user has access to this order
    const order = await prisma.order.findUnique({
      where: { id: params.id },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Check permissions: customer can only message their own orders
    if (userRole === "CUSTOMER" && order.userId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Create message
    const newMessage = await prisma.orderMessage.create({
      data: {
        orderId: params.id,
        userId: userId,
        message: message.trim(),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    // Emit Socket.io event
    try {
      emitOrderMessage(
        params.id,
        {
          id: newMessage.id,
          senderId: newMessage.userId || "",
          senderRole: userRole,
          message: newMessage.message,
          createdAt: newMessage.createdAt,
        },
        order.restaurantId
      );
    } catch (error) {
      console.error("Failed to emit message event:", error);
    }

    // Transform message to include senderId and senderRole for frontend compatibility
    const transformedMessage = {
      ...newMessage,
      senderId: newMessage.userId || undefined,
      senderRole: newMessage.user?.role || undefined,
    };

    return NextResponse.json({ message: transformedMessage });
  } catch (error) {
    console.error("Error sending message:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}

