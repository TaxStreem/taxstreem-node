import { describe, it, expect, vi } from "vitest";
import { NumenResource } from "./numen";
import { TaxStreemRuntime } from "../runtime";
import type {
  NumenSingleTransactionPayload,
  NumenBatchPayload,
} from "../interfaces/numen";

/**
 * NumenResource just delegates to runtime.request() — it doesn't call
 * fetch directly. Mocking runtime.request() here tests NumenResource's
 * own logic (does it call the right method/path/payload) without also
 * testing TaxStreemRuntime's retry/backoff behavior, which belongs in
 * its own test file.
 */
function createMockRuntime() {
  return { request: vi.fn() } as unknown as TaxStreemRuntime;
}

describe("NumenResource", () => {
  const samplePayload: NumenSingleTransactionPayload = {
    businessId: "biz_1",
    transactionId: "txn_1",
    transactionType: "expense",
    businessTaxID: "TIN123",
    vendorName: null,
    description: "Office supplies",
    amount: 5000,
    currency: "NGN",
    date: "2026-01-01",
    state: "Lagos",
    country: "NG",
  };

  it("classifySingle POSTs to /numen/transaction-tax-treatment/single with the payload", async () => {
    const runtime = createMockRuntime();
    const resource = new NumenResource(runtime);
    const mockResponse = {
      success: true,
      data: { jobId: "job_1", status: "queued", totalTransactions: 1 },
      meta: { requestId: "req_1", timestamp: "2026-01-01T00:00:00Z" },
    };
    (runtime.request as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

    const result = await resource.classifySingle(samplePayload);

    expect(runtime.request).toHaveBeenCalledWith(
      "POST",
      "/numen/transaction-tax-treatment/single",
      samplePayload
    );
    expect(result).toBe(mockResponse);
  });

  it("classifyBatch POSTs to /numen/transaction-tax-treatment/batch with the nested businesses payload", async () => {
    const runtime = createMockRuntime();
    const resource = new NumenResource(runtime);
    const mockResponse = { success: true, data: { jobId: "job_2" }, meta: {} };
    (runtime.request as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

    const batchPayload: NumenBatchPayload = {
      taskId: "task_1",
      businesses: [
        {
          businessId: "biz_1",
          businessTaxID: "TIN123",
          state: "Lagos",
          country: "NG",
          transactions: [
            {
              transactionId: "txn_1",
              transactionType: "expense",
              vendorName: null,
              description: "Office supplies",
              amount: 5000,
              currency: "NGN",
              date: "2026-01-01",
            },
          ],
        },
      ],
    };

    const result = await resource.classifyBatch(batchPayload);

    expect(runtime.request).toHaveBeenCalledWith(
      "POST",
      "/numen/transaction-tax-treatment/batch",
      batchPayload
    );
    expect(result).toBe(mockResponse);
  });

  it("getJobStatus GETs /numen/transaction-tax-treatment/batch/{jobId}/status", async () => {
    const runtime = createMockRuntime();
    const resource = new NumenResource(runtime);
    const mockResponse = { status: "completed" };
    (runtime.request as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

    const result = await resource.getJobStatus("job_123");

    expect(runtime.request).toHaveBeenCalledWith(
      "GET",
      "/numen/transaction-tax-treatment/batch/job_123/status"
    );
    expect(result).toBe(mockResponse);
  });

  it("propagates a rejection from runtime.request without swallowing it", async () => {
    const runtime = createMockRuntime();
    const resource = new NumenResource(runtime);
    const error = new Error("network failure");
    (runtime.request as ReturnType<typeof vi.fn>).mockRejectedValue(error);

    await expect(resource.classifySingle(samplePayload)).rejects.toThrow(
      "network failure"
    );
  });
});