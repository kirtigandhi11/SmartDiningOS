"use client";

import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  LayoutDashboard,
  UtensilsCrossed,
  Table,
  Settings,
  Building2,
  ChefHat,
  LogOut,
  Bell,
  User,
  BarChart3,
  Package,
  CreditCard,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface NavItem {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  path: string;
  badge?: number;
}

async function fetchPendingOrdersCount() {
  const response = await fetch("/api/dashboard/stats");
  if (!response.ok) return { pendingOrders: 0 };
  const data = await response.json();
  return { pendingOrders: data.pendingOrders || 0 };
}

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();

  // Fetch pending orders count for badge
  const { data: orderStats } = useQuery({
    queryKey: ["pending-orders-count"],
    queryFn: fetchPendingOrdersCount,
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  const navItems: NavItem[] = [
    {
      id: "dashboard",
      icon: LayoutDashboard,
      label: "Dashboard",
      path: "/dashboard",
    },
    {
      id: "restaurants",
      icon: Building2,
      label: "Restaurants",
      path: "/restaurants",
    },
    {
      id: "menu",
      icon: UtensilsCrossed,
      label: "Menu",
      path: "/menu",
    },
    {
      id: "tables",
      icon: Table,
      label: "Tables",
      path: "/tables",
    },
    {
      id: "stations",
      icon: ChefHat,
      label: "Stations",
      path: "/stations",
    },
    {
      id: "orders",
      icon: Package,
      label: "Orders",
      path: "/orders",
      badge: orderStats?.pendingOrders,
    },
    {
      id: "payments",
      icon: CreditCard,
      label: "Payments",
      path: "/payments",
    },
    {
      id: "analytics",
      icon: BarChart3,
      label: "Analytics",
      path: "/analytics",
    },
    {
      id: "settings",
      icon: Settings,
      label: "Settings",
      path: "/settings",
    },
  ];

  const handleNavClick = (path: string) => {
    router.push(path);
  };

  const isActive = (path: string) => {
    if (path === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname?.startsWith(path);
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/auth/login" });
  };

  const userInitials = session?.user?.name
    ? session.user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : session?.user?.email?.[0].toUpperCase() || "A";

  return (
    <aside className="hidden md:flex w-64 bg-gradient-to-b from-white to-gray-50/50 border-r border-gray-200 flex-col h-full shadow-lg">
      {/* Logo Section */}
      <div className="h-20 flex items-center px-6 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-md">
            <UtensilsCrossed className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold text-gray-900">Admin Panel</span>
            <span className="text-xs text-gray-500">SmartDining</span>
          </div>
        </div>
      </div>

      {/* User Info Section */}
      <div className="px-4 py-4 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-r from-blue-50 to-transparent hover:from-blue-100 transition-colors cursor-pointer">
          <Avatar className="h-10 w-10 border-2 border-blue-200">
            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white font-semibold">
              {userInitials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">
              {session?.user?.name || "Admin"}
            </p>
            <p className="text-xs text-gray-500 truncate">
              {session?.user?.email}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 py-4 space-y-1 overflow-y-auto px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);

          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.path)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 relative transition-all duration-200 rounded-lg mx-2 group",
                "hover:bg-gradient-to-r hover:from-blue-50 hover:to-transparent",
                active && "bg-gradient-to-r from-blue-50 to-blue-100/50 shadow-sm"
              )}
            >
              {active && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-600 to-blue-500 rounded-r-full" />
              )}
              <div className={cn(
                "relative",
                active ? "text-blue-600" : "text-gray-600 group-hover:text-blue-600"
              )}>
                <Icon className="h-5 w-5" />
                {item.badge && item.badge > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {item.badge > 9 ? "9+" : item.badge}
                  </span>
                )}
              </div>
              <span className={cn(
                "text-sm font-medium flex-1 text-left",
                active ? "text-blue-700 font-semibold" : "text-gray-700 group-hover:text-blue-700"
              )}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Quick Stats Section */}
      <div className="px-4 py-3 border-t border-gray-200 bg-white">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-gray-600">
            <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
            <span className="font-medium">System Online</span>
          </div>
          {orderStats?.pendingOrders && orderStats.pendingOrders > 0 && (
            <Badge variant="destructive" className="text-xs">
              {orderStats.pendingOrders} Pending
            </Badge>
          )}
        </div>
      </div>

      {/* Logout Section */}
      <div className="border-t border-gray-200 p-4 bg-white">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all duration-200 group"
        >
          <LogOut className="h-5 w-5 group-hover:rotate-12 transition-transform" />
          <span className="text-sm font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}

