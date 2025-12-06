"use client";

import { useEffect, useState } from "react";
import { useCartStore } from "@/stores/cart-store";
import { MenuList } from "@/components/menu/menu-list";
import { MobileMenuView } from "@/components/menu/mobile-menu-view";
import { Cart } from "@/components/cart/cart";
import { RecommendationsSection } from "@/components/customer/recommendations-section";
import { CheckoutFlow } from "@/components/checkout/checkout-flow";
import { PromoBanner } from "@/components/promo/promo-banner";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ShoppingCart, Loader2, X } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { createOrder } from "@/lib/api/orders";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

interface CustomerMenuViewProps {
  tableId: string;
  tableNumber: number;
  restaurant: {
    id: string;
    name: string;
    address?: string | null;
    phone?: string | null;
    logo?: string | null;
  };
}

export function CustomerMenuView({
  tableId,
  tableNumber,
  restaurant,
}: CustomerMenuViewProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { items, getTotal, getItemCount, setTable, clearCart, restaurantId } =
    useCartStore();
  
  const userId = session?.user ? (session.user as any).id : undefined;

  // Check for occasions and promotions
  const { data: occasionData } = useQuery({
    queryKey: ["occasions", userId],
    queryFn: async () => {
      if (!userId) return null;
      const response = await fetch("/api/promotions/occasions");
      if (!response.ok) return null;
      return response.json();
    },
    enabled: !!userId,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setTable(tableId, restaurant.id);
  }, [tableId, restaurant.id, setTable]);

  const orderMutation = useMutation({
    mutationFn: createOrder,
    onSuccess: (order) => {
      if (!order?.id) {
        console.error("Order creation succeeded but order ID is missing", order);
        return;
      }
      clearCart();
      router.push(`/order/${order.id}`);
    },
    onError: (error) => {
      console.error("Failed to create order:", error);
    },
  });

  const handleCheckout = async () => {
    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    // Show checkout flow with OTP authentication
    setShowCheckout(true);
    setShowCart(false);
  };

  const handleCheckoutComplete = () => {
    setShowCheckout(false);
    setShowCart(false);
  };

  const handleAddToCart = (menuItem: any) => {
    useCartStore.getState().addItem(menuItem);
    setShowCart(true);
  };

  return (
    <div className="min-h-screen bg-sand">
      {/* Modernist Header - Asymmetric layout */}
      <header className="sticky top-0 z-40 border-b border-charcoal/10 bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4 md:py-6">
            {/* Left: Logo and name - intentionally offset */}
            <div className="flex items-center gap-4 min-w-0 flex-1">
              {restaurant.logo && (
                <div className="relative h-12 w-12 md:h-16 md:w-16 flex-shrink-0 rounded-full overflow-hidden border-2 border-charcoal/10">
                  <Image
                    src={restaurant.logo}
                    alt={restaurant.name}
                    fill
                    className="object-cover"
                    sizes="64px"
                    priority
                  />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h1 className="text-xl md:text-3xl font-bold text-charcoal truncate leading-tight">
                  {restaurant.name}
                </h1>
                <p className="text-xs md:text-sm text-muted-foreground mt-0.5">
                  Table {tableNumber}
                </p>
              </div>
            </div>

            {/* Right: Cart button */}
            <Button
              variant="outline"
              className={cn(
                "relative flex-shrink-0 h-12 w-12 md:h-14 md:w-14 rounded-full border-2 border-charcoal/20",
                "hover:border-terracotta hover:bg-terracotta/5 transition-all duration-300",
                "hover:scale-105"
              )}
              onClick={() => setShowCart(!showCart)}
              aria-label="Toggle cart"
            >
              <ShoppingCart className="h-5 w-5 md:h-6 md:w-6 text-charcoal" />
              {mounted && getItemCount() > 0 && (
                <span className="absolute -top-1 -right-1 h-6 w-6 bg-terracotta text-white rounded-full text-xs font-bold flex items-center justify-center shadow-micro">
                  {getItemCount()}
                </span>
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content - Asymmetric grid layout */}
      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 lg:py-12">
        <div className="grid gap-6 lg:gap-8 lg:grid-cols-[1fr_380px] xl:grid-cols-[1fr_420px]">
          {/* Menu Section - 70% width on desktop */}
          <div className="min-w-0 space-y-6">
            {/* Occasion Promo Banner */}
            {occasionData?.todayOccasion && (
              <PromoBanner
                title={`🎉 ${occasionData.todayOccasion.name} Special!`}
                message="Check your cart for automatic discounts"
                variant="celebration"
              />
            )}
            
            {/* Recommendations Section */}
            {userId && (
              <RecommendationsSection
                restaurantId={restaurant.id}
                userId={userId}
                onItemClick={handleAddToCart}
                limit={6}
              />
            )}
            
            {/* Mobile Menu View */}
            <div className="lg:hidden">
              <MobileMenuView
                restaurantId={restaurant.id}
                onItemClick={handleAddToCart}
                showActions={true}
              />
            </div>
            {/* Desktop Menu View */}
            <div className="hidden lg:block">
              <MenuList
                restaurantId={restaurant.id}
                onItemClick={handleAddToCart}
                showActions={true}
              />
            </div>
          </div>

          {/* Cart Section - Desktop Sidebar - 30% width, sticky */}
          <div className="hidden lg:block lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)]">
            <div className="bg-white border border-charcoal/10 rounded-lg shadow-micro p-6 h-full flex flex-col">
              <Cart
                onCheckout={handleCheckout}
                showCheckout={true}
              />
            </div>

            {orderMutation.isPending && (
              <Card className="mt-4 border-charcoal/10 shadow-micro">
                <CardContent className="pt-6 pb-6">
                  <div className="flex items-center justify-center gap-3">
                    <Loader2 className="h-5 w-5 animate-spin text-terracotta" />
                    <span className="text-sm font-medium text-charcoal">Placing order...</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {orderMutation.isError && (
              <Card className="mt-4 border-destructive/50 shadow-micro">
                <CardContent className="pt-6 pb-6">
                  <p className="text-sm text-destructive text-center">
                    {orderMutation.error instanceof Error
                      ? orderMutation.error.message
                      : "Failed to place order. Please try again."}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Cart Bottom Sheet */}
      <AnimatePresence>
        {showCart && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden fixed inset-0 bg-charcoal/40 z-[60] backdrop-blur-sm"
              onClick={() => setShowCart(false)}
              aria-hidden="true"
            />
            {/* Bottom Sheet */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{
                type: "spring",
                damping: 30,
                stiffness: 300,
              }}
              className={cn(
                "lg:hidden fixed inset-x-0 bottom-0 z-[60] bg-white border-t border-charcoal/10",
                "rounded-t-2xl shadow-2xl max-h-[85vh] flex flex-col"
              )}
            >
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-charcoal/10 px-6 py-4 flex items-center justify-between z-10">
              <h2 className="text-xl font-bold text-charcoal">
                Cart {mounted && `(${getItemCount()})`}
              </h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowCart(false)}
                className="h-8 w-8 text-charcoal/60 hover:text-charcoal"
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            {/* Cart content - scrollable */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <Cart
                onCheckout={handleCheckout}
                showCheckout={true}
                isMobile={true}
                onClose={() => setShowCart(false)}
              />
            </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Floating Cart Button - Positioned above bottom nav bar */}
      <AnimatePresence>
        {mounted && getItemCount() > 0 && !showCart && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="lg:hidden fixed bottom-20 right-4 z-[55] md:hidden"
          >
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                size="lg"
                className={cn(
                  "rounded-full h-14 w-14 shadow-2xl bg-terracotta hover:bg-terracotta/90 text-white"
                )}
                onClick={() => setShowCart(true)}
                aria-label={`Open cart with ${getItemCount()} items`}
              >
                <ShoppingCart className="h-5 w-5" />
                <motion.span
                  className="absolute -top-1 -right-1 h-6 w-6 bg-charcoal text-white rounded-full text-xs flex items-center justify-center font-bold shadow-md"
                  key={getItemCount()}
                  initial={{ scale: 1.3 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500 }}
                >
                  {getItemCount()}
                </motion.span>
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Checkout Flow Modal */}
      <AnimatePresence>
        {showCheckout && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-charcoal/60 z-[70] backdrop-blur-sm"
              onClick={() => setShowCheckout(false)}
              aria-hidden="true"
            />
            {/* Checkout Flow */}
            <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 overflow-y-auto">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <CheckoutFlow
                  tableId={tableId}
                  restaurantId={restaurant.id}
                  onComplete={handleCheckoutComplete}
                />
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
