"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PaymentMethod, createPaymentIntent, verifyPayment } from "@/lib/api/payments";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PaymentMethodSelector } from "./payment-method-selector";
import { Loader2, CreditCard, Smartphone, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { detectCardType, formatCardNumber } from "@/lib/services/payment-detection";
import { Badge } from "@/components/ui/badge";
import { GooglePayButton } from "./google-pay-button";

const paymentFormSchema = z.object({
  method: z.enum([
    "CASH",
    "CARD",
    "UPI",
    "RAZORPAY",
    "STRIPE",
    "GOOGLE_PAY",
    "PHONE_PAY",
    "PAYTM",
  ]),
  upiId: z.string().optional(),
  cardNumber: z.string().optional(),
  cardName: z.string().optional(),
  cardExpiry: z.string().optional(),
  cardCvv: z.string().optional(),
});

type PaymentFormData = z.infer<typeof paymentFormSchema>;

interface PaymentFormProps {
  orderId: string;
  amount: number;
  onSuccess: (paymentId: string, gatewayResponse: any) => void;
  onError?: (error: string) => void;
  customerEmail?: string;
  customerPhone?: string;
}

export function PaymentForm({
  orderId,
  amount,
  onSuccess,
  onError,
  customerEmail,
  customerPhone,
}: PaymentFormProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardType, setCardType] = useState<string>("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      method: "UPI",
    },
  });

  const paymentMethod = watch("method");
  const cardNumber = watch("cardNumber");

  // Handle card number formatting and type detection
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value);
    setValue("cardNumber", formatted);
    
    if (formatted.replace(/\s/g, "").length >= 6) {
      const detected = detectCardType(formatted);
      setCardType(detected);
    } else {
      setCardType("");
    }
  };

  const onSubmit = async (data: PaymentFormData) => {
    setIsProcessing(true);

    try {
      // For cash payments, create payment directly
      if (data.method === "CASH") {
        const result = await createPaymentIntent({
          orderId,
          amount,
          method: "CASH",
        });
        onSuccess(result.payment.id, result.gatewayResponse);
        return;
      }

      // For UPI methods, validate UPI ID if needed
      if (["UPI", "GOOGLE_PAY", "PHONE_PAY", "PAYTM"].includes(data.method)) {
        if (!data.upiId && data.method === "UPI") {
          toast.error("Please enter UPI ID");
          setIsProcessing(false);
          return;
        }
      }

      // For card payments, validate card details
      if (data.method === "CARD" || data.method === "RAZORPAY" || data.method === "STRIPE") {
        if (!data.cardNumber || !data.cardName || !data.cardExpiry || !data.cardCvv) {
          toast.error("Please fill all card details");
          setIsProcessing(false);
          return;
        }
      }

      // Create payment intent
      const result = await createPaymentIntent({
        orderId,
        amount,
        method: data.method as PaymentMethod,
        customerEmail,
        customerPhone,
      });

      // Handle gateway-specific flows
      if (data.method === "RAZORPAY" || data.method === "STRIPE") {
        // For Razorpay/Stripe, we need to redirect to payment gateway
        // or use their SDK for in-app payment
        onSuccess(result.payment.id, result.gatewayResponse);
      } else {
        // For other methods, payment is processed
        onSuccess(result.payment.id, result.gatewayResponse);
      }
    } catch (error: any) {
      console.error("Payment error:", error);
      toast.error(error.message || "Payment failed");
      onError?.(error.message || "Payment failed");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Payment Method Selection */}
      <div className="space-y-4">
        <Label className="text-base font-semibold">Select Payment Method</Label>
        <PaymentMethodSelector
          selectedMethod={paymentMethod as PaymentMethod}
          onMethodChange={(method) => setValue("method", method)}
          disabled={isProcessing}
        />
      </div>

      {/* UPI ID Input */}
      {paymentMethod === "UPI" && (
        <div className="space-y-2">
          <Label htmlFor="upiId">UPI ID</Label>
          <Input
            id="upiId"
            {...register("upiId")}
            placeholder="yourname@paytm"
            disabled={isProcessing}
          />
          {errors.upiId && (
            <p className="text-sm text-destructive">{errors.upiId.message}</p>
          )}
        </div>
      )}

      {/* Card Details */}
      {(paymentMethod === "CARD" ||
        paymentMethod === "RAZORPAY" ||
        paymentMethod === "STRIPE") && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Card Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cardNumber">Card Number</Label>
              <div className="relative">
                <Input
                  id="cardNumber"
                  {...register("cardNumber")}
                  placeholder="1234 5678 9012 3456"
                  maxLength={19}
                  onChange={handleCardNumberChange}
                  disabled={isProcessing}
                />
                {cardType && (
                  <Badge variant="secondary" className="absolute right-2 top-2">
                    {cardType}
                  </Badge>
                )}
              </div>
              {errors.cardNumber && (
                <p className="text-sm text-destructive">
                  {errors.cardNumber.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="cardName">Cardholder Name</Label>
              <Input
                id="cardName"
                {...register("cardName")}
                placeholder="John Doe"
                disabled={isProcessing}
              />
              {errors.cardName && (
                <p className="text-sm text-destructive">
                  {errors.cardName.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cardExpiry">Expiry (MM/YY)</Label>
                <Input
                  id="cardExpiry"
                  {...register("cardExpiry")}
                  placeholder="12/25"
                  maxLength={5}
                  disabled={isProcessing}
                />
                {errors.cardExpiry && (
                  <p className="text-sm text-destructive">
                    {errors.cardExpiry.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="cardCvv">CVV</Label>
                <Input
                  id="cardCvv"
                  {...register("cardCvv")}
                  placeholder="123"
                  type="password"
                  maxLength={4}
                  disabled={isProcessing}
                />
                {errors.cardCvv && (
                  <p className="text-sm text-destructive">
                    {errors.cardCvv.message}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cash Payment Info */}
      {paymentMethod === "CASH" && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 text-muted-foreground">
              <Smartphone className="h-5 w-5" />
              <p className="text-sm">
                You will pay cash when your order is ready.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payment Amount */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Total Amount</span>
            <span className="text-2xl font-bold">₹{amount.toFixed(2)}</span>
          </div>
        </CardContent>
      </Card>

      {/* Google Pay Button (if method is GOOGLE_PAY) */}
      {paymentMethod === "GOOGLE_PAY" && (
        <GooglePayButton
          amount={amount}
          currency="INR"
          merchantId={process.env.NEXT_PUBLIC_GOOGLE_PAY_MERCHANT_ID || ""}
          merchantName="SmartDiningOS"
          environment={process.env.NODE_ENV === "production" ? "PRODUCTION" : "TEST"}
          paymentGateway={undefined}
          onSuccess={async (paymentData) => {
            setIsProcessing(true);
            try {
              const result = await createPaymentIntent({
                orderId,
                amount,
                method: "GOOGLE_PAY",
                customerEmail,
                customerPhone,
              });

              // Verify payment with token
              await verifyPayment({
                paymentId: result.payment.id,
                orderId,
                // Google Pay token verification would be handled here
              });

              onSuccess(result.payment.id, {
                ...result.gatewayResponse,
                googlePayToken: paymentData.token,
                cardDetails: paymentData.cardDetails,
              });
            } catch (error: any) {
              console.error("Google Pay payment error:", error);
              toast.error(error.message || "Payment failed");
              onError?.(error.message || "Payment failed");
            } finally {
              setIsProcessing(false);
            }
          }}
          onError={(error) => {
            toast.error(error);
            onError?.(error);
          }}
          disabled={isProcessing}
        />
      )}

      {/* Submit Button */}
      {paymentMethod !== "GOOGLE_PAY" && (
        <Button
          type="submit"
          className="w-full"
          size="lg"
          disabled={isProcessing}
        >
          {isProcessing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Pay ₹{amount.toFixed(2)}
            </>
          )}
        </Button>
      )}
    </form>
  );
}

