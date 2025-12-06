import { Server as SocketIOServer } from "socket.io";
import { Server as HTTPServer } from "http";

let io: SocketIOServer | null = null;

export function initializeSocket(server: HTTPServer) {
  if (io) {
    return io;
  }

  io = new SocketIOServer(server, {
    path: "/api/socket",
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
      credentials: true,
    },
    transports: ["websocket", "polling"],
  });

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    // Join kitchen room
    socket.on("join-kitchen", (restaurantId: string) => {
      socket.join(`kitchen-${restaurantId}`);
      console.log(`Socket ${socket.id} joined kitchen-${restaurantId}`);
    });

    // Join staff room
    socket.on("join-staff", (restaurantId: string) => {
      socket.join(`staff-${restaurantId}`);
      console.log(`Socket ${socket.id} joined staff-${restaurantId}`);
    });

    // Join order room
    socket.on("join-order", (orderId: string) => {
      socket.join(`order-${orderId}`);
      console.log(`Socket ${socket.id} joined order-${orderId}`);
    });

    // Handle order status updates
    socket.on("order-status-update", (data: { orderId: string; status: string; restaurantId: string }) => {
      // Broadcast to kitchen and staff rooms
      io?.to(`kitchen-${data.restaurantId}`).emit("order-updated", {
        orderId: data.orderId,
        status: data.status,
      });
      io?.to(`staff-${data.restaurantId}`).emit("order-updated", {
        orderId: data.orderId,
        status: data.status,
      });
      // Also broadcast to specific order room
      io?.to(`order-${data.orderId}`).emit("status-updated", {
        status: data.status,
      });
    });

    // Handle new order notifications
    socket.on("new-order", (data: { orderId: string; restaurantId: string }) => {
      io?.to(`kitchen-${data.restaurantId}`).emit("new-order-notification", {
        orderId: data.orderId,
      });
      io?.to(`staff-${data.restaurantId}`).emit("new-order-notification", {
        orderId: data.orderId,
      });
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  return io;
}

export function getIO(): SocketIOServer | null {
  return io;
}

// Enhanced order update event with more details
export interface OrderUpdateEvent {
  orderId: string;
  status: string;
  restaurantId: string;
  order?: any; // Full order object
  estimatedReadyAt?: Date;
  estimatedPrepTime?: number;
  changedBy?: string;
  notes?: string;
  timestamp: Date;
}

// Helper function to emit order updates with enhanced data
export function emitOrderUpdate(
  orderId: string,
  status: string,
  restaurantId: string,
  options?: {
    order?: any;
    estimatedReadyAt?: Date;
    estimatedPrepTime?: number;
    changedBy?: string;
    notes?: string;
  }
) {
  if (io) {
    const eventData: OrderUpdateEvent = {
      orderId,
      status,
      restaurantId,
      order: options?.order,
      estimatedReadyAt: options?.estimatedReadyAt,
      estimatedPrepTime: options?.estimatedPrepTime,
      changedBy: options?.changedBy,
      notes: options?.notes,
      timestamp: new Date(),
    };

    // Emit to kitchen room
    io.to(`kitchen-${restaurantId}`).emit("order-updated", eventData);
    
    // Emit to staff room
    io.to(`staff-${restaurantId}`).emit("order-updated", eventData);
    
    // Emit to specific order room (customer tracking)
    io.to(`order-${orderId}`).emit("status-updated", eventData);
    
    // Emit critical status changes with priority
    const criticalStatuses = ["READY", "SERVED", "CANCELLED"];
    if (criticalStatuses.includes(status)) {
      io.to(`order-${orderId}`).emit("critical-status-update", eventData);
    }
  }
}

// Emit order item preparation progress
export function emitOrderItemProgress(
  orderId: string,
  itemId: string,
  progress: { status: string; progress: number },
  restaurantId: string
) {
  if (io) {
    io.to(`order-${orderId}`).emit("item-progress", {
      orderId,
      itemId,
      ...progress,
      timestamp: new Date(),
    });
    
    io.to(`kitchen-${restaurantId}`).emit("item-progress-update", {
      orderId,
      itemId,
      ...progress,
      timestamp: new Date(),
    });
  }
}

// Emit new message in order chat
export function emitOrderMessage(
  orderId: string,
  message: {
    id: string;
    senderId: string;
    senderRole: string;
    message: string;
    createdAt: Date;
  },
  restaurantId: string
) {
  if (io) {
    io.to(`order-${orderId}`).emit("new-message", {
      ...message,
      orderId,
      timestamp: new Date(),
    });
    
    io.to(`staff-${restaurantId}`).emit("order-message", {
      ...message,
      orderId,
      timestamp: new Date(),
    });
  }
}

// Helper function to emit new order notifications
export function emitNewOrder(orderId: string, restaurantId: string) {
  if (io) {
    io.to(`kitchen-${restaurantId}`).emit("new-order-notification", {
      orderId,
    });
    io.to(`staff-${restaurantId}`).emit("new-order-notification", {
      orderId,
    });
  }
}

