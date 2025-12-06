import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import { validateFingerprint, extractDeviceInfo } from "@/core/services/session-fingerprint.service";

export default withAuth(
  async function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;

    // Redirect authenticated users away from auth pages
    if (token && pathname.startsWith("/auth")) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // Validate session fingerprint for authenticated requests
    if (token?.sub && pathname.startsWith("/api") && !pathname.startsWith("/api/public")) {
      try {
        const ipAddress =
          req.headers.get("x-forwarded-for")?.split(",")[0] ||
          req.headers.get("x-real-ip") ||
          "unknown";
        const userAgent = req.headers.get("user-agent") || "unknown";
        const deviceInfo = extractDeviceInfo(userAgent);

        // Validate fingerprint (optional - can be relaxed for API routes)
        // Uncomment to enforce strict fingerprint validation
        // const isValid = await validateFingerprint(token.sub, ipAddress, userAgent, deviceInfo);
        // if (!isValid) {
        //   return NextResponse.json(
        //     { error: "Session validation failed" },
        //     { status: 401 }
        //   );
        // }
      } catch (error) {
        console.error("Fingerprint validation error:", error);
        // Fail open for availability, but log the error
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname;

        // Allow public pages (home, table pages, order tracking, auth pages, API routes)
        if (
          pathname === "/" ||
          pathname.startsWith("/table/") ||
          pathname.startsWith("/order/") ||
          pathname.startsWith("/auth") ||
          pathname.startsWith("/api/public") ||
          pathname.startsWith("/api/auth/magic-link") ||
          pathname.startsWith("/api/auth/refresh")
        ) {
          return true;
        }

        // Require authentication for all other routes
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes) - NextAuth needs to handle these
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};

