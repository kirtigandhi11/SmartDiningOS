"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Navigation, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

interface OrderMapTrackingProps {
  restaurantAddress?: string;
  deliveryAddress?: string;
  estimatedDeliveryTime?: Date;
  orderStatus: string;
}

export function OrderMapTracking({
  restaurantAddress,
  deliveryAddress,
  estimatedDeliveryTime,
  orderStatus,
}: OrderMapTrackingProps) {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapUrl, setMapUrl] = useState<string>("");

  useEffect(() => {
    // Get user location for map
    if (navigator.geolocation && orderStatus === "READY" || orderStatus === "SERVED") {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        () => {
          // Location access denied or unavailable
        }
      );
    }
  }, [orderStatus]);

  useEffect(() => {
    // Generate map URL (Google Maps or OpenStreetMap)
    if (restaurantAddress) {
      const encodedAddress = encodeURIComponent(restaurantAddress);
      // Using Google Maps (can switch to OpenStreetMap for free alternative)
      const url = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
      setMapUrl(url);
    }
  }, [restaurantAddress]);

  const openInMaps = () => {
    if (mapUrl) {
      window.open(mapUrl, "_blank");
    }
  };

  const openDirections = () => {
    if (restaurantAddress) {
      const encodedAddress = encodeURIComponent(restaurantAddress);
      const url = `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;
      window.open(url, "_blank");
    }
  };

  // Only show map for pickup/delivery orders
  const showMap = orderStatus === "READY" || orderStatus === "SERVED";

  if (!showMap) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Location & Directions
        </CardTitle>
        <CardDescription>
          {orderStatus === "READY"
            ? "Your order is ready for pickup"
            : "Track your order location"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Restaurant Address */}
        {restaurantAddress && (
          <div className="space-y-2">
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm font-medium">Restaurant Location</p>
                <p className="text-sm text-muted-foreground">{restaurantAddress}</p>
              </div>
            </div>
          </div>
        )}

        {/* Estimated Time */}
        {estimatedDeliveryTime && (
          <div className="flex items-center gap-2 p-3 bg-primary/5 border border-primary/20 rounded-lg">
            <Clock className="h-4 w-4 text-primary" />
            <div>
              <p className="text-sm font-medium">Estimated Arrival</p>
              <p className="text-xs text-muted-foreground">
                {new Date(estimatedDeliveryTime).toLocaleTimeString()}
              </p>
            </div>
          </div>
        )}

        {/* Map Preview Placeholder */}
        <div className="aspect-video bg-muted rounded-lg flex items-center justify-center relative overflow-hidden">
          {mapUrl ? (
            <>
              <iframe
                src={`https://www.google.com/maps/embed/v1/place?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "YOUR_API_KEY"}&q=${encodeURIComponent(restaurantAddress || "")}`}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0"
              />
              <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                <Badge variant="secondary" className="text-xs">
                  Interactive Map
                </Badge>
              </div>
            </>
          ) : (
            <div className="text-center space-y-2">
              <MapPin className="h-12 w-12 mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Map loading...</p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button onClick={openInMaps} variant="outline" className="flex-1">
            <MapPin className="h-4 w-4 mr-2" />
            View Map
          </Button>
          <Button onClick={openDirections} variant="outline" className="flex-1">
            <Navigation className="h-4 w-4 mr-2" />
            Directions
          </Button>
        </div>

        {/* Note */}
        <p className="text-xs text-muted-foreground text-center">
          💡 Click buttons above to open in your maps app
        </p>
      </CardContent>
    </Card>
  );
}

