import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";

// Check if WebSocket server is enabled
const isWebSocketEnabled = process.env.NEXT_PUBLIC_ENABLE_WEBSOCKET === "true";

export function useKitchenSocket(restaurantId: string) {
  const [socket, setSocket] = useState<Socket | null>(null);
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
      reconnection: true,
      timeout: 5000,
      autoConnect: true,
    });

    // Suppress all socket.io internal warnings
    newSocket.io.on("error", () => {
      // Silently ignore connection errors
    });

    newSocket.on("connect", () => {
      setIsConnected(true);
      // Join kitchen room after connection
      if (restaurantId) {
        newSocket.emit("join-kitchen", restaurantId);
      }
    });

    newSocket.on("disconnect", () => {
      setIsConnected(false);
    });

    newSocket.on("connect_error", () => {
      // Silently handle connection errors - WebSocket server may not be set up
      setIsConnected(false);
    });

    setSocket(newSocket);

    return () => {
      if (newSocket.connected) {
        newSocket.close();
      }
      setIsConnected(false);
    };
  }, [restaurantId]);

  return { socket, isConnected };
}

