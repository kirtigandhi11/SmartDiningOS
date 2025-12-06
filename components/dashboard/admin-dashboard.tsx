"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { 
  ShoppingBag, 
  DollarSign, 
  Clock, 
  Users, 
  TrendingUp,
  Utensils,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle,
  CheckCircle2,
  Activity
} from "lucide-react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { format } from "date-fns";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useEffect, useState, useMemo, Suspense } from "react";
import { useKitchenSocket } from "@/hooks/use-kitchen-socket";
import { toast } from "sonner";
import dynamic from "next/dynamic";

// Lazy load heavy chart components
const RevenueChart = dynamic(() => import("./revenue-chart").then(mod => ({ default: mod.RevenueChart })), {
  loading: () => <ChartSkeleton />,
  ssr: false,
});

const OrderTrendsChart = dynamic(() => import("./order-trends-chart").then(mod => ({ default: mod.OrderTrendsChart })), {
  loading: () => <ChartSkeleton />,
  ssr: false,
});

const OrderStatusPie = dynamic(() => import("./order-status-pie").then(mod => ({ default: mod.OrderStatusPie })), {
  loading: () => <ChartSkeleton />,
  ssr: false,
});

// Skeleton loader for charts
function ChartSkeleton() {
  return (
    <Card className="glass border-white/20 shadow-modern">
      <CardHeader className="bg-gradient-to-r from-gray-50/50 to-transparent border-b border-white/10">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-4 w-24 mt-2" />
      </CardHeader>
      <CardContent className="pt-6">
        <Skeleton className="h-[250px] w-full rounded-lg" />
      </CardContent>
    </Card>
  );
}

async function fetchAdminStats() {
  const response = await fetch("/api/dashboard/stats");
  if (!response.ok) {
    throw new Error("Failed to fetch stats");
  }
  return response.json();
}

export function AdminDashboard() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [mounted, setMounted] = useState(false);
  
  // Get restaurant ID for socket connection (you may need to fetch this)
  const restaurantId = "default"; // TODO: Get from context or props
  
  const { socket, isConnected } = useKitchenSocket(restaurantId);

  // Prevent hydration mismatch by only rendering client-side content after mount
  useEffect(() => {
    setMounted(true);
  }, []);
  
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin-dashboard-stats"],
    queryFn: fetchAdminStats,
    refetchInterval: 30000, // Refresh every 30 seconds (reduced from 10s)
    staleTime: 15000, // Consider data fresh for 15 seconds
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
  });

  // Memoize computed values to prevent unnecessary recalculations
  const revenueChange = useMemo(() => {
    if (!stats?.weekRevenue || !stats?.todayRevenue) return 0;
    return ((stats.todayRevenue / (stats.weekRevenue / 7)) - 1) * 100;
  }, [stats?.weekRevenue, stats?.todayRevenue]);

  // Listen for real-time order updates - debounced to prevent excessive updates
  useEffect(() => {
    if (!socket || !isConnected) return;

    let updateTimeout: NodeJS.Timeout;

    const handleOrderUpdate = (data: any) => {
      // Debounce updates to prevent excessive refetches
      clearTimeout(updateTimeout);
      updateTimeout = setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["admin-dashboard-stats"] });
      }, 1000); // Wait 1 second before refetching
      
      // Show notification for status changes
      if (data?.status) {
        const message = `Order ${data.orderId} status updated to ${data.status}`;
        toast.info(message, { duration: 3000 });
      }
    };

    const handleNewOrder = (data: any) => {
      // Immediate update for new orders
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard-stats"] });
      
      const message = `New order received: ${data.orderId}`;
      toast.success(message, { duration: 4000 });
    };

    socket.on("order-updated", handleOrderUpdate);
    socket.on("new-order-notification", handleNewOrder);

    return () => {
      clearTimeout(updateTimeout);
      socket.off("order-updated", handleOrderUpdate);
      socket.off("new-order-notification", handleNewOrder);
    };
  }, [socket, isConnected, queryClient]);

  // Memoize recent orders to prevent unnecessary re-renders
  const recentOrders = useMemo(() => stats?.recentOrders || [], [stats?.recentOrders]);
  const topItems = useMemo(() => stats?.topItems || [], [stats?.topItems]);

  // Don't render until mounted to prevent hydration errors
  if (!mounted) {
    return (
      <div className="space-y-4 md:space-y-6">
        <div className="grid gap-3 md:gap-4 grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="glass border-white/20 shadow-modern">
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent className="pt-4">
                <Skeleton className="h-8 w-32 mb-2" />
                <Skeleton className="h-4 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Connection Status Banner */}
      {isConnected && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 px-3 md:px-4 py-2 bg-green-50 border border-green-200 rounded-lg text-xs md:text-sm text-green-700"
        >
          <Activity className="h-3 w-3 md:h-4 md:w-4 animate-pulse" />
          <span className="font-medium">Real-time updates active</span>
        </motion.div>
      )}

      {/* Stats Grid - Mobile Optimized */}
      <div className="grid gap-3 md:gap-4 grid-cols-2 lg:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="glass border-white/20 shadow-modern hover:shadow-modern-lg transition-all duration-300 hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-r from-green-50/50 to-transparent rounded-t-lg border-b border-white/10">
              <CardTitle className="text-sm font-semibold text-muted-foreground">
                Today&apos;s Revenue
              </CardTitle>
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500/20 to-green-600/20 flex items-center justify-center">
                <DollarSign className="h-4 w-4 text-green-600" />
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              {isLoading ? (
                <>
                  <Skeleton className="h-8 w-32 mb-2" />
                  <Skeleton className="h-4 w-24" />
                </>
              ) : (
                <>
                  <div className="text-2xl font-bold bg-gradient-to-r from-charcoal to-charcoal/80 bg-clip-text text-transparent">
                    ₹{stats?.todayRevenue?.toFixed(2) || "0.00"}
                  </div>
                  <div className="flex items-center gap-1 text-xs mt-2">
                    {revenueChange >= 0 ? (
                      <ArrowUpRight className="h-3 w-3 text-green-600" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3 text-red-600" />
                    )}
                    <span className={`font-medium ${revenueChange >= 0 ? "text-green-600" : "text-red-600"}`}>
                      {Math.abs(revenueChange).toFixed(1)}% vs avg
                    </span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className={cn(
            "glass border-white/20 shadow-modern hover:shadow-modern-lg transition-all duration-300 hover:-translate-y-1",
            stats?.pendingOrders > 0 && "border-amber-200 bg-gradient-to-br from-amber-50/30 to-transparent"
          )}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-r from-amber-50/50 to-transparent rounded-t-lg border-b border-white/10">
              <CardTitle className="text-sm font-semibold text-muted-foreground">
                Pending Orders
              </CardTitle>
              <div className={cn(
                "w-8 h-8 rounded-lg bg-gradient-to-br flex items-center justify-center",
                stats?.pendingOrders > 0 
                  ? "from-amber-500/30 to-amber-600/30 animate-pulse" 
                  : "from-amber-500/20 to-amber-600/20"
              )}>
                {stats?.pendingOrders > 0 ? (
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                ) : (
                  <Clock className="h-4 w-4 text-amber-600" />
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              {isLoading ? (
                <>
                  <Skeleton className="h-8 w-16 mb-2" />
                  <Skeleton className="h-4 w-32" />
                </>
              ) : (
                <>
                  <div className={cn(
                    "text-2xl font-bold bg-clip-text text-transparent",
                    stats?.pendingOrders > 0 
                      ? "bg-gradient-to-r from-amber-700 to-amber-600" 
                      : "bg-gradient-to-r from-charcoal to-charcoal/80"
                  )}>
                    {stats?.pendingOrders || 0}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    {stats?.pendingOrders > 0 ? (
                      <>
                        <AlertCircle className="h-3 w-3 text-amber-600 animate-pulse" />
                        <p className="text-xs text-amber-600 font-semibold">
                          Requires immediate attention
                        </p>
                      </>
                    ) : (
                      <p className="text-xs text-muted-foreground font-medium">
                        All orders processed
                      </p>
                    )}
                  </div>
                </>
              )}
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
                Active Tables
              </CardTitle>
              <Users className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-charcoal">
                {stats?.activeTables || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Currently occupied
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
                Menu Items
              </CardTitle>
              <Utensils className="h-4 w-4 text-terracotta" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-charcoal">
                {stats?.totalMenuItems || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Available items
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Section - Mobile Responsive - Lazy Loaded */}
      {!isLoading && (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div className="md:col-span-2">
              <Suspense fallback={<ChartSkeleton />}>
                <RevenueChart />
              </Suspense>
            </div>
            <div className="md:col-span-1">
              <Suspense fallback={<ChartSkeleton />}>
                <OrderStatusPie
                  data={{
                    pending: stats?.pendingOrders || 0,
                    preparing: 0,
                    ready: 0,
                    completed: (stats?.todayOrders || 0) - (stats?.pendingOrders || 0),
                  }}
                />
              </Suspense>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
            <Suspense fallback={<ChartSkeleton />}>
              <OrderTrendsChart />
            </Suspense>
          </div>
        </>
      )}

      {/* Revenue Overview */}
      <div className="grid gap-3 md:gap-4 grid-cols-1 sm:grid-cols-3">
        <Card className="glass border-white/20 shadow-modern hover:shadow-modern-lg transition-all duration-300">
          <CardHeader className="bg-gradient-to-r from-blue-50/50 to-transparent border-b border-white/10">
            <CardTitle className="text-base font-semibold">Today</CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold bg-gradient-to-r from-charcoal to-charcoal/80 bg-clip-text text-transparent">
              ₹{stats?.todayRevenue?.toFixed(2) || "0.00"}
            </div>
            <p className="text-xs text-muted-foreground mt-2 font-medium">
              {stats?.todayOrders || 0} orders
            </p>
          </CardContent>
        </Card>

        <Card className="glass border-white/20 shadow-modern hover:shadow-modern-lg transition-all duration-300">
          <CardHeader className="bg-gradient-to-r from-purple-50/50 to-transparent border-b border-white/10">
            <CardTitle className="text-base font-semibold">This Week</CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold bg-gradient-to-r from-charcoal to-charcoal/80 bg-clip-text text-transparent">
              ₹{stats?.weekRevenue?.toFixed(2) || "0.00"}
            </div>
            <p className="text-xs text-muted-foreground mt-2 font-medium">
              Average: ₹{stats?.weekRevenue ? (stats.weekRevenue / 7).toFixed(2) : "0.00"}/day
            </p>
          </CardContent>
        </Card>

        <Card className="glass border-white/20 shadow-modern hover:shadow-modern-lg transition-all duration-300">
          <CardHeader className="bg-gradient-to-r from-green-50/50 to-transparent border-b border-white/10">
            <CardTitle className="text-base font-semibold">This Month</CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold bg-gradient-to-r from-charcoal to-charcoal/80 bg-clip-text text-transparent">
              ₹{stats?.monthRevenue?.toFixed(2) || "0.00"}
            </div>
            <p className="text-xs text-muted-foreground mt-2 font-medium">
              Total revenue
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="glass border-white/20 shadow-modern">
        <CardHeader className="bg-gradient-to-r from-terracotta/5 to-transparent border-b border-white/10">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-bold">Quick Actions</CardTitle>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Activity className="h-3 w-3 text-green-500 animate-pulse" />
              <span>Live Updates</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-4 md:pt-6">
          <div className="grid gap-2 md:gap-3 grid-cols-2 lg:grid-cols-4">
            <Button
              variant="outline"
              className={cn(
                "h-auto py-4 md:py-6 flex flex-col items-center gap-2 md:gap-3 border-white/20 hover:bg-blue-50 hover:border-blue-300 transition-all group relative",
                stats?.pendingOrders > 0 && "border-blue-200 bg-blue-50/50"
              )}
              onClick={() => router.push("/orders")}
            >
              {stats?.pendingOrders > 0 && (
                <span className="absolute -top-1 -right-1 md:-top-2 md:-right-2 h-4 w-4 md:h-5 md:w-5 bg-red-500 text-white text-[8px] md:text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce">
                  {stats.pendingOrders > 9 ? "9+" : stats.pendingOrders}
                </span>
              )}
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-600/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <ShoppingBag className="h-4 w-4 md:h-5 md:w-5 text-blue-600" />
              </div>
              <span className="text-xs md:text-sm font-semibold text-center">View Orders</span>
              {stats?.pendingOrders > 0 && (
                <span className="text-[10px] md:text-xs text-red-600 font-medium text-center">Action Required</span>
              )}
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 md:py-6 flex flex-col items-center gap-2 md:gap-3 border-white/20 hover:bg-terracotta/10 hover:border-terracotta/30 transition-all group"
              onClick={() => router.push("/menu")}
            >
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-gradient-to-br from-terracotta/20 to-terracotta/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Utensils className="h-4 w-4 md:h-5 md:w-5 text-terracotta" />
              </div>
              <span className="text-xs md:text-sm font-semibold text-center">Manage Menu</span>
              <span className="text-[10px] md:text-xs text-muted-foreground text-center">{stats?.totalMenuItems || 0} items</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 md:py-6 flex flex-col items-center gap-2 md:gap-3 border-white/20 hover:bg-purple-50 hover:border-purple-300 transition-all group"
              onClick={() => router.push("/tables")}
            >
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-gradient-to-br from-purple-500/20 to-purple-600/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Users className="h-4 w-4 md:h-5 md:w-5 text-purple-600" />
              </div>
              <span className="text-xs md:text-sm font-semibold text-center">Manage Tables</span>
              <span className="text-[10px] md:text-xs text-muted-foreground text-center">{stats?.activeTables || 0} active</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 md:py-6 flex flex-col items-center gap-2 md:gap-3 border-white/20 hover:bg-orange-50 hover:border-orange-300 transition-all group"
              onClick={() => router.push("/kitchen")}
            >
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-gradient-to-br from-orange-500/20 to-orange-600/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Clock className="h-4 w-4 md:h-5 md:w-5 text-orange-600" />
              </div>
              <span className="text-xs md:text-sm font-semibold text-center">Kitchen View</span>
              <span className="text-[10px] md:text-xs text-muted-foreground text-center">Real-time</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Orders & Top Items */}
      <div className="grid gap-3 md:gap-4 grid-cols-1 lg:grid-cols-2">
        {/* Recent Orders */}
        <Card className="glass border-white/20 shadow-modern">
          <CardHeader className="bg-gradient-to-r from-terracotta/5 to-transparent border-b border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-bold">Recent Orders</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats?.pendingOrders > 0 && (
                    <span className="text-red-600 font-semibold">
                      {stats.pendingOrders} require attention
                    </span>
                  )}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="hover:bg-terracotta/10"
                onClick={() => router.push("/orders")}
              >
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-white/10">
                    <div className="flex-1 min-w-0">
                      <Skeleton className="h-4 w-24 mb-2" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                    <div className="text-right ml-4">
                      <Skeleton className="h-4 w-16 mb-2" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recentOrders.length > 0 ? (
              <div className="space-y-2">
                {recentOrders.map((order: any) => {
                  const isPending = ["PENDING", "CONFIRMED", "PREPARING"].includes(order.status);
                  return (
                    <div
                      key={order.id}
                      className={cn(
                        "flex items-center justify-between p-3 rounded-lg glass border cursor-pointer transition-all duration-200 hover:shadow-sm hover:-translate-y-0.5",
                        isPending 
                          ? "border-amber-200 bg-amber-50/30 hover:bg-amber-50/50" 
                          : "border-white/10 hover:bg-white/50"
                      )}
                      onClick={() => router.push(`/order/${order.id}`)}
                    >
                              <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-xs md:text-sm truncate text-charcoal">
                            {order.orderNumber}
                          </p>
                          {isPending && (
                            <span className="h-2 w-2 bg-amber-500 rounded-full animate-pulse flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-[10px] md:text-xs text-muted-foreground mt-0.5">
                          Table {order.table?.number || "N/A"} • {mounted && order.createdAt ? format(new Date(order.createdAt), "HH:mm") : "--:--"}
                        </p>
                      </div>
                      <div className="text-right ml-2 md:ml-4 flex-shrink-0">
                        <p className="font-bold text-xs md:text-sm text-charcoal">
                          ₹{order.finalAmount?.toFixed(2) || order.totalAmount.toFixed(2)}
                        </p>
                        <p className={cn(
                          "text-[10px] md:text-xs capitalize mt-0.5 font-medium",
                          isPending ? "text-amber-600" : "text-muted-foreground"
                        )}>
                          {order.status.toLowerCase()}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No recent orders
              </p>
            )}
          </CardContent>
        </Card>

        {/* Top Selling Items */}
        <Card className="glass border-white/20 shadow-modern">
          <CardHeader className="bg-gradient-to-r from-terracotta/5 to-transparent border-b border-white/10">
            <CardTitle className="text-lg font-bold">Top Selling Items</CardTitle>
            <p className="text-xs text-muted-foreground mt-1 font-medium">This week</p>
          </CardHeader>
          <CardContent className="pt-4">
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-white/10">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-12 w-12 rounded-lg" />
                    <div className="flex-1 min-w-0">
                      <Skeleton className="h-4 w-32 mb-2" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                ))}
              </div>
            ) : topItems.length > 0 ? (
              <div className="space-y-2">
                {topItems.map((item: any, index: number) => (
                  <div
                    key={item.menuItemId}
                    className="flex items-center gap-3 p-3 rounded-lg glass border border-white/10 hover:bg-white/50 transition-all duration-200 hover:shadow-sm"
                  >
                    <div className="flex-shrink-0 w-6 h-6 md:w-8 md:h-8 rounded-full bg-gradient-to-br from-terracotta/20 to-terracotta/10 flex items-center justify-center text-[10px] md:text-xs font-bold text-terracotta shadow-sm">
                      {index + 1}
                    </div>
                    {item.menuItem?.image && (
                      <div className="relative h-10 w-10 md:h-12 md:w-12 rounded-lg overflow-hidden flex-shrink-0 ring-2 ring-white/20">
                        <Image
                          src={item.menuItem.image}
                          alt={item.menuItem.name}
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-xs md:text-sm truncate text-charcoal">
                        {item.menuItem?.name || "Unknown"}
                      </p>
                      <p className="text-[10px] md:text-xs text-muted-foreground mt-0.5">
                        {item.quantity} sold
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No data available
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

