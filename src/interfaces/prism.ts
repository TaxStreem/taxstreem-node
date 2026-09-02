// src/interfaces/prism.ts

export interface PrismInvoiceAnalysisPayload {
    businessId: string;
    businessName: string;
    businessTaxID: string;
    invoiceNumber: string;
    vendorName: string;
    vendorTaxId: string;
    invoiceDate: string;
    currency: string;
    invoiceUrl: string;
}

/**
 * NOTE: this batch item uses "vendorTin" — not "vendorTaxId" like the
 * single-invoice payload above. Two different field names for what looks
 * like the same concept, across two confirmed examples in the same
 * Postman collection. Not normalized here; confirm with Chris/Ayo which
 * is correct (or whether both are genuinely different fields).
 */
export interface PrismBatchInvoiceItem {
    invoiceNumber: string;
    vendorName: string;
    vendorTin?: string; // confirmed optional — second invoice in the batch example omits it
    invoiceDate: string;
    currency: string;
    invoiceUrl: string;
}

export interface PrismBatchClient {
    clientId: string;
    clientName: string;
    clientTin: string;
    state: string;
    country: string;
    invoices: PrismBatchInvoiceItem[];
}

/**
 * UNCONFIRMED: the developer portal describes a flat `invoices[]` batch
 * format ("Required if clients is omitted") but gives no worked example
 * of its item shape — only `clients[]` has a full example. Modeled here
 * as identical to PrismBatchInvoiceItem. Confirm with Ayo before relying on
 * this in production.
 */
export type PrismFlatBatchInvoice = PrismBatchInvoiceItem;

interface PrismBatchPayloadBase {
    tenantId: string;
}

export type PrismBatchPayload =
    | (PrismBatchPayloadBase & { invoices: PrismFlatBatchInvoice[]; clients?: never })
    | (PrismBatchPayloadBase & { clients: PrismBatchClient[]; invoices?: never });

export interface PrismJobResponseData {
    jobId: string;
    taskId: string;
    status: string;
    totalItems: number;
    creditsUsed: number;
    creditsRemaining: number;
    message: string;
    statusUrl: string;
}

export interface PrismJobResponse {
    success: boolean;
    data: PrismJobResponseData;
    meta: {
        requestId: string;
        timestamp: string;
    };
}

/**
 * UNCONFIRMED: no example response body exists anywhere in the Postman
 * collection or developer portal for GET .../batch/:job_id/status.
 * Same gap as Numen's job status endpoint. Do not narrow this type
 * without a real example from Ayo.
 */
export type PrismJobStatusResponse = unknown;

/**
 * Vendor Upload — genuinely synchronous (200 OK), unlike the two endpoints
 * above. No job/polling envelope; extracted data returns directly.
 */
export interface PrismVendorUploadOptions {
    documentType: 'invoice' | 'receipt' | 'purchase_order';
    vendorId?: string;
    currency?: string;
    filename?: string;
}

export interface PrismLineItemExtracted {
    description: string;
    quantity: number;
    unitPrice: number;
    vatStatus: number;
}

export interface PrismVendorUploadResponse {
    documentId: string;
    vendorName: string;
    vendorTaxId: string | null;
    invoiceNumber: string | null;
    invoiceDate: string | null;
    totalAmount: number;
    currency: string;
    lineItems: PrismLineItemExtracted[];
    confidence: number;
}