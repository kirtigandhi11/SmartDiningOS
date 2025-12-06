"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { WifiOff, RefreshCw, Home } from "lucide-react";
import { useRouter } from "next/navigation";
import { getCachedMenuData, isOnline } from "@/lib/offline/offline-manager";
import { motion } from "framer-motion";

export default function OfflinePage() {
  const router = useRouter();
  const [hasCachedData, setHasCachedData] = useState(false);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    // Check online status
    setOnline(isOnline());

    // Check for cached data
    getCachedMenuData().then((cached) => {
      setHasCachedData(!!cached);
    });

    // Listen for online/offline events
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleRetry = () => {
    if (online) {
      router.refresh();
      router.push('/');
    }
  };

  const handleUseCached = () => {
    // Navigate to cached menu view
    router.push('/?offline=true');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background to-muted/20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="rounded-full bg-muted p-4">
                <WifiOff className="h-8 w-8 text-muted-foreground" />
              </div>
            </div>
            <CardTitle>You&apos;re Offline</CardTitle>
            <CardDescription>
              No internet connection detected
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center space-y-2">
              <p className="text-sm text-muted-foreground">
                Don&apos;t worry! You can still browse the menu using cached data.
              </p>
            </div>

            {hasCachedData && (
              <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                <p className="text-sm text-green-600 font-medium mb-2">
                  ✓ Cached menu available
                </p>
                <p className="text-xs text-muted-foreground">
                  You can view the menu even without internet connection
                </p>
              </div>
            )}

            <div className="flex flex-col gap-2">
              {hasCachedData && (
                <Button onClick={handleUseCached} className="w-full">
                  View Cached Menu
                </Button>
              )}
              
              <Button
                onClick={handleRetry}
                variant={online ? "default" : "outline"}
                disabled={!online}
                className="w-full"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${online ? 'animate-spin' : ''}`} />
                {online ? 'Retry Connection' : 'Waiting for Connection...'}
              </Button>

              <Button
                onClick={() => router.push('/')}
                variant="ghost"
                className="w-full"
              >
                <Home className="h-4 w-4 mr-2" />
                Go Home
              </Button>
            </div>

            <div className="pt-4 border-t">
              <p className="text-xs text-muted-foreground text-center">
                💡 Tip: The menu is automatically cached when you visit online.
                Make sure to browse the menu once while online for offline access.
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

