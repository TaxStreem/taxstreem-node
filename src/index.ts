import { TaxStreemConfig, TaxStreemRuntime } from './runtime';
import { AtlasApi, ConnectApi, CountevApi, EinvoicingApi, NumenApi, PitApi, PrismApi } from './generated';
import { FluxResource } from './services/flux';
import { EncryptionService, sealLogin } from './services/encryption.service';
import { verifyWebhook } from './webhooks';

export { TaxStreemConfig, TaxStreemRuntime };
export { TaxStreemError } from './runtime';
export type { RequestOptions, TaxStreemResponse } from './runtime';
export * from './generated';
export { FluxResource } from './services/flux';
export { EncryptionService, sealLogin } from './services/encryption.service';
export { verifyWebhook } from './webhooks';
export * from './interfaces/vat';
export * from './interfaces/wht';

/**
 * The TaxStreem API. One client covers every product:
 *
 *   const taxstreem = new TaxStreem(process.env.TAXSTREEM_API_KEY, process.env.TAXSTREEM_SHARED_SECRET);
 *   const company = await taxstreem.flux.validateRc('RC38931');
 */
export class TaxStreem {
  /** VAT, WHT and CIT with the NRS; PIT, PAYE, WHT and annual returns with LIRS. */
  public readonly flux: FluxResource;
  /** Tax treatment of transactions, CIT computations and PIT filing packs. */
  public readonly numen: NumenApi;
  /** Supplier invoices read and checked. */
  public readonly prism: PrismApi;
  /** Invoices validated, signed and cleared with the NRS. */
  public readonly einvoicing: EinvoicingApi;
  /** Hosted PIT sessions. */
  public readonly pit: PitApi;
  /** Inventory for your merchants. */
  public readonly countev: CountevApi;
  /** Books for your merchants. */
  public readonly atlas: AtlasApi;
  /** Businesses that connected your app. */
  public readonly connect: ConnectApi;
  /** Seals tax portal logins with your shared secret. */
  public readonly encryption: EncryptionService;
  public readonly runtime: TaxStreemRuntime;

  constructor(apiKey: string, sharedSecret: string, options?: Partial<TaxStreemConfig>) {
    this.runtime = new TaxStreemRuntime({ ...options, apiKey, sharedSecret });
    this.flux = new FluxResource(this.runtime);
    this.numen = new NumenApi(this.runtime);
    this.prism = new PrismApi(this.runtime);
    this.einvoicing = new EinvoicingApi(this.runtime);
    this.pit = new PitApi(this.runtime);
    this.countev = new CountevApi(this.runtime);
    this.atlas = new AtlasApi(this.runtime);
    this.connect = new ConnectApi(this.runtime);
    this.encryption = new EncryptionService(sharedSecret);
  }

  /** Seals an NRS login ({ email, password }) or a LIRS login ({ payerId, password }) for a filing request. */
  sealLogin(login: object): string {
    return this.encryption.sealLogin(login);
  }

  /** Checks a webhook delivery's X-Webhook-Signature against the raw body and your webhook secret. */
  static verifyWebhook(rawBody: string | Buffer | Uint8Array, signature: string | undefined | null, secret: string): boolean {
    return verifyWebhook(rawBody, signature, secret);
  }
}


