/**
 * Enhanced Checkout Flow Component
 * Features:
 * - Progressive disclosure of fields
 * - Payment method detection (card type from BIN)
 * - Address autocompletion with Google Places API
 * - Device fingerprinting for fraud prevention
 */

"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { OtpVerification } from "@/components/auth/otp-verification";
import { Cart } from "@/components/cart/cart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useCartStore } from "@/stores/cart-store";
import { CheckCircle2, CreditCard, Loader2, MapPin, Shield } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { createOrder } from "@/lib/api/orders";
import { useMutation } from "@tanstack/react-query";
import { PromoBanner } from "@/components/promo/promo-banner";
import { CelebrationAnimation } from "@/components/promo/celebration-animation";
import { detectCardType, getCardBrand, formatCardNumber, maskCardNumber, getCardInfo } from "@/lib/services/payment-detection";
import { initializeGooglePlaces, loadGooglePlacesScript, parseAddressComponents } from "@/lib/services/address-autocomplete";
import { storeDeviceFingerprint, getStoredFingerprint } from "@/lib/services/device-fingerprint";
import { useCartSocket } from "@/hooks/use-cart-socket";
import { Badge } from "@/components/ui/badge";

interface EnhancedCheckoutFlowProps {
  tableId: string;
  restaurantId: string;
  onComplete?: () => void;
}

type CheckoutStep = "cart" | "auth" | "details" | "address" | "payment" | "confirmation";

// Form validation schema
const checkoutSchema = z.object({
  phoneNumber: z.string().min(10, "Invalid phone number"),
  specialRequests: z.string().max(500).optional(),
  address: z.string().min(5, "Address is required").optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  country: z.string().optional(),
  paymentMethod: z.enum(["CASH", "UPI", "CARD"]),
  cardNumber: z.string().optional(),
  cardName: z.string().optional(),
  cardExpiry: z.string().optional(),
  cardCvv: z.string().optional(),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export function EnhancedCheckoutFlow({
  tableId,
  restaurantId,
  onComplete,
}: EnhancedCheckoutFlowProps) {
  const router = useRouter();
  const [step, setStep] = useState<CheckoutStep>("cart");
  const [userId, setUserId] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [discountResult, setDiscountResult] = useState<any>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [cardType, setCardType] = useState<string>("unknown");
  const [deviceFingerprint, setDeviceFingerprint] = useState<string>("");
  const addressInputRef = useRef<HTMLInputElement>(null);

  const { items, getTotal, clearCart } = useCartStore();
  const { isConnected: cartSynced } = useCartSocket();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    mode: "onChange",
    defaultValues: {
      paymentMethod: "UPI",
    },
  });

  const paymentMethod = watch("paymentMethod");
  const cardNumber = watch("cardNumber");

  // Initialize device fingerprinting
  useEffect(() => {
    const fingerprint = getStoredFingerprint() || storeDeviceFingerprint();
    setDeviceFingerprint(fingerprint);
  }, []);

  // Load Google Places API
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (apiKey && addressInputRef.current && step === "address") {
      loadGooglePlacesScript(apiKey)
        .then(() => {
          if (addressInputRef.current) {
            initializeGooglePlaces(
              addressInputRef.current,
              (address) => {
                const parsed = parseAddressComponents(address.components);
                setValue("address", address.formatted);
                setValue("city", parsed.city);
                setValue("state", parsed.state);
                setValue("zip", parsed.zip);
                setValue("country", parsed.country);
              },
              {
                componentRestrictions: { country: "in" }, // India
              }
            );
          }
        })
        .catch((error) => {
          console.error("Failed to load Google Places:", error);
        });
    }
  }, [step, setValue]);

  // Detect card type from BIN
  useEffect(() => {
    if (cardNumber && cardNumber.replace(/\D/g, "").length >= 4) {
      const type = detectCardType(cardNumber);
      setCardType(type);
      
      // Format card number
      const formatted = formatCardNumber(cardNumber);
      if (formatted !== cardNumber) {
        setValue("cardNumber", formatted);
      }
    } else {
      setCardType("unknown");
    }
  }, [cardNumber, setValue]);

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

  const handlePlaceOrder = async (data: CheckoutFormData) => {
    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    const orderItems = items.map((item) => ({
      menuItemId: item.menuItem.id,
      quantity: item.quantity,
      specialInstructions: item.specialInstructions || data.specialRequests,
    }));

    const orderData: any = {
      items: orderItems,
      tableId,
      restaurantId,
      userId: userId || undefined,
      paymentMethod: data.paymentMethod,
      deviceFingerprint,
    };

    // Include address if provided
    if (data.address) {
      orderData.deliveryAddress = {
        address: data.address,
        city: data.city,
        state: data.state,
        zip: data.zip,
        country: data.country || "IN",
      };
    }

    // Include card info if card payment
    if (data.paymentMethod === "CARD" && data.cardNumber) {
      const cardInfo = getCardInfo(data.cardNumber);
      orderData.paymentDetails = {
        cardType: cardInfo.type,
        cardBrand: cardInfo.brand,
        cardLast4: data.cardNumber.slice(-4),
        maskedCard: maskCardNumber(data.cardNumber),
      };
    }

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
    setValue("phoneNumber", verifiedPhone);
    setStep("details");
    checkPromotions(verifiedUserId);
  };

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

  useEffect(() => {
    if (step === "cart" && items.length > 0) {
      checkPromotions(userId || undefined);
    }
  }, [step, items.length, userId]);

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Cart Sync Indicator */}
      {cartSynced && (
        <div className="mb-4 flex items-center gap-2 text-xs text-muted-foreground">
          <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
          Cart synced across devices
        </div>
      )}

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
                    {...register("phoneNumber")}
                    value={phoneNumber}
                    disabled
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="special-requests">Special Requests</Label>
                  <Textarea
                    id="special-requests"
                    {...register("specialRequests")}
                    placeholder="Any special instructions for your order?"
                    className="mt-1 min-h-[100px]"
                    maxLength={500}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {watch("specialRequests")?.length || 0}/500 characters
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
                    onClick={() => setStep("address")}
                  >
                    Continue
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === "address" && (
          <motion.div
            key="address"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-charcoal flex items-center gap-2">
                  <MapPin className="h-6 w-6" />
                  Delivery Address
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    {...register("address")}
                    ref={addressInputRef}
                    placeholder="Start typing your address..."
                    className="mt-1"
                  />
                  {errors.address && (
                    <p className="text-sm text-destructive mt-1">{errors.address.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      {...register("city")}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      {...register("state")}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="zip">ZIP Code</Label>
                    <Input
                      id="zip"
                      {...register("zip")}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="country">Country</Label>
                    <Input
                      id="country"
                      {...register("country")}
                      defaultValue="India"
                      className="mt-1"
                    />
                  </div>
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
                <CardTitle className="text-2xl font-bold text-charcoal flex items-center gap-2">
                  <CreditCard className="h-6 w-6" />
                  Payment Method
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <RadioGroup
                  value={paymentMethod || "UPI"}
                  onValueChange={(value) => {
                    setValue("paymentMethod", value as any, { shouldValidate: true });
                  }}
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

                {/* Card Payment Fields */}
                {paymentMethod === "CARD" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4 p-4 border rounded-lg bg-muted/50"
                  >
                    <div>
                      <Label htmlFor="card-number">Card Number</Label>
                      <div className="relative mt-1">
                        <Input
                          id="card-number"
                          {...register("cardNumber")}
                          placeholder="1234 5678 9012 3456"
                          maxLength={19}
                          className="pr-20"
                        />
                        {cardType !== "unknown" && (
                          <Badge className="absolute right-2 top-1/2 -translate-y-1/2">
                            {getCardBrand(cardType as any)}
                          </Badge>
                        )}
                      </div>
                      {errors.cardNumber && (
                        <p className="text-sm text-destructive mt-1">{errors.cardNumber.message}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="card-name">Cardholder Name</Label>
                      <Input
                        id="card-name"
                        {...register("cardName")}
                        placeholder="John Doe"
                        className="mt-1"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="card-expiry">Expiry (MM/YY)</Label>
                        <Input
                          id="card-expiry"
                          {...register("cardExpiry")}
                          placeholder="12/25"
                          maxLength={5}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="card-cvv">CVV</Label>
                        <Input
                          id="card-cvv"
                          {...register("cardCvv")}
                          placeholder="123"
                          maxLength={4}
                          type="password"
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Fraud Prevention Indicator */}
                <div className="flex items-center gap-2 text-xs text-muted-foreground p-3 bg-muted/30 rounded-lg">
                  <Shield className="h-4 w-4" />
                  <span>Your transaction is secured with device fingerprinting</span>
                </div>

                <div className="border-t pt-4 space-y-2">
                  {discountResult?.applicable && (
                    <>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>Subtotal</span>
                        <span>₹{getTotal().toFixed(2)}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm text-green-600 font-semibold">
                        <span>Discount</span>
                        <span>- ₹{discountResult.discountAmount.toFixed(2)}</span>
                      </div>
                    </>
                  )}
                  <div className="flex items-center justify-between text-lg font-bold text-charcoal pt-2 border-t">
                    <span>Total</span>
                    <span>₹{(discountResult?.finalAmount || getTotal()).toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setStep("address")}
                  >
                    Back
                  </Button>
                  <Button
                    className="flex-1 bg-terracotta hover:bg-terracotta/90 h-14 text-base font-semibold"
                    onClick={handleSubmit(handlePlaceOrder)}
                    disabled={orderMutation.isPending || !isValid}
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

