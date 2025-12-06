"use client";

import { usePathname, useRouter } from "next/navigation";
import { Home, Search, History, ShoppingCart } from "lucide-react";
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

export function MobileBottomBar() {
  const pathname = usePathname();
  const router = useRouter();
  const getItemCount = useCartStore((state) => state.getItemCount);
  const cartCount = getItemCount();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  // Scroll-aware visibility
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Hide on scroll down, show on scroll up
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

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
    {
      id: "cart",
      icon: ShoppingCart,
      label: "Cart",
      path: "/cart",
      badge: cartCount > 0 ? cartCount : undefined,
    },
  ];

  const handleNavClick = (path: string, itemId: string) => {
    // For search, we could open a search modal/panel instead of navigating
    // For now, just navigate
    if (itemId === "search") {
      // TODO: Open search panel/modal instead of navigating
      router.push(path);
    } else {
      router.push(path);
    }
  };

  // Don't show on auth pages or admin pages
  // Note: We DO show on table/order pages for customer navigation
  if (
    pathname?.startsWith("/auth") ||
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/menu") ||
    pathname?.startsWith("/restaurants") ||
    pathname?.startsWith("/tables") ||
    pathname?.startsWith("/stations") ||
    pathname?.startsWith("/kitchen") ||
    pathname?.startsWith("/staff")
  ) {
    return null;
  }

  return (
    <nav
      className={cn(
        "fixed bottom-0 left-0 right-0 z-50 glass border-t border-white/20 md:hidden transition-all duration-500 ease-out safe-bottom",
        "h-[72px] pb-[max(12px,env(safe-area-inset-bottom))]",
        isVisible ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
      )}
    >
      <div className="grid grid-cols-4 h-full">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path || 
            (item.path === "/" && pathname?.startsWith("/table"));
          
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.path, item.id)}
              className={cn(
                "flex flex-col items-center justify-center gap-1.5 relative transition-all duration-300 active:scale-95 touch-manipulation group",
                isActive
                  ? "text-terracotta"
                  : "text-charcoal/40 hover:text-charcoal/70"
              )}
              aria-label={item.label}
            >
              <div className={cn(
                "relative p-2 rounded-xl transition-all duration-300",
                isActive 
                  ? "bg-gradient-to-br from-terracotta/10 to-terracotta/5 scale-110" 
                  : "group-hover:bg-charcoal/5"
              )}>
                <Icon className={cn(
                  "h-5 w-5 transition-all duration-300",
                  isActive && "scale-110"
                )} />
                {item.badge && item.badge > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-gradient-to-br from-terracotta to-[#d17a63] text-white text-xs font-bold flex items-center justify-center shadow-glow animate-pulse-glow">
                    {item.badge > 9 ? "9+" : item.badge}
                  </span>
                )}
              </div>
              <span className={cn(
                "text-[10px] font-semibold transition-all duration-300",
                isActive && "scale-105"
              )}>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

