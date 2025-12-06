"use client";

import { useEffect } from "react";
import { registerServiceWorker, setupOfflineListeners } from "@/lib/offline/offline-manager";

export function ServiceWorkerRegister() {
  useEffect(() => {
    // Register service worker
    registerServiceWorker();

    // Setup offline listeners
    const cleanup = setupOfflineListeners(
      () => {
        // Online handler
        console.log('[App] Back online');
      },
      () => {
        // Offline handler
        console.log('[App] Gone offline');
      }
    );

    return cleanup;
  }, []);

  return null;
}

