"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Loader2, Save, CreditCard, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { PaymentMethod } from "@prisma/client";
import { Badge } from "@/components/ui/badge";

interface PaymentMethodInfo {
  value: PaymentMethod;
  label: string;
  description: string;
  requiresGateway: boolean;
  isEnabled: boolean;
}

interface PaymentMethodsSettingsProps {
  restaurantId: string;
}

async function fetchPaymentMethods(restaurantId: string) {
  const response = await fetch(`/api/admin/payment-methods?restaurantId=${restaurantId}`);
  if (!response.ok) throw new Error("Failed to fetch payment methods");
  return response.json();
}

async function updatePaymentMethods(restaurantId: string, enabledMethods: PaymentMethod[]) {
  const response = await fetch("/api/admin/payment-methods", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      restaurantId,
      enabledMethods,
    }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to update payment methods");
  }
  return response.json();
}

export function PaymentMethodsSettings({ restaurantId }: PaymentMethodsSettingsProps) {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["payment-methods", restaurantId],
    queryFn: () => fetchPaymentMethods(restaurantId),
  });

  // Fetch gateway configuration status
  const { data: phonepeConfig } = useQuery({
    queryKey: ["phonepay-config", restaurantId],
    queryFn: async () => {
      const response = await fetch(`/api/admin/payment-gateways/phonepay?restaurantId=${restaurantId}`);
      if (!response.ok) return null;
      return response.json();
    },
    enabled: !!restaurantId,
  });

  const [enabledMethods, setEnabledMethods] = useState<PaymentMethod[]>([]);

  useEffect(() => {
    if (data?.enabledMethods) {
      setEnabledMethods(data.enabledMethods);
    }
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: (methods: PaymentMethod[]) =>
      updatePaymentMethods(restaurantId, methods),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payment-methods", restaurantId] });
      toast.success("Payment methods updated successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update payment methods");
    },
  });

  const toggleMethod = (method: PaymentMethod) => {
    // Cash cannot be disabled
    if (method === PaymentMethod.CASH) {
      toast.info("Cash payment method cannot be disabled");
      return;
    }

    const newEnabled = enabledMethods.includes(method)
      ? enabledMethods.filter((m) => m !== method)
      : [...enabledMethods, method];

    setEnabledMethods(newEnabled);
  };

  const handleSave = () => {
    updateMutation.mutate(enabledMethods);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const paymentMethods: PaymentMethodInfo[] = data?.allMethods || [];

  // Group methods by category
  const offlineMethods = paymentMethods.filter(
    (m) => !m.requiresGateway && m.value !== PaymentMethod.CASH
  );
  const onlineMethods = paymentMethods.filter((m) => m.requiresGateway);
  const cashMethod = paymentMethods.find((m) => m.value === PaymentMethod.CASH);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Payment Methods
        </CardTitle>
        <CardDescription>
          Enable or disable payment methods available to customers
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Cash Payment - Always Enabled */}
        {cashMethod && (
          <div className="p-4 border rounded-lg bg-muted/50">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Label className="text-base font-semibold">{cashMethod.label}</Label>
                  <Badge variant="secondary">Required</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{cashMethod.description}</p>
              </div>
              <Switch checked={true} disabled />
            </div>
          </div>
        )}

        {/* Offline Payment Methods */}
        {offlineMethods.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Offline Payment Methods
            </h3>
            {offlineMethods.map((method) => (
              <motion.div
                key={method.value}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Label className="text-base font-semibold cursor-pointer" htmlFor={method.value}>
                        {method.label}
                      </Label>
                      {method.isEnabled && (
                        <Badge variant="outline" className="text-xs">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Enabled
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{method.description}</p>
                  </div>
                  <Switch
                    id={method.value}
                    checked={enabledMethods.includes(method.value)}
                    onCheckedChange={() => toggleMethod(method.value)}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Online Payment Gateways */}
        {onlineMethods.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Online Payment Gateways
            </h3>
            {onlineMethods.map((method) => {
              const isConfigured = checkGatewayConfiguration(
                method.value,
                restaurantId,
                phonepeConfig
              );
              return (
                <motion.div
                  key={method.value}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-4 border rounded-lg transition-colors ${
                    enabledMethods.includes(method.value)
                      ? "bg-muted/50"
                      : "hover:bg-muted/30"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Label className="text-base font-semibold cursor-pointer" htmlFor={method.value}>
                          {method.label}
                        </Label>
                        {enabledMethods.includes(method.value) && (
                          <Badge variant="outline" className="text-xs">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Enabled
                          </Badge>
                        )}
                        {method.requiresGateway && !isConfigured && (
                          <Badge variant="destructive" className="text-xs">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            Not Configured
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{method.description}</p>
                      {method.requiresGateway && !isConfigured && (
                        <p className="text-xs text-destructive flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          Configure gateway credentials in the Payments tab to enable this method
                        </p>
                      )}
                    </div>
                    <Switch
                      id={method.value}
                      checked={enabledMethods.includes(method.value)}
                      onCheckedChange={() => toggleMethod(method.value)}
                      disabled={method.requiresGateway && !isConfigured}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Summary */}
        <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
          <p className="text-sm font-semibold mb-1">Summary</p>
          <p className="text-xs text-muted-foreground">
            {enabledMethods.length} payment method{enabledMethods.length !== 1 ? "s" : ""} enabled
            {enabledMethods.length > 1 && `: ${enabledMethods.map((m) => formatMethodLabel(m)).join(", ")}`}
          </p>
        </div>

        {/* Save Button */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (data?.enabledMethods) {
                setEnabledMethods(data.enabledMethods);
              }
            }}
            disabled={updateMutation.isPending}
          >
            Reset
          </Button>
          <Button
            onClick={handleSave}
            disabled={updateMutation.isPending || isLoading}
          >
            {updateMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Check if a payment gateway is configured
 * This checks the restaurant settings for gateway configuration
 */
function checkGatewayConfiguration(
  method: PaymentMethod,
  restaurantId: string,
  phonepeConfig?: any
): boolean {
  // PhonePe requires database configuration
  if (method === PaymentMethod.PHONE_PAY) {
    return phonepeConfig?.configured === true && phonepeConfig?.isActive === true;
  }
  
  // Razorpay and Stripe can use environment variables
  // For now, assume they're configured if env vars exist (check happens server-side)
  if (method === PaymentMethod.RAZORPAY || method === PaymentMethod.STRIPE) {
    return true; // These can work with env vars
  }
  
  return true;
}

function formatMethodLabel(method: PaymentMethod): string {
  const labels: Record<PaymentMethod, string> = {
    CASH: "Cash",
    CARD: "Card",
    UPI: "UPI",
    RAZORPAY: "Razorpay",
    STRIPE: "Stripe",
    GOOGLE_PAY: "Google Pay",
    PHONE_PAY: "PhonePe",
    PAYTM: "Paytm",
  };
  return labels[method] || method;
}

