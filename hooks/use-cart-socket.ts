/**
 * Hook for real-time cart synchronization via Socket.io
 */

import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useCartStore } from "@/stores/cart-store";
import { useSession } from "next-auth/react";

export function useCartSocket() {
  const { data: session } = useSession();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { items, addItem, removeItem, clearCart, setTable } = useCartStore();

  const userId = session?.user ? (session.user as any).id : undefined;

  useEffect(() => {
    // Skip if WebSocket is disabled or no user ID
    if (
      process.env.NEXT_PUBLIC_ENABLE_WEBSOCKET !== "true" ||
      !userId
    ) {
      return;
    }

    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000";
    const newSocket = io(socketUrl, {
      path: "/api/socket",
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    newSocket.on("connect", () => {
      setIsConnected(true);
      // Join cart room
      newSocket.emit("join-cart", userId);
    });

    newSocket.on("disconnect", () => {
      setIsConnected(false);
    });

    // Listen for cart updates from other devices
    newSocket.on("cart-updated", (data: { cartData: any }) => {
      // Merge cart data from other device
      // Only update if cart is empty or user hasn't interacted recently
      const lastInteraction = localStorage.getItem("cart-last-interaction");
      const now = Date.now();
      
      if (!lastInteraction || (now - parseInt(lastInteraction)) > 5000) {
        // Update cart from sync
        if (data.cartData.items) {
          clearCart();
          data.cartData.items.forEach((item: any) => {
            addItem(item.menuItem, item.quantity, item.specialInstructions);
          });
          if (data.cartData.tableId && data.cartData.restaurantId) {
            setTable(data.cartData.tableId, data.cartData.restaurantId);
          }
        }
      }
    });

    // Listen for item added
    newSocket.on("cart-item-added", (data: { item: any }) => {
      addItem(data.item.menuItem, data.item.quantity, data.item.specialInstructions);
    });

    // Listen for item removed
    newSocket.on("cart-item-removed", (data: { menuItemId: string }) => {
      removeItem(data.menuItemId);
    });

    // Listen for cart cleared
    newSocket.on("cart-cleared", () => {
      clearCart();
    });

    setSocket(newSocket);

    return () => {
      if (userId) {
        newSocket.emit("leave-cart", userId);
      }
      newSocket.close();
      setIsConnected(false);
    };
  }, [userId, addItem, removeItem, clearCart, setTable]);

  return { socket, isConnected };
}

