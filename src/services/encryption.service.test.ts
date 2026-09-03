import { describe, it, expect } from "vitest";
import { createDecipheriv, createHash } from "crypto";
import { EncryptionService } from "./encryption.service";
import { TaxProMaxCredential } from "../interfaces/encryption";

/**
 * Manually reverses EncryptionService's AES-256-GCM scheme so the test can
 * confirm the ciphertext is actually valid, not just that encrypt() ran
 * without throwing. This mirrors the confirmed encryption contract from the
 * handover doc (§3): key = SHA-256(sharedSecret), 12-byte IV, AAD =
 * sharedSecret as UTF-8, payload = base64(IV + ciphertext + authTag).
 */
function decryptForTest(payloadBase64: string, sharedSecret: string): unknown {
  const key = createHash("sha256").update(sharedSecret).digest();
  const raw = Buffer.from(payloadBase64, "base64");

  const iv = raw.subarray(0, 12);
  const tag = raw.subarray(raw.length - 16);
  const ciphertext = raw.subarray(12, raw.length - 16);

  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAAD(Buffer.from(sharedSecret, "utf8"));
  decipher.setAuthTag(tag);

  const plaintext = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]).toString("utf8");

  return JSON.parse(plaintext);
}

describe("EncryptionService", () => {
  const sharedSecret = "test-shared-secret";
  const credential: TaxProMaxCredential = {
    email: "test@example.com",
    password: "s3cret-password",
  };

  it("encrypts a credential such that it can be correctly decrypted", () => {
    const service = new EncryptionService(sharedSecret);

    const encrypted = service.encryptTaxProMaxCredential(credential);
    const decrypted = decryptForTest(encrypted, sharedSecret);

    expect(decrypted).toEqual(credential);
  });

  it("produces a different ciphertext on each call (random IV)", () => {
    const service = new EncryptionService(sharedSecret);

    const first = service.encryptTaxProMaxCredential(credential);
    const second = service.encryptTaxProMaxCredential(credential);

    expect(first).not.toBe(second);
  });

  it("fails to decrypt when the shared secret is wrong", () => {
    const service = new EncryptionService(sharedSecret);
    const encrypted = service.encryptTaxProMaxCredential(credential);

    expect(() => decryptForTest(encrypted, "wrong-secret")).toThrow();
  });
});