import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { checkRateLimit, recordFailedAttempt, recordSuccessAttempt } from "@/core/services/rate-limit.service";
import { createOrUpdateFingerprint, extractDeviceInfo } from "@/core/services/session-fingerprint.service";
import { decryptField } from "@/core/services/encryption.service";

// Extend NextAuth types
declare module "next-auth" {
  interface User {
    role: string;
  }
  interface Session {
    user: {
      id: string;
      email?: string | null;
      name?: string | null;
      role: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: string;
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        try {
          if (!credentials?.email || !credentials?.password) {
            console.log("❌ Missing credentials");
            return null;
          }

          // Extract IP and user agent for rate limiting and fingerprinting
          const ipAddress = req?.headers?.["x-forwarded-for"]?.toString().split(",")[0] || 
                           req?.headers?.["x-real-ip"]?.toString() || 
                           "unknown";
          const userAgent = req?.headers?.["user-agent"] || "unknown";

          // Check rate limit
          const rateLimit = await checkRateLimit(credentials.email, ipAddress, userAgent);
          if (!rateLimit.allowed) {
            console.log(`❌ Rate limit exceeded for: ${credentials.email}`);
            throw new Error(rateLimit.message || "Too many failed attempts. Please try again later.");
          }

          const user = await prisma.user.findUnique({
            where: { email: credentials.email },
          });

          if (!user) {
            // Record failed attempt even if user doesn't exist (prevents enumeration)
            await recordFailedAttempt(credentials.email, ipAddress, userAgent);
            console.log(`❌ User not found: ${credentials.email}`);
            return null;
          }

          if (!user.password) {
            await recordFailedAttempt(credentials.email, ipAddress, userAgent, user.id);
            console.log(`❌ User has no password: ${credentials.email}`);
            return null;
          }

          // Decrypt password if encrypted (for PCI DSS compliance)
          let passwordHash = user.password;
          try {
            // Try to decrypt (if encrypted)
            passwordHash = decryptField(user.password);
          } catch {
            // If decryption fails, assume it's already a hash
            passwordHash = user.password;
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            passwordHash
          );

          if (!isPasswordValid) {
            await recordFailedAttempt(credentials.email, ipAddress, userAgent, user.id);
            console.log(`❌ Invalid password for: ${credentials.email}`);
            return null;
          }

          // Record successful attempt
          await recordSuccessAttempt(credentials.email, ipAddress, userAgent, user.id);

          // Create/update session fingerprint
          try {
            const deviceInfo = extractDeviceInfo(userAgent);
            await createOrUpdateFingerprint(user.id, ipAddress, userAgent, deviceInfo);
          } catch (error) {
            console.error("Failed to create fingerprint:", error);
            // Don't fail auth if fingerprinting fails
          }

          console.log(`✅ Authentication successful for: ${credentials.email}`);
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          };
        } catch (error) {
          console.error("❌ Auth error:", error);
          if (error instanceof Error) {
            throw error;
          }
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).id = token.sub;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
        // Allow cookies on network IPs in development by not setting domain
        // In production, also undefined to use default domain behavior
        domain: undefined,
        maxAge: 30 * 24 * 60 * 60, // 30 days
      },
    },
    callbackUrl: {
      name: `next-auth.callback-url`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
        // Allow cookies on network IPs in development
        domain: undefined,
        maxAge: 60 * 60, // 1 hour
      },
    },
    csrfToken: {
      name: `next-auth.csrf-token`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
        // Allow cookies on network IPs in development
        domain: undefined,
        maxAge: 60 * 60, // 1 hour
      },
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  // Trust proxy for network access (NextAuth v4 uses useSecureCookies instead)
  useSecureCookies: process.env.NODE_ENV === "production",
} as NextAuthOptions & { trustHost?: boolean };

