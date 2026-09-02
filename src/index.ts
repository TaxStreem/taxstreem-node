import { TaxStreemConfig, TaxStreemRuntime } from './runtime';
import { FluxResource } from './services/flux';
import { EncryptionService } from './services/encryption.service';
import { NumenResource } from './services/numen';
import { PrismResource } from './services/prism';

export { TaxStreemConfig };
export * from './interfaces/vat';
export * from './interfaces/wht';
export * from './interfaces/numen';
export * from './interfaces/prism';
export * from './errors';

export class TaxStreem {
  public flux: FluxResource;
  public encryption: EncryptionService;
  public numen: NumenResource;
  public prism: PrismResource;

  constructor(apiKey: string, sharedSecret: string, options?: Partial<TaxStreemConfig>) {
    const runtime = new TaxStreemRuntime({
      apiKey,
      sharedSecret,
      ...options,
    });

    this.flux = new FluxResource(runtime);
    this.encryption = new EncryptionService(sharedSecret);
    this.numen = new NumenResource(runtime);
    this.prism = new PrismResource(runtime);
  }
}