import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { StaffProfile } from "@/components/staff/staff-profile";

export default async function StaffProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/login");
  }

  const userRole = (session.user as any)?.role;

  // Only STAFF, KITCHEN, and ADMIN can access staff profile
  if (userRole !== "STAFF" && userRole !== "KITCHEN" && userRole !== "ADMIN") {
    redirect("/dashboard");
  }

  const userId = (session.user as any)?.id;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      staff: {
        include: {
          restaurant: {
            select: {
              id: true,
              name: true,
              address: true,
              phone: true,
            },
          },
        },
      },
    },
  });

  if (!user) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-4">User not found</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <StaffProfile user={user} />
    </div>
  );
}

