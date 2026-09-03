// src/interfaces/encryption.ts

/**
 * UNCONFIRMED SOURCE: this shape comes from the stale npm README example,
 * the same document whose VAT fields turned out to be wrong. No confirmed
 * portal or Postman example shows the real TaxProMax credential fields.
 * Confirm with Chris/Ayo before relying on this in production.
 */
export interface TaxProMaxCredential {
    email: string;
    password: string;
}