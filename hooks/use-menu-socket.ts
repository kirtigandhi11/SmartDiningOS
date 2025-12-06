/**
 * Hook for real-time menu updates via Socket.io
 */

import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";

interface MenuUpdate {
  menuItem: any;
  timestamp: string;
}

interface PriceUpdate {
  menuItemId: string;
  newPrice: number;
  timestamp: string;
}

interface AvailabilityUpdate {
  menuItemId: string;
  available: boolean;
  timestamp: string;
}

export function useMenuSocket(restaurantId?: string) {
  const queryClient = useQueryClient();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Skip if WebSocket is disabled or no restaurant ID
    if (
      process.env.NEXT_PUBLIC_ENABLE_WEBSOCKET !== "true" ||
      !restaurantId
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
      // Join restaurant room
      newSocket.emit("join-restaurant", restaurantId);
    });

    newSocket.on("disconnect", () => {
      setIsConnected(false);
    });

    // Listen for menu item updates
    newSocket.on("menu-item-updated", (data: MenuUpdate) => {
      // Invalidate and refetch menu items
      queryClient.invalidateQueries({ queryKey: ["menu-items"] });
      queryClient.invalidateQueries({ queryKey: ["menu-items", restaurantId] });
      
      // Optionally update specific item in cache
      queryClient.setQueryData(
        ["menu-item", data.menuItem.id],
        data.menuItem
      );
    });

    // Listen for menu item deletions
    newSocket.on("menu-item-deleted", (data: { menuItemId: string }) => {
      queryClient.invalidateQueries({ queryKey: ["menu-items"] });
      queryClient.invalidateQueries({ queryKey: ["menu-items", restaurantId] });
      queryClient.removeQueries({ queryKey: ["menu-item", data.menuItemId] });
    });

    // Listen for price updates
    newSocket.on("price-updated", (data: PriceUpdate) => {
      queryClient.invalidateQueries({ queryKey: ["menu-items"] });
      queryClient.invalidateQueries({ queryKey: ["menu-items", restaurantId] });
      
      // Update specific item price in cache
      queryClient.setQueryData(
        ["menu-item", data.menuItemId],
        (old: any) => {
          if (old) {
            return { ...old, price: data.newPrice };
          }
          return old;
        }
      );
    });

    // Listen for availability updates
    newSocket.on("availability-updated", (data: AvailabilityUpdate) => {
      queryClient.invalidateQueries({ queryKey: ["menu-items"] });
      queryClient.invalidateQueries({ queryKey: ["menu-items", restaurantId] });
      
      // Update specific item availability in cache
      queryClient.setQueryData(
        ["menu-item", data.menuItemId],
        (old: any) => {
          if (old) {
            return { ...old, available: data.available };
          }
          return old;
        }
      );
    });

    // Listen for category updates
    newSocket.on("category-updated", () => {
      queryClient.invalidateQueries({ queryKey: ["categories", restaurantId] });
    });

    setSocket(newSocket);

    return () => {
      if (restaurantId) {
        newSocket.emit("leave-restaurant", restaurantId);
      }
      newSocket.close();
      setIsConnected(false);
    };
  }, [restaurantId, queryClient]);

  return { socket, isConnected };
}

