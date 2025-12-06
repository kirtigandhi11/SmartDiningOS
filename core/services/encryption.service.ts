/**
 * Field-level encryption service for PCI DSS compliance
 * Uses AES-256-GCM encryption for sensitive data
 */

import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16; // 128 bits
const SALT_LENGTH = 64; // 512 bits
const TAG_LENGTH = 16; // 128 bits
const KEY_LENGTH = 32; // 256 bits
const ITERATIONS = 100000; // PBKDF2 iterations

/**
 * Derives encryption key from master secret
 */
function deriveKey(secret: string, salt: Buffer): Buffer {
  return crypto.pbkdf2Sync(secret, salt, ITERATIONS, KEY_LENGTH, "sha512");
}

/**
 * Encrypts sensitive data (PCI DSS compliant)
 * @param text Plain text to encrypt
 * @param secret Master encryption secret (from env)
 * @returns Encrypted string in format: salt:iv:tag:encryptedData
 */
export function encryptField(text: string, secret: string = getEncryptionSecret()): string {
  if (!text) return text;
  
  try {
    // Generate random salt and IV
    const salt = crypto.randomBytes(SALT_LENGTH);
    const iv = crypto.randomBytes(IV_LENGTH);
    
    // Derive key from secret
    const key = deriveKey(secret, salt);
    
    // Create cipher
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    
    // Encrypt
    let encrypted = cipher.update(text, "utf8", "hex");
    encrypted += cipher.final("hex");
    
    // Get authentication tag
    const tag = cipher.getAuthTag();
    
    // Return format: salt:iv:tag:encryptedData
    return `${salt.toString("hex")}:${iv.toString("hex")}:${tag.toString("hex")}:${encrypted}`;
  } catch (error) {
    console.error("Encryption error:", error);
    throw new Error("Failed to encrypt data");
  }
}

/**
 * Decrypts sensitive data
 * @param encryptedText Encrypted string in format: salt:iv:tag:encryptedData
 * @param secret Master encryption secret (from env)
 * @returns Decrypted plain text
 */
export function decryptField(encryptedText: string, secret: string = getEncryptionSecret()): string {
  if (!encryptedText) return encryptedText;
  
  // Check if already decrypted (no colons means plain text)
  if (!encryptedText.includes(":")) {
    return encryptedText; // Legacy data or already decrypted
  }
  
  try {
    const parts = encryptedText.split(":");
    if (parts.length !== 4) {
      throw new Error("Invalid encrypted data format");
    }
    
    const [saltHex, ivHex, tagHex, encrypted] = parts;
    
    // Convert hex strings to buffers
    const salt = Buffer.from(saltHex, "hex");
    const iv = Buffer.from(ivHex, "hex");
    const tag = Buffer.from(tagHex, "hex");
    
    // Derive key
    const key = deriveKey(secret, salt);
    
    // Create decipher
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(tag);
    
    // Decrypt
    let decrypted = decipher.update(encrypted, "hex", "utf8");
    decrypted += decipher.final("utf8");
    
    return decrypted;
  } catch (error) {
    console.error("Decryption error:", error);
    throw new Error("Failed to decrypt data - invalid or corrupted");
  }
}

/**
 * Hashes sensitive data (one-way, for comparison)
 * @param text Text to hash
 * @returns Hashed string
 */
export function hashField(text: string): string {
  if (!text) return "";
  return crypto.createHash("sha256").update(text).digest("hex");
}

/**
 * Generates a secure random token
 * @param length Token length in bytes (default: 32)
 * @returns Random token as hex string
 */
export function generateSecureToken(length: number = 32): string {
  return crypto.randomBytes(length).toString("hex");
}

/**
 * Creates a fingerprint hash from device info and IP
 * @param ipAddress IP address
 * @param userAgent User agent string
 * @param additionalData Additional data to include
 * @returns Fingerprint hash
 */
export function createFingerprint(
  ipAddress: string,
  userAgent: string,
  additionalData?: Record<string, any>
): string {
  const data = {
    ip: ipAddress,
    ua: userAgent,
    ...additionalData,
  };
  
  const hash = crypto.createHash("sha256");
  hash.update(JSON.stringify(data));
  return hash.digest("hex");
}

/**
 * Gets encryption secret from environment
 */
function getEncryptionSecret(): string {
  const secret = process.env.ENCRYPTION_SECRET || process.env.NEXTAUTH_SECRET;
  if (!secret) {
    throw new Error("ENCRYPTION_SECRET or NEXTAUTH_SECRET must be set");
  }
  return secret;
}

/**
 * Validates encryption secret strength
 */
export function validateEncryptionSecret(secret: string): boolean {
  // Minimum 32 characters for AES-256
  return secret.length >= 32;
}

