import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/login?callbackUrl=/admin");
  }

  const userRole = (session.user as any)?.role;

  if (userRole !== "ADMIN") {
    redirect("/dashboard");
  }

  // Redirect to admin dashboard (with admin layout)
  redirect("/dashboard");
}

