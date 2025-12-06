"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/stores/cart-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Minus, Plus, Trash2, ShoppingCart, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface CartProps {
  onCheckout?: () => void | Promise<void>;
  showCheckout?: boolean;
  userId?: string;
  isMobile?: boolean;
  onClose?: () => void;
  discountAmount?: number;
  finalAmount?: number;
  promoMessage?: string;
}

// Empty state SVG illustration - lone fork on a plate
const EmptyCartIllustration = () => (
  <svg
    viewBox="0 0 200 200"
    className="w-32 h-32 mx-auto text-charcoal/20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* Plate */}
    <ellipse cx="100" cy="140" rx="60" ry="8" />
    <ellipse cx="100" cy="135" rx="55" ry="6" />
    
    {/* Fork */}
    <line x1="100" y1="40" x2="100" y2="130" />
    <line x1="95" y1="40" x2="95" y2="50" />
    <line x1="105" y1="40" x2="105" y2="50" />
    <line x1="92" y1="50" x2="108" y2="50" />
    
    {/* Fork prongs */}
    <line x1="95" y1="130" x2="95" y2="140" />
    <line x1="100" y1="130" x2="100" y2="140" />
    <line x1="105" y1="130" x2="105" y2="140" />
  </svg>
);

export function Cart({ onCheckout, showCheckout = true, userId, isMobile = false, onClose, discountAmount, finalAmount, promoMessage }: CartProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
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

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleCheckout = async () => {
    if (!restaurantId) {
      toast.error("Please select a restaurant first");
      return;
    }

    // If onCheckout prop is provided, use it instead of internal checkout
    // This prevents double order creation
    if (onCheckout) {
      // Parent component will handle the checkout
      onCheckout();
      return;
    }

    setIsCheckingOut(true);
    try {
      const order = await checkout(userId);
      
      if (!order || !order.id) {
        console.error("Order creation succeeded but order ID is missing", order);
        toast.error("Order created but failed to redirect. Please check your orders.");
        return;
      }
      
      toast.success("Order placed successfully!");
      router.push(`/order/${order.id}`);
    } catch (error: any) {
      toast.error(error.message || "Failed to place order");
    } finally {
      setIsCheckingOut(false);
    }
  };

  // Show empty state during SSR or if cart is empty
  if (!mounted || items.length === 0) {
    return (
      <Card className="border-0 shadow-micro">
        <CardContent className="pt-12 pb-12 text-center">
          <EmptyCartIllustration />
          <h3 className="mt-6 text-lg font-semibold text-charcoal">Your cart is empty</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Add items from the menu to get started
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      className="flex flex-col h-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      {/* Header */}
      <motion.div
        className="flex items-center justify-between pb-4 border-b border-charcoal/10 mb-4"
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <div className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5 text-terracotta" />
          <h2 className="text-xl font-bold text-charcoal">Cart</h2>
          <motion.span
            className="text-sm text-muted-foreground"
            key={getItemCount()}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500 }}
          >
            ({getItemCount()})
          </motion.span>
        </div>
        {onClose && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8 text-charcoal/60 hover:text-charcoal"
            aria-label="Close cart"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </motion.div>

      {/* Items list - scrollable */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-2 -mr-2">
        <AnimatePresence mode="popLayout">
          {items.map((item, index) => (
            <motion.div
              key={item.menuItem.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20, scale: 0.9 }}
              transition={{
                opacity: { duration: 0.2 },
                layout: { type: "spring", stiffness: 300, damping: 30 },
                x: { duration: 0.2 },
              }}
              className="flex items-start gap-3 p-3 border border-charcoal/10 rounded-md bg-sand/30 hover:bg-sand/50 transition-colors"
            >
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h4 className="font-semibold text-sm text-charcoal line-clamp-2">
                  {item.menuItem.name}
                </h4>
                <p className="font-bold text-sm text-charcoal flex-shrink-0 ml-2">
                  ₹{(item.menuItem.price * item.quantity).toFixed(2)}
                </p>
              </div>
              <p className="text-xs text-muted-foreground mb-3">
                ₹{item.menuItem.price.toFixed(2)} each
              </p>
              {item.specialInstructions && (
                <p className="text-xs text-muted-foreground italic mb-3">
                  Note: {item.specialInstructions}
                </p>
              )}
              
              {/* Quantity controls with drag handles */}
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-charcoal/60 hover:text-terracotta hover:bg-terracotta/10"
                  onClick={() => updateQuantity(item.menuItem.id, item.quantity - 1)}
                >
                  <Minus className="h-3.5 w-3.5" />
                </Button>
                <div className="flex items-center gap-1 px-3 py-1 border border-charcoal/20 rounded-md bg-white min-w-[3rem] justify-center">
                  <span className="text-sm font-medium text-charcoal">{item.quantity}</span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-charcoal/60 hover:text-terracotta hover:bg-terracotta/10"
                  onClick={() => updateQuantity(item.menuItem.id, item.quantity + 1)}
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-charcoal/60 hover:text-destructive hover:bg-destructive/10 ml-auto"
                  onClick={() => removeItem(item.menuItem.id)}
                  aria-label="Remove item"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Footer - sticky total and checkout */}
      <motion.div
        className="border-t border-charcoal/10 pt-4 mt-4 space-y-3"
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        {/* Promo discount display */}
        {discountAmount !== undefined && discountAmount > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-1"
          >
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Subtotal</span>
              <span>₹{getTotal().toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-green-600 font-semibold">
              <span>Discount</span>
              <span>- ₹{discountAmount.toFixed(2)}</span>
            </div>
          </motion.div>
        )}
        
        <motion.div
          className="flex items-center justify-between text-lg font-bold text-charcoal"
          key={finalAmount !== undefined ? finalAmount : getTotal()}
        >
          <span>Total</span>
          <motion.span
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 400 }}
          >
            ₹{(finalAmount !== undefined ? finalAmount : getTotal()).toFixed(2)}
          </motion.span>
        </motion.div>
        {showCheckout && (
          <Button 
            className="w-full bg-terracotta hover:bg-terracotta/90 text-white h-12 text-base font-semibold shadow-micro" 
            onClick={handleCheckout}
            disabled={isCheckingOut || isLoading || items.length === 0}
          >
            {isCheckingOut || isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Placing Order...
              </>
            ) : (
              "Place Order"
            )}
          </Button>
        )}
        {error && (
          <p className="text-sm text-destructive text-center">{error}</p>
        )}
      </motion.div>
    </motion.div>
  );
}
