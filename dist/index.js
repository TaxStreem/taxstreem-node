"use strict";Object.defineProperty(exports, "__esModule", {value: true});// src/runtime.ts
var TaxStreemRuntime = class {
  constructor(config) {
    this.config = config;
    this.baseUrl = "https://api.taxstreem.com/v1";
  }
  
  get debug() {
    return !!this.config.debug;
  }
  async request(method, path, body) {
    const url = `${this.baseUrl}${path}`;
    const headers = {
      "x-api-key": this.config.apiKey,
      "Content-Type": "application/json",
      "User-Agent": "TaxStreem-Node-SDK/1.0.0"
    };
    let fetchOptions = {
      method,
      headers
    };
    if (body) {
      const payload = JSON.stringify(body);
      fetchOptions.body = payload;
    }
    const maxRetries = 3;
    let lastError = null;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        if (this.config.debug) {
          console.log(`HTTP Request (Attempt ${attempt + 1}/${maxRetries + 1}): ${method} ${url}`);
          if (body && attempt === 0) {
            console.log(`[TaxStreem] Body:`, JSON.stringify(body, null, 2));
          }
        }
        const response = await fetch(url, fetchOptions);
        if (!(response.status === 200 || response.status === 202)) {
          const errorData = await response.json().catch(() => ({}));
          const errorMessage = errorData.message || `TaxStreem Error: ${response.statusText}`;
          if (this.config.debug) {
            console.error(`[TaxStreem] - ERROR (Attempt ${attempt + 1}) - `, response.status, errorData);
          }
          const nonRetryableStatuses = [400, 401, 403, 404, 422];
          if (nonRetryableStatuses.includes(response.status) || attempt === maxRetries) {
            throw new Error(errorMessage);
          }
          lastError = new Error(errorMessage);
        } else {
          const data = await response.json();
          if (this.config.debug) {
            console.log(`[TaxStreem] Response:`, JSON.stringify(data, null, 2));
          }
          return data;
        }
      } catch (error) {
        lastError = error;
        if (attempt === maxRetries) break;
        const nonRetryableStatuses = [400, 401, 403, 404, 422];
        if (error.message && nonRetryableStatuses.some((status) => error.message.includes(status.toString()))) {
          throw error;
        }
      }
      const baseDelay = 1e3;
      const delay = Math.min(1e4, baseDelay * Math.pow(2, attempt));
      const jitter = Math.random() * 200;
      if (this.config.debug) {
        console.log(`[TaxStreem] Retrying in ${delay + jitter}ms...`);
      }
      await new Promise((resolve) => setTimeout(resolve, delay + jitter));
    }
    throw lastError || new Error("Request failed after retries");
  }
};

// src/services/flux.ts
var FluxResource = class {
  constructor(runtime) {
    this.runtime = runtime;
  }
  /**
   * Submit a single VAT filing
   */
  async fileVatSingle(payload) {
    if (this.runtime.debug) {
      console.log(`{"event": "Sending out request, plan: FLUX","type": "VAT-Single"}`);
    }
    return this.runtime.request("POST", "/flux/vat-filing/single", payload);
  }
  /**
   * Submit a batch of VAT filings
   */
  async fileVatBatch(payload) {
    if (this.runtime.debug) {
      console.log(`{"event": "Sending out request, plan: FLUX","type": "VAT-Batch"}`);
    }
    return this.runtime.request("POST", "/flux/vat-filing/batch", payload);
  }
  /**
   * Submit a single WHT filing
   */
  async fileWhtSingle(payload) {
    if (this.runtime.debug) {
      console.log(`{"event": "Sending out request, plan: FLUX","type": "WHT-Single"}`);
    }
    return this.runtime.request("POST", "/flux/wht-filing/single", payload);
  }
  /**
   * Submit a batch of WHT filings
   */
  async fileWhtBatch(payload) {
    if (this.runtime.debug) {
      console.log(`{"event": "Sending out request, plan: FLUX","type": "WHT-Batch"}`);
    }
    return this.runtime.request("POST", "/flux/wht-filing/batch", payload);
  }
};

// src/services/encryption.service.ts
var _crypto = require('crypto');
var EncryptionService = class {
  
  constructor(sharedSecret) {
    this.sharedSecret = sharedSecret;
  }
  /**
   * Encrypt TaxProMax credentials using AES-256-GCM.
   * This matches the encryption logic used by the TaxStreem API.
   * 
   * @param tpmCred The credentials to encrypt
   * @returns A base64 encoded string containing IV, ciphertext, and tag
   */
  encryptTaxProMaxCredential(tpmCred) {
    const key = _crypto.createHash.call(void 0, "sha256").update(this.sharedSecret).digest();
    const iv = _crypto.randomBytes.call(void 0, 12);
    const cipher = _crypto.createCipheriv.call(void 0, "aes-256-gcm", key, iv);
    cipher.setAAD(Buffer.from(this.sharedSecret, "utf8"));
    const plaintext = JSON.stringify(tpmCred);
    const ciphertext = Buffer.concat([
      cipher.update(plaintext, "utf8"),
      cipher.final()
    ]);
    const tag = cipher.getAuthTag();
    return Buffer.concat([iv, ciphertext, tag]).toString("base64");
  }
};

// src/index.ts
var TaxStreem = class {
  
  
  constructor(apiKey, sharedSecret, options) {
    const runtime = new TaxStreemRuntime({
      apiKey,
      sharedSecret,
      ...options
    });
    this.flux = new FluxResource(runtime);
    this.encryption = new EncryptionService(sharedSecret);
  }
};


exports.TaxStreem = TaxStreem;
