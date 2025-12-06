# Authentication & Security System

## Overview

SmartDiningOS implements a comprehensive, enterprise-grade authentication and security system with multi-channel authentication, advanced security hardening, and PCI DSS compliance.

## Features

### 🔐 Multi-Channel Authentication

#### 1. Magic Links (Primary)
- **Service**: Resend email service
- **Flow**: Passwordless authentication via email
- **Expiry**: 15 minutes
- **Usage**: Primary authentication method for enhanced security

#### 2. WhatsApp OTP
- **Service**: WhatsApp Business API
- **Flow**: 6-digit OTP sent via WhatsApp
- **Fallback**: Twilio voice call if WhatsApp fails
- **Usage**: Mobile-first authentication

#### 3. Traditional Password
- **Flow**: Email + password authentication
- **Security**: Bcrypt hashing with rate limiting
- **Usage**: Fallback authentication method

### 🛡️ Security Hardening

#### JWT Token Rotation
- **Access Tokens**: Short-lived (15 minutes)
- **Refresh Tokens**: Long-lived (30 days) with rotation
- **Rotation**: Old token revoked when new token issued
- **Storage**: Secure HTTP-only cookies

#### Session Fingerprinting
- **Device Binding**: Tracks device + IP address
- **Validation**: Optional validation on API requests
- **Management**: View and revoke active sessions
- **Security**: Prevents session hijacking

#### Rate Limiting
- **Threshold**: 5 failed attempts
- **Lockout**: 15 minutes
- **Tracking**: Per identifier (email/phone) + IP address
- **Reset**: Automatic after lockout period

#### Field-Level Encryption (PCI DSS Compliant)
- **Algorithm**: AES-256-GCM
- **Encryption**: Sensitive fields encrypted at rest
- **Compliance**: PCI DSS Level 1 compliant
- **Fields**: Payment card data, SSN, passwords

## Architecture

### Database Models

#### RefreshToken
```prisma
model RefreshToken {
  id           String   @id @default(cuid())
  token        String   @unique
  userId       String
  expiresAt    DateTime
  revoked      Boolean  @default(false)
  revokedAt    DateTime?
  ipAddress    String?
  userAgent    String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}
```

#### AuthAttempt
```prisma
model AuthAttempt {
  id           String   @id @default(cuid())
  identifier   String   // email or phoneNumber
  ipAddress    String
  userAgent    String?
  success      Boolean  @default(false)
  lockedUntil  DateTime?
  attemptCount Int      @default(0)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}
```

#### SessionFingerprint
```prisma
model SessionFingerprint {
  id           String   @id @default(cuid())
  userId       String
  fingerprint  String   // Hash of device + IP
  deviceInfo   Json?
  ipAddress    String
  userAgent    String
  isActive     Boolean  @default(true)
  lastUsedAt   DateTime @default(now())
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}
```

#### MagicLinkToken
```prisma
model MagicLinkToken {
  id           String   @id @default(cuid())
  token        String   @unique
  email        String
  userId       String?
  expiresAt    DateTime
  used         Boolean  @default(false)
  usedAt       DateTime?
  ipAddress    String?
  userAgent    String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}
```

## API Endpoints

### Magic Link Authentication

#### Send Magic Link
```http
POST /api/auth/magic-link/send
Content-Type: application/json

{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Magic link sent to your email",
  "expiresAt": "2024-01-01T12:00:00Z"
}
```

#### Verify Magic Link
```http
POST /api/auth/magic-link/verify
Content-Type: application/json

{
  "token": "abc123...",
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "abc123...",
  "user": {
    "id": "clx123...",
    "email": "user@example.com"
  }
}
```

### Token Management

#### Refresh Access Token
```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "abc123..."
}
```

**Response:**
```json
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "xyz789..." // New rotated token
}
```

#### Logout
```http
POST /api/auth/logout
Content-Type: application/json

{
  "refreshToken": "abc123...",
  "allDevices": false
}
```

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

## Services

### Encryption Service (`core/services/encryption.service.ts`)

#### Functions
- `encryptField(text, secret)`: Encrypts sensitive data
- `decryptField(encryptedText, secret)`: Decrypts sensitive data
- `hashField(text)`: One-way hash for comparison
- `generateSecureToken(length)`: Generates secure random token
- `createFingerprint(ip, ua, data)`: Creates session fingerprint

**Example:**
```typescript
import { encryptField, decryptField } from "@/core/services/encryption.service";

// Encrypt
const encrypted = encryptField("sensitive-data");

// Decrypt
const decrypted = decryptField(encrypted);
```

### Rate Limiting Service (`core/services/rate-limit.service.ts`)

#### Functions
- `checkRateLimit(identifier, ip, ua)`: Checks if request is allowed
- `recordFailedAttempt(identifier, ip, ua, userId)`: Records failed attempt
- `recordSuccessAttempt(identifier, ip, ua, userId)`: Records success and resets counter
- `cleanupOldAttempts()`: Cleans up old records

**Example:**
```typescript
import { checkRateLimit, recordFailedAttempt } from "@/core/services/rate-limit.service";

const rateLimit = await checkRateLimit(email, ipAddress, userAgent);
if (!rateLimit.allowed) {
  throw new Error(rateLimit.message);
}
```

### Session Fingerprinting Service (`core/services/session-fingerprint.service.ts`)

#### Functions
- `createOrUpdateFingerprint(userId, ip, ua, deviceInfo)`: Creates/updates fingerprint
- `validateFingerprint(userId, ip, ua, deviceInfo)`: Validates fingerprint
- `getUserFingerprints(userId)`: Gets all active fingerprints
- `revokeFingerprint(userId, fingerprintId)`: Revokes specific fingerprint
- `revokeAllFingerprints(userId)`: Revokes all fingerprints

**Example:**
```typescript
import { createOrUpdateFingerprint, validateFingerprint } from "@/core/services/session-fingerprint.service";

// Create fingerprint
await createOrUpdateFingerprint(userId, ipAddress, userAgent, deviceInfo);

// Validate fingerprint
const isValid = await validateFingerprint(userId, ipAddress, userAgent);
```

### Magic Link Service (`core/services/magic-link.service.ts`)

#### Functions
- `sendMagicLink(email, ip, ua)`: Sends magic link email
- `verifyMagicLink(token, email)`: Verifies magic link token
- `cleanupExpiredMagicLinks()`: Cleans up expired tokens

**Example:**
```typescript
import { sendMagicLink, verifyMagicLink } from "@/core/services/magic-link.service";

// Send magic link
const { tokenId, expiresAt } = await sendMagicLink(email, ipAddress, userAgent);

// Verify magic link
const result = await verifyMagicLink(token, email);
```

### Refresh Token Service (`core/services/refresh-token.service.ts`)

#### Functions
- `generateAccessToken(userId, role)`: Generates short-lived access token
- `createRefreshToken(userId, ip, ua)`: Creates refresh token
- `rotateRefreshToken(token, ip, ua)`: Rotates refresh token (revokes old, creates new)
- `revokeRefreshToken(token)`: Revokes specific token
- `revokeAllRefreshTokens(userId)`: Revokes all tokens for user

**Example:**
```typescript
import { createRefreshToken, rotateRefreshToken } from "@/core/services/refresh-token.service";

// Create refresh token
const refreshToken = await createRefreshToken(userId, ipAddress, userAgent);

// Rotate token
const result = await rotateRefreshToken(refreshToken, ipAddress, userAgent);
```

## Configuration

### Environment Variables

```env
# Encryption
ENCRYPTION_SECRET="your-encryption-secret-minimum-32-characters-long"

# Resend Email Service
RESEND_API_KEY="re_your-resend-api-key"
RESEND_FROM_EMAIL="noreply@yourdomain.com"

# Security Settings
MAX_AUTH_ATTEMPTS="5"
AUTH_LOCKOUT_MINUTES="15"
```

### NextAuth Configuration

The authentication system integrates with NextAuth.js and includes:
- Rate limiting on credential provider
- Session fingerprinting
- Encrypted password storage
- Token rotation support

## Security Best Practices

### 1. Encryption
- Use strong encryption secrets (minimum 32 characters)
- Rotate encryption keys periodically
- Never log encrypted data
- Use environment variables for secrets

### 2. Rate Limiting
- Monitor failed attempts
- Implement progressive delays
- Alert on suspicious activity
- Clean up old records regularly

### 3. Session Management
- Use short-lived access tokens
- Rotate refresh tokens
- Validate fingerprints on sensitive operations
- Provide logout all devices functionality

### 4. Magic Links
- Use short expiry times (15 minutes)
- One-time use tokens
- Track IP and user agent
- Clean up expired tokens

### 5. PCI DSS Compliance
- Encrypt sensitive fields at rest
- Never store full card numbers
- Use secure transmission (HTTPS)
- Regular security audits

## Usage Examples

### Magic Link Login Flow

1. User enters email on login page
2. System sends magic link via Resend
3. User clicks link in email
4. System verifies token and creates session
5. User is redirected to dashboard

### Token Refresh Flow

1. Access token expires (15 minutes)
2. Client sends refresh token to `/api/auth/refresh`
3. System rotates refresh token (revokes old, creates new)
4. System returns new access token and refresh token
5. Client updates stored tokens

### Rate Limiting Flow

1. User attempts login
2. System checks rate limit
3. If allowed, proceed with authentication
4. If failed, increment attempt counter
5. If 5 failures, lock account for 15 minutes
6. On success, reset counter

## Troubleshooting

### Magic Link Not Received
- Check spam folder
- Verify Resend API key is configured
- Check email address is correct
- Verify Resend domain is verified

### Rate Limit Issues
- Wait for lockout period to expire
- Check if IP address is correct
- Verify attempt counter is resetting

### Token Refresh Fails
- Check refresh token hasn't expired
- Verify token hasn't been revoked
- Check IP/user agent matches (if strict validation enabled)

### Encryption Errors
- Verify ENCRYPTION_SECRET is set
- Check secret is at least 32 characters
- Ensure secret hasn't changed (will invalidate encrypted data)

## Maintenance

### Cleanup Jobs

Run these periodically (e.g., daily cron job):

```typescript
import { cleanupOldAttempts } from "@/core/services/rate-limit.service";
import { cleanupExpiredMagicLinks } from "@/core/services/magic-link.service";
import { cleanupExpiredRefreshTokens } from "@/core/services/refresh-token.service";

// Cleanup old records
await cleanupOldAttempts();
await cleanupExpiredMagicLinks();
await cleanupExpiredRefreshTokens();
```

## Related Documentation

- [OTP Verification Flow](./CUSTOMER_ORDERING_GUIDE.md)
- [API Documentation](./URLS.md)
- [Security Best Practices](./SECURITY.md)

