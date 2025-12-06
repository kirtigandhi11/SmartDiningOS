"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Save, Building2, Bell, Shield, Globe, CreditCard } from "lucide-react";
import { PaymentGatewaySettings } from "./payment-gateway-settings";
import { PaymentMethodsSettings } from "./payment-methods-settings";
import { toast } from "sonner";
import { motion } from "framer-motion";

interface RestaurantSettings {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  logo?: string;
  currency?: string;
  timezone?: string;
  taxRate?: number;
  serviceCharge?: number;
}

async function fetchRestaurantSettings(restaurantId: string) {
  const response = await fetch(`/api/restaurants/${restaurantId}`);
  if (!response.ok) throw new Error("Failed to fetch settings");
  const data = await response.json();
  return data.restaurant;
}

async function updateRestaurantSettings(restaurantId: string, settings: Partial<RestaurantSettings>) {
  const response = await fetch(`/api/restaurants/${restaurantId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(settings),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to update settings");
  }
  return response.json();
}

export function AdminSettings() {
  const queryClient = useQueryClient();
  const [restaurantId, setRestaurantId] = useState<string | null>(null);

  // Get user's restaurant
  const { data: restaurants } = useQuery({
    queryKey: ["restaurants"],
    queryFn: async () => {
      const response = await fetch("/api/restaurants");
      if (!response.ok) throw new Error("Failed to fetch restaurants");
      return response.json();
    },
  });

  // Get restaurant settings
  const { data: restaurant, isLoading } = useQuery({
    queryKey: ["restaurant-settings", restaurantId],
    queryFn: () => fetchRestaurantSettings(restaurantId!),
    enabled: !!restaurantId,
  });

  const updateMutation = useMutation({
    mutationFn: (settings: Partial<RestaurantSettings>) =>
      updateRestaurantSettings(restaurantId!, settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["restaurant-settings", restaurantId] });
      toast.success("Settings saved successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to save settings");
    },
  });

  const [formData, setFormData] = useState<RestaurantSettings>({
    name: "",
    address: "",
    phone: "",
    email: "",
    logo: "",
    currency: "INR",
    timezone: "Asia/Kolkata",
    taxRate: 0,
    serviceCharge: 0,
  });

  // Initialize form data when restaurant loads
  useEffect(() => {
    if (restaurant) {
      const settings = restaurant.settings as any || {};
      setFormData({
        name: restaurant.name || "",
        address: restaurant.address || "",
        phone: restaurant.phone || "",
        email: restaurant.email || "",
        logo: restaurant.logo || "",
        currency: settings.currency || "INR",
        timezone: settings.timezone || "Asia/Kolkata",
        taxRate: settings.taxRate || 0,
        serviceCharge: settings.serviceCharge || 0,
      });
    }
  }, [restaurant]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restaurantId) {
      toast.error("Please select a restaurant");
      return;
    }
    const settingsToSave = {
      ...formData,
      settings: {
        currency: formData.currency,
        timezone: formData.timezone,
        taxRate: formData.taxRate,
        serviceCharge: formData.serviceCharge,
      },
    };
    updateMutation.mutate(settingsToSave);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8">
      <div className="mb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-charcoal mb-2">Settings</h1>
        <p className="text-muted-foreground">Manage your restaurant and system settings</p>
      </div>

      {!restaurantId && restaurants?.restaurants && restaurants.restaurants.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Select Restaurant</CardTitle>
            <CardDescription>Choose a restaurant to manage settings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2">
              {restaurants.restaurants.map((r: any) => (
                <Button
                  key={r.id}
                  variant={restaurantId === r.id ? "default" : "outline"}
                  onClick={() => setRestaurantId(r.id)}
                  className="justify-start"
                >
                  <Building2 className="mr-2 h-4 w-4" />
                  {r.name}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {restaurantId && (
        <Tabs defaultValue="general" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="general">
              <Globe className="mr-2 h-4 w-4" />
              General
            </TabsTrigger>
            <TabsTrigger value="financial">
              <CreditCard className="mr-2 h-4 w-4" />
              Financial
            </TabsTrigger>
            <TabsTrigger value="payments">
              <CreditCard className="mr-2 h-4 w-4" />
              Payments
            </TabsTrigger>
            <TabsTrigger value="notifications">
              <Bell className="mr-2 h-4 w-4" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="security">
              <Shield className="mr-2 h-4 w-4" />
              Security
            </TabsTrigger>
          </TabsList>

          <form onSubmit={handleSubmit}>
            <TabsContent value="general">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>General Settings</CardTitle>
                    <CardDescription>Basic restaurant information</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Restaurant Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address">Address</Label>
                      <Textarea
                        id="address"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        rows={3}
                        placeholder="123 Main Street, City, State, ZIP Code"
                      />
                      <p className="text-xs text-muted-foreground">
                        Complete address helps customers find your restaurant
                      </p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+1 (555) 123-4567"
                      />
                      <p className="text-xs text-muted-foreground">
                        Include country code for international format
                      </p>
                    </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="currency">Currency</Label>
                        <select
                          id="currency"
                          value={formData.currency}
                          onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                          aria-label="Select currency"
                          className="flex h-10 w-full rounded-lg border-2 border-charcoal/10 bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:border-terracotta focus-visible:ring-2 focus-visible:ring-terracotta/20"
                        >
                          <option value="INR">INR - Indian Rupee</option>
                          <option value="USD">USD - US Dollar</option>
                          <option value="EUR">EUR - Euro</option>
                          <option value="GBP">GBP - British Pound</option>
                          <option value="AED">AED - UAE Dirham</option>
                          <option value="SAR">SAR - Saudi Riyal</option>
                          <option value="SGD">SGD - Singapore Dollar</option>
                        </select>
                        <p className="text-xs text-muted-foreground">
                          Currency used for all prices and payments
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="timezone">Timezone</Label>
                        <select
                          id="timezone"
                          value={formData.timezone}
                          onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                          aria-label="Select timezone"
                          className="flex h-10 w-full rounded-lg border-2 border-charcoal/10 bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:border-terracotta focus-visible:ring-2 focus-visible:ring-terracotta/20"
                        >
                          <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                          <option value="Asia/Dubai">Asia/Dubai (GST)</option>
                          <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
                          <option value="America/New_York">America/New_York (EST)</option>
                          <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
                          <option value="Europe/London">Europe/London (GMT)</option>
                          <option value="Europe/Paris">Europe/Paris (CET)</option>
                          <option value="Australia/Sydney">Australia/Sydney (AEST)</option>
                        </select>
                        <p className="text-xs text-muted-foreground">
                          Used for order timestamps and reports
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="logo">Logo URL</Label>
                      <Input
                        id="logo"
                        type="url"
                        value={formData.logo}
                        onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                        placeholder="https://example.com/logo.png"
                      />
                      <p className="text-xs text-muted-foreground">
                        Full URL to your restaurant logo (PNG, JPG, or SVG). Recommended size: 512x512px
                      </p>
                      {formData.logo && (
                        <div className="mt-2">
                          <p className="text-xs text-muted-foreground mb-1">Preview:</p>
                          <div className="relative h-20 w-20 rounded-lg overflow-hidden border-2 border-charcoal/10">
                            <img
                              src={formData.logo}
                              alt="Logo preview"
                              className="h-full w-full object-contain"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = "none";
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            <TabsContent value="financial">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Financial Settings</CardTitle>
                    <CardDescription>Tax rates and service charges</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="taxRate">Tax Rate (%)</Label>
                      <Input
                        id="taxRate"
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={formData.taxRate}
                        onChange={(e) =>
                          setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })
                        }
                      />
                      <p className="text-xs text-muted-foreground">
                        Percentage of tax applied to orders
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="serviceCharge">Service Charge (%)</Label>
                      <Input
                        id="serviceCharge"
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={formData.serviceCharge}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            serviceCharge: parseFloat(e.target.value) || 0,
                          })
                        }
                      />
                      <p className="text-xs text-muted-foreground">
                        Percentage of service charge applied to orders
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            <TabsContent value="notifications">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Notification Settings</CardTitle>
                    <CardDescription>Configure notification preferences</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Email Notifications</Label>
                        <p className="text-sm text-muted-foreground">
                          Receive email notifications for new orders
                        </p>
                      </div>
                      <Switch />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>SMS Notifications</Label>
                        <p className="text-sm text-muted-foreground">
                          Receive SMS notifications for urgent orders
                        </p>
                      </div>
                      <Switch />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Push Notifications</Label>
                        <p className="text-sm text-muted-foreground">
                          Receive browser push notifications
                        </p>
                      </div>
                      <Switch />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            <TabsContent value="payments" className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <PaymentMethodsSettings restaurantId={restaurantId} />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <PaymentGatewaySettings restaurantId={restaurantId} />
              </motion.div>
            </TabsContent>

            <TabsContent value="security">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Security Settings</CardTitle>
                    <CardDescription>Manage security and access controls</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Two-Factor Authentication</Label>
                        <p className="text-sm text-muted-foreground">
                          Require 2FA for admin accounts
                        </p>
                      </div>
                      <Switch />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Session Timeout</Label>
                        <p className="text-sm text-muted-foreground">
                          Auto-logout after inactivity
                        </p>
                      </div>
                      <Switch checked={true} />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            <div className="flex justify-end gap-3 mt-6">
              <Button type="button" variant="outline" onClick={() => window.location.reload()}>
                Cancel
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
                    Save Settings
                  </>
                )}
              </Button>
            </div>
          </form>
        </Tabs>
      )}
    </div>
  );
}

