import crypto from 'crypto';

/**
 * Generate SHA-256 hash of a string
 */
export function generateHash(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

/**
 * Verify if a value matches a hash
 */
export function verifyHash(value: string, hash: string): boolean {
  const valueHash = generateHash(value);
  return valueHash === hash;
}

/**
 * Generate a random flag value
 */
export function generateFlagValue(prefix: string = 'FLAG'): string {
  const randomString = crypto.randomBytes(16).toString('hex');
  return `${prefix}{${randomString}}`;
}

/**
 * Validate flag format
 */
export function validateFlagFormat(flag: string): boolean {
  // Expected format: FLAG{...} or similar
  const flagRegex = /^[A-Z]+\{[a-zA-Z0-9_-]+\}$/;
  return flagRegex.test(flag);
}
