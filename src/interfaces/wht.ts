export interface WhtFilingItem {
    beneficiaryName: string;
    beneficiaryTin: string;
    transactionDate: string;
    transactionDesc: string;
    transactionAmount: number;
    rate: number;
    taxAmount: number;
    scheduleReference: string;
}

export interface WhtFilingPayload {
    encryptedPayload: string;
    month: number;
    year: number;
    data: WhtFilingItem[];
}

export interface WhtFilingBatchPayload {
    batchId: string;
    payload: WhtFilingPayload[];
}
