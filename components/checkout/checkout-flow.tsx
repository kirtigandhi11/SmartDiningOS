"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { OtpVerification } from "@/components/auth/otp-verification";
import { Cart } from "@/components/cart/cart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useCartStore } from "@/stores/cart-store";
import { CheckCircle2, CreditCard, MessageSquare, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { createOrder } from "@/lib/api/orders";
import { useMutation, useQuery } from "@tanstack/react-query";
import { PromoBanner } from "@/components/promo/promo-banner";
import { PromoBadge } from "@/components/promo/promo-badge";
import { CelebrationAnimation } from "@/components/promo/celebration-animation";

interface CheckoutFlowProps {
  tableId: string;
  restaurantId: string;
  onComplete?: () => void;
}

type CheckoutStep = "cart" | "auth" | "details" | "payment" | "confirmation";

export function CheckoutFlow({
  tableId,
  restaurantId,
  onComplete,
}: CheckoutFlowProps) {
  const router = useRouter();
  const [step, setStep] = useState<CheckoutStep>("cart");
  const [userId, setUserId] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "UPI" | "CARD">("UPI");
  const [discountResult, setDiscountResult] = useState<any>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [promoCode, setPromoCode] = useState("");

  const { items, getTotal, clearCart } = useCartStore();

  const orderMutation = useMutation({
    mutationFn: createOrder,
    onSuccess: (order) => {
      if (!order?.id) {
        toast.error("Order created but failed to redirect");
        return;
      }
      clearCart();
      setStep("confirmation");
      setTimeout(() => {
        router.push(`/order/${order.id}`);
        onComplete?.();
      }, 2000);
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to place order");
    },
  });

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    const orderItems = items.map((item) => ({
      menuItemId: item.menuItem.id,
      quantity: item.quantity,
      specialInstructions: item.specialInstructions || specialRequests,
    }));

    const orderData: any = {
      items: orderItems,
      tableId,
      restaurantId,
      userId: userId || undefined,
    };

    // Include discount information if promotion was applied
    if (discountResult?.applicable) {
      orderData.discountAmount = discountResult.discountAmount;
      orderData.finalAmount = discountResult.finalAmount;
      orderData.promotionId = discountResult.promotionId;
    }

    orderMutation.mutate(orderData);
  };

  const handleOtpVerified = (verifiedUserId: string, verifiedPhone: string) => {
    setUserId(verifiedUserId);
    setPhoneNumber(verifiedPhone);
    setStep("details");
    // Check for promotions after authentication
    checkPromotions(verifiedUserId);
  };

  // Check for applicable promotions
  const checkPromotions = async (userId?: string, code?: string) => {
    try {
      const response = await fetch("/api/promotions/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderAmount: getTotal(),
          restaurantId,
          userId,
          tableId,
          promoCode: code || promoCode || undefined,
        }),
      });

      const result = await response.json();
      if (result.applicable) {
        setDiscountResult(result);
        if (result.message?.includes("🎉") || result.message?.includes("🎁")) {
          setShowCelebration(true);
          setTimeout(() => setShowCelebration(false), 2000);
        }
        toast.success(result.message || "Promotion applied!");
      } else if (code || promoCode) {
        // Only show error if user manually entered a code
        toast.error(result.message || "Invalid or expired promo code");
      }
    } catch (error) {
      console.error("Error checking promotions:", error);
      if (code || promoCode) {
        toast.error("Failed to apply promo code");
      }
    }
  };

  const handleApplyPromoCode = () => {
    if (promoCode.trim()) {
      checkPromotions(userId || undefined, promoCode.trim());
    }
  };

  // Check promotions when cart step loads or when user is authenticated
  useEffect(() => {
    if (step === "cart" && items.length > 0) {
      checkPromotions(userId || undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, items.length, userId]);

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Celebration Animation */}
      {showCelebration && (
        <CelebrationAnimation
          occasion={discountResult?.promotionName}
          onComplete={() => setShowCelebration(false)}
        />
      )}
      
      <AnimatePresence mode="wait">
        {step === "cart" && (
          <motion.div
            key="cart"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-charcoal">
                  Review Your Order
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Cart 
                  showCheckout={false}
                  discountAmount={discountResult?.discountAmount}
                  finalAmount={discountResult?.finalAmount}
                  promoMessage={discountResult?.message}
                />
                
                {/* Promo Code Input */}
                <div className="space-y-2">
                  <Label htmlFor="promo-code">Have a promo code?</Label>
                  <div className="flex gap-2">
                    <Input
                      id="promo-code"
                      placeholder="Enter promo code"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleApplyPromoCode}
                      disabled={!promoCode.trim()}
                    >
                      Apply
                    </Button>
                  </div>
                </div>
                
                {/* Promo Banner */}
                {discountResult?.applicable && (
                  <PromoBanner
                    title={discountResult.promotionName || "Special Offer!"}
                    message={discountResult.message || "Discount applied"}
                    discountAmount={discountResult.discountAmount}
                    variant={discountResult.message?.includes("🎉") ? "celebration" : "default"}
                    onDismiss={() => setDiscountResult(null)}
                  />
                )}
                
                <Button
                  className="w-full h-14 text-base font-semibold bg-terracotta hover:bg-terracotta/90"
                  onClick={() => setStep("auth")}
                  disabled={items.length === 0}
                >
                  Continue to Checkout
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === "auth" && (
          <motion.div
            key="auth"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
          >
            <OtpVerification
              onVerified={handleOtpVerified}
              onCancel={() => setStep("cart")}
            />
          </motion.div>
        )}

        {step === "details" && (
          <motion.div
            key="details"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-charcoal">
                  Order Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={phoneNumber}
                    disabled
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="special-requests">Special Requests</Label>
                  <Textarea
                    id="special-requests"
                    placeholder="Any special instructions for your order?"
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    className="mt-1 min-h-[100px]"
                    maxLength={500}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {specialRequests.length}/500 characters
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setStep("auth")}
                  >
                    Back
                  </Button>
                  <Button
                    className="flex-1 bg-terracotta hover:bg-terracotta/90"
                    onClick={() => setStep("payment")}
                  >
                    Continue
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === "payment" && (
          <motion.div
            key="payment"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-charcoal">
                  Payment Method
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <RadioGroup
                  value={paymentMethod}
                  onValueChange={(value) =>
                    setPaymentMethod(value as "CASH" | "UPI" | "CARD")
                  }
                >
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-sand/30 cursor-pointer">
                    <RadioGroupItem value="UPI" id="upi" />
                    <Label htmlFor="upi" className="flex-1 cursor-pointer flex items-center gap-3">
                      <CreditCard className="h-5 w-5 text-terracotta" />
                      <span className="font-medium">UPI / Digital Payment</span>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-sand/30 cursor-pointer">
                    <RadioGroupItem value="CARD" id="card" />
                    <Label htmlFor="card" className="flex-1 cursor-pointer flex items-center gap-3">
                      <CreditCard className="h-5 w-5 text-terracotta" />
                      <span className="font-medium">Credit/Debit Card</span>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-sand/30 cursor-pointer">
                    <RadioGroupItem value="CASH" id="cash" />
                    <Label htmlFor="cash" className="flex-1 cursor-pointer flex items-center gap-3">
                      <CreditCard className="h-5 w-5 text-terracotta" />
                      <span className="font-medium">Cash on Delivery</span>
                    </Label>
                  </div>
                </RadioGroup>

                <div className="border-t pt-4 space-y-2">
                  {discountResult?.applicable && (
                    <>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>Subtotal</span>
                        <span>₹{getTotal().toFixed(2)}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm text-green-600 font-semibold">
                        <div className="flex items-center gap-2">
                          <PromoBadge
                            label={discountResult.promotionName || "Discount"}
                            discountAmount={discountResult.discountAmount}
                            variant="applied"
                          />
                        </div>
                        <span>- ₹{discountResult.discountAmount.toFixed(2)}</span>
                      </div>
                    </>
                  )}
                  <div className="flex items-center justify-between text-lg font-bold text-charcoal pt-2 border-t">
                    <span>Total</span>
                    <span>₹{(discountResult?.finalAmount || getTotal()).toFixed(2)}</span>
                  </div>
                  {discountResult?.applicable && (
                    <p className="text-xs text-green-600 text-center">
                      You saved ₹{discountResult.discountAmount.toFixed(2)}! 🎉
                    </p>
                  )}
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setStep("details")}
                  >
                    Back
                  </Button>
                  <Button
                    className="flex-1 bg-terracotta hover:bg-terracotta/90 h-14 text-base font-semibold"
                    onClick={handlePlaceOrder}
                    disabled={orderMutation.isPending}
                  >
                    {orderMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Placing Order...
                      </>
                    ) : (
                      "Place Order"
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === "confirmation" && (
          <motion.div
            key="confirmation"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-0 shadow-lg">
              <CardContent className="pt-12 pb-12 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", duration: 0.5 }}
                  className="mx-auto mb-6 h-20 w-20 rounded-full bg-green-100 flex items-center justify-center"
                >
                  <CheckCircle2 className="h-10 w-10 text-green-600" />
                </motion.div>
                <h3 className="text-2xl font-bold text-charcoal mb-2">
                  Order Placed Successfully!
                </h3>
                <p className="text-muted-foreground mb-6">
                  Your order has been confirmed. Redirecting to order details...
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

