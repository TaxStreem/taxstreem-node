// src/services/prism.test.ts

import { describe, it, expect, vi } from "vitest";
import { PrismResource } from "./prism";
import { TaxStreemRuntime } from "../runtime";
import type {
  PrismInvoiceAnalysisPayload,
  PrismBatchPayload,
} from "../interfaces/prism";

// Same pattern as numen.test.ts: mock runtime.request() so we test
// PrismResource's own logic (right method/path/payload) without also
// re-testing TaxStreemRuntime's retry/fetch behavior.
function createMockRuntime() {
  return { request: vi.fn() } as unknown as TaxStreemRuntime;
}

describe("PrismResource", () => {
  const singlePayload: PrismInvoiceAnalysisPayload = {
    businessId: "biz_1",
    businessName: "Kev's Bakery Ltd",
    businessTaxID: "TIN123",
    invoiceNumber: "INV-001",
    vendorName: "Acme Consulting Ltd",
    vendorTaxId: "TIN456",
    invoiceDate: "2026-01-01",
    currency: "NGN",
    invoiceUrl: "https://storage.taxstreem.com/invoices/inv-001.pdf",
  };

  it("analyzeSingle POSTs to /prism/invoice-analyze/single with the payload", async () => {
    const runtime = createMockRuntime();
    const resource = new PrismResource(runtime);
    const mockResponse = {
      success: true,
      data: { jobId: "job_1", taskId: "task_1", status: "pending", totalItems: 1, creditsUsed: 1, creditsRemaining: 99, message: "queued", statusUrl: "/v1/prism/invoice-analyze/batch/job_1/status" },
      meta: { requestId: "req_1", timestamp: "2026-01-01T00:00:00Z" },
    };
    (runtime.request as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

    const result = await resource.analyzeSingle(singlePayload);

    expect(runtime.request).toHaveBeenCalledWith(
      "POST",
      "/prism/invoice-analyze/single",
      singlePayload
    );
    expect(result).toEqual(mockResponse);
  });

  it("analyzeBatch POSTs to /prism/invoice-analyze/batch with the clients payload", async () => {
    const runtime = createMockRuntime();
    const resource = new PrismResource(runtime);
    const mockResponse = { success: true, data: { jobId: "job_2" }, meta: {} };
    (runtime.request as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

    const batchPayload: PrismBatchPayload = {
      tenantId: "tenant_1",
      clients: [
        {
          clientId: "biz_1",
          clientName: "Kev's Bakery Ltd",
          clientTin: "TIN123",
          state: "Lagos",
          country: "NG",
          invoices: [
            {
              invoiceNumber: "INV-001",
              vendorName: "Acme Consulting Ltd",
              invoiceDate: "2026-01-01",
              currency: "NGN",
              invoiceUrl: "https://storage.taxstreem.com/invoices/inv-001.pdf",
            },
          ],
        },
      ],
    };

    const result = await resource.analyzeBatch(batchPayload);

    expect(runtime.request).toHaveBeenCalledWith(
      "POST",
      "/prism/invoice-analyze/batch",
      batchPayload
    );
    expect(result).toEqual(mockResponse);
  });

  it("getJobStatus GETs /prism/invoice-analyze/batch/{jobId}/status", async () => {
    const runtime = createMockRuntime();
    const resource = new PrismResource(runtime);
    const mockResponse = { status: "completed" };
    (runtime.request as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

    const result = await resource.getJobStatus("job_123");

    expect(runtime.request).toHaveBeenCalledWith(
      "GET",
      "/prism/invoice-analyze/batch/job_123/status"
    );
    expect(result).toEqual(mockResponse);
  });

  it("vendorUpload POSTs multipart form data with file and options", async () => {
    const runtime = createMockRuntime();
    const resource = new PrismResource(runtime);
    const mockResponse = {
      documentId: "doc_1",
      vendorName: "Acme Ltd",
      vendorTaxId: null,
      invoiceNumber: null,
      invoiceDate: null,
      totalAmount: 5000,
      currency: "NGN",
      lineItems: [],
      confidence: 0.9,
    };
    (runtime.request as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

    const fakeFile = Buffer.from("fake pdf content");
    const result = await resource.vendorUpload(fakeFile, {
      documentType: "invoice",
      vendorId: "vendor_1",
      currency: "NGN",
      filename: "receipt.pdf",
    });

    // FormData can't be compared with toHaveBeenCalledWith directly (it's
    // not a plain object), so we pull the actual call and inspect its
    // fields individually instead.
    const call = (runtime.request as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(call[0]).toBe("POST");
    expect(call[1]).toBe("/prism/vendor-upload");

    const sentForm = call[2] as FormData;
    expect(sentForm).toBeInstanceOf(FormData);
    expect(sentForm.get("documentType")).toBe("invoice");
    expect(sentForm.get("vendorId")).toBe("vendor_1");
    expect(sentForm.get("currency")).toBe("NGN");

    const sentFile = sentForm.get("file") as Blob;
    expect(sentFile).toBeInstanceOf(Blob);

    expect(result).toEqual(mockResponse);
  });

  it("propagates a rejection from runtime.request without swallowing it", async () => {
    const runtime = createMockRuntime();
    const resource = new PrismResource(runtime);
    const error = new Error("network failure");
    (runtime.request as ReturnType<typeof vi.fn>).mockRejectedValue(error);

    await expect(resource.analyzeSingle(singlePayload)).rejects.toThrow(
      "network failure"
    );
  });
});