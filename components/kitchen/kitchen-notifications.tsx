"use client";

import { useEffect, useRef } from "react";
import { useKitchenSocket } from "@/hooks/use-kitchen-socket";
import { toast } from "sonner";
import { Bell } from "lucide-react";

interface KitchenNotificationsProps {
  restaurantId: string;
  onNewOrder?: (orderId: string) => void;
}

export function KitchenNotifications({
  restaurantId,
  onNewOrder,
}: KitchenNotificationsProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { socket, isConnected } = useKitchenSocket(restaurantId);

  useEffect(() => {
    if (!socket || !isConnected) return;

    // Listen for new order notifications
    const handleNewOrder = (data: { orderId: string }) => {
      // Play notification sound
      if (audioRef.current) {
        audioRef.current.play().catch((error) => {
          // Ignore audio play errors (user interaction required)
          console.log("Audio play failed:", error);
        });
      }

      // Show toast notification
      toast.success("New order received!", {
        description: `Order #${data.orderId.slice(-8)}`,
        duration: 5000,
      });

      // Call callback if provided
      if (onNewOrder) {
        onNewOrder(data.orderId);
      }
    };

    socket.on("new-order-notification", handleNewOrder);

    return () => {
      socket.off("new-order-notification", handleNewOrder);
    };
  }, [socket, isConnected, restaurantId, onNewOrder]);

  // Create audio element for notification sound
  useEffect(() => {
    // Create a simple beep sound using Web Audio API
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = "sine";
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);

    // Store function to play sound
    const playSound = () => {
      try {
        const newOscillator = audioContext.createOscillator();
        const newGainNode = audioContext.createGain();
        newOscillator.connect(newGainNode);
        newGainNode.connect(audioContext.destination);
        newOscillator.frequency.value = 800;
        newOscillator.type = "sine";
        newGainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        newGainNode.gain.exponentialRampToValueAtTime(
          0.01,
          audioContext.currentTime + 0.2
        );
        newOscillator.start(audioContext.currentTime);
        newOscillator.stop(audioContext.currentTime + 0.2);
      } catch (error) {
        console.log("Sound play failed:", error);
      }
    };

    // Store play function in ref (simplified approach)
    // Note: For production, consider using a proper audio file
    if (typeof window !== "undefined") {
      audioRef.current = {
        play: async () => {
          playSound();
        },
      } as any;
    }

    return () => {
      audioContext.close();
    };
  }, []);

  return (
    <div className="flex items-center gap-2">
      <Bell
        className={`h-4 w-4 ${
          isConnected ? "text-green-500" : "text-muted-foreground"
        }`}
      />
      <span className="text-xs text-muted-foreground">
        {isConnected ? "Live" : "Offline"}
      </span>
    </div>
  );
}

