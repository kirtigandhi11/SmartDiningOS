"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchDashboardAnalytics } from "@/lib/api/analytics";
import { RevenueChart } from "./revenue-chart";
import { OrderTrendsChart } from "./order-trends-chart";
import { MenuPerformanceChart } from "./menu-performance-chart";
import { CustomerInsights } from "./customer-insights";
import { MetricCard } from "./metric-card";
import { Loader2, TrendingUp, ShoppingCart, Users, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { exportAnalyticsReport } from "@/lib/services/analytics/export.service";

interface AnalyticsDashboardProps {
  restaurantId?: string;
  days?: number;
}

export function AnalyticsDashboard({ restaurantId, days = 30 }: AnalyticsDashboardProps) {
  const { data: analytics, isLoading, error } = useQuery({
    queryKey: ["analytics-dashboard", restaurantId, days],
    queryFn: () => fetchDashboardAnalytics(restaurantId, days),
  });

  const handleExport = async (format: "pdf" | "csv") => {
    if (!analytics) return;
    
    try {
      await exportAnalyticsReport(analytics, format);
    } catch (error) {
      console.error("Export failed:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Failed to load analytics data.</p>
      </div>
    );
  }

  const { revenue, orders, menu, customers } = analytics;

  return (
    <div className="space-y-6">
      {/* Header with Export */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Last {days} days • {new Date(analytics.period.startDate).toLocaleDateString()} - {new Date(analytics.period.endDate).toLocaleDateString()}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleExport("csv")}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button variant="outline" onClick={() => handleExport("pdf")}>
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Revenue"
          value={`₹${revenue.totalRevenue.toLocaleString()}`}
          change={revenue.revenueGrowth}
          icon={DollarSign}
          description={`${revenue.totalOrders} orders`}
        />
        <MetricCard
          title="Average Order Value"
          value={`₹${revenue.averageOrderValue.toFixed(2)}`}
          icon={ShoppingCart}
          description="Per order"
        />
        <MetricCard
          title="Total Orders"
          value={orders.totalOrders.toString()}
          change={orders.completionRate}
          icon={TrendingUp}
          description={`${orders.completionRate.toFixed(1)}% completion rate`}
        />
        <MetricCard
          title="Total Customers"
          value={customers.totalCustomers.toString()}
          change={customers.repeatCustomerRate}
          icon={Users}
          description={`${customers.repeatCustomerRate.toFixed(1)}% repeat rate`}
        />
      </div>

      {/* Charts */}
      <Tabs defaultValue="revenue" className="space-y-4">
        <TabsList>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="menu">Menu Performance</TabsTrigger>
          <TabsTrigger value="customers">Customers</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue" className="space-y-4">
          <RevenueChart data={revenue} />
        </TabsContent>

        <TabsContent value="orders" className="space-y-4">
          <OrderTrendsChart data={orders} />
        </TabsContent>

        <TabsContent value="menu" className="space-y-4">
          <MenuPerformanceChart data={menu} />
        </TabsContent>

        <TabsContent value="customers" className="space-y-4">
          <CustomerInsights data={customers} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

