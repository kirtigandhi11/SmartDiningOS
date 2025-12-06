"use client";

import { CustomerNavigation } from "@/components/navigation/customer-navigation";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <CustomerNavigation />
      <main className="min-h-screen pb-16 md:pb-0 md:pl-[72px]">
        {children}
      </main>
    </>
  );
}

