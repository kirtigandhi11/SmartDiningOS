/**
 * Cart Sync Service (SERVER-ONLY)
 * Handles real-time cart synchronization across devices via Socket.io
 * 
 * ⚠️ This file should ONLY be imported in server-side code (API routes, server components)
 * Do NOT import this in client components or client-side stores
 */

import { Server as SocketIOServer } from "socket.io";
import { Server as HTTPServer } from "http";

let io: SocketIOServer | null = null;

export function initializeCartSocket(server: HTTPServer) {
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
    console.log("Cart client connected:", socket.id);

    // Join user cart room
    socket.on("join-cart", (userId: string) => {
      socket.join(`cart:${userId}`);
      console.log(`Socket ${socket.id} joined cart:${userId}`);
    });

    // Leave user cart room
    socket.on("leave-cart", (userId: string) => {
      socket.leave(`cart:${userId}`);
      console.log(`Socket ${socket.id} left cart:${userId}`);
    });

    socket.on("disconnect", () => {
      console.log("Cart client disconnected:", socket.id);
    });
  });

  return io;
}

export function getCartSocket(): SocketIOServer | null {
  return io;
}

/**
 * Emit cart update to all devices for a user
 */
export function emitCartUpdate(userId: string, cartData: any) {
  if (!io) {
    console.warn("Socket.io not initialized");
    return;
  }

  io.to(`cart:${userId}`).emit("cart-updated", {
    cartData,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Emit cart item added
 */
export function emitCartItemAdded(userId: string, item: any) {
  if (!io) {
    console.warn("Socket.io not initialized");
    return;
  }

  io.to(`cart:${userId}`).emit("cart-item-added", {
    item,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Emit cart item removed
 */
export function emitCartItemRemoved(userId: string, menuItemId: string) {
  if (!io) {
    console.warn("Socket.io not initialized");
    return;
  }

  io.to(`cart:${userId}`).emit("cart-item-removed", {
    menuItemId,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Emit cart cleared
 */
export function emitCartCleared(userId: string) {
  if (!io) {
    console.warn("Socket.io not initialized");
    return;
  }

  io.to(`cart:${userId}`).emit("cart-cleared", {
    timestamp: new Date().toISOString(),
  });
}

