import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";

// Check if WebSocket server is enabled
const isWebSocketEnabled = process.env.NEXT_PUBLIC_ENABLE_WEBSOCKET === "true";

export function useStaffSocket(restaurantId: string) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [newOrderNotifications, setNewOrderNotifications] = useState<Array<{ orderId: string }>>([]);
  const [orderUpdates, setOrderUpdates] = useState<Array<{ orderId: string; status: string }>>([]);
  const [tableStatusUpdates, setTableStatusUpdates] = useState<Array<{ tableId: string; status: string }>>([]);

  useEffect(() => {
    // Skip WebSocket connection if not enabled
    if (!isWebSocketEnabled || !restaurantId) {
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

    // Suppress socket.io internal warnings
    newSocket.io.on("error", () => {
      // Silently ignore connection errors
    });

    newSocket.on("connect", () => {
      setIsConnected(true);
      // Join staff room after connection
      if (restaurantId) {
        newSocket.emit("join-staff", restaurantId);
      }
    });

    newSocket.on("disconnect", () => {
      setIsConnected(false);
    });

    // Listen for new order notifications
    newSocket.on("new-order-notification", (data: { orderId: string }) => {
      setNewOrderNotifications((prev) => [...prev, data]);
    });

    // Listen for order updates
    newSocket.on("order-updated", (data: { orderId: string; status: string }) => {
      setOrderUpdates((prev) => [...prev, data]);
    });

    // Listen for table status updates
    newSocket.on("table-status-updated", (data: { tableId: string; status: string }) => {
      setTableStatusUpdates((prev) => [...prev, data]);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [restaurantId]);

  // Clear notifications after they've been handled
  const clearNewOrderNotifications = () => {
    setNewOrderNotifications([]);
  };

  const clearOrderUpdates = () => {
    setOrderUpdates([]);
  };

  const clearTableStatusUpdates = () => {
    setTableStatusUpdates([]);
  };

  return {
    socket,
    isConnected,
    newOrderNotifications,
    orderUpdates,
    tableStatusUpdates,
    clearNewOrderNotifications,
    clearOrderUpdates,
    clearTableStatusUpdates,
  };
}

