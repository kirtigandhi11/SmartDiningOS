"use client";

import { usePathname, useRouter } from "next/navigation";
import { 
  Home, 
  Search, 
  History, 
  ShoppingCart, 
  RotateCcw, 
  Filter,
  Table,
  User,
  Menu as MenuIcon
} from "lucide-react";
import { useCartStore } from "@/stores/cart-store";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface NavItem {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  path: string;
  badge?: number;
}

interface FeatureShortcut {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
}

export function DesktopSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const getItemCount = useCartStore((state) => state.getItemCount);
  const cartCount = getItemCount();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Auto-expand on hover
  useEffect(() => {
    if (isHovered && !isExpanded) {
      setIsExpanded(true);
    }
  }, [isHovered, isExpanded]);

  // Don't show on auth pages or table/order pages (they have their own layout)
  if (
    pathname?.startsWith("/auth") ||
    pathname?.startsWith("/table") ||
    pathname?.startsWith("/order")
  ) {
    return null;
  }

  const navItems: NavItem[] = [
    {
      id: "menu",
      icon: Home,
      label: "Menu",
      path: "/",
    },
    {
      id: "search",
      icon: Search,
      label: "Search",
      path: "/search",
    },
    {
      id: "orders",
      icon: History,
      label: "Orders",
      path: "/orders",
    },
  ];

  const featureShortcuts: FeatureShortcut[] = [
    {
      id: "quick-reorder",
      icon: RotateCcw,
      label: "Quick Reorder",
      onClick: () => {
        // TODO: Implement quick reorder panel
        console.log("Quick reorder clicked");
      },
    },
    {
      id: "dietary-filters",
      icon: Filter,
      label: "Dietary Filters",
      onClick: () => {
        // TODO: Implement dietary filters toggle
        console.log("Dietary filters clicked");
      },
    },
    {
      id: "table-mode",
      icon: Table,
      label: "Table Mode",
      onClick: () => {
        router.push("/tables");
      },
    },
  ];

  const handleNavClick = (path: string, itemId?: string) => {
    // For search, we could open a search modal/panel instead of navigating
    if (itemId === "search") {
      // TODO: Open search panel/modal instead of navigating
      router.push(path);
    } else {
      router.push(path);
    }
  };

  const isActive = (path: string) => {
    if (path === "/") {
      return pathname === "/" || pathname?.startsWith("/table");
    }
    return pathname === path || pathname?.startsWith(path);
  };

  const showExpanded = isExpanded || isHovered;

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-full glass transition-all duration-500 ease-out z-40",
        "border-r border-white/20",
        showExpanded ? "w-[280px] shadow-modern-lg" : "w-[72px] hover:w-[280px]"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsExpanded(false);
      }}
    >
      <div className="flex flex-col h-full">
        {/* Logo Section */}
        <div className="h-20 flex items-center px-4 border-b border-white/20 bg-gradient-to-r from-white/50 to-transparent">
          {showExpanded ? (
            <div className="flex items-center gap-3 animate-slide-up-fade">
              <div className="w-10 h-10 bg-gradient-to-br from-terracotta to-[#d17a63] rounded-xl flex items-center justify-center shadow-glow">
                <MenuIcon className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text tracking-tight">SmartDining</span>
            </div>
          ) : (
            <div className="w-10 h-10 bg-gradient-to-br from-terracotta to-[#d17a63] rounded-xl flex items-center justify-center mx-auto shadow-glow">
              <MenuIcon className="h-5 w-5 text-white" />
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.path, item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3.5 relative transition-all duration-300 group",
                  "hover:bg-white/40 rounded-xl mx-2",
                  active && "bg-gradient-to-r from-terracotta/10 to-transparent shadow-modern"
                )}
                aria-label={item.label}
              >
                {/* Active indicator */}
                {active && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-terracotta to-[#d17a63] rounded-r-full shadow-glow" />
                )}
                
                <div className={cn(
                  "p-2 rounded-lg transition-all duration-300",
                  active 
                    ? "bg-gradient-to-br from-terracotta/20 to-terracotta/10 scale-110" 
                    : "group-hover:bg-white/60"
                )}>
                  <Icon
                    className={cn(
                      "h-5 w-5 shrink-0 transition-all duration-300",
                      active ? "text-terracotta scale-110" : "text-charcoal/60 group-hover:text-charcoal/80"
                    )}
                  />
                </div>
                
                {showExpanded && (
                  <span
                    className={cn(
                      "text-sm font-semibold transition-all duration-300",
                      active ? "text-charcoal font-bold" : "text-charcoal/70 group-hover:text-charcoal"
                    )}
                  >
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Feature Shortcuts Section */}
        <div className="border-t border-neutral-100 py-4 space-y-1">
          {showExpanded && (
            <div className="px-4 mb-2">
              <span className="text-xs font-semibold text-charcoal/40 uppercase tracking-wider">
                Features
              </span>
            </div>
          )}
          
          {featureShortcuts.map((shortcut) => {
            const Icon = shortcut.icon;
            
            return (
              <button
                key={shortcut.id}
                onClick={shortcut.onClick}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 transition-colors duration-200",
                  "hover:bg-neutral-100"
                )}
                aria-label={shortcut.label}
              >
                <div className="w-5 h-5 flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4 text-charcoal/60" />
                </div>
                
                {showExpanded && (
                  <span className="text-sm font-medium text-charcoal/60">
                    {shortcut.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Cart Section */}
        <div className="border-t border-neutral-100 p-4">
          <button
            onClick={() => router.push("/cart")}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200",
              "hover:bg-neutral-100",
              isActive("/cart") && "bg-neutral-100"
            )}
            aria-label="Cart"
          >
            <div className="relative">
              <ShoppingCart
                className={cn(
                  "h-5 w-5 shrink-0 transition-colors",
                  isActive("/cart") ? "text-terracotta" : "text-charcoal/60"
                )}
              />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-terracotta text-white text-xs font-semibold flex items-center justify-center">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </div>
            
            {showExpanded && (
              <span
                className={cn(
                  "text-sm font-medium transition-colors",
                  isActive("/cart") ? "text-charcoal" : "text-charcoal/60"
                )}
              >
                Cart
              </span>
            )}
          </button>
        </div>

        {/* User Profile Section */}
        <div className="border-t border-neutral-100 p-4">
          <button
            onClick={() => router.push("/profile")}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200",
              "hover:bg-neutral-100",
              isActive("/profile") && "bg-neutral-100"
            )}
            aria-label="Profile"
          >
            <User
              className={cn(
                "h-5 w-5 shrink-0 transition-colors",
                isActive("/profile") ? "text-terracotta" : "text-charcoal/60"
              )}
            />
            
            {showExpanded && (
              <span
                className={cn(
                  "text-sm font-medium transition-colors",
                  isActive("/profile") ? "text-charcoal" : "text-charcoal/60"
                )}
              >
                Profile
              </span>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}

