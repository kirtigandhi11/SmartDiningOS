"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/stores/cart-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Minus, Plus, Trash2, ShoppingCart, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface CartProps {
  onCheckout?: (orderId: string) => void;
  showCheckout?: boolean;
  userId?: string;
}

export function Cart({ onCheckout, showCheckout = true, userId }: CartProps) {
  const router = useRouter();
  const {
    items,
    updateQuantity,
    removeItem,
    getTotal,
    getItemCount,
    clearCart,
    checkout,
    isLoading,
    error,
    restaurantId,
  } = useCartStore();
  
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const handleCheckout = async () => {
    if (!restaurantId) {
      toast.error("Please select a restaurant first");
      return;
    }

    setIsCheckingOut(true);
    try {
      const order = await checkout(userId);
      toast.success("Order placed successfully!");
      
      if (onCheckout) {
        onCheckout(order.id);
      } else {
        // Navigate to order tracking page
        router.push(`/order/${order.id}`);
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to place order");
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (items.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Cart
          </CardTitle>
          <CardDescription>Your cart is empty</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Cart ({getItemCount()})
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={clearCart}>
            Clear
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {items.map((item) => (
            <div
              key={item.menuItem.id}
              className="flex items-start gap-3 p-3 border rounded-lg"
            >
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium">{item.menuItem.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      ₹{item.menuItem.price.toFixed(2)} each
                    </p>
                  </div>
                  <p className="font-semibold">
                    ₹{(item.menuItem.price * item.quantity).toFixed(2)}
                  </p>
                </div>
                {item.specialInstructions && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Note: {item.specialInstructions}
                  </p>
                )}
                <div className="flex items-center gap-2 mt-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => updateQuantity(item.menuItem.id, item.quantity - 1)}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-8 text-center font-medium">
                    {item.quantity}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => updateQuantity(item.menuItem.id, item.quantity + 1)}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    onClick={() => removeItem(item.menuItem.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="border-t pt-4 space-y-3">
          <div className="flex items-center justify-between text-lg font-semibold">
            <span>Total</span>
            <span>₹{getTotal().toFixed(2)}</span>
          </div>
          {showCheckout && (
            <Button 
              className="w-full" 
              size="lg" 
              onClick={handleCheckout}
              disabled={isCheckingOut || isLoading || items.length === 0}
            >
              {isCheckingOut || isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Placing Order...
                </>
              ) : (
                "Place Order"
              )}
            </Button>
          )}
          {error && (
            <p className="text-sm text-destructive text-center mt-2">{error}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

