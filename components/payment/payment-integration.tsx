"use client";

import { useState, useEffect } from "react";
import { PaymentForm } from "./payment-form";
import { PaymentStatus } from "./payment-status";
import { PaymentReceipt } from "./payment-receipt";
import { verifyPayment, getPayment } from "@/lib/api/payments";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface PaymentIntegrationProps {
  orderId: string;
  amount: number;
  customerEmail?: string;
  customerPhone?: string;
  onPaymentComplete?: () => void;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

export function PaymentIntegration({
  orderId,
  amount,
  customerEmail,
  customerPhone,
  onPaymentComplete,
}: PaymentIntegrationProps) {
  const router = useRouter();
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [payment, setPayment] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  // Load Razorpay script
  useEffect(() => {
    if (typeof window !== "undefined" && !window.Razorpay) {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => setRazorpayLoaded(true);
      document.body.appendChild(script);

      return () => {
        document.body.removeChild(script);
      };
    } else if (window.Razorpay) {
      setRazorpayLoaded(true);
    }
  }, []);

  const handlePaymentSuccess = async (
    paymentId: string,
    gatewayResponse: any
  ) => {
    setPaymentId(paymentId);
    setIsLoading(true);

    try {
      // Fetch payment details
      const paymentData = await getPayment(paymentId);
      setPayment(paymentData);

      // If payment is already completed, show receipt
      if (paymentData.status === "COMPLETED") {
        toast.success("Payment completed successfully!");
        onPaymentComplete?.();
        return;
      }

      // Handle Razorpay payment
      if (gatewayResponse.id && window.Razorpay && razorpayLoaded) {
        const razorpayKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
        if (!razorpayKeyId) {
          throw new Error("Razorpay key not configured");
        }
        
        const options = {
          key: razorpayKeyId,
          amount: Math.round(amount * 100), // Amount in paise
          currency: "INR",
          name: "SmartDiningOS",
          description: `Payment for Order ${orderId}`,
          order_id: gatewayResponse.id,
          handler: async function (response: any) {
            try {
              // Verify payment
              const verifyResult = await verifyPayment({
                paymentId,
                orderId,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                razorpaySignature: response.razorpay_signature,
              });

              if (verifyResult.verified) {
                toast.success("Payment verified successfully!");
                const updatedPayment = await getPayment(paymentId);
                setPayment(updatedPayment);
                onPaymentComplete?.();
              } else {
                toast.error("Payment verification failed");
              }
            } catch (error: any) {
              console.error("Payment verification error:", error);
              toast.error(error.message || "Payment verification failed");
            } finally {
              setIsLoading(false);
            }
          },
          prefill: {
            email: customerEmail || "",
            contact: customerPhone || "",
          },
          theme: {
            color: "#F97316",
          },
          modal: {
            ondismiss: function () {
              setIsLoading(false);
            },
          },
        };

        const razorpay = new window.Razorpay(options);
        razorpay.open();
        razorpay.on("payment.failed", function (response: any) {
          toast.error("Payment failed. Please try again.");
          setIsLoading(false);
        });
      } else {
        // For cash or other methods, payment is already processed
        toast.success("Payment initiated successfully!");
        const updatedPayment = await getPayment(paymentId);
        setPayment(updatedPayment);
      }
    } catch (error: any) {
      console.error("Payment error:", error);
      toast.error(error.message || "Payment failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaymentError = (error: string) => {
    toast.error(error);
    setIsLoading(false);
  };

  // If payment is completed, show receipt
  if (payment && payment.status === "COMPLETED") {
    return (
      <div className="space-y-6">
        <PaymentStatus
          status={payment.status}
          amount={payment.amount}
          method={payment.method}
          transactionId={payment.transactionId}
          createdAt={payment.createdAt}
        />
        <PaymentReceipt payment={payment} />
      </div>
    );
  }

  // Show payment form
  return (
    <div className="space-y-6">
      {isLoading && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Processing payment...</span>
            </div>
          </CardContent>
        </Card>
      )}

      {!isLoading && (
        <PaymentForm
          orderId={orderId}
          amount={amount}
          onSuccess={handlePaymentSuccess}
          onError={handlePaymentError}
          customerEmail={customerEmail}
          customerPhone={customerPhone}
        />
      )}

      {payment && payment.status !== "COMPLETED" && (
        <PaymentStatus
          status={payment.status}
          amount={payment.amount}
          method={payment.method}
          transactionId={payment.transactionId}
          createdAt={payment.createdAt}
        />
      )}
    </div>
  );
}

