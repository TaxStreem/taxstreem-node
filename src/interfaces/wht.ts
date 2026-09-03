

export interface WhtFilingPayload {
    encryptedPayload: string;
    filingId: string;
    month: number;
    year: number;
    beneficiary: string;
    taxId: string;
    amount: number;
    withholdingTaxRate: number;
    natureOfTransaction: string;
    narration: string;
}

export interface WhtFilingBatchPayload {
    batchId: string;
    payload: WhtFilingPayload[];
}

// TODO: confirm real response shape with Chris/Ayo — 
// every example seen so far is contaminated with VAT/CIT response data
export type WhtFilingResponse = unknown; 
export type WhtFilingBatchResponse = unknown;