"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import {
  loadGooglePayScript,
  initializeGooglePay,
  createGooglePayPaymentRequest,
  isReadyToPay,
  processGooglePayPayment,
  isGooglePayAvailable,
  extractPaymentToken,
  extractCardDetails,
  GooglePayConfig,
} from "@/lib/services/payment/google-pay.service";
import { toast } from "sonner";

interface GooglePayButtonProps {
  amount: number;
  currency?: string;
  merchantId: string;
  merchantName: string;
  environment?: "TEST" | "PRODUCTION";
  paymentGateway?: {
    gateway: string;
    gatewayMerchantId: string;
  };
  onSuccess: (paymentData: {
    token: string;
    cardDetails: { cardNetwork: string; lastFourDigits: string };
  }) => void;
  onError?: (error: string) => void;
  disabled?: boolean;
}

export function GooglePayButton({
  amount,
  currency = "INR",
  merchantId,
  merchantName,
  environment = "TEST",
  paymentGateway,
  onSuccess,
  onError,
  disabled = false,
}: GooglePayButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isAvailable, setIsAvailable] = useState(false);
  const [paymentsClient, setPaymentsClient] = useState<any>(null);
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);

  useEffect(() => {
    // Load Google Pay script
    loadGooglePayScript()
      .then(() => {
        setIsScriptLoaded(true);
        
        // Check availability
        if (isGooglePayAvailable()) {
          try {
            const client = initializeGooglePay({
              merchantId,
              merchantName,
              environment,
              paymentGateway,
            });
            setPaymentsClient(client);
            setIsAvailable(true);
          } catch (error) {
            console.error("Failed to initialize Google Pay:", error);
          }
        }
      })
      .catch((error) => {
        console.error("Failed to load Google Pay script:", error);
        setIsAvailable(false);
      });
  }, [merchantId, merchantName, environment, paymentGateway]);

  const handlePayment = async () => {
    if (!paymentsClient || !isAvailable) {
      onError?.("Google Pay is not available");
      return;
    }

    setIsLoading(true);

    try {
      // Create payment request
      const paymentRequest = createGooglePayPaymentRequest(
        amount,
        currency,
        { merchantId, merchantName },
        paymentGateway
      );

      // Check if ready to pay
      const ready = await isReadyToPay(paymentsClient, paymentRequest);
      if (!ready) {
        throw new Error("Google Pay is not ready");
      }

      // Process payment
      const paymentData = await processGooglePayPayment(
        paymentsClient,
        paymentRequest
      );

      // Extract token and card details
      const token = extractPaymentToken(paymentData);
      const cardDetails = extractCardDetails(paymentData);

      onSuccess({ token, cardDetails });
    } catch (error: any) {
      console.error("Google Pay payment error:", error);
      const errorMessage =
        error.message || "Payment failed. Please try again.";
      toast.error(errorMessage);
      onError?.(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isScriptLoaded) {
    return (
      <Button
        type="button"
        variant="outline"
        disabled
        className="w-full"
      >
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading Google Pay...
      </Button>
    );
  }

  if (!isAvailable) {
    return null; // Don't show button if Google Pay is not available
  }

  return (
    <Button
      type="button"
      onClick={handlePayment}
      disabled={disabled || isLoading}
      className="w-full bg-white text-gray-900 border border-gray-300 hover:bg-gray-50"
    >
      {isLoading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Processing...
        </>
      ) : (
        <>
          <svg
            className="mr-2 h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          Pay with Google Pay
        </>
      )}
    </Button>
  );
}

