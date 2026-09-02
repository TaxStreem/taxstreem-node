

export interface VatFilingPayload {
  encryptedPayload: string;
  filingId: string;
  month: number;
  year: number;
  vatAmount: number;
  taxId: string;
  interestAmount: number;
  penaltyAmount: number;
  scheduleUrl: string;
}

export interface VatFilingResponseData {
  id: string;
  batchId: string | null;
  recordCount: number;
  creditsUsed: number;
  creditsRemaining: number;
  created_at: string;
}

export interface VatFilingResponse {
  status: string;
  message: string;
  data: VatFilingResponseData;
}

export interface VatFilingBatchPayload {
  batchId: string;
  payload: VatFilingPayload[];
}

export type VatFilingBatchResponse = VatFilingResponse;