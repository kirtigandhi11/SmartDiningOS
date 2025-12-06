"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell, Package, Clock, CheckCircle2, X } from "lucide-react";
import { StaffNotification } from "@/lib/api/staff";
import { formatDateTime } from "@/lib/utils/date";
import { cn } from "@/lib/utils";

interface NotificationsPanelProps {
  notifications: StaffNotification[];
  unreadCount: number;
  onNotificationClick?: (notification: StaffNotification) => void;
  onMarkAllRead?: () => void;
  className?: string;
}

const notificationIcons: Record<string, React.ReactNode> = {
  order_ready: <Package className="h-4 w-4 text-green-600" />,
  new_order: <Bell className="h-4 w-4 text-blue-600" />,
  table_call: <Clock className="h-4 w-4 text-orange-600" />,
  order_update: <CheckCircle2 className="h-4 w-4 text-purple-600" />,
};

export function NotificationsPanel({
  notifications,
  unreadCount,
  onNotificationClick,
  onMarkAllRead,
  className,
}: NotificationsPanelProps) {
  if (notifications.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <p className="text-muted-foreground">No notifications</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-2">
                {unreadCount} new
              </Badge>
            )}
          </CardTitle>
          {onMarkAllRead && unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={onMarkAllRead}>
              Mark all read
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={cn(
                "p-3 rounded-lg border cursor-pointer transition-colors hover:bg-muted",
                !notification.read && "bg-blue-50 dark:bg-blue-950 border-blue-200"
              )}
              onClick={() => onNotificationClick?.(notification)}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  {notificationIcons[notification.type] || <Bell className="h-4 w-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm">{notification.title}</span>
                    {notification.priority === "high" && (
                      <Badge variant="destructive" className="text-xs">
                        High
                      </Badge>
                    )}
                    {!notification.read && (
                      <div className="h-2 w-2 rounded-full bg-blue-600" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{notification.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatDateTime(notification.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

