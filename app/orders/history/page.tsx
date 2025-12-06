"use client";

export const dynamic = 'force-dynamic';

import { OrderHistory } from "@/components/customer/order-history";
import { PreferencesPanel } from "@/components/customer/preferences-panel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Settings, History } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function OrderHistoryPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [showPreferences, setShowPreferences] = useState(false);

  if (!session?.user) {
    router.push("/auth/login");
    return null;
  }

  return (
    <div className="min-h-screen bg-sand">
      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <History className="h-6 w-6 text-terracotta" />
              <h1 className="text-2xl md:text-3xl font-bold text-charcoal">
                Order History
              </h1>
            </div>
            <Button
              variant="outline"
              onClick={() => setShowPreferences(!showPreferences)}
              className="flex items-center gap-2"
            >
              <Settings className="h-4 w-4" />
              Preferences
            </Button>
          </div>

          {/* Preferences Panel */}
          <AnimatePresence>
            {showPreferences && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <PreferencesPanel onClose={() => setShowPreferences(false)} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Order History */}
          <Card className="border-0 shadow-lg">
            <CardContent className="pt-6">
              <OrderHistory limit={50} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

