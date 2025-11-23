import { NextResponse } from "next/server";

export async function POST() {
  // Clear all NextAuth cookies
  const cookieNames = [
    "next-auth.session-token",
    "next-auth.csrf-token",
    "next-auth.callback-url",
  ];

  const response = NextResponse.json({ success: true, message: "Cookies cleared" });

  cookieNames.forEach((name) => {
    response.cookies.delete(name);
    response.cookies.set(name, "", {
      expires: new Date(0),
      path: "/",
    });
  });

  return response;
}

