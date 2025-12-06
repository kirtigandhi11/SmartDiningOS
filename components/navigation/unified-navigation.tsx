"use client";

import { MobileBottomBar } from "./mobile-bottom-bar";
import { DesktopSidebar } from "./desktop-sidebar";

export function UnifiedNavigation() {
  return (
    <>
      {/* Mobile Bottom Bar - Hidden on desktop */}
      <MobileBottomBar />
      
      {/* Desktop Sidebar - Hidden on mobile */}
      <DesktopSidebar />
    </>
  );
}

