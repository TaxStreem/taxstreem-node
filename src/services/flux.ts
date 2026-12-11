import { FluxApi } from '../generated';
import type { RequestOptions, TaxStreemResponse } from '../runtime';

/** Flux, with the method names of version 1 kept so existing code keeps working. */
export class FluxResource extends FluxApi {
  /** @deprecated Use vatSingle. */
  fileVatSingle(payload: any, options?: RequestOptions): Promise<TaxStreemResponse> { return this.vatSingle(payload, options); }
  /** @deprecated Use vatBatch. */
  fileVatBatch(payload: any, options?: RequestOptions): Promise<TaxStreemResponse> { return this.vatBatch(payload, options); }
  /** @deprecated Use whtSingle. */
  fileWhtSingle(payload: any, options?: RequestOptions): Promise<TaxStreemResponse> { return this.whtSingle(payload, options); }
  /** @deprecated Use whtBatch. */
  fileWhtBatch(payload: any, options?: RequestOptions): Promise<TaxStreemResponse> { return this.whtBatch(payload, options); }
}
