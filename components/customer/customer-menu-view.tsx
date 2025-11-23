"use client";

import { useEffect, useState } from "react";
import { useCartStore } from "@/stores/cart-store";
import { MenuList } from "@/components/menu/menu-list";
import { Cart } from "@/components/cart/cart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingCart, CheckCircle2, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { createOrder } from "@/lib/api/orders";
import { useRouter } from "next/navigation";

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
  const [showCart, setShowCart] = useState(false);
  const { items, getTotal, getItemCount, setTable, clearCart, restaurantId } =
    useCartStore();

  useEffect(() => {
    setTable(tableId, restaurant.id);
  }, [tableId, restaurant.id, setTable]);

  const orderMutation = useMutation({
    mutationFn: createOrder,
    onSuccess: (order) => {
      clearCart();
      router.push(`/order/${order.id}`);
    },
  });

  const handleCheckout = async () => {
    if (items.length === 0) return;

    const orderItems = items.map((item) => ({
      menuItemId: item.menuItem.id,
      quantity: item.quantity,
      specialInstructions: item.specialInstructions,
    }));

    orderMutation.mutate({
      items: orderItems,
      tableId,
      restaurantId: restaurant.id,
    });
  };

  const handleAddToCart = (menuItem: any) => {
    useCartStore.getState().addItem(menuItem);
    setShowCart(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">{restaurant.name}</h1>
              <p className="text-sm text-muted-foreground">
                Table {tableNumber}
              </p>
            </div>
            <Button
              variant="outline"
              className="relative"
              onClick={() => setShowCart(!showCart)}
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              Cart
              {getItemCount() > 0 && (
                <span className="ml-2 px-2 py-0.5 bg-primary text-primary-foreground rounded-full text-xs">
                  {getItemCount()}
                </span>
              )}
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Menu Section */}
          <div className="lg:col-span-2">
            <MenuList
              restaurantId={restaurant.id}
              onItemClick={handleAddToCart}
              showActions={true}
            />
          </div>

          {/* Cart Section */}
          <div className="lg:sticky lg:top-4 lg:h-fit">
            {showCart || getItemCount() > 0 ? (
              <Cart
                onCheckout={handleCheckout}
                showCheckout={true}
              />
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Your Cart</CardTitle>
                  <CardDescription>
                    Add items from the menu to get started
                  </CardDescription>
                </CardHeader>
              </Card>
            )}

            {orderMutation.isPending && (
              <Card className="mt-4">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Placing order...</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {orderMutation.isError && (
              <Card className="mt-4 border-destructive">
                <CardContent className="pt-6">
                  <p className="text-sm text-destructive">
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
    </div>
  );
}

