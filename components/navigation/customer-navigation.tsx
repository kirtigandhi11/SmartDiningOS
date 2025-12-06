"use client";

import { DesktopSidebar } from "./desktop-sidebar";
import { MobileBottomBar } from "./mobile-bottom-bar";

export function CustomerNavigation() {
  return (
    <>
      <DesktopSidebar />
      <MobileBottomBar />
    </>
  );
}

