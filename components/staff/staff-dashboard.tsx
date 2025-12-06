"use client";

import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getStaffDashboard, getStaffNotifications, updateTableStatus } from "@/lib/api/staff";
import { useStaffSocket } from "@/hooks/use-staff-socket";
import { TableGrid } from "./table-grid";
import { ActiveOrdersList } from "./active-orders-list";
import { OrderQueue } from "./order-queue";
import { QuickActions } from "./quick-actions";
import { NotificationsPanel } from "./notifications-panel";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, RefreshCw, Users, Package, Bell } from "lucide-react";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

interface StaffDashboardProps {
  restaurantId: string;
}

export function StaffDashboard({ restaurantId }: StaffDashboardProps) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Real-time socket connection
  const {
    isConnected,
    newOrderNotifications,
    orderUpdates,
    tableStatusUpdates,
    clearNewOrderNotifications,
    clearOrderUpdates,
    clearTableStatusUpdates,
  } = useStaffSocket(restaurantId);

  // Fetch dashboard data
  const {
    data: dashboardData,
    isLoading: dashboardLoading,
    error: dashboardError,
    refetch: refetchDashboard,
  } = useQuery({
    queryKey: ["staff-dashboard", restaurantId],
    queryFn: () => getStaffDashboard({ restaurantId }),
    refetchInterval: 5000, // Refetch every 5 seconds
  });

  // Fetch notifications
  const {
    data: notificationsData,
    isLoading: notificationsLoading,
    refetch: refetchNotifications,
  } = useQuery({
    queryKey: ["staff-notifications", restaurantId],
    queryFn: () => getStaffNotifications({ restaurantId }),
    refetchInterval: 10000, // Refetch every 10 seconds
  });

  // Table status update mutation
  const statusUpdateMutation = useMutation({
    mutationFn: ({ tableId, status }: { tableId: string; status: string }) =>
      updateTableStatus(tableId, status as "available" | "occupied" | "reserved" | "cleaning"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["staff-tables"] });
      queryClient.invalidateQueries({ queryKey: ["tables"] });
      toast.success("Table status updated");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update table status");
    },
  });

  const dashboard = dashboardData?.dashboard;
  const notifications = notificationsData?.notifications || [];
  const unreadCount = notificationsData?.unreadCount || 0;

  const handleRefresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["staff-dashboard"] });
    await queryClient.invalidateQueries({ queryKey: ["staff-notifications"] });
    await refetchDashboard();
    await refetchNotifications();
  };

  const handleTableStatusChange = (tableId: string, status: string) => {
    statusUpdateMutation.mutate({ tableId, status });
  };

  const handleTableClick = (tableId: string) => {
    // Navigate to table details or orders for that table
    router.push(`/staff/tables?table=${tableId}`);
  };

  const handleOrderClick = (orderId: string) => {
    router.push(`/staff/orders?order=${orderId}`);
  };

  // Handle real-time updates
  useEffect(() => {
    if (newOrderNotifications.length > 0) {
      // Show notification and refresh dashboard
      toast.info(`New order received!`);
      refetchDashboard();
      clearNewOrderNotifications();
    }
  }, [newOrderNotifications, refetchDashboard, clearNewOrderNotifications]);

  useEffect(() => {
    if (orderUpdates.length > 0) {
      // Refresh dashboard when orders are updated
      refetchDashboard();
      clearOrderUpdates();
    }
  }, [orderUpdates, refetchDashboard, clearOrderUpdates]);

  useEffect(() => {
    if (tableStatusUpdates.length > 0) {
      // Refresh dashboard when table status changes
      refetchDashboard();
      clearTableStatusUpdates();
    }
  }, [tableStatusUpdates, refetchDashboard, clearTableStatusUpdates]);

  if (dashboardLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (dashboardError || !dashboard) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-destructive">Error loading dashboard</p>
          <Button onClick={() => refetchDashboard()} className="mt-4">
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Staff Dashboard</h1>
          <p className="text-muted-foreground">Manage tables and orders</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <Bell className="h-4 w-4 mr-2" />
            Notifications
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-2">
                {unreadCount}
              </Badge>
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={dashboardLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${dashboardLoading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tables</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboard.stats.tables.total}</div>
            <p className="text-xs text-muted-foreground">
              {dashboard.stats.tables.available} available, {dashboard.stats.tables.occupied} occupied
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Orders</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboard.stats.orders.active}</div>
            <p className="text-xs text-muted-foreground">
              {dashboard.stats.orders.ready} ready to serve
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ready Orders</CardTitle>
            <Package className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{dashboard.stats.orders.ready}</div>
            <p className="text-xs text-muted-foreground">
              Waiting to be served
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Notifications</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unreadCount}</div>
            <p className="text-xs text-muted-foreground">
              Unread notifications
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <QuickActions
        readyOrdersCount={dashboard.stats.orders.ready}
        activeOrdersCount={dashboard.stats.orders.active}
        notificationsCount={unreadCount}
        onRefresh={handleRefresh}
      />

      {/* Notifications Panel */}
      {showNotifications && (
        <NotificationsPanel
          notifications={notifications}
          unreadCount={unreadCount}
          onNotificationClick={(notification) => {
            if (notification.orderId) {
              router.push(`/staff/orders?order=${notification.orderId}`);
            }
          }}
        />
      )}

      {/* Ready Orders Queue (Priority) */}
      {dashboard.readyOrders.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Package className="h-5 w-5 text-green-600" />
            Ready to Serve ({dashboard.readyOrders.length})
          </h2>
          <OrderQueue
            orders={dashboard.readyOrders}
            onOrderServed={() => {
              refetchDashboard();
            }}
          />
        </div>
      )}

      {/* Active Orders */}
      {dashboard.activeOrders.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Active Orders ({dashboard.activeOrders.length})</h2>
          <ActiveOrdersList
            orders={dashboard.activeOrders}
            onOrderClick={handleOrderClick}
          />
        </div>
      )}

      {/* Tables Grid */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Tables ({dashboard.tables.length})</h2>
        <TableGrid
          tables={dashboard.tables}
          onTableClick={handleTableClick}
          onStatusChange={handleTableStatusChange}
        />
      </div>
    </div>
  );
}

