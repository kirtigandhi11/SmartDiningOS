import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";

export function useSocket(orderId: string) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [status, setStatus] = useState<string>("");
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000";
    const newSocket = io(socketUrl, {
      path: "/api/socket",
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    newSocket.on("connect", () => {
      console.log("Socket connected");
      setIsConnected(true);
      // Join order room after connection
      if (orderId) {
        newSocket.emit("join-order", orderId);
      }
    });

    newSocket.on("disconnect", () => {
      console.log("Socket disconnected");
      setIsConnected(false);
    });

    newSocket.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
      setIsConnected(false);
    });

    newSocket.on("status-updated", (data: { status: string }) => {
      setStatus(data.status);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
      setIsConnected(false);
    };
  }, [orderId]);

  return { socket, status, isConnected };
}

