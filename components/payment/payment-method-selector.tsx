"use client";

/* eslint-disable */
import { PaymentMethod } from "@/lib/api/payments";
import { Card, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  CreditCard,
  Smartphone,
  Wallet,
  Banknote,
  SmartphoneIcon,
} from "lucide-react";

interface PaymentMethodSelectorProps {
  selectedMethod: PaymentMethod;
  onMethodChange: (method: PaymentMethod) => void;
  disabled?: boolean;
}

const paymentMethods: Array<{
  value: PaymentMethod;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  popular?: boolean;
}> = [
  {
    value: "UPI",
    label: "UPI",
    icon: Smartphone,
    description: "Pay via UPI apps",
    popular: true,
  },
  {
    value: "GOOGLE_PAY",
    label: "Google Pay",
    icon: SmartphoneIcon,
    description: "Quick & secure",
    popular: true,
  },
  {
    value: "PHONE_PAY",
    label: "PhonePe",
    icon: SmartphoneIcon,
    description: "Instant payment",
    popular: true,
  },
  {
    value: "PAYTM",
    label: "Paytm",
    icon: Wallet,
    description: "Paytm wallet",
  },
  {
    value: "CARD",
    label: "Card",
    icon: CreditCard,
    description: "Credit/Debit card",
  },
  {
    value: "RAZORPAY",
    label: "Razorpay",
    icon: CreditCard,
    description: "Secure gateway",
  },
  {
    value: "STRIPE",
    label: "Stripe",
    icon: CreditCard,
    description: "International cards",
  },
  {
    value: "CASH",
    label: "Cash",
    icon: Banknote,
    description: "Pay at restaurant",
  },
];

export function PaymentMethodSelector({
  selectedMethod,
  onMethodChange,
  disabled = false,
}: PaymentMethodSelectorProps) {
  return (
    <div className={cn("grid grid-cols-2 md:grid-cols-4 gap-4", disabled && "opacity-50 pointer-events-none")}>
      <RadioGroup
        value={selectedMethod}
        onValueChange={(value) => !disabled && onMethodChange(value as PaymentMethod)}
        className="contents"
      >
        {paymentMethods.map((method) => {
          const Icon = method.icon;
          const isSelected = selectedMethod === method.value;
          const labelClassName = cn(
            "flex flex-col items-center justify-center p-4 border-2 rounded-lg cursor-pointer transition-all",
            "hover:border-primary hover:bg-accent/50",
            isSelected ? "border-primary bg-primary/5" : "border-border bg-card",
            disabled && "opacity-50 cursor-not-allowed"
          );
          const iconClassName = cn("h-6 w-6 mb-2", isSelected ? "text-primary" : "text-muted-foreground");
          const labelSpanClassName = cn("text-sm font-medium", isSelected ? "text-primary" : "text-foreground");

          return (
            <div key={method.value}>
              <RadioGroupItem
                value={method.value}
                id={method.value}
                className="peer sr-only"
                disabled={disabled}
              />
              <Label htmlFor={method.value} className={labelClassName}>
                <Icon className={iconClassName} />
                <span className={labelSpanClassName}>{method.label}</span>
                <span className="text-xs text-muted-foreground mt-1">{method.description}</span>
                {method.popular && (
                  <span className="text-xs text-primary font-medium mt-1">Popular</span>
                )}
              </Label>
            </div>
          );
        })}
      </RadioGroup>
    </div>
  );
}
