// src/interfaces/numen.ts

export interface NumenBatchBusiness {
    businessId: string;
    businessName?: string;
    // NOTE: the 202 example's captured originalRequest uses "tin" for this field instead — confirm with Chris/Ayo which is current
    businessTaxID: string;
    state: string;
    country: string;
    transactions: NumenBusinessTransactionItem[];
}

export interface NumenBusinessTransactionItem {
    transactionId: string;
    transactionType: string;
    vendorName: string | null;
    description: string;
    amount: number;
    currency: string;
    date: string;
}

export interface NumenSingleTransactionPayload {
    businessId: string;
    businessName?: string;
    tenantId?: string;
    clientId?: string;
    transactionId: string;
    transactionType: string;
    // NOTE: the 202 example's captured originalRequest uses "tin" for this field instead — confirm with Chris/Ayo which is current
    businessTaxID: string;
    vendorName: string | null;
    description: string;
    amount: number;
    currency: string;
    date: string;
    state: string;
    country: string;
    taskId?: string;
}

/**
 * UNCONFIRMED: the developer portal docs describe the flat `transactions`
 * batch format ("flat array of business transaction items") but give no
 * example of its item shape — only the `businesses[]` nested format has
 * a worked example. Modeled here as a single-transaction payload minus
 * `taskId`. Confirm with Ayo before relying on this in production.
 */
export type NumenFlatBatchTransaction = Omit<NumenSingleTransactionPayload, 'taskId'>;

interface NumenBatchPayloadBase {
    taskId: string;
}

export type NumenBatchPayload =
    | (NumenBatchPayloadBase & { transactions: NumenFlatBatchTransaction[]; businesses?: never })
    | (NumenBatchPayloadBase & { businesses: NumenBatchBusiness[]; transactions?: never });

export interface NumenJobResponseData {
    jobId: string;
    taskId: string;
    status: string;
    totalBusinesses?: number;
    totalTransactions: number;
    creditsUsed: number;
    creditsRemaining: number;
    message: string;
    statusUrl: string;
}

export interface NumenJobResponse {
    success: boolean;
    data: NumenJobResponseData;
    meta: {
        requestId: string;
        timestamp: string;
    };
}

/**
 * UNCONFIRMED: neither the Postman collection nor the developer portal docs
 * show an example response body for GET .../batch/:job_id/status. Typed as
 * `unknown` rather than guessed — do not narrow this without a real example.
 */
export type NumenJobStatusResponse = unknown;