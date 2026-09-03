import { describe, it, expect, vi } from "vitest";
import { FluxResource } from "./flux";
import { TaxStreemRuntime } from "../runtime";
import type {
  VatFilingPayload,
  VatFilingBatchPayload,
  VatFilingResponse,
} from "../interfaces/vat";
import type {
  WhtFilingPayload,
  WhtFilingBatchPayload,
} from "../interfaces/wht";

// Same pattern as numen.test.ts / prism.test.ts: mock runtime.request()
// so we test FluxResource's own logic (right method/path/payload) without
// re-testing TaxStreemRuntime's retry/fetch behavior.
function createMockRuntime() {
  return { request: vi.fn() } as unknown as TaxStreemRuntime;
}

describe("FluxResource", () => {
  const vatPayload: VatFilingPayload = {
    encryptedPayload: "base64-encrypted-blob",
    filingId: "filing_1",
    month: 1,
    year: 2026,
    vatAmount: 15000,
    taxId: "TIN123",
    interestAmount: 0,
    penaltyAmount: 0,
    scheduleUrl: "https://storage.taxstreem.com/schedules/filing_1.pdf",
  };

  const vatResponse: VatFilingResponse = {
    status: "success",
    message: "VAT filing submitted",
    data: {
      id: "vat_1",
      batchId: null,
      recordCount: 1,
      creditsUsed: 1,
      creditsRemaining: 99,
      created_at: "2026-01-01T00:00:00Z",
    },
  };

  it("fileVatSingle POSTs to /vat/filing/single with the payload", async () => {
    const runtime = createMockRuntime();
    const resource = new FluxResource(runtime);
    (runtime.request as ReturnType<typeof vi.fn>).mockResolvedValue(vatResponse);

    const result = await resource.fileVatSingle(vatPayload);

    expect(runtime.request).toHaveBeenCalledWith(
      "POST",
      "/vat/filing/single",
      vatPayload
    );
    expect(result).toEqual(vatResponse);
  });

  it("fileVatBatch POSTs to /vat/filing/batch with the batch payload", async () => {
    const runtime = createMockRuntime();
    const resource = new FluxResource(runtime);
    const batchResponse: VatFilingResponse = {
      ...vatResponse,
      data: { ...vatResponse.data, id: "vat_batch_1", batchId: "batch_1", recordCount: 2 },
    };
    (runtime.request as ReturnType<typeof vi.fn>).mockResolvedValue(batchResponse);

    const batchPayload: VatFilingBatchPayload = {
      batchId: "batch_1",
      payload: [vatPayload, { ...vatPayload, filingId: "filing_2" }],
    };

    const result = await resource.fileVatBatch(batchPayload);

    expect(runtime.request).toHaveBeenCalledWith(
      "POST",
      "/vat/filing/batch",
      batchPayload
    );
    expect(result).toEqual(batchResponse);
  });

  const whtPayload: WhtFilingPayload = {
    encryptedPayload: "base64-encrypted-blob",
    filingId: "filing_wht_1",
    month: 1,
    year: 2026,
    beneficiary: "Acme Consulting Ltd",
    taxId: "TIN123",
    amount: 8000,
    withholdingTaxRate: 5,
    natureOfTransaction: "Professional services",
    narration: "Q1 consulting fees",
  };

  it("fileWhtSingle POSTs to /wht/filing/single with the payload", async () => {
    const runtime = createMockRuntime();
    const resource = new FluxResource(runtime);
    // WhtFilingResponse is deliberately typed `unknown` — no confirmed
    // shape exists yet, so the test only checks the request going out
    // correctly and the response value passing through untouched, not
    // any particular response shape.
    const rawResponse = { anything: "the real shape is unconfirmed" };
    (runtime.request as ReturnType<typeof vi.fn>).mockResolvedValue(rawResponse);

    const result = await resource.fileWhtSingle(whtPayload);

    expect(runtime.request).toHaveBeenCalledWith(
      "POST",
      "/wht/filing/single",
      whtPayload
    );
    expect(result).toEqual(rawResponse);
  });

  it("fileWhtBatch POSTs to /wht/filing/batch with the batch payload", async () => {
    const runtime = createMockRuntime();
    const resource = new FluxResource(runtime);
    const rawResponse = { anything: "the real shape is unconfirmed" };
    (runtime.request as ReturnType<typeof vi.fn>).mockResolvedValue(rawResponse);

    const batchPayload: WhtFilingBatchPayload = {
      batchId: "batch_wht_1",
      payload: [whtPayload],
    };

    const result = await resource.fileWhtBatch(batchPayload);

    expect(runtime.request).toHaveBeenCalledWith(
      "POST",
      "/wht/filing/batch",
      batchPayload
    );
    expect(result).toEqual(rawResponse);
  });

  it("propagates a rejection from runtime.request without swallowing it", async () => {
    const runtime = createMockRuntime();
    const resource = new FluxResource(runtime);
    const error = new Error("network failure");
    (runtime.request as ReturnType<typeof vi.fn>).mockRejectedValue(error);

    await expect(resource.fileVatSingle(vatPayload)).rejects.toThrow(
      "network failure"
    );
  });
});