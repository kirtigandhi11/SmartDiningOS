/**
 * Menu Socket Service (SERVER-ONLY)
 * Handles real-time menu updates via Socket.io
 * 
 * ⚠️ This file should ONLY be imported in server-side code (API routes, server components)
 * Do NOT import this in client components or client-side stores
 */

import { Server as SocketIOServer } from "socket.io";
import { Server as HTTPServer } from "http";

let io: SocketIOServer | null = null;

export function initializeMenuSocket(server: HTTPServer) {
  if (io) {
    return io;
  }

  io = new SocketIOServer(server, {
    path: "/api/socket",
    cors: {
      origin: process.env.NEXT_PUBLIC_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
    },
    transports: ["websocket", "polling"],
  });

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    // Join restaurant room for menu updates
    socket.on("join-restaurant", (restaurantId: string) => {
      socket.join(`restaurant:${restaurantId}`);
      console.log(`Socket ${socket.id} joined restaurant:${restaurantId}`);
    });

    // Leave restaurant room
    socket.on("leave-restaurant", (restaurantId: string) => {
      socket.leave(`restaurant:${restaurantId}`);
      console.log(`Socket ${socket.id} left restaurant:${restaurantId}`);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  return io;
}

export function getMenuSocket(): SocketIOServer | null {
  return io;
}

/**
 * Emit menu item update to all clients in a restaurant room
 */
export function emitMenuItemUpdate(restaurantId: string, menuItem: any) {
  if (!io) {
    console.warn("Socket.io not initialized");
    return;
  }

  io.to(`restaurant:${restaurantId}`).emit("menu-item-updated", {
    menuItem,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Emit menu item deletion
 */
export function emitMenuItemDeleted(restaurantId: string, menuItemId: string) {
  if (!io) {
    console.warn("Socket.io not initialized");
    return;
  }

  io.to(`restaurant:${restaurantId}`).emit("menu-item-deleted", {
    menuItemId,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Emit category update
 */
export function emitCategoryUpdate(restaurantId: string, category: string) {
  if (!io) {
    console.warn("Socket.io not initialized");
    return;
  }

  io.to(`restaurant:${restaurantId}`).emit("category-updated", {
    category,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Emit price update
 */
export function emitPriceUpdate(
  restaurantId: string,
  menuItemId: string,
  newPrice: number
) {
  if (!io) {
    console.warn("Socket.io not initialized");
    return;
  }

  io.to(`restaurant:${restaurantId}`).emit("price-updated", {
    menuItemId,
    newPrice,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Emit availability update
 */
export function emitAvailabilityUpdate(
  restaurantId: string,
  menuItemId: string,
  available: boolean
) {
  if (!io) {
    console.warn("Socket.io not initialized");
    return;
  }

  io.to(`restaurant:${restaurantId}`).emit("availability-updated", {
    menuItemId,
    available,
    timestamp: new Date().toISOString(),
  });
}

