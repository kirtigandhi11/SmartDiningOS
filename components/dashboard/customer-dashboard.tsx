"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { OrderHistory } from "@/components/customer/order-history";
import { PreferencesPanel } from "@/components/customer/preferences-panel";
import { useSession } from "next-auth/react";
import { 
  ShoppingBag, 
  Calendar, 
  TrendingUp, 
  Settings, 
  History,
  Gift,
  Loader2 
} from "lucide-react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useState } from "react";
import { format } from "date-fns";

async function fetchCustomerStats() {
  const response = await fetch("/api/dashboard/stats");
  if (!response.ok) {
    throw new Error("Failed to fetch stats");
  }
  return response.json();
}

export function CustomerDashboard() {
  const router = useRouter();
  const { data: session } = useSession();
  const [showPreferences, setShowPreferences] = useState(false);
  
  const userId = session?.user ? (session.user as any).id : undefined;
  
  const { data: stats, isLoading } = useQuery({
    queryKey: ["customer-dashboard-stats"],
    queryFn: fetchCustomerStats,
    enabled: !!userId,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Orders
              </CardTitle>
              <ShoppingBag className="h-4 w-4 text-terracotta" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-charcoal">
                {stats?.totalOrders || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                All time orders
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Today&apos;s Orders
              </CardTitle>
              <Calendar className="h-4 w-4 text-terracotta" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-charcoal">
                {stats?.todayOrders || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Orders placed today
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Spent
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-terracotta" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-charcoal">
                ₹{stats?.totalSpent?.toFixed(2) || "0.00"}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Lifetime spending
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Loyalty Points
              </CardTitle>
              <Gift className="h-4 w-4 text-terracotta" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-charcoal">
                {stats?.loyaltyPoints || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Available points
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            <Button
              variant="outline"
              className="h-auto py-4 flex flex-col items-center gap-2"
              onClick={() => router.push("/orders/history")}
            >
              <History className="h-5 w-5" />
              <span className="text-sm font-medium">Order History</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex flex-col items-center gap-2"
              onClick={() => setShowPreferences(!showPreferences)}
            >
              <Settings className="h-5 w-5" />
              <span className="text-sm font-medium">Preferences</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex flex-col items-center gap-2"
              onClick={() => router.push("/")}
            >
              <ShoppingBag className="h-5 w-5" />
              <span className="text-sm font-medium">Browse Menu</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex flex-col items-center gap-2"
              onClick={() => router.push("/orders/history")}
            >
              <Gift className="h-5 w-5" />
              <span className="text-sm font-medium">Rewards</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Preferences Panel */}
      {showPreferences && userId && (
        <PreferencesPanel userId={userId} onClose={() => setShowPreferences(false)} />
      )}

      {/* Recent Orders */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Orders</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/orders/history")}
            >
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {stats?.recentOrders && stats.recentOrders.length > 0 ? (
            <div className="space-y-3">
              {stats.recentOrders.map((order: any) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-sand/30 cursor-pointer transition-colors"
                  onClick={() => router.push(`/order/${order.id}`)}
                >
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{order.orderNumber}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.restaurant?.name} • {format(new Date(order.createdAt), "MMM dd, yyyy")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm">₹{order.totalAmount.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">{order.status}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No recent orders
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

