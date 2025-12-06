"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Table,
  UtensilsCrossed,
  User,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "next-auth/react";

interface NavItem {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  path: string;
}

export function StaffNavigation() {
  const pathname = usePathname();
  const router = useRouter();

  const navItems: NavItem[] = [
    {
      id: "dashboard",
      icon: LayoutDashboard,
      label: "Dashboard",
      path: "/staff",
    },
    {
      id: "tables",
      icon: Table,
      label: "Tables",
      path: "/staff/tables",
    },
    {
      id: "orders",
      icon: UtensilsCrossed,
      label: "Orders",
      path: "/staff/orders",
    },
    {
      id: "profile",
      icon: User,
      label: "Profile",
      path: "/staff/profile",
    },
  ];

  const handleNavClick = (path: string) => {
    router.push(path);
  };

  const isActive = (path: string) => {
    if (path === "/staff") {
      return pathname === "/staff";
    }
    return pathname?.startsWith(path);
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/auth/login" });
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Logo Section */}
      <div className="h-16 flex items-center px-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
            <UtensilsCrossed className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900">Staff Panel</span>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);

          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.path)}
              className={cn(
                "w-full flex items-center gap-3 px-6 py-3 relative transition-colors",
                "hover:bg-gray-50",
                active && "bg-green-50 text-green-600"
              )}
            >
              {active && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-green-600 rounded-r-full" />
              )}
              <Icon className={cn("h-5 w-5", active ? "text-green-600" : "text-gray-600")} />
              <span className={cn("text-sm font-medium", active ? "text-green-600" : "text-gray-700")}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Logout Section */}
      <div className="border-t border-gray-200 p-4">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-6 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
        >
          <LogOut className="h-5 w-5" />
          <span className="text-sm font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}

