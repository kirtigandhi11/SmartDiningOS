"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      position="top-right"
      richColors
      closeButton
      duration={4000}
      toastOptions={{
        classNames: {
          toast: "bg-white border border-charcoal/10 shadow-medium rounded-lg",
          title: "text-charcoal font-semibold",
          description: "text-charcoal/70",
          success: "border-terracotta/30",
          error: "border-destructive/30",
          warning: "border-yellow-500/30",
          info: "border-blue-500/30",
        },
      }}
    />
  );
}

