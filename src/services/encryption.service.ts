import { createCipheriv, createHash, randomBytes } from 'crypto';

/**
 * Seals a tax portal login with your shared secret (Settings, Security in the portal) before it goes in a filing
 * request: AES-256-GCM, key SHA-256(sharedSecret), a random 12-byte IV, the shared secret as additional data, and
 * Base64(IV + ciphertext + 16-byte tag).
 */
export function sealLogin(sharedSecret: string, login: object): string {
  if (!sharedSecret) throw new Error('TaxStreem: sealing a login needs your shared secret.');
  const key = createHash('sha256').update(sharedSecret).digest();
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(sharedSecret, 'utf8'));
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(login), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, ciphertext, cipher.getAuthTag()]).toString('base64');
}

export class EncryptionService {
  constructor(private readonly sharedSecret: string) {}

  /** Seals an NRS login ({ email, password }) or a LIRS login ({ payerId, password }). */
  sealLogin(login: object): string {
    return sealLogin(this.sharedSecret, login);
  }

  /**
   * The version 1 name of sealLogin.
   * @deprecated Use taxstreem.sealLogin(login).
   */
  encryptTaxProMaxCredential(tpmCred: object): string {
    return sealLogin(this.sharedSecret, tpmCred);
  }
}
