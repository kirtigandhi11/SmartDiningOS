"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Phone, Loader2, CheckCircle2, XCircle, PhoneCall } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface OtpVerificationProps {
  onVerified: (userId: string, phoneNumber: string) => void;
  onCancel?: () => void;
  initialPhoneNumber?: string;
}

export function OtpVerification({
  onVerified,
  onCancel,
  initialPhoneNumber = "",
}: OtpVerificationProps) {
  const [step, setStep] = useState<"phone" | "otp" | "verified">("phone");
  const [phoneNumber, setPhoneNumber] = useState(initialPhoneNumber);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [otpId, setOtpId] = useState<string | null>(null);
  const [whatsappFailed, setWhatsappFailed] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Auto-focus first OTP input when step changes
  useEffect(() => {
    if (step === "otp" && inputRefs.current[0]) {
      inputRefs.current[0]?.focus();
    }
  }, [step]);

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber || phoneNumber.replace(/\D/g, "").length < 10) {
      toast.error("Please enter a valid phone number");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneNumber,
          deliveryMethod: "WHATSAPP",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send OTP");
      }

      setOtpId(data.otpId);
      setStep("otp");
      toast.success("OTP sent to your WhatsApp!");
    } catch (error: any) {
      console.error("Error sending OTP:", error);
      toast.error(error.message || "Failed to send OTP");
      setWhatsappFailed(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceCall = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/otp/voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to initiate voice call");
      }

      toast.success("Initiating voice call...");
    } catch (error: any) {
      console.error("Error initiating voice call:", error);
      toast.error(error.message || "Failed to initiate voice call");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return; // Only allow digits

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1); // Only take the last character
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6);
    if (!/^\d+$/.test(pastedData)) return;

    const newOtp = [...otp];
    for (let i = 0; i < 6; i++) {
      newOtp[i] = pastedData[i] || "";
    }
    setOtp(newOtp);

    // Focus the last filled input or the last input
    const lastFilledIndex = Math.min(pastedData.length - 1, 5);
    inputRefs.current[lastFilledIndex]?.focus();
  };

  const handleVerifyOtp = async () => {
    const otpString = otp.join("");
    if (otpString.length !== 6) {
      toast.error("Please enter the complete 6-digit OTP");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneNumber,
          otp: otpString,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setAttempts((prev) => prev + 1);
        throw new Error(data.error || "Invalid OTP");
      }

      setStep("verified");
      toast.success("Phone number verified!");
      
      // Small delay before calling onVerified for better UX
      setTimeout(() => {
        onVerified(data.userId, phoneNumber);
      }, 500);
    } catch (error: any) {
      console.error("Error verifying OTP:", error);
      toast.error(error.message || "Invalid OTP. Please try again.");
      // Clear OTP on error
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setOtp(["", "", "", "", "", ""]);
    setWhatsappFailed(false);
    setAttempts(0);
    await handlePhoneSubmit(new Event("submit") as any);
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <AnimatePresence mode="wait">
        {step === "phone" && (
          <motion.div
            key="phone"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-0 shadow-lg">
              <CardHeader className="text-center pb-4">
                <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-terracotta/10 flex items-center justify-center">
                  <Phone className="h-8 w-8 text-terracotta" />
                </div>
                <CardTitle className="text-2xl font-bold text-charcoal">
                  Enter Your Phone Number
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-2">
                  We&apos;ll send you a verification code via WhatsApp
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePhoneSubmit} className="space-y-4">
                  <div>
                    <Input
                      type="tel"
                      placeholder="+91 9876543210"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="h-14 text-lg text-center"
                      disabled={isLoading}
                      autoFocus
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full h-14 text-base font-semibold bg-terracotta hover:bg-terracotta/90"
                    disabled={isLoading || !phoneNumber}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Sending OTP...
                      </>
                    ) : (
                      "Send OTP"
                    )}
                  </Button>
                  {onCancel && (
                    <Button
                      type="button"
                      variant="ghost"
                      className="w-full"
                      onClick={onCancel}
                      disabled={isLoading}
                    >
                      Cancel
                    </Button>
                  )}
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === "otp" && (
          <motion.div
            key="otp"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-0 shadow-lg">
              <CardHeader className="text-center pb-4">
                <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-terracotta/10 flex items-center justify-center">
                  <Phone className="h-8 w-8 text-terracotta" />
                </div>
                <CardTitle className="text-2xl font-bold text-charcoal">
                  Enter Verification Code
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-2">
                  We sent a 6-digit code to{" "}
                  <span className="font-semibold text-charcoal">
                    {phoneNumber}
                  </span>
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* OTP Input Grid */}
                <div className="flex justify-center gap-2 md:gap-3">
                  {otp.map((digit, index) => (
                    <Input
                      key={index}
                      ref={(el) => {
                        inputRefs.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      onPaste={handleOtpPaste}
                      className={cn(
                        "h-14 w-12 md:h-16 md:w-14 text-center text-2xl font-bold",
                        "border-2 focus:border-terracotta focus:ring-2 focus:ring-terracotta/20",
                        digit ? "border-terracotta" : "border-charcoal/20"
                      )}
                      disabled={isLoading}
                    />
                  ))}
                </div>

                {/* Error message for failed attempts */}
                {attempts >= 3 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md"
                  >
                    <XCircle className="h-5 w-5 text-destructive" />
                    <p className="text-sm text-destructive">
                      Multiple failed attempts. Please request a new OTP.
                    </p>
                  </motion.div>
                )}

                {/* WhatsApp failed fallback */}
                {whatsappFailed && attempts < 2 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-amber-50 border border-amber-200 rounded-lg"
                  >
                    <p className="text-sm text-amber-900 mb-3">
                      Having trouble receiving the code?
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={handleVoiceCall}
                      disabled={isLoading}
                    >
                      <PhoneCall className="mr-2 h-4 w-4" />
                      Call me instead
                    </Button>
                  </motion.div>
                )}

                {/* Action Buttons */}
                <div className="space-y-3">
                  <Button
                    type="button"
                    className="w-full h-14 text-base font-semibold bg-terracotta hover:bg-terracotta/90"
                    onClick={handleVerifyOtp}
                    disabled={isLoading || otp.join("").length !== 6}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      "Verify"
                    )}
                  </Button>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      className="flex-1"
                      onClick={handleResendOtp}
                      disabled={isLoading}
                    >
                      Resend OTP
                    </Button>
                    {onCancel && (
                      <Button
                        type="button"
                        variant="ghost"
                        className="flex-1"
                        onClick={onCancel}
                        disabled={isLoading}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === "verified" && (
          <motion.div
            key="verified"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-0 shadow-lg">
              <CardContent className="pt-8 pb-8 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", duration: 0.5 }}
                  className="mx-auto mb-4 h-16 w-16 rounded-full bg-green-100 flex items-center justify-center"
                >
                  <CheckCircle2 className="h-8 w-8 text-green-600" />
                </motion.div>
                <h3 className="text-xl font-bold text-charcoal mb-2">
                  Phone Verified!
                </h3>
                <p className="text-sm text-muted-foreground">
                  Redirecting you...
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

