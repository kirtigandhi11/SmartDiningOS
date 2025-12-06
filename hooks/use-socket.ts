import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";

// Check if WebSocket server is enabled
const isWebSocketEnabled = process.env.NEXT_PUBLIC_ENABLE_WEBSOCKET === "true";

export function useSocket(orderId: string) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [status, setStatus] = useState<string>("");
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Skip WebSocket connection if not enabled
    if (!isWebSocketEnabled) {
      return;
    }

    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000";
    const newSocket = io(socketUrl, {
      path: "/api/socket",
      transports: ["websocket", "polling"],
      reconnection: false, // Disable reconnection to reduce noise
      timeout: 5000, // Shorter timeout
      autoConnect: true,
    });

    // Suppress all socket.io internal warnings
    newSocket.io.on("error", () => {
      // Silently ignore connection errors
    });

    newSocket.on("connect", () => {
      setIsConnected(true);
      // Join order room after connection
      if (orderId) {
        newSocket.emit("join-order", orderId);
      }
    });

    newSocket.on("disconnect", () => {
      setIsConnected(false);
    });

    newSocket.on("connect_error", (error) => {
      // Silently handle connection errors - WebSocket server may not be set up
      setIsConnected(false);
      // Only log in development if explicitly debugging
      if (process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_DEBUG_SOCKET === 'true') {
        console.debug('Socket connection error:', error);
      }
    });

    newSocket.on("status-updated", (data: { status: string; orderId?: string }) => {
      if (!orderId || data.orderId === orderId) {
        setStatus(data.status);
      }
    });

    newSocket.on("critical-status-update", (data: { status: string; orderId?: string }) => {
      if (!orderId || data.orderId === orderId) {
        setStatus(data.status);
      }
    });

    newSocket.on("item-progress", (data: { orderId: string; itemId: string; status: string; progress: number }) => {
      if (data.orderId === orderId) {
        // Handle item progress updates
        console.log("Item progress:", data);
      }
    });

    setSocket(newSocket);

    return () => {
      if (newSocket.connected) {
        newSocket.close();
      }
      setIsConnected(false);
    };
  }, [orderId]);

  return { socket, status, isConnected };
}

