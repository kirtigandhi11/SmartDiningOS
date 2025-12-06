"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, Users, Bell, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";

interface QuickActionsProps {
  readyOrdersCount: number;
  activeOrdersCount: number;
  notificationsCount: number;
  onRefresh?: () => void;
  className?: string;
}

export function QuickActions({
  readyOrdersCount,
  activeOrdersCount,
  notificationsCount,
  onRefresh,
  className,
}: QuickActionsProps) {
  const router = useRouter();

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Button
            variant="outline"
            className="flex flex-col items-center justify-center h-20 gap-2"
            onClick={() => router.push("/staff/orders")}
          >
            <Package className="h-5 w-5" />
            <span className="text-xs">Orders</span>
            {activeOrdersCount > 0 && (
              <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center">
                {activeOrdersCount}
              </Badge>
            )}
          </Button>
          
          <Button
            variant="outline"
            className="flex flex-col items-center justify-center h-20 gap-2 relative"
            onClick={() => router.push("/staff/orders?status=READY")}
          >
            <Package className="h-5 w-5 text-green-600" />
            <span className="text-xs">Ready</span>
            {readyOrdersCount > 0 && (
              <Badge className="bg-green-500 text-white absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center">
                {readyOrdersCount}
              </Badge>
            )}
          </Button>
          
          <Button
            variant="outline"
            className="flex flex-col items-center justify-center h-20 gap-2"
            onClick={() => router.push("/staff/tables")}
          >
            <Users className="h-5 w-5" />
            <span className="text-xs">Tables</span>
          </Button>
          
          <Button
            variant="outline"
            className="flex flex-col items-center justify-center h-20 gap-2 relative"
            onClick={() => router.push("/staff")}
          >
            <Bell className="h-5 w-5" />
            <span className="text-xs">Notifications</span>
            {notificationsCount > 0 && (
              <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center">
                {notificationsCount}
              </Badge>
            )}
          </Button>
        </div>
        {onRefresh && (
          <Button
            variant="ghost"
            size="sm"
            className="w-full mt-4"
            onClick={onRefresh}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh All
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

