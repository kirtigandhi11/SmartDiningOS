"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QrCode, Search, MapPin, UtensilsCrossed } from "lucide-react";
import { EnhancedQRScanner } from "@/components/customer/enhanced-qr-scanner";
import { TableFallbackSelector } from "@/components/customer/table-fallback-selector";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { cacheMenuData, isOnline } from "@/lib/offline/offline-manager";

export default function DiscoverPage() {
  const router = useRouter();
  const [showScanner, setShowScanner] = useState(false);
  const [showTableSelector, setShowTableSelector] = useState(false);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [restaurantName, setRestaurantName] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [online, setOnline] = useState(true);

  useEffect(() => {
    // Check online status
    setOnline(isOnline());

    // Try to get restaurant from URL params
    const params = new URLSearchParams(window.location.search);
    const restaurant = params.get("restaurant");
    if (restaurant) {
      setRestaurantId(restaurant);
      fetchRestaurantInfo(restaurant);
    }

    // Pre-cache menu data when online
    if (online && restaurant) {
      preCacheMenuData(restaurant);
    }

    // Listen for online/offline
    const handleOnline = () => {
      setOnline(true);
      if (restaurant) {
        preCacheMenuData(restaurant);
      }
    };
    const handleOffline = () => setOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const fetchRestaurantInfo = async (id: string) => {
    try {
      const response = await fetch(`/api/restaurants/${id}`);
      if (response.ok) {
        const data = await response.json();
        setRestaurantName(data.restaurant?.name || "");
      }
    } catch (error) {
      console.error("Failed to fetch restaurant info:", error);
    }
  };

  const preCacheMenuData = async (restaurantId: string) => {
    try {
      const [menuResponse, tablesResponse] = await Promise.all([
        fetch(`/api/menu/items?restaurantId=${restaurantId}`),
        fetch(`/api/tables?restaurantId=${restaurantId}`),
      ]);

      if (menuResponse.ok && tablesResponse.ok) {
        const menuData = await menuResponse.json();
        const tablesData = await tablesResponse.json();

        await cacheMenuData({
          menuItems: menuData.items || [],
          tables: tablesData.tables || [],
        });
      }
    } catch (error) {
      console.error("Failed to pre-cache menu:", error);
    }
  };

  const handleQRScan = (data: string) => {
    // Parse QR code data
    try {
      const url = new URL(data, window.location.origin);
      const tableNumber = url.pathname.split("/table/")[1]?.split("?")[0];
      const restaurant = url.searchParams.get("restaurant");

      if (tableNumber && restaurant) {
        router.push(`/table/${tableNumber}?restaurant=${restaurant}`);
      } else {
        // Try to extract table number from data
        const match = data.match(/table[\/\s](\d+)/i);
        if (match) {
          router.push(`/table/${match[1]}${restaurantId ? `?restaurant=${restaurantId}` : ""}`);
        }
      }
    } catch {
      // If parsing fails, try direct navigation
      if (data.startsWith("/table/")) {
        router.push(data);
      }
    }
  };

  const handleTableSelect = (tableNumber: number) => {
    router.push(`/table/${tableNumber}${restaurantId ? `?restaurant=${restaurantId}` : ""}`);
  };

  const handleManualEntry = () => {
    const tableNumber = prompt("Enter your table number:");
    if (tableNumber) {
      const num = parseInt(tableNumber);
      if (!isNaN(num) && num > 0) {
        handleTableSelect(num);
      } else {
        alert("Please enter a valid table number");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold mb-2">Welcome to {restaurantName || "SmartDiningOS"}</h1>
          <p className="text-muted-foreground">
            Scan the QR code on your table or select your table number to start ordering
          </p>
          {!online && (
            <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
              <span className="text-sm text-yellow-600">⚠️ Offline mode - Using cached menu</span>
            </div>
          )}
        </motion.div>

        {/* Main Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* QR Scanner Card */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <QrCode className="h-5 w-5" />
                  Scan QR Code
                </CardTitle>
                <CardDescription>
                  Use your camera to scan the QR code on your table
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={() => setShowScanner(true)}
                  className="w-full"
                  size="lg"
                >
                  <QrCode className="h-4 w-4 mr-2" />
                  Start Scanning
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Table Selector Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UtensilsCrossed className="h-5 w-5" />
                  Select Table
                </CardTitle>
                <CardDescription>
                  Can&apos;t scan? Browse available tables or enter your table number
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  onClick={() => setShowTableSelector(true)}
                  variant="outline"
                  className="w-full"
                >
                  <Search className="h-4 w-4 mr-2" />
                  Browse Tables
                </Button>
                <Button
                  onClick={handleManualEntry}
                  variant="ghost"
                  className="w-full"
                >
                  Enter Table Number
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* QR Scanner Modal */}
        {showScanner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowScanner(false)}
          >
            <div onClick={(e) => e.stopPropagation()}>
              <EnhancedQRScanner
                onScan={handleQRScan}
                onClose={() => setShowScanner(false)}
                restaurantId={restaurantId || undefined}
                restaurantName={restaurantName}
                showFallback={true}
              />
            </div>
          </motion.div>
        )}

        {/* Table Selector */}
        {showTableSelector && restaurantId && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <TableFallbackSelector
              restaurantId={restaurantId}
              restaurantName={restaurantName}
              onTableSelect={handleTableSelect}
            />
            <div className="text-center mt-4">
              <Button
                variant="ghost"
                onClick={() => setShowTableSelector(false)}
              >
                Close
              </Button>
            </div>
          </motion.div>
        )}

        {/* Info Cards */}
        <div className="grid md:grid-cols-3 gap-4 mt-8">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-2">
                <QrCode className="h-8 w-8 mx-auto text-primary" />
                <h3 className="font-semibold">Quick Scan</h3>
                <p className="text-sm text-muted-foreground">
                  Scan the QR code for instant menu access
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-2">
                <MapPin className="h-8 w-8 mx-auto text-primary" />
                <h3 className="font-semibold">Table Selection</h3>
                <p className="text-sm text-muted-foreground">
                  Choose your table if QR code is damaged
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-2">
                <UtensilsCrossed className="h-8 w-8 mx-auto text-primary" />
                <h3 className="font-semibold">Offline Ready</h3>
                <p className="text-sm text-muted-foreground">
                  Menu works even without internet
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

