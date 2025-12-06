"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Save, CreditCard, Smartphone, Trash2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

interface PhonePeConfig {
  merchantId: string;
  saltKey: string;
  saltIndex: string;
  webhookUsername: string;
  webhookPassword: string;
  isActive: boolean;
}

interface PaymentGatewaySettingsProps {
  restaurantId: string;
}

async function fetchPhonePeConfig(restaurantId: string) {
  const response = await fetch(`/api/admin/payment-gateways/phonepay?restaurantId=${restaurantId}`);
  if (!response.ok) throw new Error("Failed to fetch PhonePe configuration");
  return response.json();
}

async function updatePhonePeConfig(restaurantId: string, config: Partial<PhonePeConfig>) {
  const response = await fetch("/api/admin/payment-gateways/phonepay", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      restaurantId,
      ...config,
    }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to update PhonePe configuration");
  }
  return response.json();
}

async function deletePhonePeConfig(restaurantId: string) {
  const response = await fetch(`/api/admin/payment-gateways/phonepay?restaurantId=${restaurantId}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to remove PhonePe configuration");
  }
  return response.json();
}

export function PaymentGatewaySettings({ restaurantId }: PaymentGatewaySettingsProps) {
  const queryClient = useQueryClient();
  const [showPassword, setShowPassword] = useState(false);
  const [showSaltKey, setShowSaltKey] = useState(false);

  // Get PhonePe configuration
  const { data: phonepeData, isLoading } = useQuery({
    queryKey: ["phonepay-config", restaurantId],
    queryFn: () => fetchPhonePeConfig(restaurantId),
  });

  const [formData, setFormData] = useState<PhonePeConfig>({
    merchantId: "",
    saltKey: "",
    saltIndex: "1",
    webhookUsername: "",
    webhookPassword: "",
    isActive: true,
  });

  // Initialize form data
  useEffect(() => {
    if (phonepeData) {
      setFormData({
        merchantId: phonepeData.merchantId || "",
        saltKey: "", // Don't pre-fill sensitive data
        saltIndex: phonepeData.saltIndex || "1",
        webhookUsername: "", // Don't pre-fill sensitive data
        webhookPassword: "", // Don't pre-fill sensitive data
        isActive: phonepeData.isActive ?? true,
      });
    }
  }, [phonepeData]);

  const updateMutation = useMutation({
    mutationFn: (config: Partial<PhonePeConfig>) =>
      updatePhonePeConfig(restaurantId, config),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["phonepay-config", restaurantId] });
      toast.success("PhonePe configuration saved successfully!");
      // Clear password fields after save
      setFormData((prev) => ({
        ...prev,
        saltKey: "",
        webhookPassword: "",
      }));
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to save PhonePe configuration");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deletePhonePeConfig(restaurantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["phonepay-config", restaurantId] });
      toast.success("PhonePe configuration removed successfully!");
      setFormData({
        merchantId: "",
        saltKey: "",
        saltIndex: "1",
        webhookUsername: "",
        webhookPassword: "",
        isActive: true,
      });
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to remove PhonePe configuration");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.merchantId) {
      toast.error("Merchant ID is required");
      return;
    }

    // If updating existing config, only require fields that are being changed
    if (phonepeData?.configured) {
      // Update only provided fields
      const updateData: Partial<PhonePeConfig> = {
        merchantId: formData.merchantId,
        saltIndex: formData.saltIndex,
        isActive: formData.isActive,
      };

      // Only include sensitive fields if they're being updated
      if (formData.saltKey) {
        updateData.saltKey = formData.saltKey;
      }
      if (formData.webhookUsername) {
        updateData.webhookUsername = formData.webhookUsername;
      }
      if (formData.webhookPassword) {
        updateData.webhookPassword = formData.webhookPassword;
      }

      updateMutation.mutate(updateData);
    } else {
      // New configuration - all fields required
      if (!formData.saltKey || !formData.webhookUsername || !formData.webhookPassword) {
        toast.error("All fields are required for new configuration");
        return;
      }
      updateMutation.mutate(formData);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5" />
              PhonePe Payment Gateway
            </CardTitle>
            <CardDescription>
              Configure PhonePe payment gateway credentials and settings
            </CardDescription>
          </div>
          {phonepeData?.configured && (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => {
                if (confirm("Are you sure you want to remove PhonePe configuration?")) {
                  deleteMutation.mutate();
                }
              }}
              disabled={deleteMutation.isPending}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Remove
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div>
              <Label className="text-base font-semibold">Status</Label>
              <p className="text-sm text-muted-foreground">
                {phonepeData?.configured
                  ? phonepeData.isActive
                    ? "✅ Active and configured"
                    : "⚠️ Configured but inactive"
                  : "❌ Not configured"}
              </p>
            </div>
            <Switch
              checked={formData.isActive}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, isActive: checked })
              }
              disabled={!phonepeData?.configured}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="merchantId">
                Merchant ID <span className="text-destructive">*</span>
              </Label>
              <Input
                id="merchantId"
                value={formData.merchantId}
                onChange={(e) =>
                  setFormData({ ...formData, merchantId: e.target.value })
                }
                placeholder="Your PhonePe Merchant ID"
                required
              />
              <p className="text-xs text-muted-foreground">
                Get this from PhonePe Business Dashboard
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="saltIndex">Salt Index</Label>
              <Input
                id="saltIndex"
                value={formData.saltIndex}
                onChange={(e) =>
                  setFormData({ ...formData, saltIndex: e.target.value })
                }
                placeholder="1"
              />
              <p className="text-xs text-muted-foreground">
                Usually &quot;1&quot; (default)
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="saltKey">
              Salt Key <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <Input
                id="saltKey"
                type={showSaltKey ? "text" : "password"}
                value={formData.saltKey}
                onChange={(e) =>
                  setFormData({ ...formData, saltKey: e.target.value })
                }
                placeholder={phonepeData?.configured ? "Leave blank to keep existing" : "Your PhonePe Salt Key"}
                required={!phonepeData?.configured}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3"
                onClick={() => setShowSaltKey(!showSaltKey)}
              >
                {showSaltKey ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Get this from PhonePe Business Dashboard (encrypted in database)
            </p>
          </div>

          <div className="border-t pt-4 space-y-4">
            <h3 className="font-semibold">Webhook Configuration</h3>
            <p className="text-sm text-muted-foreground">
              Configure webhook credentials for payment notifications
            </p>

            <div className="space-y-2">
              <Label htmlFor="webhookUsername">
                Webhook Username <span className="text-destructive">*</span>
              </Label>
              <Input
                id="webhookUsername"
                value={formData.webhookUsername}
                onChange={(e) =>
                  setFormData({ ...formData, webhookUsername: e.target.value })
                }
                placeholder={phonepeData?.configured ? "Leave blank to keep existing" : "webhook_username"}
                required={!phonepeData?.configured}
              />
              <p className="text-xs text-muted-foreground">
                Username for webhook authentication
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="webhookPassword">
                Webhook Password <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="webhookPassword"
                  type={showPassword ? "text" : "password"}
                  value={formData.webhookPassword}
                  onChange={(e) =>
                    setFormData({ ...formData, webhookPassword: e.target.value })
                  }
                  placeholder={phonepeData?.configured ? "Leave blank to keep existing" : "webhook_password"}
                  required={!phonepeData?.configured}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Password for webhook authentication (encrypted in database)
              </p>
            </div>

            <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <p className="text-sm font-semibold mb-2">Webhook URL:</p>
              <code className="text-xs bg-white dark:bg-gray-800 p-2 rounded block break-all">
                {typeof window !== "undefined"
                  ? `${window.location.origin}/api/payments/webhook/phonepay`
                  : "https://yourdomain.com/api/payments/webhook/phonepay"}
              </code>
              <p className="text-xs text-muted-foreground mt-2">
                Configure this URL in your PhonePe Business Dashboard
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (phonepeData) {
                  setFormData({
                    merchantId: phonepeData.merchantId || "",
                    saltKey: "",
                    saltIndex: phonepeData.saltIndex || "1",
                    webhookUsername: "",
                    webhookPassword: "",
                    isActive: phonepeData.isActive ?? true,
                  });
                }
              }}
            >
              Reset
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Configuration
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

