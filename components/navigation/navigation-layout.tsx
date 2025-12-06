"use client";

import { usePathname } from "next/navigation";
import { UnifiedNavigation } from "./unified-navigation";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

interface NavigationLayoutProps {
  children: React.ReactNode;
}

export function NavigationLayout({ children }: NavigationLayoutProps) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch by only rendering navigation after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  // Don't show navigation on:
  // - Auth pages
  // - Admin pages (they have their own layout)
  // - Kitchen pages (they have their own layout)
  // - Staff pages (they have their own layout)
  // - Customer pages in (customer) route group (they have their own layout)
  const shouldShowNavigation = mounted && pathname && !(
    pathname.startsWith("/auth") ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/menu") ||
    pathname.startsWith("/restaurants") ||
    pathname.startsWith("/tables") ||
    pathname.startsWith("/stations") ||
    pathname.startsWith("/kitchen") ||
    pathname.startsWith("/staff") ||
    pathname.startsWith("/orders") // Admin orders page
  );

  // Table pages have their own layout, so we only add mobile bottom bar padding
  const isTablePage = mounted && pathname?.startsWith("/table");
  const isOrderPage = mounted && pathname?.startsWith("/order");

  return (
    <>
      {shouldShowNavigation && <UnifiedNavigation />}
      
      <main
        className={cn(
          "min-h-screen transition-all duration-300",
          // Use CSS custom properties for better browser support
          shouldShowNavigation && !isTablePage && !isOrderPage && "pb-16 md:pb-0 md:pl-[72px]",
          // For table/order pages, only add mobile bottom padding
          shouldShowNavigation && (isTablePage || isOrderPage) && "pb-16 md:pb-0"
        )}
      >
        {children}
      </main>
    </>
  );
}

