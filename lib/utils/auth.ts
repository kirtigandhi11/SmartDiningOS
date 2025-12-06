/**
 * Authentication Utilities
 * 
 * Helper functions for API route authentication
 */

import { getServerSession } from 'next-auth';
import { authOptions } from '@/core/auth/config';
import { NextResponse } from 'next/server';

export interface AuthUser {
  id: string;
  email?: string | null;
  name?: string | null;
  role: string;
}

/**
 * Get authenticated session
 */
export async function getAuthSession() {
  return await getServerSession(authOptions);
}

/**
 * Require authentication - returns user or null
 */
export async function requireAuth(): Promise<AuthUser | null> {
  const session = await getAuthSession();
  
  if (!session || !session.user) {
    return null;
  }

  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
    role: (session.user as any).role,
  };
}

/**
 * Require admin role - returns user or throws error response
 */
export async function requireAdmin(): Promise<AuthUser | NextResponse> {
  const user = await requireAuth();
  
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized - Authentication required' },
      { status: 401 }
    );
  }

  if (user.role !== 'ADMIN') {
    return NextResponse.json(
      { error: 'Forbidden - Admin access required' },
      { status: 403 }
    );
  }

  return user;
}

/**
 * Require specific role(s)
 */
export async function requireRole(
  roles: string[]
): Promise<AuthUser | NextResponse> {
  const user = await requireAuth();
  
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized - Authentication required' },
      { status: 401 }
    );
  }

  if (!roles.includes(user.role)) {
    return NextResponse.json(
      { error: `Forbidden - Required role: ${roles.join(' or ')}` },
      { status: 403 }
    );
  }

  return user;
}

