import { createHmac, timingSafeEqual } from 'crypto';

/**
 * Checks that a webhook delivery came from TaxStreem: X-Webhook-Signature is the HMAC-SHA512 (hex) of the raw request
 * body, keyed with your webhook secret. Pass the body exactly as received, before any JSON parsing.
 */
export function verifyWebhook(rawBody: string | Buffer | Uint8Array, signature: string | undefined | null, secret: string): boolean {
  if (!signature || !secret) return false;
  const expected = createHmac('sha512', secret).update(typeof rawBody === 'string' ? Buffer.from(rawBody, 'utf8') : Buffer.from(rawBody)).digest();
  let given: Buffer;
  try {
    given = Buffer.from(signature.trim(), 'hex');
  } catch {
    return false;
  }
  return given.length === expected.length && timingSafeEqual(given, expected);
}
