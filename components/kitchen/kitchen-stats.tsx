"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KitchenStats } from "@/lib/api/kitchen";
import { TrendingUp, Clock, CheckCircle2, Package } from "lucide-react";

interface KitchenStatsProps {
  stats: KitchenStats;
}

export function KitchenStatsDisplay({ stats }: KitchenStatsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Orders</CardTitle>
          <Package className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.activeOrders}</div>
          <p className="text-xs text-muted-foreground">
            {stats.confirmedOrders} confirmed, {stats.preparingOrders} preparing, {stats.readyOrders} ready
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Avg Prep Time</CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.avgPreparationTime}m</div>
          <p className="text-xs text-muted-foreground">
            Average time to complete orders
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Orders/Hour</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.ordersPerHour}</div>
          <p className="text-xs text-muted-foreground">
            Last {stats.timeRange}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
          <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.completionRate}%</div>
          <p className="text-xs text-muted-foreground">
            {stats.completedOrders} of {stats.totalOrders} completed
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

