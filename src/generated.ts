// Written by scripts/generate.py from the TaxStreem API's OpenAPI description. Do not edit by hand.
// API description version 1.ec6659a4, 118 endpoints.
/* eslint-disable */
import type { RequestOptions, TaxStreemResponse, TaxStreemRuntime } from './runtime';

/** Request body of flux.citSingle (`POST /v1/flux/cit-filing/single`). */
export type FluxCitSingleBody = {
  /** Your unique ID for this filing. Sending it again replays the first answer. */
  filingId: string;
  /** The computation this return files (from POST /v1/numen/cit/compute). */
  computationId: string;
  /** The company's NRS login, sealed with your shared secret. */
  encryptedPayload: string;
  businessEmail?: string;
  schedule: {
    /** The company's sector, spelled as the NRS workbook spells it. */
    sector: "Manufacturing" | "Agriculture, Forestry & Fishing" | "Minning & Quarry" | "Electricity" | "Water Supply, Sewerage & Waste Management" | "Construction" | "Wholesale and Retail Trade" | "Transportation and Haulage" | "Accomodation and Food Service Activities" | "Communication & Information" | "Banks & Other Financial and Activities" | "Insurance Activities" | "Real Estate Activities" | "Professional, Scientific and Technical Activities" | "Administrative and Support Activities" | "Education" | "Oil and Gas" | "NGOs, NFPOs, Religious Institutions" | "Art, Entertainment and Recreation";
    /** The accounting year end, as the workbook writes it: "31st December 2025". */
    periodEndDate: string;
    profitBeforeTax: number;
    taxation?: number;
    revenueItems: Array<{
      /** The line's code in the NRS CIT workbook, e.g. 01.01.00100. */
      code: string;
      amount: number;
    }>;
    costOfSalesItems?: Array<{
      /** The line's code in the NRS CIT workbook, e.g. 01.01.00100. */
      code: string;
      amount: number;
    }>;
    adminExpenseItems?: Array<{
      /** The line's code in the NRS CIT workbook, e.g. 01.01.00100. */
      code: string;
      amount: number;
    }>;
    financialPositionItems?: Array<{
      /** The line's code in the NRS CIT workbook, e.g. 01.01.00100. */
      code: string;
      amount: number;
    }>;
    addBacks?: Array<{
      description: string;
      amount: number;
    }>;
    deductions?: Array<{
      description: string;
      amount: number;
    }>;
  };
};

/** Request body of flux.companyAnnualReturns (`POST /v1/flux/company-filing/annual-returns`). */
export type FluxCompanyAnnualReturnsBody = {
  /** Your unique ID for this filing (idempotency key). */
  filingId: string;
  /** Your stable ID for the company. */
  filerRef: string;
  /** The state, e.g. lagos. */
  state: string;
  /** The company's state portal login { payerId, password } sealed with your shared secret (AES-256-GCM). Its Payer ID starts with C-. */
  encryptedPayload: string;
  company: {
    /** The company's registered name. */
    name: string;
    /** Where the payment gateway sends its own receipt. */
    email?: string;
    /** A Nigerian phone number the payment gateway asks for. */
    phone?: string;
  };
  /** The tax office the company is assessed at, when you know it. Otherwise the one on its state profile. */
  taxStation?: {
    officeId?: number;
    agencyCode?: string;
    name?: string;
  };
  /** Local (default) or Expatriate. */
  employeeType?: string;
  /** The year the returns are for. The state takes the three years before the current one. */
  year: number;
  returns?: Array<{
    type: "annual" | "projection" | "wht" | "schedule";
    /** The return's rows in its template. */
    rows?: Array<{
      [key: string]: unknown | undefined;
    }>;
    /** An https link to the schedule as a CSV in the state's own template, for long schedules. */
    scheduleUrl?: string;
  }>;
  /** Make the declaration that files the year. It cannot be taken back. */
  confirm?: boolean;
};

/** Request body of flux.companyOperation (`POST /v1/flux/company-filing/operations`). */
export type FluxCompanyOperationBody = {
  operation: "check" | "pay_account" | "status" | "receipt";
  filerRef: string;
  state: string;
  /** The filing the bill belongs to (pay_account, status, receipt). */
  filingId?: string;
  /** The bill (pay_account, status, receipt). */
  billReference?: string;
  /** The company's state portal login { payerId, password } sealed with your shared secret (AES-256-GCM). Its Payer ID starts with C-. */
  encryptedPayload?: string;
  company?: {
    /** The company's registered name. */
    name: string;
    /** Where the payment gateway sends its own receipt. */
    email?: string;
    /** A Nigerian phone number the payment gateway asks for. */
    phone?: string;
  };
  /** pay_account: the contact the gateway asks for, if not the company's. */
  contact?: {
    email?: string;
    phone?: string;
    name?: string;
  };
  /** The tax office the company is assessed at, when you know it. Otherwise the one on its state profile. */
  taxStation?: {
    officeId?: number;
    agencyCode?: string;
    name?: string;
  };
};

/** Request body of flux.companyPaye (`POST /v1/flux/company-filing/paye`). */
export type FluxCompanyPayeBody = {
  /** Your unique ID for this filing (idempotency key). */
  filingId: string;
  /** Your stable ID for the company. */
  filerRef: string;
  /** The state, e.g. lagos. */
  state: string;
  /** The company's state portal login { payerId, password } sealed with your shared secret (AES-256-GCM). Its Payer ID starts with C-. */
  encryptedPayload: string;
  company: {
    /** The company's registered name. */
    name: string;
    /** Where the payment gateway sends its own receipt. */
    email?: string;
    /** A Nigerian phone number the payment gateway asks for. */
    phone?: string;
  };
  /** The tax office the company is assessed at, when you know it. Otherwise the one on its state profile. */
  taxStation?: {
    officeId?: number;
    agencyCode?: string;
    name?: string;
  };
  /** Local (default) or Expatriate. */
  employeeType?: string;
  /** The month the PAYE was deducted in, YYYY-MM. */
  month: string;
  /** One row per employee: name, taxPayerNumber, nationality, designation, months, allowances {...}, grossIncome, taxPayable. */
  staff?: Array<{
    [key: string]: unknown | undefined;
  }>;
  /** An https link to the schedule as a CSV in the state's own template, for long schedules. */
  scheduleUrl?: string;
  /** Put back any director the payroll upload turned into an employer (default true). */
  restoreDirectors?: boolean;
};

/** Request body of flux.companyWht (`POST /v1/flux/company-filing/wht`). */
export type FluxCompanyWhtBody = {
  /** Your unique ID for this filing (idempotency key). */
  filingId: string;
  /** Your stable ID for the company. */
  filerRef: string;
  /** The state, e.g. lagos. */
  state: string;
  /** The company's state portal login { payerId, password } sealed with your shared secret (AES-256-GCM). Its Payer ID starts with C-. */
  encryptedPayload: string;
  company: {
    /** The company's registered name. */
    name: string;
    /** Where the payment gateway sends its own receipt. */
    email?: string;
    /** A Nigerian phone number the payment gateway asks for. */
    phone?: string;
  };
  /** The tax office the company is assessed at, when you know it. Otherwise the one on its state profile. */
  taxStation?: {
    officeId?: number;
    agencyCode?: string;
    name?: string;
  };
  /** Local (default) or Expatriate. */
  employeeType?: string;
  /** One bill per WHT head and period. */
  bills: Array<{
    /** The WHT head: its revenue code (e.g. 4010012, contract) or ORC (32112). */
    revenueCode: string;
    /** First month of the period, YYYY-MM. */
    periodStart: string;
    /** Last month of the period, YYYY-MM. */
    periodEnd: string;
    /** The WHT rate (e.g. 0.05). Every row's tax must match its gross at this rate. */
    rate?: number;
    /** One row per beneficiary: payerId or tin, name, address, grossAmount, taxAmount. */
    beneficiaries?: Array<{
      [key: string]: unknown | undefined;
    }>;
    /** An https link to the schedule as a CSV in the state's own template, for long schedules. */
    scheduleUrl?: string;
    /** A single amount, for the four heads that take one without beneficiaries. */
    amount?: number;
    employeeType?: string;
  }>;
};

/** Request body of flux.pitBatch (`POST /v1/flux/pit-filing/batch`). */
export type FluxPitBatchBody = {
  batchId: string;
  payload: Array<{
    /** Your unique ID for this filing (idempotency key). */
    filingId: string;
    packId: string;
    packVersion: number;
    state: string;
    /** AES-256-GCM encrypted { payerId, password } of the state portal login. */
    encryptedPayload: string;
    taxStation?: {
      officeId?: number;
      agencyCode?: string;
      name?: string;
    };
    taxpayer: {
      email?: string;
      phone?: string;
    };
    attestation: {
      statement: string;
      attestedBy: string;
      attestedAt: string;
    };
    raiseBill?: boolean;
  }>;
};

/** Request body of flux.pitOperation (`POST /v1/flux/pit-filing/operations`). */
export type FluxPitOperationBody = {
  operation: "check" | "bill" | "pay_account" | "status" | "tcc_check" | "tcc_apply";
  filerRef: string;
  filingId?: string;
  state: string;
  encryptedPayload: string;
  taxStation?: {
    officeId?: number;
    agencyCode?: string;
    name?: string;
  };
  /** pay_account: the taxpayer's email and Nigerian phone number the payment gateway asks for, if not those given as taxpayer at filing. */
  contact?: {
    email?: string;
    phone?: string;
  };
};

/** Request body of flux.pitSingle (`POST /v1/flux/pit-filing/single`). */
export type FluxPitSingleBody = {
  /** Your unique ID for this filing (idempotency key). */
  filingId: string;
  packId: string;
  packVersion: number;
  state: string;
  /** AES-256-GCM encrypted { payerId, password } of the state portal login. */
  encryptedPayload: string;
  taxStation?: {
    officeId?: number;
    agencyCode?: string;
    name?: string;
  };
  taxpayer: {
    email?: string;
    phone?: string;
  };
  attestation: {
    statement: string;
    attestedBy: string;
    attestedAt: string;
  };
  raiseBill?: boolean;
};

/** Request body of flux.taxProfileRead (`POST /v1/flux/tax-profile`). */
export type FluxTaxProfileReadBody = {
  /** Your stable ID for the taxpayer. */
  filerRef: string;
  state: string;
  kind: "company" | "person";
  /** The taxpayer's state portal login { payerId, password } sealed with your shared secret. C- for a company, N- for a person. */
  encryptedPayload: string;
  name?: string;
  /** The tax office the company is assessed at, when you know it. Otherwise the one on its state profile. */
  taxStation?: {
    officeId?: number;
    agencyCode?: string;
    name?: string;
  };
};

/** Query of flux.taxProfileGet. */
export interface FluxTaxProfileGetQuery {
  /** The state (default lagos). */
  state?: string | number | boolean;
}

/** Request body of flux.vatBatch (`POST /v1/flux/vat-filing/batch`). */
export type FluxVatBatchBody = {
  /** Unique identifier for this batch request. */
  batchId: string;
  /** Array of filing payload items to be processed in batch. */
  payload: Array<{
    /** AES-256-GCM encrypted JSON string of TaxPromax credentials (email and password). */
    encryptedPayload: string;
    /** Unique filing identifier / idempotency key */
    filingId: string;
    /** Numeric month of the filing (1-12) */
    month: number;
    /** 4-digit year of the filing */
    year: number;
    /** Total VAT amount to file */
    vatAmount: number;
    /** Tax identification number (TIN) for the business entity */
    taxId: string;
    /** Accrued interest amount if filing late */
    interestAmount: number;
    /** Penalty amount if filing late */
    penaltyAmount: number;
    /** URL to a schedule workbook you built yourself (xlsx). Use this instead of `sales`/`purchases` for large entries. Send inline rows or `scheduleUrl`, not both. */
    scheduleUrl?: string;
    /** Sales for the VAT return, up to 500 rows. We build the NRS schedule from these. For larger entries use `scheduleUrl`. */
    sales?: Array<{
      /** Name of the customer. */
      customerName: string;
      /** Customer Tax ID. Omit if unknown (filed as '0'). */
      customerTaxId?: string;
      /** Product or service name. */
      item: string;
      /** Product or service description. */
      description?: string;
      /** VAT treatment of the sale. */
      vatStatus: "standard-rated" | "zero-rated" | "vat-exempt";
      /** Place of consumption: a Nigerian state name, ISO code (e.g. NG-LA) or FCT. Defaults to Lagos. */
      state?: string;
      /** Place of consumption: Local Government Area. */
      lga?: string;
      /** Sale amount excluding VAT. */
      amountExclVat: number;
    }>;
    /** Purchases for the VAT return, up to 500 rows. We build the NRS schedule from these. For larger entries use `scheduleUrl`. */
    purchases?: Array<{
      /** Name of the supplier. */
      sellerName: string;
      /** Supplier Tax ID. Omit if unknown (filed as '0'). */
      sellerTaxId?: string;
      /** What was purchased. */
      description: string;
      /** Purchase amount excluding VAT. */
      amountExclVat: number;
      /** VAT treatment of the purchase. */
      vatStatus: "standard-rated" | "zero-rated" | "vat-exempt";
      /** Whether the purchase is goods or a service. Rows without it cannot be placed on the schedule. */
      supplyType: "goods" | "service";
    }>;
  }>;
};

/** Request body of flux.vatSingle (`POST /v1/flux/vat-filing/single`). */
export type FluxVatSingleBody = {
  /** AES-256-GCM encrypted JSON string of TaxPromax credentials (email and password). */
  encryptedPayload: string;
  /** Unique filing identifier / idempotency key */
  filingId: string;
  /** Numeric month of the filing (1-12) */
  month: number;
  /** 4-digit year of the filing */
  year: number;
  /** Total VAT amount to file */
  vatAmount: number;
  /** Tax identification number (TIN) for the business entity */
  taxId: string;
  /** Accrued interest amount if filing late */
  interestAmount: number;
  /** Penalty amount if filing late */
  penaltyAmount: number;
  /** URL to a schedule workbook you built yourself (xlsx). Use this instead of `sales`/`purchases` for large entries. Send inline rows or `scheduleUrl`, not both. */
  scheduleUrl?: string;
  /** Sales for the VAT return, up to 500 rows. We build the NRS schedule from these. For larger entries use `scheduleUrl`. */
  sales?: Array<{
    /** Name of the customer. */
    customerName: string;
    /** Customer Tax ID. Omit if unknown (filed as '0'). */
    customerTaxId?: string;
    /** Product or service name. */
    item: string;
    /** Product or service description. */
    description?: string;
    /** VAT treatment of the sale. */
    vatStatus: "standard-rated" | "zero-rated" | "vat-exempt";
    /** Place of consumption: a Nigerian state name, ISO code (e.g. NG-LA) or FCT. Defaults to Lagos. */
    state?: string;
    /** Place of consumption: Local Government Area. */
    lga?: string;
    /** Sale amount excluding VAT. */
    amountExclVat: number;
  }>;
  /** Purchases for the VAT return, up to 500 rows. We build the NRS schedule from these. For larger entries use `scheduleUrl`. */
  purchases?: Array<{
    /** Name of the supplier. */
    sellerName: string;
    /** Supplier Tax ID. Omit if unknown (filed as '0'). */
    sellerTaxId?: string;
    /** What was purchased. */
    description: string;
    /** Purchase amount excluding VAT. */
    amountExclVat: number;
    /** VAT treatment of the purchase. */
    vatStatus: "standard-rated" | "zero-rated" | "vat-exempt";
    /** Whether the purchase is goods or a service. Rows without it cannot be placed on the schedule. */
    supplyType: "goods" | "service";
  }>;
};

/** Request body of flux.whtBatch (`POST /v1/flux/wht-filing/batch`). */
export type FluxWhtBatchBody = {
  /** Unique identifier for this batch request. */
  batchId: string;
  /** Array of WHT filing payload items to be processed in batch. */
  payload: Array<{
    /** AES-256-GCM encrypted JSON string of TaxPromax credentials (email and password). */
    encryptedPayload: string;
    /** Unique filing identifier / idempotency key */
    filingId: string;
    /** Numeric month of the filing (1-12) */
    month: number;
    /** 4-digit year of the filing */
    year: number;
    /** Total WHT amount to file */
    whtAmount: number;
    /** Tax identification number (TIN) for the business entity */
    taxId: string;
    /** Accrued interest amount if filing late */
    interestAmount: number;
    /** Penalty amount if filing late */
    penaltyAmount: number;
    /** URL to the uploaded filing schedule file (CSV/Excel/PDF) */
    scheduleUrl: string;
  }>;
};

/** Request body of flux.whtSingle (`POST /v1/flux/wht-filing/single`). */
export type FluxWhtSingleBody = {
  /** AES-256-GCM encrypted JSON string of TaxPromax credentials (email and password). */
  encryptedPayload: string;
  /** Unique filing identifier / idempotency key */
  filingId: string;
  /** Numeric month of the filing (1-12) */
  month: number;
  /** 4-digit year of the filing */
  year: number;
  /** Total WHT amount to file */
  whtAmount: number;
  /** Tax identification number (TIN) for the business entity */
  taxId: string;
  /** Accrued interest amount if filing late */
  interestAmount: number;
  /** Penalty amount if filing late */
  penaltyAmount: number;
  /** URL to the uploaded filing schedule file (CSV/Excel/PDF) */
  scheduleUrl: string;
};

/** Request body of numen.citCompute (`POST /v1/numen/cit/compute`). */
export type NumenCitComputeBody = {
  /** Your own reference, returned as you sent it. */
  reference?: string;
  company: {
    name: string;
    /** The company's NRS Tax ID (digits; spaces and dashes are ignored). */
    taxId: string;
    rcNumber?: string;
  };
  /** The accounting year the figures cover. The year of assessment is worked out from it. */
  taxYear: number;
  /** How many transactions the company recorded in the year. Sets the price tier. */
  transactionCount: number;
  /** The year's figures from the accounts, in naira. revenueNgn and profitBeforeTaxNgn are required; send the rest you have. */
  figures: {
    /** Turnover for the year. */
    revenueNgn?: number;
    /** Profit before tax from the accounts. Negative for a loss. */
    profitBeforeTaxNgn?: number;
    /** Total fixed assets at the year end (decides small-company status with turnover). */
    fixedAssetsNgn?: number;
    /** Earnings before interest, tax, depreciation and amortisation. Caps the interest deduction. */
    ebitda?: number;
    /** Depreciation charged in the accounts (added back). */
    depreciationNgn?: number;
    /** Income taxes charged in the accounts (added back). */
    taxesPaidNgn?: number;
    /** Fines and penalties (added back). */
    finesNgn?: number;
    /** Capital spending charged to profit (added back). */
    capexNgn?: number;
    /** Pension contributions to unapproved schemes (added back). */
    nonApprovedPensionNgn?: number;
    /** Entertainment you have confirmed is not allowed (added back). */
    entertainmentExpenseNgn?: number;
    /** Interest expense in the accounts. */
    interestExpenseNgn?: number;
    /** Research and development spending. */
    rdExpenseNgn?: number;
    /** Donations to approved bodies. */
    donationsNgn?: number;
    /** Specific bad debts written off. */
    badDebtsNgn?: number;
    /** Income that is not taxable, such as exempt dividends. */
    nonTaxableIncomeNgn?: number;
    /** Chargeable gains for the year, net of losses. */
    netChargeableGainsNgn?: number;
    /** Withholding tax suffered that can be credited against CIT. */
    whtCreditsNgn?: number;
    /** Unused tax losses from earlier years. */
    lossesBroughtForwardNgn?: number;
    /** Amortisation charged in the accounts (added back). */
    amortisationNgn?: number;
    /** General provisions (added back). */
    generalProvisionNgn?: number;
    /** Unrealised exchange losses (added back). */
    unrealisedFxLossNgn?: number;
    /** Any other amount to add back. */
    otherAddBacksNgn?: number;
    /** Interest paid to connected persons, tested against the 30% of EBITDA cap. */
    connectedInterestNgn?: number;
    /** Donations to bodies that are not approved (added back). */
    donationsUnlistedNgn?: number;
    /** Franked investment income (deducted). */
    frankedInvestmentIncomeNgn?: number;
    /** Unrealised gains in the accounts (deducted). */
    unrealisedGainsNgn?: number;
    /** Any other amount to deduct. */
    otherDeductionsNgn?: number;
    /** Unused capital allowances from earlier years. */
    capitalAllowancesBroughtForwardNgn?: number;
    /** Balancing charges on assets sold, when you work them out yourself. */
    balancingChargeNgn?: number;
  };
  profile?: {
    professionalServices?: boolean;
    nonResident?: boolean;
    hydrocarbon?: boolean;
    bankOrInsurerSubsidiary?: boolean;
    mneConstituent?: boolean;
    exemptFromAllowanceRestriction?: boolean;
    agriculturalTrade?: boolean;
    importedEquity25?: boolean;
    yearsSinceCommencement?: number;
    /** Group turnover in euros, for members of large multinational groups. */
    groupTurnoverEur?: number;
    /** Share of a year the accounts cover, for a short first or last period. */
    shortPeriodFactor?: number;
    nonTaxableIncomeShare?: number;
  };
  /** Capital assets, for capital allowances. */
  assets?: Array<{
    assetId: string;
    description: string;
    class: "CLASS_1" | "CLASS_2" | "CLASS_3";
    /** Qualifying capital expenditure. */
    qce: number;
    /** Tax written-down value at the start of the year. */
    wdvOpeningNgn: number;
    /** Additions in the year. */
    additionsNgn?: number;
    category?: string;
    firstYear?: boolean;
    disposed?: boolean;
    /** Sale proceeds, for an asset sold in the year. */
    proceedsNgn?: number;
    /** Spending that improved the asset. */
    enhancementNgn?: number;
    /** Costs of selling the asset. */
    disposalCostsNgn?: number;
    businessUsePct?: number;
    notQualifying?: boolean;
  }>;
  interestBroughtForward?: Array<{
    yoa: number;
    /** Disallowed connected-person interest carried from that year. */
    amount: number;
  }>;
};

/** Request body of numen.citComputeBatch (`POST /v1/numen/cit/compute/batch`). */
export type NumenCitComputeBatchBody = {
  computations: Array<{
    /** Your own reference, returned as you sent it. */
    reference?: string;
    company: {
      name: string;
      /** The company's NRS Tax ID (digits; spaces and dashes are ignored). */
      taxId: string;
      rcNumber?: string;
    };
    /** The accounting year the figures cover. The year of assessment is worked out from it. */
    taxYear: number;
    /** How many transactions the company recorded in the year. Sets the price tier. */
    transactionCount: number;
    /** The year's figures from the accounts, in naira. revenueNgn and profitBeforeTaxNgn are required; send the rest you have. */
    figures: {
      /** Turnover for the year. */
      revenueNgn?: number;
      /** Profit before tax from the accounts. Negative for a loss. */
      profitBeforeTaxNgn?: number;
      /** Total fixed assets at the year end (decides small-company status with turnover). */
      fixedAssetsNgn?: number;
      /** Earnings before interest, tax, depreciation and amortisation. Caps the interest deduction. */
      ebitda?: number;
      /** Depreciation charged in the accounts (added back). */
      depreciationNgn?: number;
      /** Income taxes charged in the accounts (added back). */
      taxesPaidNgn?: number;
      /** Fines and penalties (added back). */
      finesNgn?: number;
      /** Capital spending charged to profit (added back). */
      capexNgn?: number;
      /** Pension contributions to unapproved schemes (added back). */
      nonApprovedPensionNgn?: number;
      /** Entertainment you have confirmed is not allowed (added back). */
      entertainmentExpenseNgn?: number;
      /** Interest expense in the accounts. */
      interestExpenseNgn?: number;
      /** Research and development spending. */
      rdExpenseNgn?: number;
      /** Donations to approved bodies. */
      donationsNgn?: number;
      /** Specific bad debts written off. */
      badDebtsNgn?: number;
      /** Income that is not taxable, such as exempt dividends. */
      nonTaxableIncomeNgn?: number;
      /** Chargeable gains for the year, net of losses. */
      netChargeableGainsNgn?: number;
      /** Withholding tax suffered that can be credited against CIT. */
      whtCreditsNgn?: number;
      /** Unused tax losses from earlier years. */
      lossesBroughtForwardNgn?: number;
      /** Amortisation charged in the accounts (added back). */
      amortisationNgn?: number;
      /** General provisions (added back). */
      generalProvisionNgn?: number;
      /** Unrealised exchange losses (added back). */
      unrealisedFxLossNgn?: number;
      /** Any other amount to add back. */
      otherAddBacksNgn?: number;
      /** Interest paid to connected persons, tested against the 30% of EBITDA cap. */
      connectedInterestNgn?: number;
      /** Donations to bodies that are not approved (added back). */
      donationsUnlistedNgn?: number;
      /** Franked investment income (deducted). */
      frankedInvestmentIncomeNgn?: number;
      /** Unrealised gains in the accounts (deducted). */
      unrealisedGainsNgn?: number;
      /** Any other amount to deduct. */
      otherDeductionsNgn?: number;
      /** Unused capital allowances from earlier years. */
      capitalAllowancesBroughtForwardNgn?: number;
      /** Balancing charges on assets sold, when you work them out yourself. */
      balancingChargeNgn?: number;
    };
    profile?: {
      professionalServices?: boolean;
      nonResident?: boolean;
      hydrocarbon?: boolean;
      bankOrInsurerSubsidiary?: boolean;
      mneConstituent?: boolean;
      exemptFromAllowanceRestriction?: boolean;
      agriculturalTrade?: boolean;
      importedEquity25?: boolean;
      yearsSinceCommencement?: number;
      /** Group turnover in euros, for members of large multinational groups. */
      groupTurnoverEur?: number;
      /** Share of a year the accounts cover, for a short first or last period. */
      shortPeriodFactor?: number;
      nonTaxableIncomeShare?: number;
    };
    /** Capital assets, for capital allowances. */
    assets?: Array<{
      assetId: string;
      description: string;
      class: "CLASS_1" | "CLASS_2" | "CLASS_3";
      /** Qualifying capital expenditure. */
      qce: number;
      /** Tax written-down value at the start of the year. */
      wdvOpeningNgn: number;
      /** Additions in the year. */
      additionsNgn?: number;
      category?: string;
      firstYear?: boolean;
      disposed?: boolean;
      /** Sale proceeds, for an asset sold in the year. */
      proceedsNgn?: number;
      /** Spending that improved the asset. */
      enhancementNgn?: number;
      /** Costs of selling the asset. */
      disposalCostsNgn?: number;
      businessUsePct?: number;
      notQualifying?: boolean;
    }>;
    interestBroughtForward?: Array<{
      yoa: number;
      /** Disallowed connected-person interest carried from that year. */
      amount: number;
    }>;
  }>;
};

/** Request body of numen.pitPack (`POST /v1/numen/pit/filing-pack`). */
export type NumenPitPackBody = {
  /** Your stable ID for the person. */
  filer_ref: string;
  filer: {
    name: string;
    type: "FREELANCER" | "SOLOPRENEUR" | "PARTNERSHIP";
    residence_state: string;
    marital_status: "SINGLE" | "MARRIED" | "OTHER";
    dependant_count?: number;
    work_types?: Array<string>;
    employer_names?: Array<string>;
    /** Annual basic salary */
    basic_salary_ngn?: number;
    business_name?: string;
    cac_number?: string;
    business_address?: string;
  };
  period: {
    year: number;
    /** Start of the accounting period */
    start?: string;
    /** End of the accounting period */
    end?: string;
  };
  statements?: Array<{
    url: string;
    mime_type: "application/pdf" | "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" | "application/vnd.ms-excel";
    month?: string;
    account_hint?: {
      bank?: string;
      last4?: string;
    };
  }>;
  transactions?: Array<{
    id: string;
    date: string;
    description: string;
    amount: number;
    type: "credit" | "debit";
    account?: {
      bank?: string;
      last4?: string;
    };
    category?: string;
    /** WHT deducted */
    wht_withheld_ngn?: number;
    wht_evidence_ref?: string;
  }>;
  cash_income?: Array<{
    id: string;
    date: string;
    description: string;
    amount: number;
    category?: string;
  }>;
  cash_expenses?: Array<{
    id: string;
    date: string;
    description: string;
    amount: number;
    category?: string;
  }>;
  foreign_income?: Array<{
    id: string;
    source: string;
    country: string;
    income_type: "DIVIDEND" | "INTEREST" | "RENT" | "ROYALTY" | "FEES" | "COMMISSION";
    currency: string;
    amount_fx: number;
    fx_rate: number;
    date: string;
    received_in_nigerian_bank?: boolean;
    /** Tax paid abroad */
    foreign_tax_paid_fx?: number;
    foreign_tax_evidence?: {
      reference?: string;
      urls?: Array<string>;
    };
  }>;
  disposals?: Array<{
    id: string;
    asset_type: "LAND" | "BUILDING" | "SHARES" | "GOODWILL" | "LEASEHOLD" | "VEHICLE" | "MACHINERY" | "INTANGIBLE" | "OTHER";
    acquisition_date: string;
    disposal_date: string;
    /** Cost */
    acquisition_cost_ngn: number;
    /** Costs of the sale */
    disposal_expenses_ngn?: number;
    /** Proceeds */
    disposal_proceeds_ngn: number;
    is_principal_residence?: boolean;
    dwelling_exemption_used_before?: boolean;
    main_residence_throughout_ownership?: boolean;
    /** Reinvested in Nigerian shares */
    reinvested_proceeds_ngn?: number;
  }>;
  assets?: Array<{
    id: string;
    description: string;
    ca_class: string;
    /** Cost */
    acquisition_cost_ngn: number;
    acquisition_date: string;
    business_use_pct?: number;
    first_year?: boolean;
    /** Written-down value at the start of the year */
    residue_at_year_start_ngn?: number;
  }>;
  reliefs?: Array<{
    type: string;
    /** Amount for the year */
    amount_ngn?: number;
    details?: {
      [key: string]: string | number | undefined;
    };
    evidence?: Array<{
      doc_type: string;
      urls: Array<string>;
    }>;
  }>;
  home: {
    address: string;
    type: "flat" | "room" | "bungalow" | "duplex" | "terrace" | "detached" | "other";
    occupancy: "tenant" | "owner" | "employer" | "family";
    landlord_name?: string;
    landlord_payer_id?: string;
    landlord_address?: string;
    /** Rent for the year */
    rent_paid_ngn?: number;
    /** Rent an employer paid */
    rent_paid_by_employer_ngn?: number;
    started_on?: string;
    ended_on?: string;
  };
  household_staff?: Array<{
    role: "driver" | "cook" | "security" | "cleaner" | "gardener" | "other";
    name: string;
    /** Paid in the year */
    income_paid_ngn: number;
    address?: string;
    payer_id?: string;
  }>;
};

/** Query of numen.getPitPack. */
export interface NumenGetPitPackQuery {
  /** A version number; the latest when left out. */
  version?: number;
}

/** Request body of numen.pitCategories (`PATCH /v1/numen/pit/filing-pack/{packId}/categories`). */
export type NumenPitCategoriesBody = {
  lines: Array<{
    id: string;
    category?: string;
    accept_suggestion?: boolean;
    /** WHT deducted */
    wht_withheld_ngn?: number;
    wht_evidence_ref?: string;
  }>;
};

/** Request body of numen.treatBatch (`POST /v1/numen/transaction-tax-treatment/batch`). */
export type NumenTreatBatchBody = {
  /** Unique identifier for the task batch */
  taskId: string;
  /** Flat array of transactions (max 500 total). */
  transactions?: Array<{
    /** Unique identifier for the task */
    taskId?: string;
    /** Tenant identifier (optional; automatically derived from developer authentication if omitted) */
    tenantId?: string;
    /** Client identifier (optional if businessId is supplied) */
    clientId?: string;
    /** Business identifier */
    businessId: string;
    /** Legal name or trade name of the business/client */
    businessName?: string;
    /** Unique identifier for the transaction */
    transactionId: string;
    /** Type of transaction (e.g., purchase, sale) */
    transactionType: string;
    /** Business Tax Identification Number */
    businessTaxID?: string;
    /** Alias for businessTaxID */
    tin?: string;
    vendorName: string | null;
    /** Description of the transaction */
    description: string;
    /** Transaction amount */
    amount: number;
    /** Transaction currency */
    currency: string;
    /** Transaction date (ISO format or string) */
    date: string;
    /** State where the transaction occurred */
    state: string;
    /** Country where the transaction occurred */
    country: string;
  }>;
  /** Hierarchical array of businesses and their transactions. */
  businesses?: Array<{
    /** Client/Business identifier */
    clientId?: string;
    /** Business identifier */
    businessId: string;
    /** Legal name of the business */
    businessName?: string;
    /** Business Tax Identification Number */
    businessTaxID?: string;
    /** Alias for businessTaxID */
    tin?: string;
    /** Operating state */
    state?: string;
    /** Operating country */
    country?: string;
    /** List of transactions for this business */
    transactions: Array<{
      /** Unique identifier for the transaction */
      transactionId: string;
      /** Type of transaction (e.g. EXPENSE, INCOME) */
      transactionType: string;
      /** Business Tax Identification Number */
      businessTaxID?: string;
      /** Alias for businessTaxID */
      tin?: string;
      vendorName?: string | null;
      customerName?: string | null;
      /** Non-resident counterparty flag */
      isNonResident?: boolean;
      /** Narration/description of the transaction */
      description: string;
      /** Transaction amount */
      amount: number;
      /** Transaction currency code (e.g. NGN) */
      currency: string;
      /** Transaction date */
      date: string;
    }>;
  }>;
};

/** Request body of numen.treatSingle (`POST /v1/numen/transaction-tax-treatment/single`). */
export type NumenTreatSingleBody = {
  /** Unique identifier for the task */
  taskId?: string;
  /** Tenant identifier (optional; automatically derived from developer authentication if omitted) */
  tenantId?: string;
  /** Client identifier (optional if businessId is supplied) */
  clientId?: string;
  /** Business identifier */
  businessId: string;
  /** Legal name or trade name of the business/client */
  businessName?: string;
  /** Unique identifier for the transaction */
  transactionId: string;
  /** Type of transaction (e.g., purchase, sale) */
  transactionType: string;
  /** Business Tax Identification Number */
  businessTaxID?: string;
  /** Alias for businessTaxID */
  tin?: string;
  vendorName: string | null;
  /** Description of the transaction */
  description: string;
  /** Transaction amount */
  amount: number;
  /** Transaction currency */
  currency: string;
  /** Transaction date (ISO format or string) */
  date: string;
  /** State where the transaction occurred */
  state: string;
  /** Country where the transaction occurred */
  country: string;
};

/** Request body of prism.analyzeBatch (`POST /v1/prism/invoice-analyze/batch`). */
export type PrismAnalyzeBatchBody = {
  /** Unique batch ID */
  batchId?: string;
  /** Unique task ID */
  taskId?: string;
  /** Multi-business batch array containing business metadata and nested invoices */
  businesses?: Array<{
    /** Business identifier */
    businessId: string;
    /** Legal or trade name of the business */
    businessName?: string;
    /** Business Tax Identification Number */
    businessTaxID?: string;
    /** State of operation */
    state?: string;
    /** Country code */
    country?: string;
    /** Array of invoices for this business */
    invoices?: Array<{
      /** Business identifier */
      businessId?: string;
      /** Legal or trade name of the business */
      businessName?: string;
      /** Business Tax Identification Number */
      businessTaxID?: string;
      /** Alias for businessTaxID */
      tin?: string;
      /** Invoice reference number (if known) */
      invoiceNumber?: string;
      /** Legal name of issuing vendor (if known) */
      vendorName?: string;
      /** Vendor Tax Identification Number (if known) */
      vendorTaxId?: string;
      /** ISO 8601 issue date (if known) */
      invoiceDate?: string;
      /** Issue date alias */
      date?: string;
      /** ISO 4217 currency code */
      currency?: string;
      /** Public or signed URL to the invoice document/image for OCR error detection & tax treatment */
      invoiceUrl?: string;
      /** General invoice description */
      description?: string;
      items?: Array<{
        /** Line item description */
        description: string;
        /** Quantity */
        quantity: number;
        /** Unit price */
        unitPrice: number;
        /** Total line item amount */
        amount?: number;
        /** VAT status code (0 = standard, 1 = exempt) */
        vatStatus?: number;
      }>;
      /** AES-256-CBC encrypted payload */
      encryptedPayload?: string;
      /** Developer-supplied task ID */
      taskId?: string;
    }>;
    /** Array of transactions for this business */
    transactions?: Array<{
      /** Business identifier */
      businessId?: string;
      /** Legal or trade name of the business */
      businessName?: string;
      /** Business Tax Identification Number */
      businessTaxID?: string;
      /** Alias for businessTaxID */
      tin?: string;
      /** Invoice reference number (if known) */
      invoiceNumber?: string;
      /** Legal name of issuing vendor (if known) */
      vendorName?: string;
      /** Vendor Tax Identification Number (if known) */
      vendorTaxId?: string;
      /** ISO 8601 issue date (if known) */
      invoiceDate?: string;
      /** Issue date alias */
      date?: string;
      /** ISO 4217 currency code */
      currency?: string;
      /** Public or signed URL to the invoice document/image for OCR error detection & tax treatment */
      invoiceUrl?: string;
      /** General invoice description */
      description?: string;
      items?: Array<{
        /** Line item description */
        description: string;
        /** Quantity */
        quantity: number;
        /** Unit price */
        unitPrice: number;
        /** Total line item amount */
        amount?: number;
        /** VAT status code (0 = standard, 1 = exempt) */
        vatStatus?: number;
      }>;
      /** AES-256-CBC encrypted payload */
      encryptedPayload?: string;
      /** Developer-supplied task ID */
      taskId?: string;
    }>;
    items?: Array<{
      /** Business identifier */
      businessId?: string;
      /** Legal or trade name of the business */
      businessName?: string;
      /** Business Tax Identification Number */
      businessTaxID?: string;
      /** Alias for businessTaxID */
      tin?: string;
      /** Invoice reference number (if known) */
      invoiceNumber?: string;
      /** Legal name of issuing vendor (if known) */
      vendorName?: string;
      /** Vendor Tax Identification Number (if known) */
      vendorTaxId?: string;
      /** ISO 8601 issue date (if known) */
      invoiceDate?: string;
      /** Issue date alias */
      date?: string;
      /** ISO 4217 currency code */
      currency?: string;
      /** Public or signed URL to the invoice document/image for OCR error detection & tax treatment */
      invoiceUrl?: string;
      /** General invoice description */
      description?: string;
      items?: Array<{
        /** Line item description */
        description: string;
        /** Quantity */
        quantity: number;
        /** Unit price */
        unitPrice: number;
        /** Total line item amount */
        amount?: number;
        /** VAT status code (0 = standard, 1 = exempt) */
        vatStatus?: number;
      }>;
      /** AES-256-CBC encrypted payload */
      encryptedPayload?: string;
      /** Developer-supplied task ID */
      taskId?: string;
    }>;
  }>;
  /** Flat array of invoices (if businesses is not provided) */
  invoices?: Array<{
    /** Business identifier */
    businessId?: string;
    /** Legal or trade name of the business */
    businessName?: string;
    /** Business Tax Identification Number */
    businessTaxID?: string;
    /** Alias for businessTaxID */
    tin?: string;
    /** Invoice reference number (if known) */
    invoiceNumber?: string;
    /** Legal name of issuing vendor (if known) */
    vendorName?: string;
    /** Vendor Tax Identification Number (if known) */
    vendorTaxId?: string;
    /** ISO 8601 issue date (if known) */
    invoiceDate?: string;
    /** Issue date alias */
    date?: string;
    /** ISO 4217 currency code */
    currency?: string;
    /** Public or signed URL to the invoice document/image for OCR error detection & tax treatment */
    invoiceUrl?: string;
    /** General invoice description */
    description?: string;
    items?: Array<{
      /** Line item description */
      description: string;
      /** Quantity */
      quantity: number;
      /** Unit price */
      unitPrice: number;
      /** Total line item amount */
      amount?: number;
      /** VAT status code (0 = standard, 1 = exempt) */
      vatStatus?: number;
    }>;
    /** AES-256-CBC encrypted payload */
    encryptedPayload?: string;
    /** Developer-supplied task ID */
    taskId?: string;
  }>;
  /** Array of invoice items */
  items?: Array<{
    /** Business identifier */
    businessId?: string;
    /** Legal or trade name of the business */
    businessName?: string;
    /** Business Tax Identification Number */
    businessTaxID?: string;
    /** Alias for businessTaxID */
    tin?: string;
    /** Invoice reference number (if known) */
    invoiceNumber?: string;
    /** Legal name of issuing vendor (if known) */
    vendorName?: string;
    /** Vendor Tax Identification Number (if known) */
    vendorTaxId?: string;
    /** ISO 8601 issue date (if known) */
    invoiceDate?: string;
    /** Issue date alias */
    date?: string;
    /** ISO 4217 currency code */
    currency?: string;
    /** Public or signed URL to the invoice document/image for OCR error detection & tax treatment */
    invoiceUrl?: string;
    /** General invoice description */
    description?: string;
    items?: Array<{
      /** Line item description */
      description: string;
      /** Quantity */
      quantity: number;
      /** Unit price */
      unitPrice: number;
      /** Total line item amount */
      amount?: number;
      /** VAT status code (0 = standard, 1 = exempt) */
      vatStatus?: number;
    }>;
    /** AES-256-CBC encrypted payload */
    encryptedPayload?: string;
    /** Developer-supplied task ID */
    taskId?: string;
  }>;
  /** Array of payload items */
  payload?: Array<{
    /** Business identifier */
    businessId?: string;
    /** Legal or trade name of the business */
    businessName?: string;
    /** Business Tax Identification Number */
    businessTaxID?: string;
    /** Alias for businessTaxID */
    tin?: string;
    /** Invoice reference number (if known) */
    invoiceNumber?: string;
    /** Legal name of issuing vendor (if known) */
    vendorName?: string;
    /** Vendor Tax Identification Number (if known) */
    vendorTaxId?: string;
    /** ISO 8601 issue date (if known) */
    invoiceDate?: string;
    /** Issue date alias */
    date?: string;
    /** ISO 4217 currency code */
    currency?: string;
    /** Public or signed URL to the invoice document/image for OCR error detection & tax treatment */
    invoiceUrl?: string;
    /** General invoice description */
    description?: string;
    items?: Array<{
      /** Line item description */
      description: string;
      /** Quantity */
      quantity: number;
      /** Unit price */
      unitPrice: number;
      /** Total line item amount */
      amount?: number;
      /** VAT status code (0 = standard, 1 = exempt) */
      vatStatus?: number;
    }>;
    /** AES-256-CBC encrypted payload */
    encryptedPayload?: string;
    /** Developer-supplied task ID */
    taskId?: string;
  }>;
  /** Array of transaction items */
  transactions?: Array<{
    /** Business identifier */
    businessId?: string;
    /** Legal or trade name of the business */
    businessName?: string;
    /** Business Tax Identification Number */
    businessTaxID?: string;
    /** Alias for businessTaxID */
    tin?: string;
    /** Invoice reference number (if known) */
    invoiceNumber?: string;
    /** Legal name of issuing vendor (if known) */
    vendorName?: string;
    /** Vendor Tax Identification Number (if known) */
    vendorTaxId?: string;
    /** ISO 8601 issue date (if known) */
    invoiceDate?: string;
    /** Issue date alias */
    date?: string;
    /** ISO 4217 currency code */
    currency?: string;
    /** Public or signed URL to the invoice document/image for OCR error detection & tax treatment */
    invoiceUrl?: string;
    /** General invoice description */
    description?: string;
    items?: Array<{
      /** Line item description */
      description: string;
      /** Quantity */
      quantity: number;
      /** Unit price */
      unitPrice: number;
      /** Total line item amount */
      amount?: number;
      /** VAT status code (0 = standard, 1 = exempt) */
      vatStatus?: number;
    }>;
    /** AES-256-CBC encrypted payload */
    encryptedPayload?: string;
    /** Developer-supplied task ID */
    taskId?: string;
  }>;
};

/** Request body of prism.analyzeSingle (`POST /v1/prism/invoice-analyze/single`). */
export type PrismAnalyzeSingleBody = {
  /** Business identifier */
  businessId?: string;
  /** Legal or trade name of the business */
  businessName?: string;
  /** Business Tax Identification Number */
  businessTaxID?: string;
  /** Alias for businessTaxID */
  tin?: string;
  /** Invoice reference number (if known) */
  invoiceNumber?: string;
  /** Legal name of issuing vendor (if known) */
  vendorName?: string;
  /** Vendor Tax Identification Number (if known) */
  vendorTaxId?: string;
  /** ISO 8601 issue date (if known) */
  invoiceDate?: string;
  /** Issue date alias */
  date?: string;
  /** ISO 4217 currency code */
  currency?: string;
  /** Public or signed URL to the invoice document/image for OCR error detection & tax treatment */
  invoiceUrl?: string;
  /** General invoice description */
  description?: string;
  items?: Array<{
    /** Line item description */
    description: string;
    /** Quantity */
    quantity: number;
    /** Unit price */
    unitPrice: number;
    /** Total line item amount */
    amount?: number;
    /** VAT status code (0 = standard, 1 = exempt) */
    vatStatus?: number;
  }>;
  /** AES-256-CBC encrypted payload */
  encryptedPayload?: string;
  /** Developer-supplied task ID */
  taskId?: string;
};

/** Request body of prism.treatmentBatch (`POST /v1/prism/invoice-treatment/batch`). */
export type PrismTreatmentBatchBody = {
  /** Unique batch ID */
  batchId?: string;
  /** Unique task ID */
  taskId?: string;
  /** Multi-business batch array containing business metadata and nested invoices */
  businesses?: Array<{
    /** Business identifier */
    businessId: string;
    /** Legal or trade name of the business */
    businessName?: string;
    /** Business Tax Identification Number */
    businessTaxID?: string;
    /** State of operation */
    state?: string;
    /** Country code */
    country?: string;
    /** Array of invoices for this business */
    invoices?: Array<{
      /** Business identifier */
      businessId?: string;
      /** Legal or trade name of the business */
      businessName?: string;
      /** Business Tax Identification Number */
      businessTaxID?: string;
      /** Alias for businessTaxID */
      tin?: string;
      /** Invoice reference number (if known) */
      invoiceNumber?: string;
      /** Legal name of issuing vendor (if known) */
      vendorName?: string;
      /** Vendor Tax Identification Number (if known) */
      vendorTaxId?: string;
      /** ISO 8601 issue date (if known) */
      invoiceDate?: string;
      /** Issue date alias */
      date?: string;
      /** ISO 4217 currency code */
      currency?: string;
      /** Public or signed URL to the invoice document/image for OCR error detection & tax treatment */
      invoiceUrl?: string;
      /** General invoice description */
      description?: string;
      items?: Array<{
        /** Line item description */
        description: string;
        /** Quantity */
        quantity: number;
        /** Unit price */
        unitPrice: number;
        /** Total line item amount */
        amount?: number;
        /** VAT status code (0 = standard, 1 = exempt) */
        vatStatus?: number;
      }>;
      /** AES-256-CBC encrypted payload */
      encryptedPayload?: string;
      /** Developer-supplied task ID */
      taskId?: string;
    }>;
    /** Array of transactions for this business */
    transactions?: Array<{
      /** Business identifier */
      businessId?: string;
      /** Legal or trade name of the business */
      businessName?: string;
      /** Business Tax Identification Number */
      businessTaxID?: string;
      /** Alias for businessTaxID */
      tin?: string;
      /** Invoice reference number (if known) */
      invoiceNumber?: string;
      /** Legal name of issuing vendor (if known) */
      vendorName?: string;
      /** Vendor Tax Identification Number (if known) */
      vendorTaxId?: string;
      /** ISO 8601 issue date (if known) */
      invoiceDate?: string;
      /** Issue date alias */
      date?: string;
      /** ISO 4217 currency code */
      currency?: string;
      /** Public or signed URL to the invoice document/image for OCR error detection & tax treatment */
      invoiceUrl?: string;
      /** General invoice description */
      description?: string;
      items?: Array<{
        /** Line item description */
        description: string;
        /** Quantity */
        quantity: number;
        /** Unit price */
        unitPrice: number;
        /** Total line item amount */
        amount?: number;
        /** VAT status code (0 = standard, 1 = exempt) */
        vatStatus?: number;
      }>;
      /** AES-256-CBC encrypted payload */
      encryptedPayload?: string;
      /** Developer-supplied task ID */
      taskId?: string;
    }>;
    items?: Array<{
      /** Business identifier */
      businessId?: string;
      /** Legal or trade name of the business */
      businessName?: string;
      /** Business Tax Identification Number */
      businessTaxID?: string;
      /** Alias for businessTaxID */
      tin?: string;
      /** Invoice reference number (if known) */
      invoiceNumber?: string;
      /** Legal name of issuing vendor (if known) */
      vendorName?: string;
      /** Vendor Tax Identification Number (if known) */
      vendorTaxId?: string;
      /** ISO 8601 issue date (if known) */
      invoiceDate?: string;
      /** Issue date alias */
      date?: string;
      /** ISO 4217 currency code */
      currency?: string;
      /** Public or signed URL to the invoice document/image for OCR error detection & tax treatment */
      invoiceUrl?: string;
      /** General invoice description */
      description?: string;
      items?: Array<{
        /** Line item description */
        description: string;
        /** Quantity */
        quantity: number;
        /** Unit price */
        unitPrice: number;
        /** Total line item amount */
        amount?: number;
        /** VAT status code (0 = standard, 1 = exempt) */
        vatStatus?: number;
      }>;
      /** AES-256-CBC encrypted payload */
      encryptedPayload?: string;
      /** Developer-supplied task ID */
      taskId?: string;
    }>;
  }>;
  /** Flat array of invoices (if businesses is not provided) */
  invoices?: Array<{
    /** Business identifier */
    businessId?: string;
    /** Legal or trade name of the business */
    businessName?: string;
    /** Business Tax Identification Number */
    businessTaxID?: string;
    /** Alias for businessTaxID */
    tin?: string;
    /** Invoice reference number (if known) */
    invoiceNumber?: string;
    /** Legal name of issuing vendor (if known) */
    vendorName?: string;
    /** Vendor Tax Identification Number (if known) */
    vendorTaxId?: string;
    /** ISO 8601 issue date (if known) */
    invoiceDate?: string;
    /** Issue date alias */
    date?: string;
    /** ISO 4217 currency code */
    currency?: string;
    /** Public or signed URL to the invoice document/image for OCR error detection & tax treatment */
    invoiceUrl?: string;
    /** General invoice description */
    description?: string;
    items?: Array<{
      /** Line item description */
      description: string;
      /** Quantity */
      quantity: number;
      /** Unit price */
      unitPrice: number;
      /** Total line item amount */
      amount?: number;
      /** VAT status code (0 = standard, 1 = exempt) */
      vatStatus?: number;
    }>;
    /** AES-256-CBC encrypted payload */
    encryptedPayload?: string;
    /** Developer-supplied task ID */
    taskId?: string;
  }>;
  /** Array of invoice items */
  items?: Array<{
    /** Business identifier */
    businessId?: string;
    /** Legal or trade name of the business */
    businessName?: string;
    /** Business Tax Identification Number */
    businessTaxID?: string;
    /** Alias for businessTaxID */
    tin?: string;
    /** Invoice reference number (if known) */
    invoiceNumber?: string;
    /** Legal name of issuing vendor (if known) */
    vendorName?: string;
    /** Vendor Tax Identification Number (if known) */
    vendorTaxId?: string;
    /** ISO 8601 issue date (if known) */
    invoiceDate?: string;
    /** Issue date alias */
    date?: string;
    /** ISO 4217 currency code */
    currency?: string;
    /** Public or signed URL to the invoice document/image for OCR error detection & tax treatment */
    invoiceUrl?: string;
    /** General invoice description */
    description?: string;
    items?: Array<{
      /** Line item description */
      description: string;
      /** Quantity */
      quantity: number;
      /** Unit price */
      unitPrice: number;
      /** Total line item amount */
      amount?: number;
      /** VAT status code (0 = standard, 1 = exempt) */
      vatStatus?: number;
    }>;
    /** AES-256-CBC encrypted payload */
    encryptedPayload?: string;
    /** Developer-supplied task ID */
    taskId?: string;
  }>;
  /** Array of payload items */
  payload?: Array<{
    /** Business identifier */
    businessId?: string;
    /** Legal or trade name of the business */
    businessName?: string;
    /** Business Tax Identification Number */
    businessTaxID?: string;
    /** Alias for businessTaxID */
    tin?: string;
    /** Invoice reference number (if known) */
    invoiceNumber?: string;
    /** Legal name of issuing vendor (if known) */
    vendorName?: string;
    /** Vendor Tax Identification Number (if known) */
    vendorTaxId?: string;
    /** ISO 8601 issue date (if known) */
    invoiceDate?: string;
    /** Issue date alias */
    date?: string;
    /** ISO 4217 currency code */
    currency?: string;
    /** Public or signed URL to the invoice document/image for OCR error detection & tax treatment */
    invoiceUrl?: string;
    /** General invoice description */
    description?: string;
    items?: Array<{
      /** Line item description */
      description: string;
      /** Quantity */
      quantity: number;
      /** Unit price */
      unitPrice: number;
      /** Total line item amount */
      amount?: number;
      /** VAT status code (0 = standard, 1 = exempt) */
      vatStatus?: number;
    }>;
    /** AES-256-CBC encrypted payload */
    encryptedPayload?: string;
    /** Developer-supplied task ID */
    taskId?: string;
  }>;
  /** Array of transaction items */
  transactions?: Array<{
    /** Business identifier */
    businessId?: string;
    /** Legal or trade name of the business */
    businessName?: string;
    /** Business Tax Identification Number */
    businessTaxID?: string;
    /** Alias for businessTaxID */
    tin?: string;
    /** Invoice reference number (if known) */
    invoiceNumber?: string;
    /** Legal name of issuing vendor (if known) */
    vendorName?: string;
    /** Vendor Tax Identification Number (if known) */
    vendorTaxId?: string;
    /** ISO 8601 issue date (if known) */
    invoiceDate?: string;
    /** Issue date alias */
    date?: string;
    /** ISO 4217 currency code */
    currency?: string;
    /** Public or signed URL to the invoice document/image for OCR error detection & tax treatment */
    invoiceUrl?: string;
    /** General invoice description */
    description?: string;
    items?: Array<{
      /** Line item description */
      description: string;
      /** Quantity */
      quantity: number;
      /** Unit price */
      unitPrice: number;
      /** Total line item amount */
      amount?: number;
      /** VAT status code (0 = standard, 1 = exempt) */
      vatStatus?: number;
    }>;
    /** AES-256-CBC encrypted payload */
    encryptedPayload?: string;
    /** Developer-supplied task ID */
    taskId?: string;
  }>;
};

/** Request body of prism.treatmentSingle (`POST /v1/prism/invoice-treatment/single`). */
export type PrismTreatmentSingleBody = {
  /** Business identifier */
  businessId?: string;
  /** Legal or trade name of the business */
  businessName?: string;
  /** Business Tax Identification Number */
  businessTaxID?: string;
  /** Alias for businessTaxID */
  tin?: string;
  /** Invoice reference number (if known) */
  invoiceNumber?: string;
  /** Legal name of issuing vendor (if known) */
  vendorName?: string;
  /** Vendor Tax Identification Number (if known) */
  vendorTaxId?: string;
  /** ISO 8601 issue date (if known) */
  invoiceDate?: string;
  /** Issue date alias */
  date?: string;
  /** ISO 4217 currency code */
  currency?: string;
  /** Public or signed URL to the invoice document/image for OCR error detection & tax treatment */
  invoiceUrl?: string;
  /** General invoice description */
  description?: string;
  items?: Array<{
    /** Line item description */
    description: string;
    /** Quantity */
    quantity: number;
    /** Unit price */
    unitPrice: number;
    /** Total line item amount */
    amount?: number;
    /** VAT status code (0 = standard, 1 = exempt) */
    vatStatus?: number;
  }>;
  /** AES-256-CBC encrypted payload */
  encryptedPayload?: string;
  /** Developer-supplied task ID */
  taskId?: string;
};

/** Query of einvoicing.entities. */
export interface EinvoicingEntitiesQuery {
  /** The merchant (mer_…). */
  merchant_id: string | number | boolean;
  /** Passed to NRS's entity search. */
  size?: string | number | boolean;
  /** Passed to NRS's entity search. */
  page?: string | number | boolean;
  /** Passed to NRS's entity search. */
  sort_by?: string | number | boolean;
  /** Passed to NRS's entity search. */
  sort_direction_desc?: string | number | boolean;
  /** Passed to NRS's entity search. */
  reference?: string | number | boolean;
}

/** Query of einvoicing.entity. */
export interface EinvoicingEntityQuery {
  /** The merchant (mer_…). */
  merchant_id: string | number | boolean;
}

/** Query of einvoicing.searchInvoices. */
export interface EinvoicingSearchInvoicesQuery {
  /** The merchant (mer_…). */
  merchant_id: string | number | boolean;
  /** Passed to NRS's invoice search. */
  size?: string | number | boolean;
  /** Passed to NRS's invoice search. */
  page?: string | number | boolean;
  /** Passed to NRS's invoice search. */
  sort_by?: string | number | boolean;
  /** Passed to NRS's invoice search. */
  sort_direction_desc?: string | number | boolean;
  /** Passed to NRS's invoice search. */
  irn?: string | number | boolean;
  /** Passed to NRS's invoice search. */
  payment_status?: string | number | boolean;
  /** Passed to NRS's invoice search. */
  invoice_type_code?: string | number | boolean;
  /** Passed to NRS's invoice search. */
  issue_date?: string | number | boolean;
  /** Passed to NRS's invoice search. */
  due_date?: string | number | boolean;
  /** Passed to NRS's invoice search. */
  tax_currency_code?: string | number | boolean;
  /** Passed to NRS's invoice search. */
  document_currency_code?: string | number | boolean;
}

/** Request body of einvoicing.signInvoice (`POST /v1/einvoicing/invoices/sign`). */
export type EinvoicingSignInvoiceBody = {
  /** The merchant (mer_…). */
  merchant_id: string;
  /** The invoice as NRS takes it. Codes come from GET /v1/einvoicing/resources/{list}. */
  invoice: {
    /** Leave it out: the merchant's NRS business ID is filled in. If you send it, it must be the merchant's. */
    business_id?: string;
    /** Invoice number, the merchant's Service ID and the issue date (YYYYMMDD), for example INV1042-94ND90NR-20261205. POST /v1/einvoicing/irn makes one. */
    irn: string;
    issue_date: string;
    due_date?: string;
    issue_time?: string;
    /** A code from /resources/invoice-types. */
    invoice_type_code: string;
    invoice_kind: "B2B" | "B2C" | "B2G";
    payment_status?: "PENDING" | "PAID" | "REJECTED";
    note?: string;
    tax_point_date?: string;
    /** A code from /resources/currencies, for example NGN. */
    document_currency_code: string;
    /** The currency tax is worked out in. */
    tax_currency_code: string;
    accounting_cost?: string;
    buyer_reference?: string;
    order_reference?: string;
    project_reference?: string;
    invoice_delivery_period?: {
      start_date: string;
      end_date: string;
    };
    /** Earlier invoices this one refers to, for example the invoice a credit note corrects. */
    billing_reference?: Array<{
      irn: string;
      issue_date: string;
    }>;
    dispatch_document_reference?: {
      irn: string;
      issue_date: string;
    };
    receipt_document_reference?: {
      irn: string;
      issue_date: string;
    };
    originator_document_reference?: {
      irn: string;
      issue_date: string;
    };
    contract_document_reference?: {
      irn: string;
      issue_date: string;
    };
    accounting_supplier_party: {
      /** The registered name. */
      party_name: string;
      /** Taxpayer Identification Number, NNNNNNNN-NNNN. */
      tin: string;
      email: string;
      /** Starts with + and the country code. */
      telephone?: string;
      business_description?: string;
      postal_address: {
        street_name: string;
        city_name: string;
        postal_zone: string;
        /** Local government code from /resources/lgas, for example NG-LA-IKJ. */
        lga: string;
        /** State code from /resources/states, for example NG-LA. */
        state: string;
        /** ISO 3166-1 alpha-2, for example NG. */
        country: string;
      };
    };
    accounting_customer_party: {
      /** The registered name. */
      party_name: string;
      /** Taxpayer Identification Number, NNNNNNNN-NNNN. */
      tin: string;
      email: string;
      /** Starts with + and the country code. */
      telephone?: string;
      business_description?: string;
      postal_address: {
        street_name: string;
        city_name: string;
        postal_zone: string;
        /** Local government code from /resources/lgas, for example NG-LA-IKJ. */
        lga: string;
        /** State code from /resources/states, for example NG-LA. */
        state: string;
        /** ISO 3166-1 alpha-2, for example NG. */
        country: string;
      };
    };
    payee_party?: {
      /** The registered name. */
      party_name: string;
      /** Taxpayer Identification Number, NNNNNNNN-NNNN. */
      tin: string;
      email: string;
      /** Starts with + and the country code. */
      telephone?: string;
      business_description?: string;
      postal_address: {
        street_name: string;
        city_name: string;
        postal_zone: string;
        /** Local government code from /resources/lgas, for example NG-LA-IKJ. */
        lga: string;
        /** State code from /resources/states, for example NG-LA. */
        state: string;
        /** ISO 3166-1 alpha-2, for example NG. */
        country: string;
      };
    };
    tax_representative_party?: {
      /** The registered name. */
      party_name: string;
      /** Taxpayer Identification Number, NNNNNNNN-NNNN. */
      tin: string;
      email: string;
      /** Starts with + and the country code. */
      telephone?: string;
      business_description?: string;
      postal_address: {
        street_name: string;
        city_name: string;
        postal_zone: string;
        /** Local government code from /resources/lgas, for example NG-LA-IKJ. */
        lga: string;
        /** State code from /resources/states, for example NG-LA. */
        state: string;
        /** ISO 3166-1 alpha-2, for example NG. */
        country: string;
      };
    };
    actual_delivery_date?: string;
    payment_means?: Array<{
      /** A code from /resources/payment-means. */
      payment_means_code: string;
      payment_due_date: string;
    }>;
    payment_terms_note?: string;
    allowance_charge?: Array<{
      /** true for a charge, false for an allowance. */
      charge_indicator: boolean;
      amount: number;
    }>;
    tax_total: Array<{
      tax_amount: number;
      tax_subtotal: Array<{
        taxable_amount: number;
        tax_amount: number;
        tax_category: {
          /** A code from /resources/tax-categories, for example STANDARD_VAT. */
          id: string;
          percent: number;
        };
      }>;
    }>;
    legal_monetary_total: {
      /** All lines before tax. */
      line_extension_amount: number;
      tax_exclusive_amount: number;
      tax_inclusive_amount: number;
      /** What the buyer pays. */
      payable_amount: number;
    };
    invoice_line: Array<{
      /** HS code (NNNN.NN). Required when the line is a good. */
      hsn_code?: string;
      /** Required when the line is a good. */
      product_category?: string;
      /** ISIC code (NNNN). Required when the line is a service. */
      isic_code?: string;
      /** Required when the line is a service. */
      service_category?: string;
      invoiced_quantity: number;
      /** The line's amount before tax. */
      line_extension_amount: number;
      discount_rate?: number;
      discount_amount?: number;
      fee_rate?: number;
      fee_amount?: number;
      item: {
        name: string;
        description: string;
        sellers_item_identification?: string;
      };
      price: {
        /** Price of one unit. */
        price_amount: number;
        base_quantity: number;
        /** A code from /resources/invoice-quantity-codes. */
        price_unit: string;
      };
    }>;
    [key: string]: unknown;
  };
};

/** Request body of einvoicing.validateInvoice (`POST /v1/einvoicing/invoices/validate`). */
export type EinvoicingValidateInvoiceBody = {
  /** The merchant (mer_…). */
  merchant_id: string;
  /** The invoice as NRS takes it. Codes come from GET /v1/einvoicing/resources/{list}. */
  invoice: {
    /** Leave it out: the merchant's NRS business ID is filled in. If you send it, it must be the merchant's. */
    business_id?: string;
    /** Invoice number, the merchant's Service ID and the issue date (YYYYMMDD), for example INV1042-94ND90NR-20261205. POST /v1/einvoicing/irn makes one. */
    irn: string;
    issue_date: string;
    due_date?: string;
    issue_time?: string;
    /** A code from /resources/invoice-types. */
    invoice_type_code: string;
    invoice_kind: "B2B" | "B2C" | "B2G";
    payment_status?: "PENDING" | "PAID" | "REJECTED";
    note?: string;
    tax_point_date?: string;
    /** A code from /resources/currencies, for example NGN. */
    document_currency_code: string;
    /** The currency tax is worked out in. */
    tax_currency_code: string;
    accounting_cost?: string;
    buyer_reference?: string;
    order_reference?: string;
    project_reference?: string;
    invoice_delivery_period?: {
      start_date: string;
      end_date: string;
    };
    /** Earlier invoices this one refers to, for example the invoice a credit note corrects. */
    billing_reference?: Array<{
      irn: string;
      issue_date: string;
    }>;
    dispatch_document_reference?: {
      irn: string;
      issue_date: string;
    };
    receipt_document_reference?: {
      irn: string;
      issue_date: string;
    };
    originator_document_reference?: {
      irn: string;
      issue_date: string;
    };
    contract_document_reference?: {
      irn: string;
      issue_date: string;
    };
    accounting_supplier_party: {
      /** The registered name. */
      party_name: string;
      /** Taxpayer Identification Number, NNNNNNNN-NNNN. */
      tin: string;
      email: string;
      /** Starts with + and the country code. */
      telephone?: string;
      business_description?: string;
      postal_address: {
        street_name: string;
        city_name: string;
        postal_zone: string;
        /** Local government code from /resources/lgas, for example NG-LA-IKJ. */
        lga: string;
        /** State code from /resources/states, for example NG-LA. */
        state: string;
        /** ISO 3166-1 alpha-2, for example NG. */
        country: string;
      };
    };
    accounting_customer_party: {
      /** The registered name. */
      party_name: string;
      /** Taxpayer Identification Number, NNNNNNNN-NNNN. */
      tin: string;
      email: string;
      /** Starts with + and the country code. */
      telephone?: string;
      business_description?: string;
      postal_address: {
        street_name: string;
        city_name: string;
        postal_zone: string;
        /** Local government code from /resources/lgas, for example NG-LA-IKJ. */
        lga: string;
        /** State code from /resources/states, for example NG-LA. */
        state: string;
        /** ISO 3166-1 alpha-2, for example NG. */
        country: string;
      };
    };
    payee_party?: {
      /** The registered name. */
      party_name: string;
      /** Taxpayer Identification Number, NNNNNNNN-NNNN. */
      tin: string;
      email: string;
      /** Starts with + and the country code. */
      telephone?: string;
      business_description?: string;
      postal_address: {
        street_name: string;
        city_name: string;
        postal_zone: string;
        /** Local government code from /resources/lgas, for example NG-LA-IKJ. */
        lga: string;
        /** State code from /resources/states, for example NG-LA. */
        state: string;
        /** ISO 3166-1 alpha-2, for example NG. */
        country: string;
      };
    };
    tax_representative_party?: {
      /** The registered name. */
      party_name: string;
      /** Taxpayer Identification Number, NNNNNNNN-NNNN. */
      tin: string;
      email: string;
      /** Starts with + and the country code. */
      telephone?: string;
      business_description?: string;
      postal_address: {
        street_name: string;
        city_name: string;
        postal_zone: string;
        /** Local government code from /resources/lgas, for example NG-LA-IKJ. */
        lga: string;
        /** State code from /resources/states, for example NG-LA. */
        state: string;
        /** ISO 3166-1 alpha-2, for example NG. */
        country: string;
      };
    };
    actual_delivery_date?: string;
    payment_means?: Array<{
      /** A code from /resources/payment-means. */
      payment_means_code: string;
      payment_due_date: string;
    }>;
    payment_terms_note?: string;
    allowance_charge?: Array<{
      /** true for a charge, false for an allowance. */
      charge_indicator: boolean;
      amount: number;
    }>;
    tax_total: Array<{
      tax_amount: number;
      tax_subtotal: Array<{
        taxable_amount: number;
        tax_amount: number;
        tax_category: {
          /** A code from /resources/tax-categories, for example STANDARD_VAT. */
          id: string;
          percent: number;
        };
      }>;
    }>;
    legal_monetary_total: {
      /** All lines before tax. */
      line_extension_amount: number;
      tax_exclusive_amount: number;
      tax_inclusive_amount: number;
      /** What the buyer pays. */
      payable_amount: number;
    };
    invoice_line: Array<{
      /** HS code (NNNN.NN). Required when the line is a good. */
      hsn_code?: string;
      /** Required when the line is a good. */
      product_category?: string;
      /** ISIC code (NNNN). Required when the line is a service. */
      isic_code?: string;
      /** Required when the line is a service. */
      service_category?: string;
      invoiced_quantity: number;
      /** The line's amount before tax. */
      line_extension_amount: number;
      discount_rate?: number;
      discount_amount?: number;
      fee_rate?: number;
      fee_amount?: number;
      item: {
        name: string;
        description: string;
        sellers_item_identification?: string;
      };
      price: {
        /** Price of one unit. */
        price_amount: number;
        base_quantity: number;
        /** A code from /resources/invoice-quantity-codes. */
        price_unit: string;
      };
    }>;
    [key: string]: unknown;
  };
};

/** Query of einvoicing.confirmInvoice. */
export interface EinvoicingConfirmInvoiceQuery {
  /** The merchant (mer_…). */
  merchant_id: string | number | boolean;
}

/** Query of einvoicing.downloadInvoice. */
export interface EinvoicingDownloadInvoiceQuery {
  /** The merchant (mer_…). */
  merchant_id: string | number | boolean;
}

/** Request body of einvoicing.updatePayment (`PATCH /v1/einvoicing/invoices/{irn}/payment`). */
export type EinvoicingUpdatePaymentBody = {
  /** The merchant (mer_…). */
  merchant_id: string;
  payment_status: "PENDING" | "PAID" | "REJECTED";
  reference?: string;
};

/** Request body of einvoicing.paymentQr (`POST /v1/einvoicing/invoices/{irn}/payment-qr`). */
export type EinvoicingPaymentQrBody = {
  /** The merchant (mer_…). */
  merchant_id: string;
  amount: number;
  rtp_reference?: string | null;
  nqr: {
    /** The NIBSS routing details from the merchant's NQR registration. */
    routing: string;
    terminal_id: string;
    city: string;
    /** Merchant category code. */
    mcc?: string;
  };
};

/** Request body of einvoicing.qr (`POST /v1/einvoicing/invoices/{irn}/qr`). */
export type EinvoicingQrBody = {
  /** The merchant (mer_…). */
  merchant_id: string;
};

/** Request body of einvoicing.confirmTransmission (`PATCH /v1/einvoicing/invoices/{irn}/transmit`). */
export type EinvoicingConfirmTransmissionBody = {
  /** The merchant (mer_…). */
  merchant_id: string;
};

/** Request body of einvoicing.transmit (`POST /v1/einvoicing/invoices/{irn}/transmit`). */
export type EinvoicingTransmitBody = {
  /** The merchant (mer_…). */
  merchant_id: string;
};

/** Request body of einvoicing.makeIrn (`POST /v1/einvoicing/irn`). */
export type EinvoicingMakeIrnBody = {
  /** The merchant (mer_…). */
  merchant_id: string;
  invoice_number: string;
  issue_date: string;
};

/** Request body of einvoicing.validateIrn (`POST /v1/einvoicing/irn/validate`). */
export type EinvoicingValidateIrnBody = {
  /** The merchant (mer_…). */
  merchant_id: string;
  /** The invoice number. */
  invoice_reference: string;
  irn: string;
};

/** Request body of einvoicing.createMerchant (`POST /v1/einvoicing/merchants`). */
export type EinvoicingCreateMerchantBody = {
  /** The merchant's business name. */
  name: string;
  /** The merchant's TIN. */
  tin: string;
  /** Your own id for the merchant. */
  reference?: string | null;
  /** The merchant's NRS keys. They are stored encrypted and never shown again. */
  nrs: {
    /** From the merchant's NRS e-invoicing dashboard. */
    business_id: string;
    /** The 8 letters and digits from the NRS dashboard. */
    service_id: string;
    api_key: string;
    api_secret: string;
    /** The contents of crypto_keys.txt, for QR codes. */
    crypto_keys?: string | {
      [key: string]: unknown | undefined;
    } | null;
  };
};

/** Request body of einvoicing.updateMerchant (`PATCH /v1/einvoicing/merchants/{id}`). */
export type EinvoicingUpdateMerchantBody = {
  /** The merchant's business name. */
  name?: string;
  /** The merchant's TIN. */
  tin?: string;
  /** Your own id for the merchant. */
  reference?: string | null;
  /** The merchant's NRS keys. They are stored encrypted and never shown again. */
  nrs?: {
    /** From the merchant's NRS e-invoicing dashboard. */
    business_id: string;
    /** The 8 letters and digits from the NRS dashboard. */
    service_id: string;
    api_key: string;
    api_secret: string;
    /** The contents of crypto_keys.txt, for QR codes. */
    crypto_keys?: string | {
      [key: string]: unknown | undefined;
    } | null;
  };
};

/** Request body of einvoicing.vatPostPayment (`POST /v1/einvoicing/reports/vat-postpayment`). */
export type EinvoicingVatPostPaymentBody = {
  /** The merchant (mer_…). */
  merchant_id: string;
  /** The report as NRS takes it. */
  report: {
    [key: string]: unknown | undefined;
  };
};

/** Query of einvoicing.lookupTin. */
export interface EinvoicingLookupTinQuery {
  /** The merchant (mer_…). */
  merchant_id: string | number | boolean;
}

/** Query of einvoicing.lookupIrn. */
export interface EinvoicingLookupIrnQuery {
  /** The merchant (mer_…). */
  merchant_id: string | number | boolean;
}

/** Query of pit.listSessions. */
export interface PitListSessionsQuery {
  /** Your reference. */
  reference?: string | number | boolean;
  /** Your id for the person. */
  person_ref?: string | number | boolean;
  /** One status. */
  status?: string | number | boolean;
  /** 1 to 200 (default 50). */
  limit?: string | number | boolean;
  /** nextCursor from the previous page. */
  cursor?: string | number | boolean;
}

/** Request body of pit.createSession (`POST /v1/pit/sessions`). */
export type PitCreateSessionBody = {
  /** The tax year: 2025 or 2026. */
  year: number;
  /** What you know about the person. Anything missing, they fill in on the page. */
  person: {
    /** Your id for the person. */
    ref: string;
    name?: string;
    email?: string;
    phone?: string;
    type?: "FREELANCER" | "SOLOPRENEUR" | "PARTNERSHIP";
    /** A Nigerian state, or fct. */
    residence_state?: string;
    marital_status?: string;
    dependant_count?: number;
    business_name?: string;
    work_types?: Array<string>;
  };
  /** Your id for this session; unique among your sessions. */
  reference?: string;
  transactions?: Array<{
    id: string;
    date: string;
    description: string;
    amount: number;
    type: "credit" | "debit";
    account?: {
      bank?: string;
      last4?: string;
    };
    category?: string;
    /** WHT deducted */
    wht_withheld_ngn?: number;
    wht_evidence_ref?: string;
  }>;
  cash_income?: Array<{
    id: string;
    date: string;
    description: string;
    amount: number;
    category?: string;
  }>;
  cash_expenses?: Array<{
    id: string;
    date: string;
    description: string;
    amount: number;
    category?: string;
  }>;
  foreign_income?: Array<{
    id: string;
    source: string;
    country: string;
    income_type: "DIVIDEND" | "INTEREST" | "RENT" | "ROYALTY" | "FEES" | "COMMISSION";
    currency: string;
    amount_fx: number;
    fx_rate: number;
    date: string;
    received_in_nigerian_bank?: boolean;
    /** Tax paid abroad */
    foreign_tax_paid_fx?: number;
    foreign_tax_evidence?: {
      reference?: string;
      urls?: Array<string>;
    };
  }>;
  statements?: Array<{
    url: string;
    mime_type: "application/pdf" | "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" | "application/vnd.ms-excel";
    month?: string;
    account_hint?: {
      bank?: string;
      last4?: string;
    };
  }>;
  reliefs?: Array<{
    type: string;
    /** Amount for the year */
    amount_ngn?: number;
    details?: {
      [key: string]: string | number | undefined;
    };
    evidence?: Array<{
      doc_type: string;
      urls: Array<string>;
    }>;
  }>;
  home?: {
    address: string;
    type: "flat" | "room" | "bungalow" | "duplex" | "terrace" | "detached" | "other";
    occupancy: "tenant" | "owner" | "employer" | "family";
    landlord_name?: string;
    landlord_payer_id?: string;
    landlord_address?: string;
    /** Rent for the year */
    rent_paid_ngn?: number;
    /** Rent an employer paid */
    rent_paid_by_employer_ngn?: number;
    started_on?: string;
    ended_on?: string;
  };
  /** https link the person goes back to; session_id and status are added to it. */
  return_url?: string;
  expires_in_days?: number;
  /** How the page looks for this session; anything left out comes from your saved look in the portal. */
  branding?: {
    display_name?: string;
    /** https link to your logo. */
    logo_url?: string;
    accent_color?: string;
    support_email?: string;
  };
};

/** Request body of pit.sessionLink (`POST /v1/pit/sessions/{id}/link`). */
export type PitSessionLinkBody = {
  expires_in_days?: number;
};

/** Query of countev.listMerchants. */
export interface CountevListMerchantsQuery {
  /** Only the merchant with this reference. */
  reference?: string | number | boolean;
  /** 1 to 200 (default 50). */
  limit?: number;
  /** nextCursor from the previous page. */
  cursor?: string | number | boolean;
}

/** Request body of countev.createMerchant (`POST /v1/countev/merchants`). */
export type CountevCreateMerchantBody = {
  name: string;
  /** Whether the merchant charges VAT. Decides whether sales carry VAT. */
  vatRegistered: boolean;
  /** Your own id for the merchant; unique among your merchants. */
  reference?: string;
  email?: string;
  phone?: string;
  address?: string;
  pricesIncludeVat?: boolean;
  /** Up to 2. The first is the main location; without any, one called "Main store" is made. */
  locations?: Array<{
    name: string;
    address?: string;
    city?: string;
    state?: string;
  }>;
};

/** Request body of countev.updateMerchant (`PATCH /v1/countev/merchants/{id}`). */
export type CountevUpdateMerchantBody = {
  name?: string;
  /** Whether the merchant charges VAT. Decides whether sales carry VAT. */
  vatRegistered?: boolean;
  email?: string;
  phone?: string;
  address?: string;
  pricesIncludeVat?: boolean;
};

/** Query of countev.listItems. */
export interface CountevListItemsQuery {
  /** Part of the name, or an exact SKU or barcode. */
  search?: string | number | boolean;
  /** Exact SKU. */
  sku?: string | number | boolean;
  /** Exact barcode. */
  barcode?: string | number | boolean;
  /** 1 to 200 (default 50). */
  limit?: string | number | boolean;
  /** nextCursor from the previous page. */
  cursor?: string | number | boolean;
}

/** Request body of countev.createItem (`POST /v1/countev/merchants/{id}/items`). */
export type CountevCreateItemBody = {
  name: string;
  /** Selling price of one selling unit (naira). */
  price: number;
  /** What one selling unit costs the merchant (naira). */
  cost: number;
  sku?: string;
  /** Unique in the merchant. */
  barcode?: string;
  category?: string;
  brand?: string;
  description?: string;
  sellingUnit?: string;
  purchaseUnit?: string;
  packSize?: number;
  reorderLevel?: number;
  vatTreatment?: "standard" | "zero" | "exempt";
  type?: string;
  tracksBatches?: boolean;
  openingStock?: {
    quantity: number;
    /** Cost of one selling unit; defaults to the item's cost (naira). */
    unitCost?: number;
    /** Defaults to the main location. */
    locationId?: string;
    batchNumber?: string;
    expiryDate?: string;
  };
};

/** Request body of countev.updateItem (`PATCH /v1/countev/merchants/{id}/items/{itemId}`). */
export type CountevUpdateItemBody = {
  name?: string;
  /** Selling price of one selling unit (naira). */
  price?: number;
  /** What one selling unit costs the merchant (naira). */
  cost?: number;
  sku?: string;
  /** Unique in the merchant. */
  barcode?: string;
  category?: string;
  brand?: string;
  description?: string;
  sellingUnit?: string;
  purchaseUnit?: string;
  packSize?: number;
  reorderLevel?: number;
  vatTreatment?: "standard" | "zero" | "exempt";
  type?: string;
  tracksBatches?: boolean;
};

/** Request body of countev.openingStock (`POST /v1/countev/merchants/{id}/items/{itemId}/opening-stock`). */
export type CountevOpeningStockBody = {
  quantity: number;
  /** Cost of one selling unit; defaults to the item's cost (naira). */
  unitCost?: number;
  /** Defaults to the main location. */
  locationId?: string;
  batchNumber?: string;
  expiryDate?: string;
};

/** Request body of countev.createLocation (`POST /v1/countev/merchants/{id}/locations`). */
export type CountevCreateLocationBody = {
  name: string;
  address?: string;
  city?: string;
  state?: string;
};

/** Request body of countev.updateLocation (`PATCH /v1/countev/merchants/{id}/locations/{locationId}`). */
export type CountevUpdateLocationBody = {
  name?: string;
  address?: string;
  city?: string;
  state?: string;
};

/** Query of countev.report. */
export interface CountevReportQuery {
  /** From this date. */
  from?: string | number | boolean;
  /** Up to this date. */
  to?: string | number | boolean;
  /** One location. */
  locationId?: string | number | boolean;
  /** One item. */
  itemId?: string | number | boolean;
}

/** Query of countev.listSales. */
export interface CountevListSalesQuery {
  /** One till. */
  tillId?: string | number | boolean;
  /** One location. */
  locationId?: string | number | boolean;
  /** From this date. */
  from?: string | number | boolean;
  /** Up to this date. */
  to?: string | number | boolean;
  /** 1 to 200 (default 50). */
  limit?: string | number | boolean;
  /** nextCursor from the previous page. */
  cursor?: string | number | boolean;
}

/** Request body of countev.createSale (`POST /v1/countev/merchants/{id}/sales`). */
export type CountevCreateSaleBody = {
  /** The till it was rung up at; its location is the sale's. */
  tillId?: string;
  /** Required without a tillId. */
  locationId?: string;
  lines: Array<{
    itemId: string;
    quantity: number;
    unit?: "selling" | "purchase";
    /** Defaults to the item's price. */
    unitPrice?: number;
    discount?: number;
  }>;
  /** What the customer paid. Cash above the total is change. Anything unpaid is owed by the customer (not allowed for a walk-in customer). */
  payments?: Array<{
    method: "cash" | "transfer" | "card" | "pos" | "cheque" | "other" | "credit";
    amount: number;
    reference?: string;
  }>;
  /** Leave out for a walk-in customer. */
  customer?: {
    name: string;
    phone?: string;
    email?: string;
  };
  reference?: string;
  note?: string;
  /** Your id for the sale (for example from an offline till); a repeat returns the same sale. */
  clientId?: string;
  /** When it happened, for sales recorded later. */
  recordedAt?: string;
};

/** Request body of countev.returnSale (`POST /v1/countev/merchants/{id}/sales/{saleId}/returns`). */
export type CountevReturnSaleBody = {
  lines: Array<{
    /** A line id from the sale. */
    lineId: string;
    quantity: number;
  }>;
  reason: string;
  /** Put the goods back on the shelf. */
  restock?: boolean;
  /** Money given back now; the rest is kept as the customer's credit. */
  refund?: {
    amount: number;
    method?: "cash" | "transfer" | "cheque" | "other";
  };
};

/** Request body of countev.voidSale (`POST /v1/countev/merchants/{id}/sales/{saleId}/void`). */
export type CountevVoidSaleBody = {
  reason: string;
};

/** Query of countev.stockLevels. */
export interface CountevStockLevelsQuery {
  /** One location. */
  locationId?: string | number | boolean;
  /** One item. */
  itemId?: string | number | boolean;
  /** true: only items at or under their reorder level. */
  low?: string | number | boolean;
  /** 1 to 500 (default 100). */
  limit?: string | number | boolean;
}

/** Request body of countev.adjustStock (`POST /v1/countev/merchants/{id}/stock/adjustments`). */
export type CountevAdjustStockBody = {
  locationId: string;
  lines: Array<{
    itemId: string;
    /** What is on the shelf now. */
    countedQuantity: number;
    reason: "breakage" | "expired" | "theft" | "miscount" | "unrecorded_sale" | "other";
    /** Required when the reason is other. */
    note?: string;
  }>;
};

/** Query of countev.stockMovements. */
export interface CountevStockMovementsQuery {
  /** One item. */
  itemId?: string | number | boolean;
  /** One location. */
  locationId?: string | number | boolean;
  /** One kind of movement. */
  type?: string | number | boolean;
  /** From this date (YYYY-MM-DD). */
  from?: string | number | boolean;
  /** Up to this date. */
  to?: string | number | boolean;
  /** 1 to 500 (default 100). */
  limit?: string | number | boolean;
  /** nextCursor from the previous page. */
  cursor?: string | number | boolean;
}

/** Request body of countev.receiveStock (`POST /v1/countev/merchants/{id}/stock/receipts`). */
export type CountevReceiveStockBody = {
  locationId: string;
  supplier: {
    name: string;
    vatRegistered?: boolean;
  };
  lines: Array<{
    itemId: string;
    quantity: number;
    /** Cost of one unit as bought (naira, before VAT). */
    unitCost: number;
    /** purchase: quantity and cost are per purchase unit (a carton of packSize). */
    unit?: "selling" | "purchase";
    batchNumber?: string;
    expiryDate?: string;
  }>;
  invoiceNumber?: string;
  invoiceDate?: string;
  /** Your id for this receipt; a repeat returns it again. */
  clientId?: string;
};

/** Request body of countev.transferStock (`POST /v1/countev/merchants/{id}/stock/transfers`). */
export type CountevTransferStockBody = {
  itemId: string;
  fromLocationId: string;
  toLocationId: string;
  quantity: number;
  /** Receive it at the destination at once. */
  receive?: boolean;
  clientId?: string;
};

/** Request body of countev.createTill (`POST /v1/countev/merchants/{id}/tills`). */
export type CountevCreateTillBody = {
  name: string;
  locationId: string;
};

/** Request body of countev.updateTill (`PATCH /v1/countev/merchants/{id}/tills/{tillId}`). */
export type CountevUpdateTillBody = {
  name?: string;
  locationId?: string;
};

/** Query of atlas.listMerchants. */
export interface AtlasListMerchantsQuery {
  /** Only the merchant with this reference. */
  reference?: string | number | boolean;
  /** 1 to 200 (default 50). */
  limit?: number;
  /** nextCursor from the previous page. */
  cursor?: string | number | boolean;
}

/** Request body of atlas.createMerchant (`POST /v1/atlas/merchants`). */
export type AtlasCreateMerchantBody = {
  name: string;
  /** Whether the merchant charges VAT. Decides whether sales carry VAT. */
  vatRegistered: boolean;
  /** Your own id for the merchant; unique among your merchants. */
  reference?: string;
  email?: string;
  phone?: string;
  address?: string;
  pricesIncludeVat?: boolean;
  /** Up to 2. The first is the main location; without any, one called "Main store" is made. */
  locations?: Array<{
    name: string;
    address?: string;
    city?: string;
    state?: string;
  }>;
};

/** Request body of atlas.updateMerchant (`PATCH /v1/atlas/merchants/{id}`). */
export type AtlasUpdateMerchantBody = {
  name?: string;
  /** Whether the merchant charges VAT. Decides whether sales carry VAT. */
  vatRegistered?: boolean;
  email?: string;
  phone?: string;
  address?: string;
  pricesIncludeVat?: boolean;
};

/** Request body of atlas.createAccount (`POST /v1/atlas/merchants/{id}/accounts`). */
export type AtlasCreateAccountBody = {
  name: string;
  /** The heading's code. */
  parent: string;
  description?: string;
};

/** Request body of atlas.financialStatements (`POST /v1/atlas/merchants/{id}/reports/financial-statements`). */
export type AtlasFinancialStatementsBody = {
  from?: string;
  to?: string;
};

/** Request body of atlas.managementReport (`POST /v1/atlas/merchants/{id}/reports/management`). */
export type AtlasManagementReportBody = {
  from?: string;
  to?: string;
};

/** Query of atlas.report. */
export interface AtlasReportQuery {
  /** From this date (YYYY-MM-DD). */
  from?: string | number | boolean;
  /** Up to this date; defaults to today. */
  to?: string | number | boolean;
  /** One account code. */
  account?: string | number | boolean;
}

/** Request body of atlas.postTransaction (`POST /v1/atlas/merchants/{id}/transactions`). */
export type AtlasPostTransactionBody = {
  /** Up to a month ahead; not in a closed month. */
  date: string;
  /** What it is for; shows in the ledger. */
  memo: string;
  /** Your own reference, kept with the transaction. */
  reference?: string;
  /** Debits must equal credits. */
  lines: Array<{
    /** A postable account code. */
    account: string;
    debit?: number;
    credit?: number;
    memo?: string;
    locationId?: string;
    /** Who a receivable or payable line is with; found by name, or added. Required on trade receivables (1101, 1102) and payables (2101, 2102). */
    party?: {
      type: "customer" | "vendor";
      name: string;
      phone?: string;
      email?: string;
    };
  }>;
};

/** Request body of atlas.reverseTransaction (`POST /v1/atlas/merchants/{id}/transactions/{ref}/reverse`). */
export type AtlasReverseTransactionBody = {
  reason: string;
};

/** Query of connect.listConnections. */
export interface ConnectListConnectionsQuery {
  /** One of your apps (app_…). */
  appId?: string | number | boolean;
  /** true includes ended connections. */
  all?: string | number | boolean;
}

/** Query of connect.listBills. */
export interface ConnectListBillsQuery {
  /** From this date (YYYY-MM-DD). */
  from?: string | number | boolean;
  /** Up to this date; today when left out. */
  to?: string | number | boolean;
  /** The nextCursor from the page before. */
  cursor?: string | number | boolean;
  /** Up to 100; 50 by default. */
  limit?: number;
}

/** Request body of connect.createBill (`POST /v1/connect/connections/{id}/bills`). */
export type ConnectCreateBillBody = {
  vendor: {
    name: string;
    taxId?: string;
  };
  /** The supplier's invoice number. */
  number?: string;
  date: string;
  dueDate?: string;
  lines: Array<{
    description: string;
    /** The expense or asset account code. */
    account: string;
    quantity?: number;
    unitCost: number;
    vatTreatment?: "standard" | "zero" | "exempt";
    vatRecoverable?: boolean;
  }>;
  note?: string;
};

/** Request body of connect.payBill (`POST /v1/connect/connections/{id}/bills/{billId}/payments`). */
export type ConnectPayBillBody = {
  /** What is left to pay when left out. */
  amount?: number;
  method?: "wallet" | "bank";
  bankAccountId?: string;
  accountNumber?: string;
  accountName?: string;
  bankCode?: string;
  bankName?: string;
  narration?: string;
  /** A UUID of yours: the same one again does not pay twice. */
  clientId?: string;
};

/** Request body of connect.financialStatements (`POST /v1/connect/connections/{id}/financial-statements`). */
export type ConnectFinancialStatementsBody = {
  from?: string;
  to?: string;
};

/** Query of connect.listInvoices. */
export interface ConnectListInvoicesQuery {
  /** invoice (the default), receipt or credit_note. */
  type?: string | number | boolean;
  /** From this date (YYYY-MM-DD). */
  from?: string | number | boolean;
  /** Up to this date; today when left out. */
  to?: string | number | boolean;
  /** The nextCursor from the page before. */
  cursor?: string | number | boolean;
  /** Up to 100; 50 by default. */
  limit?: number;
}

/** Request body of connect.createInvoice (`POST /v1/connect/connections/{id}/invoices`). */
export type ConnectCreateInvoiceBody = {
  customer: {
    /** Found by name, or added. */
    name: string;
    email?: string;
    phone?: string;
  };
  /** Issue date; today when left out. */
  date?: string;
  dueDate?: string;
  lines: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    discount?: number;
    vatTreatment?: "standard" | "zero" | "exempt";
    /** A revenue account code; the business's usual one when left out. */
    account?: string;
  }>;
  reference?: string;
  note?: string;
  /** false keeps it as a draft. Issued by default. */
  issue?: boolean;
  /** Whether unit prices include VAT; the business's setting when left out. */
  pricesIncludeVat?: boolean;
  /** The branch it is sold from; the main one when left out. */
  locationId?: string;
};

/** Request body of connect.createPayout (`POST /v1/connect/connections/{id}/payouts`). */
export type ConnectCreatePayoutBody = {
  /** withdrawal to the business's own bank account, an expense paid to someone, or a refund to a customer. */
  purpose: "withdrawal" | "expense" | "refund";
  amount: number;
  /** withdrawal: the business's bank account. */
  bankAccountId?: string;
  /** expense: the account it is booked to. */
  expenseAccount?: string;
  /** refund: the customer. */
  customerId?: string;
  accountNumber?: string;
  accountName?: string;
  bankCode?: string;
  bankName?: string;
  narration?: string;
  /** Your own reference. */
  reference?: string;
  /** A UUID of yours: the same one again does not send twice. */
  clientId?: string;
};

/** Query of connect.report. */
export interface ConnectReportQuery {
  /** From this date (YYYY-MM-DD). */
  from?: string | number | boolean;
  /** Up to this date; today when left out. */
  to?: string | number | boolean;
  /** One account code, for general-ledger and account-ledger. */
  account?: string | number | boolean;
}

/** Request body of connect.requestReturn (`POST /v1/connect/connections/{id}/returns`). */
export type ConnectRequestReturnBody = {
  tax: "vat" | "wht";
  /** Any day in the month; the first of the month is kept. */
  period: string;
};

/** Request body of connect.token (`POST /v1/connect/token`). */
export type ConnectTokenBody = {
  code: string;
  /** The address the owner was sent back to, as registered. */
  redirectUri: string;
};

/** Flux: VAT, WHT and CIT returns with the NRS; PIT, PAYE, WHT and annual returns with LIRS. */
export class FluxApi {
  constructor(protected readonly runtime: TaxStreemRuntime) {}

  /**
   * File a CIT return. `POST /v1/flux/cit-filing/single`
   *
   * Files a company's annual CIT return with the NRS from a computation you made with POST /v1/numen/cit/compute. Flux is connected to the NRS portal: it fills the NRS CIT workbook from your schedule, files it and reports back. Included in the annual CIT price. The result comes to your webhook as developer.filing.completion or developer.filing.failed with taxType CIT. Sending the same filingId again returns the first answer.
   *
   * Priced as: flux.cit.filing.
   */
  citSingle(body: FluxCitSingleBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/flux/cit-filing/single`, query: options.query, body: body, idempotency: "none", retrySafe: true, options });
  }

  /**
   * File a company's annual returns. `POST /v1/flux/company-filing/annual-returns`
   *
   * Uploads the annual, projection, WHT and schedule returns for a year (due 31 January for the year before). The year is filed only with confirm: true, which makes the declaration and cannot be taken back; send the returns first, then confirm on its own filingId if you want a look in between. The state keeps the returns it refuses with its own error report, which comes back as a link. Charged flux.state.annual_returns when the declaration files the year. Seal the company's state portal login ({ payerId: "C-…", password }) with your shared secret (AES-256-GCM). It is used for this call, held seal…
   *
   * Priced as: flux.state.annual_returns.
   */
  companyAnnualReturns(body: FluxCompanyAnnualReturnsBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/flux/company-filing/annual-returns`, query: options.query, body: body, idempotency: "none", retrySafe: true, options });
  }

  /**
   * After a company filing. `POST /v1/flux/company-filing/operations`
   *
   * check: test a company's portal login (needs encryptedPayload). pay_account: the account to pay a bill into, from TechPay or else Remita; TaxStreem never pays. status: whether the bill is paid. receipt: the official LIRS receipt for a bill paid through the account pay_account gave. pay_account, status and receipt need the filingId and the billReference. The answer comes to your webhook. Free.
   */
  companyOperation(body: FluxCompanyOperationBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/flux/company-filing/operations`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * File a company's PAYE. `POST /v1/flux/company-filing/paye`
   *
   * Uploads the company's payroll for the month (the state needs it with every PAYE filing), waits for the state to process it, raises the PAYE bill and puts back any director the upload turned into an employer. States: lagos. Progress and the result come to your webhook as developer.state.filing.update, with LIRS's schedule for the bill and the bill itself as links. After it succeeds the company's tax profile is read again, free (developer.tax_profile.updated). Charged flux.state.paye when the bill is raised. Seal the company's state portal login ({ payerId: "C-…", password }) with your shared s…
   *
   * Priced as: flux.state.paye.
   */
  companyPaye(body: FluxCompanyPayeBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/flux/company-filing/paye`, query: options.query, body: body, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Raise a company's WHT bills. `POST /v1/flux/company-filing/wht`
   *
   * One bill per WHT head and period, with its beneficiaries (rows or an https CSV in the state's template) or, for the four heads that take one, an amount. Send rate (from Numen) and every row's tax must match its gross at that rate. Charged flux.state.wht for each bill raised. Results and documents come as developer.state.filing.update. Seal the company's state portal login ({ payerId: "C-…", password }) with your shared secret (AES-256-GCM). It is used for this call, held sealed until the filing finishes for the profile read that follows it, and never stored otherwise.
   *
   * Priced as: flux.state.wht.
   */
  companyWht(body: FluxCompanyWhtBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/flux/company-filing/wht`, query: options.query, body: body, idempotency: "none", retrySafe: true, options });
  }

  /**
   * File many PIT returns. `POST /v1/flux/pit-filing/batch`
   *
   * Up to 100; each is checked before any is started and filed on its own.
   *
   * Priced as: flux.pit.filing.
   */
  pitBatch(body: FluxPitBatchBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/flux/pit-filing/batch`, query: options.query, body: body, idempotency: "none", retrySafe: true, options });
  }

  /**
   * After a PIT filing. `POST /v1/flux/pit-filing/operations`
   *
   * check: test a portal login. bill: raise the bill for a filed return. pay_account: the account to pay the bill into. status: whether the bill is paid. tcc_check and tcc_apply: the tax clearance certificate. Every operation except check needs the filingId of a filed return. pay_account needs the taxpayer's email and Nigerian mobile number, which the payment gateway asks for: the taxpayer given at filing, or contact { email, phone } here. The answer comes to your webhook. Seal the login with your shared secret (AES-256-GCM, as the integration guide shows). It is used for this call and never stor…
   */
  pitOperation(body: FluxPitOperationBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/flux/pit-filing/operations`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * File a PIT return. `POST /v1/flux/pit-filing/single`
   *
   * Files one person's PIT return on their state tax portal from a ready PIT filing pack (Numen). States: lagos. Included in numen.pit.filing_pack. Progress comes to your webhook as developer.pit.filing.update. Seal the login with your shared secret (AES-256-GCM, as the integration guide shows). It is used for this call and never stored. The filingId is your idempotency key.
   *
   * Priced as: flux.pit.filing.
   */
  pitSingle(body: FluxPitSingleBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/flux/pit-filing/single`, query: options.query, body: body, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Read a tax profile. `POST /v1/flux/tax-profile`
   *
   * Reads a company's or a person's tax profile from the state portal, changing nothing there: registration and tax station, directors and payroll (company), returns filed by year, bills and what is unpaid, periods due with their due dates, what still stops a tax clearance certificate, and copies of the certificates issued. The result comes to your webhook as developer.tax_profile.updated and stays readable with GET. A section the state would not show is named in failedSections and keeps its last value. Charged flux.state.profile when it is read; the read after each company filing is free. Seal t…
   *
   * Priced as: flux.state.profile.
   */
  taxProfileRead(body: FluxTaxProfileReadBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/flux/tax-profile`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Get a tax profile. `GET /v1/flux/tax-profile/{filerRef}`
   *
   * The taxpayer's tax profile as last read, with its TCC copies as links valid for 24 hours. Free.
   */
  taxProfileGet(filerRef: string | number, query?: FluxTaxProfileGetQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/flux/tax-profile/${encodeURIComponent(String(filerRef))}`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Look up a company by RC number. `GET /v1/flux/validate/rc/{rc}`
   *
   * The business as the CAC register has it. Charged flux.validation for each completed lookup, found or not. X-Credits-Used and X-Credits-Remaining headers say what it cost. On the sandbox, RC 1234567 finds a test company and anything else finds nothing.
   *
   * Priced as: flux.validation.
   */
  validateRc(rc: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/flux/validate/rc/${encodeURIComponent(String(rc))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Look up a business by Tax ID. `GET /v1/flux/validate/taxid/{taxId}`
   *
   * The business as the CAC register has it. Charged flux.validation for each completed lookup, found or not. X-Credits-Used and X-Credits-Remaining headers say what it cost. On the sandbox, Tax ID 1234567890123 finds a test company and anything else finds nothing.
   *
   * Priced as: flux.validation.
   */
  validateTaxId(taxId: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/flux/validate/taxid/${encodeURIComponent(String(taxId))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * File many VAT returns. `POST /v1/flux/vat-filing/batch`
   *
   * The same as a single filing for each item; each is filed on its own.
   *
   * Priced as: flux.return, flux.line_item.
   */
  vatBatch(body: FluxVatBatchBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/flux/vat-filing/batch`, query: options.query, body: body, idempotency: "none", retrySafe: true, options });
  }

  /**
   * File a VAT return. `POST /v1/flux/vat-filing/single`
   *
   * Files the month's VAT return on the business's tax portal. Send the sales and purchases (the schedule is built from them) or a scheduleUrl to a workbook you made, not both. Charged flux.return for the return and flux.line_item for each schedule row. Seal the login with your shared secret (AES-256-GCM, as the integration guide shows). It is used for this call and never stored. The filingId is your idempotency key.
   *
   * Priced as: flux.return, flux.line_item.
   */
  vatSingle(body: FluxVatSingleBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/flux/vat-filing/single`, query: options.query, body: body, idempotency: "none", retrySafe: true, options });
  }

  /**
   * File many WHT returns. `POST /v1/flux/wht-filing/batch`
   *
   * Priced as: flux.return, flux.line_item.
   */
  whtBatch(body: FluxWhtBatchBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/flux/wht-filing/batch`, query: options.query, body: body, idempotency: "none", retrySafe: true, options });
  }

  /**
   * File a WHT return. `POST /v1/flux/wht-filing/single`
   *
   * Files the month's withholding tax return. Charged flux.return for the return and flux.line_item for each schedule row. Seal the login with your shared secret (AES-256-GCM, as the integration guide shows). It is used for this call and never stored.
   *
   * Priced as: flux.return, flux.line_item.
   */
  whtSingle(body: FluxWhtSingleBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/flux/wht-filing/single`, query: options.query, body: body, idempotency: "none", retrySafe: true, options });
  }
}

/** Numen: the tax treatment of transactions, CIT computations and PIT filing packs. */
export class NumenApi {
  constructor(protected readonly runtime: TaxStreemRuntime) {}

  /**
   * Work out a company's CIT. `POST /v1/numen/cit/compute`
   *
   * One company's companies income tax for a year, from its accounts: disallowed and allowed items, capital allowances, losses, CIT, minimum tax, the development levy, credits and what is payable, with every line of the computation. Answered in the response. Charged cit.annual once per company and year, by the transactions it recorded in the year; working the same year out again, and filing it with Flux, are included. Test keys are never charged.
   *
   * Priced as: cit.annual.
   */
  citCompute(body: NumenCitComputeBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/numen/cit/compute`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Work out CIT for several companies. `POST /v1/numen/cit/compute/batch`
   *
   * Up to 20 companies in one call. Each one is worked out, charged and answered on its own, so one refused company never stops the rest.
   *
   * Priced as: cit.annual.
   */
  citComputeBatch(body: NumenCitComputeBatchBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/numen/cit/compute/batch`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Get a CIT computation. `GET /v1/numen/cit/compute/{computationId}`
   *
   * A computation made earlier with a key of the same environment, as it was answered. Free.
   */
  citGet(computationId: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/numen/cit/compute/${encodeURIComponent(String(computationId))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Work out a person's PIT. `POST /v1/numen/pit/filing-pack`
   *
   * From the person's details, statements and transactions, a PIT filing pack: income sorted into categories, reliefs applied, the tax due, a computation document and what the state portal needs. Charged numen.pit.filing_pack once per person and tax year; it includes filing with Flux. For a page that does all of this with the person, see PIT sessions.
   *
   * Priced as: numen.pit.filing_pack.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  pitPack(body: NumenPitPackBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/numen/pit/filing-pack`, query: options.query, body: body, idempotency: "required", retrySafe: true, options });
  }

  /**
   * Get a PIT filing pack. `GET /v1/numen/pit/filing-pack/{packId}`
   *
   * The latest version, or the one you ask for, with fresh links to the documents.
   */
  getPitPack(packId: string | number, query?: NumenGetPitPackQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/numen/pit/filing-pack/${encodeURIComponent(String(packId))}`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Confirm categories in a PIT pack. `PATCH /v1/numen/pit/filing-pack/{packId}/categories`
   *
   * Confirm or change what some payments were. The pack is worked out again as a new version. Free.
   */
  pitCategories(packId: string | number, body: NumenPitCategoriesBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "PATCH", path: `/v1/numen/pit/filing-pack/${encodeURIComponent(String(packId))}/categories`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Tax treatment of many transactions. `POST /v1/numen/transaction-tax-treatment/batch`
   *
   * Send transactions as one flat list (up to 500) or grouped by business. Charged numens.transaction for each. Results come to your webhook in parts, then a completed event.
   *
   * Priced as: numens.transaction.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  treatBatch(body: NumenTreatBatchBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/numen/transaction-tax-treatment/batch`, query: options.query, body: body, idempotency: "required", retrySafe: true, options });
  }

  /**
   * Whether a job is still running. `GET /v1/numen/transaction-tax-treatment/batch/{job_id}/status`
   *
   * The results themselves come to your webhook.
   */
  batchStatus(jobId: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/numen/transaction-tax-treatment/batch/${encodeURIComponent(String(jobId))}/status`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Tax treatment of a transaction. `POST /v1/numen/transaction-tax-treatment/single`
   *
   * How one business transaction is treated for tax: its category, VAT and WHT, and whether it is deductible. Charged numens.transaction once it is treated. The result comes to your webhook.
   *
   * Priced as: numens.transaction.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  treatSingle(body: NumenTreatSingleBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/numen/transaction-tax-treatment/single`, query: options.query, body: body, idempotency: "required", retrySafe: true, options });
  }
}

/** Prism: supplier invoices read and checked, with the VAT and WHT on each line. */
export class PrismApi {
  constructor(protected readonly runtime: TaxStreemRuntime) {}

  /**
   * Analyse many invoices. `POST /v1/prism/invoice-analyze/batch`
   *
   * Many invoices at once, as one list or grouped by business. Charged prism.invoice for each.
   *
   * Priced as: prism.invoice.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  analyzeBatch(body: PrismAnalyzeBatchBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/prism/invoice-analyze/batch`, query: options.query, body: body, idempotency: "required", retrySafe: true, options });
  }

  /**
   * Whether a job is still running. `GET /v1/prism/invoice-analyze/batch/{job_id}/status`
   *
   * The results themselves come to your webhook.
   */
  batchStatus(jobId: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/prism/invoice-analyze/batch/${encodeURIComponent(String(jobId))}/status`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Analyse an invoice. `POST /v1/prism/invoice-analyze/single`
   *
   * Reads an invoice (from its link or its lines) and says how it is treated for tax: VAT, WHT, and what in it looks wrong. Charged prism.invoice for each invoice. The result comes to your webhook.
   *
   * Priced as: prism.invoice.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  analyzeSingle(body: PrismAnalyzeSingleBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/prism/invoice-analyze/single`, query: options.query, body: body, idempotency: "required", retrySafe: true, options });
  }

  /**
   * Analyse many invoices (older name). `POST /v1/prism/invoice-treatment/batch`
   *
   * The same as the invoice-analyze endpoint, under its older name.
   *
   * Priced as: prism.invoice.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   * @deprecated An older name: the API reference names its replacement.
   */
  treatmentBatch(body: PrismTreatmentBatchBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/prism/invoice-treatment/batch`, query: options.query, body: body, idempotency: "required", retrySafe: true, options });
  }

  /**
   * Analyse an invoice (older name). `POST /v1/prism/invoice-treatment/single`
   *
   * The same as the invoice-analyze endpoint, under its older name.
   *
   * Priced as: prism.invoice.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   * @deprecated An older name: the API reference names its replacement.
   */
  treatmentSingle(body: PrismTreatmentSingleBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/prism/invoice-treatment/single`, query: options.query, body: body, idempotency: "required", retrySafe: true, options });
  }

  /**
   * Whether a job is still running (older name). `GET /v1/prism/invoice-treatment/{job_id}/status`
   *
   * The same as the invoice-analyze endpoint, under its older name.
   * @deprecated An older name: the API reference names its replacement.
   */
  treatmentStatus(jobId: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/prism/invoice-treatment/${encodeURIComponent(String(jobId))}/status`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }
}

/** E-invoicing: invoices validated, signed and cleared with the NRS. */
export class EinvoicingApi {
  constructor(protected readonly runtime: TaxStreemRuntime) {}

  /**
   * Search NRS entities. `GET /v1/einvoicing/entities`
   */
  entities(query: EinvoicingEntitiesQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/entities`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * An NRS entity. `GET /v1/einvoicing/entities/{id}`
   */
  entity(id: string | number, query: EinvoicingEntityQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/entities/${encodeURIComponent(String(id))}`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Search a merchant's invoices. `GET /v1/einvoicing/invoices`
   */
  searchInvoices(query: EinvoicingSearchInvoicesQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/invoices`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Sign an invoice. `POST /v1/einvoicing/invoices/sign`
   *
   * NRS signs (clears) the invoice. Charged einvoicing.invoice once per IRN, only when NRS signs it; sending the same IRN again is not charged again. With the merchant's crypto keys, the QR code comes back too. If NRS does not answer, ask /invoices/{irn}/confirm before sending it again.
   *
   * Priced as: einvoicing.invoice.
   */
  signInvoice(body: EinvoicingSignInvoiceBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/einvoicing/invoices/sign`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Validate an invoice with NRS. `POST /v1/einvoicing/invoices/validate`
   *
   * NRS checks the invoice without signing it. Free.
   */
  validateInvoice(body: EinvoicingValidateInvoiceBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/einvoicing/invoices/validate`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Confirm an invoice at NRS. `GET /v1/einvoicing/invoices/{irn}/confirm`
   *
   * Whether NRS has the invoice signed.
   */
  confirmInvoice(irn: string | number, query: EinvoicingConfirmInvoiceQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/invoices/${encodeURIComponent(String(irn))}/confirm`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Download a signed invoice. `GET /v1/einvoicing/invoices/{irn}/download`
   */
  downloadInvoice(irn: string | number, query: EinvoicingDownloadInvoiceQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/invoices/${encodeURIComponent(String(irn))}/download`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Update an invoice's payment status. `PATCH /v1/einvoicing/invoices/{irn}/payment`
   */
  updatePayment(irn: string | number, body: EinvoicingUpdatePaymentBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "PATCH", path: `/v1/einvoicing/invoices/${encodeURIComponent(String(irn))}/payment`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * A QR code to pay an invoice. `POST /v1/einvoicing/invoices/{irn}/payment-qr`
   *
   * A dynamic EMVCo (NIBSS NQR) code for the amount, carrying the IRN, from the merchant's NQR registration. Nothing is sent to NRS. Free.
   */
  paymentQr(irn: string | number, body: EinvoicingPaymentQrBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/einvoicing/invoices/${encodeURIComponent(String(irn))}/payment-qr`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * NRS's QR code for an invoice. `POST /v1/einvoicing/invoices/{irn}/qr`
   *
   * Needs the merchant's crypto keys. Free.
   */
  qr(irn: string | number, body: EinvoicingQrBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/einvoicing/invoices/${encodeURIComponent(String(irn))}/qr`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Confirm receipt of a sent invoice. `PATCH /v1/einvoicing/invoices/{irn}/transmit`
   *
   * For the buyer's side.
   */
  confirmTransmission(irn: string | number, body: EinvoicingConfirmTransmissionBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "PATCH", path: `/v1/einvoicing/invoices/${encodeURIComponent(String(irn))}/transmit`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Send a signed invoice to the buyer. `POST /v1/einvoicing/invoices/{irn}/transmit`
   */
  transmit(irn: string | number, body: EinvoicingTransmitBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/einvoicing/invoices/${encodeURIComponent(String(irn))}/transmit`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Make an IRN. `POST /v1/einvoicing/irn`
   *
   * From the invoice number, the merchant's Service ID and the issue date, as NRS's template has it. Nothing is sent to NRS. Free.
   */
  makeIrn(body: EinvoicingMakeIrnBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/einvoicing/irn`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Check an IRN with NRS. `POST /v1/einvoicing/irn/validate`
   */
  validateIrn(body: EinvoicingValidateIrnBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/einvoicing/irn/validate`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * List your merchants. `GET /v1/einvoicing/merchants`
   */
  listMerchants(options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/merchants`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Register a merchant. `POST /v1/einvoicing/merchants`
   *
   * A business whose invoices you sign, with its own NRS keys. The keys are checked with NRS straight away. Test keys register the merchant on NRS's sandbox. Free.
   */
  createMerchant(body: EinvoicingCreateMerchantBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/einvoicing/merchants`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Remove a merchant. `DELETE /v1/einvoicing/merchants/{id}`
   *
   * Its keys are deleted. Invoices already signed stay with NRS.
   */
  removeMerchant(id: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "DELETE", path: `/v1/einvoicing/merchants/${encodeURIComponent(String(id))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Get a merchant. `GET /v1/einvoicing/merchants/{id}`
   */
  getMerchant(id: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/merchants/${encodeURIComponent(String(id))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Change a merchant. `PATCH /v1/einvoicing/merchants/{id}`
   *
   * Change the name or reference, or replace the NRS keys (checked with NRS again).
   */
  updateMerchant(id: string | number, body: EinvoicingUpdateMerchantBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "PATCH", path: `/v1/einvoicing/merchants/${encodeURIComponent(String(id))}`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Report VAT after payment. `POST /v1/einvoicing/reports/vat-postpayment`
   */
  vatPostPayment(body: EinvoicingVatPostPaymentBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/einvoicing/reports/vat-postpayment`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * An NRS code list. `GET /v1/einvoicing/resources/{list}`
   *
   * The codes NRS accepts in an invoice. Free; kept for a while, so repeat calls are quick.
   */
  resources(list: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/resources/${encodeURIComponent(String(list))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Look up sent invoices by TIN. `GET /v1/einvoicing/transmit/lookup/tin/{tin}`
   */
  lookupTin(tin: string | number, query: EinvoicingLookupTinQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/transmit/lookup/tin/${encodeURIComponent(String(tin))}`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Look up a sent invoice by IRN. `GET /v1/einvoicing/transmit/lookup/{irn}`
   */
  lookupIrn(irn: string | number, query: EinvoicingLookupIrnQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/transmit/lookup/${encodeURIComponent(String(irn))}`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }
}

/** Hosted PIT: sessions on the page where a person files their personal income tax. */
export class PitApi {
  constructor(protected readonly runtime: TaxStreemRuntime) {}

  /**
   * List your PIT sessions. `GET /v1/pit/sessions`
   *
   * Newest first.
   */
  listSessions(query?: PitListSessionsQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/pit/sessions`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Open a hosted PIT session. `POST /v1/pit/sessions`
   *
   * Gives you a link to send the person. On that page, in your colours, they check their details, confirm their income, see their tax and file. The page works out the tax as a PIT filing pack (charged numen.pit.filing_pack when it is worked out) and files with the person's own tax portal login, which is never stored. Every change of status is sent to your webhook as pit.session.updated. The link is shown once; ask for a fresh one with POST /v1/pit/sessions/{id}/link.
   *
   * Priced as: numen.pit.filing_pack, flux.pit.filing.
   */
  createSession(body: PitCreateSessionBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/pit/sessions`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Get a PIT session. `GET /v1/pit/sessions/{id}`
   */
  getSession(id: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/pit/sessions/${encodeURIComponent(String(id))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Cancel a PIT session. `POST /v1/pit/sessions/{id}/cancel`
   *
   * The link stops working. Not once filing has started.
   */
  cancelSession(id: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/pit/sessions/${encodeURIComponent(String(id))}/cancel`, query: options.query, body: undefined, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Send a fresh link. `POST /v1/pit/sessions/{id}/link`
   *
   * The old link stops working. Also brings an expired session back. Not for a filed or cancelled session.
   */
  sessionLink(id: string | number, body: PitSessionLinkBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/pit/sessions/${encodeURIComponent(String(id))}/link`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }
}

/** Countev: items, stock and sales for each merchant. */
export class CountevApi {
  constructor(protected readonly runtime: TaxStreemRuntime) {}

  /**
   * List your merchants. `GET /v1/countev/merchants`
   *
   * Newest first.
   */
  listMerchants(query?: CountevListMerchantsQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Create a merchant. `POST /v1/countev/merchants`
   *
   * A merchant is one business you serve. A merchant made under Countev or Atlas is the same merchant under both. Free.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  createMerchant(body: CountevCreateMerchantBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * Get a merchant. `GET /v1/countev/merchants/{id}`
   */
  getMerchant(id: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Update a merchant. `PATCH /v1/countev/merchants/{id}`
   *
   * Only what you send changes.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  updateMerchant(id: string | number, body: CountevUpdateMerchantBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "PATCH", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * List items. `GET /v1/countev/merchants/{id}/items`
   *
   * Oldest first, a page at a time. Free.
   */
  listItems(id: string | number, query?: CountevListItemsQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/items`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Create an item. `POST /v1/countev/merchants/{id}/items`
   *
   * Create a product, and record the stock already on hand with openingStock. The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  createItem(id: string | number, body: CountevCreateItemBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/items`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * Get an item. `GET /v1/countev/merchants/{id}/items/{itemId}`
   */
  getItem(id: string | number, itemId: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/items/${encodeURIComponent(String(itemId))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Update an item. `PATCH /v1/countev/merchants/{id}/items/{itemId}`
   *
   * The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  updateItem(id: string | number, itemId: string | number, body: CountevUpdateItemBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "PATCH", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/items/${encodeURIComponent(String(itemId))}`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * Record stock on hand. `POST /v1/countev/merchants/{id}/items/{itemId}/opening-stock`
   *
   * For an item with no stock yet: what is on the shelf when you start. After that, use stock receipts and adjustments. The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  openingStock(id: string | number, itemId: string | number, body: CountevOpeningStockBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/items/${encodeURIComponent(String(itemId))}/opening-stock`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * List locations. `GET /v1/countev/merchants/{id}/locations`
   */
  listLocations(id: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/locations`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Add a location. `POST /v1/countev/merchants/{id}/locations`
   *
   * A merchant can have up to 2 locations. Free.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  createLocation(id: string | number, body: CountevCreateLocationBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/locations`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * Update a location. `PATCH /v1/countev/merchants/{id}/locations/{locationId}`
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  updateLocation(id: string | number, locationId: string | number, body: CountevUpdateLocationBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "PATCH", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/locations/${encodeURIComponent(String(locationId))}`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * An inventory report. `GET /v1/countev/merchants/{id}/reports/{report}`
   *
   * stock-card needs itemId. Free.
   */
  report(id: string | number, report: string | number, query?: CountevReportQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/reports/${encodeURIComponent(String(report))}`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * List sales and returns. `GET /v1/countev/merchants/{id}/sales`
   *
   * Newest first. Free.
   */
  listSales(id: string | number, query?: CountevListSalesQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/sales`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Record a sale. `POST /v1/countev/merchants/{id}/sales`
   *
   * A sale at a till or location: takes the stock, records the payment and posts it to the merchant's books. The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  createSale(id: string | number, body: CountevCreateSaleBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/sales`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * Get a sale. `GET /v1/countev/merchants/{id}/sales/{saleId}`
   */
  getSale(id: string | number, saleId: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/sales/${encodeURIComponent(String(saleId))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Take a return. `POST /v1/countev/merchants/{id}/sales/{saleId}/returns`
   *
   * Some or all of a sale comes back. The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  returnSale(id: string | number, saleId: string | number, body: CountevReturnSaleBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/sales/${encodeURIComponent(String(saleId))}/returns`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * Void a sale. `POST /v1/countev/merchants/{id}/sales/{saleId}/void`
   *
   * For a sale made in error: the stock comes back and the books are reversed. The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  voidSale(id: string | number, saleId: string | number, body: CountevVoidSaleBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/sales/${encodeURIComponent(String(saleId))}/void`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * Stock on hand. `GET /v1/countev/merchants/{id}/stock`
   *
   * By item and location. Free.
   */
  stockLevels(id: string | number, query?: CountevStockLevelsQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/stock`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Adjust stock to a count. `POST /v1/countev/merchants/{id}/stock/adjustments`
   *
   * Set what is on the shelf at a location, item by item, with a reason for each difference (breakage, expired, theft, miscount, unrecorded_sale, other). The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  adjustStock(id: string | number, body: CountevAdjustStockBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/stock/adjustments`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * Stock movements. `GET /v1/countev/merchants/{id}/stock/movements`
   *
   * Every change to stock, newest first. Free.
   */
  stockMovements(id: string | number, query?: CountevStockMovementsQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/stock/movements`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Receive stock. `POST /v1/countev/merchants/{id}/stock/receipts`
   *
   * Stock bought from a supplier, received at a location. Updates the average cost and records what is owed to the supplier. The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  receiveStock(id: string | number, body: CountevReceiveStockBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/stock/receipts`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * Move stock between locations. `POST /v1/countev/merchants/{id}/stock/transfers`
   *
   * Stock leaves at once and is in transit until received (or receive it at once with receive: true). The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  transferStock(id: string | number, body: CountevTransferStockBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/stock/transfers`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * Get a transfer. `GET /v1/countev/merchants/{id}/stock/transfers/{transferId}`
   */
  getTransfer(id: string | number, transferId: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/stock/transfers/${encodeURIComponent(String(transferId))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Receive a transfer. `POST /v1/countev/merchants/{id}/stock/transfers/{transferId}/receive`
   *
   * Receiving one already received changes nothing. The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  receiveTransfer(id: string | number, transferId: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/stock/transfers/${encodeURIComponent(String(transferId))}/receive`, query: options.query, body: undefined, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * List tills. `GET /v1/countev/merchants/{id}/tills`
   */
  listTills(id: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/tills`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Add a till. `POST /v1/countev/merchants/{id}/tills`
   *
   * A till is a checkout point at a location. Up to 2 per merchant; names are unique in the merchant. Free.
   */
  createTill(id: string | number, body: CountevCreateTillBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/tills`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Remove a till. `DELETE /v1/countev/merchants/{id}/tills/{tillId}`
   *
   * Sales made at it keep its id.
   */
  removeTill(id: string | number, tillId: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "DELETE", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/tills/${encodeURIComponent(String(tillId))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Rename or move a till. `PATCH /v1/countev/merchants/{id}/tills/{tillId}`
   */
  updateTill(id: string | number, tillId: string | number, body: CountevUpdateTillBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "PATCH", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/tills/${encodeURIComponent(String(tillId))}`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }
}

/** Atlas: double-entry books, reports and financial statements for each merchant. */
export class AtlasApi {
  constructor(protected readonly runtime: TaxStreemRuntime) {}

  /**
   * List your merchants. `GET /v1/atlas/merchants`
   *
   * Newest first.
   */
  listMerchants(query?: AtlasListMerchantsQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/atlas/merchants`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Create a merchant. `POST /v1/atlas/merchants`
   *
   * A merchant is one business you serve. A merchant made under Countev or Atlas is the same merchant under both. Free.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  createMerchant(body: AtlasCreateMerchantBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/atlas/merchants`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * Get a merchant. `GET /v1/atlas/merchants/{id}`
   */
  getMerchant(id: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Update a merchant. `PATCH /v1/atlas/merchants/{id}`
   *
   * Only what you send changes.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  updateMerchant(id: string | number, body: AtlasUpdateMerchantBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "PATCH", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * Chart of accounts. `GET /v1/atlas/merchants/{id}/accounts`
   *
   * Every account and heading, with its balance. Free.
   */
  accounts(id: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}/accounts`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Add an account. `POST /v1/atlas/merchants/{id}/accounts`
   *
   * Under a heading below the top level (for example 6200). It takes the next free code in that heading's block. Free.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  createAccount(id: string | number, body: AtlasCreateAccountBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}/accounts`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * Financial statements. `POST /v1/atlas/merchants/{id}/reports/financial-statements`
   *
   * The full set for the period: financial position, profit or loss, changes in equity, cash flows and notes, with the tax computation. Charged atlas.financial_statements when it is produced.
   *
   * Priced as: atlas.financial_statements.
   */
  financialStatements(id: string | number, body: AtlasFinancialStatementsBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}/reports/financial-statements`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Management accounts. `POST /v1/atlas/merchants/{id}/reports/management`
   *
   * Income and costs for the period, month by month. Charged atlas.management_report when it is produced.
   *
   * Priced as: atlas.management_report.
   */
  managementReport(id: string | number, body: AtlasManagementReportBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}/reports/management`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * A ledger report. `GET /v1/atlas/merchants/{id}/reports/{report}`
   *
   * Free. account narrows general-ledger and account-ledger to one account.
   */
  report(id: string | number, report: string | number, query?: AtlasReportQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}/reports/${encodeURIComponent(String(report))}`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Post a transaction. `POST /v1/atlas/merchants/{id}/transactions`
   *
   * A balanced double-entry journal in the merchant's ledger. Charged atlas.transaction once it is posted; a repeat with the same Idempotency-Key is not charged again.
   *
   * Priced as: atlas.transaction.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  postTransaction(id: string | number, body: AtlasPostTransactionBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}/transactions`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * Get a transaction. `GET /v1/atlas/merchants/{id}/transactions/{ref}`
   */
  getTransaction(id: string | number, ref: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}/transactions/${encodeURIComponent(String(ref))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Reverse a transaction. `POST /v1/atlas/merchants/{id}/transactions/{ref}/reverse`
   *
   * Posts the opposite entry. Only transactions you posted can be reversed here; sales and stock are reversed where they were made. Free.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  reverseTransaction(id: string | number, ref: string | number, body: AtlasReverseTransactionBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}/transactions/${encodeURIComponent(String(ref))}/reverse`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }
}

/** Connect with TaxStreem: act for businesses that connected your app. */
export class ConnectApi {
  constructor(protected readonly runtime: TaxStreemRuntime) {}

  /**
   * List your connections. `GET /v1/connect/connections`
   *
   * The businesses connected to your apps, the active ones unless all=true. Free.
   */
  listConnections(query?: ConnectListConnectionsQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Disconnect. `DELETE /v1/connect/connections/{id}`
   *
   * Ends the connection from your side. The owner can also end it in TaxStreem, under Settings, Connected apps. Free.
   */
  disconnect(id: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "DELETE", path: `/v1/connect/connections/${encodeURIComponent(String(id))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: false, options });
  }

  /**
   * Get a connection. `GET /v1/connect/connections/{id}`
   *
   * Free.
   */
  getConnection(id: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections/${encodeURIComponent(String(id))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * List bills. `GET /v1/connect/connections/{id}/bills`
   *
   * Newest first. Needs books.read. Free.
   */
  listBills(id: string | number, query?: ConnectListBillsQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/bills`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Enter a bill. `POST /v1/connect/connections/{id}/bills`
   *
   * A supplier's bill in the business's books. Needs records.write. Charged atlas.transaction once; a repeat with the same Idempotency-Key is not charged again.
   *
   * Priced as: atlas.transaction.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  createBill(id: string | number, body: ConnectCreateBillBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/bills`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * Get a bill. `GET /v1/connect/connections/{id}/bills/{billId}`
   *
   * Needs books.read. Free.
   */
  getBill(id: string | number, billId: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/bills/${encodeURIComponent(String(billId))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Pay a bill. `POST /v1/connect/connections/{id}/bills/{billId}/payments`
   *
   * From the business's wallet (the default) or a record of a bank payment. Needs money.move. When the business approves payments, the payment waits for that approval.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  payBill(id: string | number, billId: string | number, body: ConnectPayBillBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/bills/${encodeURIComponent(String(billId))}/payments`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * The business. `GET /v1/connect/connections/{id}/business`
   *
   * Its name, Tax ID, contacts and VAT settings. Any permission. Free.
   */
  business(id: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/business`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Financial statements. `POST /v1/connect/connections/{id}/financial-statements`
   *
   * The full set for the period: financial position, profit or loss, changes in equity, cash flows and notes, with the tax computation. Needs books.read. Charged atlas.financial_statements.
   *
   * Priced as: atlas.financial_statements.
   */
  financialStatements(id: string | number, body: ConnectFinancialStatementsBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/financial-statements`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }

  /**
   * List invoices. `GET /v1/connect/connections/{id}/invoices`
   *
   * Newest first. Needs books.read. Free.
   */
  listInvoices(id: string | number, query?: ConnectListInvoicesQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/invoices`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Raise an invoice. `POST /v1/connect/connections/{id}/invoices`
   *
   * Issued in the business's books, with VAT worked out line by line. Needs records.write. Charged atlas.transaction once; a repeat with the same Idempotency-Key is not charged again.
   *
   * Priced as: atlas.transaction.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  createInvoice(id: string | number, body: ConnectCreateInvoiceBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/invoices`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * Get an invoice. `GET /v1/connect/connections/{id}/invoices/{invoiceId}`
   *
   * Needs books.read. Free.
   */
  getInvoice(id: string | number, invoiceId: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/invoices/${encodeURIComponent(String(invoiceId))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Send a payout. `POST /v1/connect/connections/{id}/payouts`
   *
   * Money out of the business's wallet: a withdrawal to its own bank account, an expense paid to someone, or a refund to a customer. Needs money.move. When the business approves payments, it waits for that approval.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  createPayout(id: string | number, body: ConnectCreatePayoutBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/payouts`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * Get a payout. `GET /v1/connect/connections/{id}/payouts/{payoutId}`
   *
   * Needs money.move. Free.
   */
  getPayout(id: string | number, payoutId: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/payouts/${encodeURIComponent(String(payoutId))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * A ledger report. `GET /v1/connect/connections/{id}/reports/{report}`
   *
   * Needs books.read. The ledger reports are free; management (the management accounts, month by month) is charged atlas.management_report.
   *
   * Priced as: atlas.management_report.
   */
  report(id: string | number, report: string | number, query?: ConnectReportQuery, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/reports/${encodeURIComponent(String(report))}`, query: { ...query, ...options.query }, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Ask to file a VAT or WHT return. `POST /v1/connect/connections/{id}/returns`
   *
   * The return for a month waits in the owner's approvals in TaxStreem. Once the owner approves it, Flux files it on the NRS portal. Needs tax.file. flux.return is held from your wallet now, taken once the return is filed, and released if it is refused or fails. Read the return to see where it stands.
   *
   * Priced as: flux.return.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  requestReturn(id: string | number, body: ConnectRequestReturnBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/returns`, query: options.query, body: body, idempotency: "optional", retrySafe: true, options });
  }

  /**
   * Where a return stands. `GET /v1/connect/connections/{id}/returns/{returnId}`
   *
   * waiting_for_approval, refused, cancelled, filing, filed or failed. The read that first sees it filed takes the held price, and shows charged.
   *
   * Priced as: flux.return.
   */
  getReturn(id: string | number, returnId: string | number, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/returns/${encodeURIComponent(String(returnId))}`, query: options.query, body: undefined, idempotency: "none", retrySafe: true, options });
  }

  /**
   * Exchange the code for a connection. `POST /v1/connect/token`
   *
   * When the owner approves your app, TaxStreem sends them back to your redirect address with ?code=…&state=…. Send that code here, with the same redirectUri, within 10 minutes. A code works once. Check state against the one you sent before you use the code. Free.
   */
  token(body: ConnectTokenBody, options: RequestOptions = {}): Promise<TaxStreemResponse> {
    return this.runtime.call({ method: "POST", path: `/v1/connect/token`, query: options.query, body: body, idempotency: "none", retrySafe: false, options });
  }
}

/** Every endpoint, for tools and tests: product, method name, HTTP method and path. */
export const OPERATIONS = [
  {
    "operationId": "fluxCitSingle",
    "product": "flux",
    "method": "citSingle",
    "httpMethod": "POST",
    "path": "/v1/flux/cit-filing/single"
  },
  {
    "operationId": "fluxCompanyAnnualReturns",
    "product": "flux",
    "method": "companyAnnualReturns",
    "httpMethod": "POST",
    "path": "/v1/flux/company-filing/annual-returns"
  },
  {
    "operationId": "fluxCompanyOperation",
    "product": "flux",
    "method": "companyOperation",
    "httpMethod": "POST",
    "path": "/v1/flux/company-filing/operations"
  },
  {
    "operationId": "fluxCompanyPaye",
    "product": "flux",
    "method": "companyPaye",
    "httpMethod": "POST",
    "path": "/v1/flux/company-filing/paye"
  },
  {
    "operationId": "fluxCompanyWht",
    "product": "flux",
    "method": "companyWht",
    "httpMethod": "POST",
    "path": "/v1/flux/company-filing/wht"
  },
  {
    "operationId": "fluxPitBatch",
    "product": "flux",
    "method": "pitBatch",
    "httpMethod": "POST",
    "path": "/v1/flux/pit-filing/batch"
  },
  {
    "operationId": "fluxPitOperation",
    "product": "flux",
    "method": "pitOperation",
    "httpMethod": "POST",
    "path": "/v1/flux/pit-filing/operations"
  },
  {
    "operationId": "fluxPitSingle",
    "product": "flux",
    "method": "pitSingle",
    "httpMethod": "POST",
    "path": "/v1/flux/pit-filing/single"
  },
  {
    "operationId": "fluxTaxProfileRead",
    "product": "flux",
    "method": "taxProfileRead",
    "httpMethod": "POST",
    "path": "/v1/flux/tax-profile"
  },
  {
    "operationId": "fluxTaxProfileGet",
    "product": "flux",
    "method": "taxProfileGet",
    "httpMethod": "GET",
    "path": "/v1/flux/tax-profile/{filerRef}"
  },
  {
    "operationId": "fluxValidateRc",
    "product": "flux",
    "method": "validateRc",
    "httpMethod": "GET",
    "path": "/v1/flux/validate/rc/{rc}"
  },
  {
    "operationId": "fluxValidateTaxId",
    "product": "flux",
    "method": "validateTaxId",
    "httpMethod": "GET",
    "path": "/v1/flux/validate/taxid/{taxId}"
  },
  {
    "operationId": "fluxVatBatch",
    "product": "flux",
    "method": "vatBatch",
    "httpMethod": "POST",
    "path": "/v1/flux/vat-filing/batch"
  },
  {
    "operationId": "fluxVatSingle",
    "product": "flux",
    "method": "vatSingle",
    "httpMethod": "POST",
    "path": "/v1/flux/vat-filing/single"
  },
  {
    "operationId": "fluxWhtBatch",
    "product": "flux",
    "method": "whtBatch",
    "httpMethod": "POST",
    "path": "/v1/flux/wht-filing/batch"
  },
  {
    "operationId": "fluxWhtSingle",
    "product": "flux",
    "method": "whtSingle",
    "httpMethod": "POST",
    "path": "/v1/flux/wht-filing/single"
  },
  {
    "operationId": "numenCitCompute",
    "product": "numen",
    "method": "citCompute",
    "httpMethod": "POST",
    "path": "/v1/numen/cit/compute"
  },
  {
    "operationId": "numenCitComputeBatch",
    "product": "numen",
    "method": "citComputeBatch",
    "httpMethod": "POST",
    "path": "/v1/numen/cit/compute/batch"
  },
  {
    "operationId": "numenCitGet",
    "product": "numen",
    "method": "citGet",
    "httpMethod": "GET",
    "path": "/v1/numen/cit/compute/{computationId}"
  },
  {
    "operationId": "numenPitPack",
    "product": "numen",
    "method": "pitPack",
    "httpMethod": "POST",
    "path": "/v1/numen/pit/filing-pack"
  },
  {
    "operationId": "numenGetPitPack",
    "product": "numen",
    "method": "getPitPack",
    "httpMethod": "GET",
    "path": "/v1/numen/pit/filing-pack/{packId}"
  },
  {
    "operationId": "numenPitCategories",
    "product": "numen",
    "method": "pitCategories",
    "httpMethod": "PATCH",
    "path": "/v1/numen/pit/filing-pack/{packId}/categories"
  },
  {
    "operationId": "numenTreatBatch",
    "product": "numen",
    "method": "treatBatch",
    "httpMethod": "POST",
    "path": "/v1/numen/transaction-tax-treatment/batch"
  },
  {
    "operationId": "numenBatchStatus",
    "product": "numen",
    "method": "batchStatus",
    "httpMethod": "GET",
    "path": "/v1/numen/transaction-tax-treatment/batch/{job_id}/status"
  },
  {
    "operationId": "numenTreatSingle",
    "product": "numen",
    "method": "treatSingle",
    "httpMethod": "POST",
    "path": "/v1/numen/transaction-tax-treatment/single"
  },
  {
    "operationId": "prismAnalyzeBatch",
    "product": "prism",
    "method": "analyzeBatch",
    "httpMethod": "POST",
    "path": "/v1/prism/invoice-analyze/batch"
  },
  {
    "operationId": "prismBatchStatus",
    "product": "prism",
    "method": "batchStatus",
    "httpMethod": "GET",
    "path": "/v1/prism/invoice-analyze/batch/{job_id}/status"
  },
  {
    "operationId": "prismAnalyzeSingle",
    "product": "prism",
    "method": "analyzeSingle",
    "httpMethod": "POST",
    "path": "/v1/prism/invoice-analyze/single"
  },
  {
    "operationId": "prismTreatmentBatch",
    "product": "prism",
    "method": "treatmentBatch",
    "httpMethod": "POST",
    "path": "/v1/prism/invoice-treatment/batch"
  },
  {
    "operationId": "prismTreatmentSingle",
    "product": "prism",
    "method": "treatmentSingle",
    "httpMethod": "POST",
    "path": "/v1/prism/invoice-treatment/single"
  },
  {
    "operationId": "prismTreatmentStatus",
    "product": "prism",
    "method": "treatmentStatus",
    "httpMethod": "GET",
    "path": "/v1/prism/invoice-treatment/{job_id}/status"
  },
  {
    "operationId": "einvoicingEntities",
    "product": "einvoicing",
    "method": "entities",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/entities"
  },
  {
    "operationId": "einvoicingEntity",
    "product": "einvoicing",
    "method": "entity",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/entities/{id}"
  },
  {
    "operationId": "einvoicingSearchInvoices",
    "product": "einvoicing",
    "method": "searchInvoices",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/invoices"
  },
  {
    "operationId": "einvoicingSignInvoice",
    "product": "einvoicing",
    "method": "signInvoice",
    "httpMethod": "POST",
    "path": "/v1/einvoicing/invoices/sign"
  },
  {
    "operationId": "einvoicingValidateInvoice",
    "product": "einvoicing",
    "method": "validateInvoice",
    "httpMethod": "POST",
    "path": "/v1/einvoicing/invoices/validate"
  },
  {
    "operationId": "einvoicingConfirmInvoice",
    "product": "einvoicing",
    "method": "confirmInvoice",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/invoices/{irn}/confirm"
  },
  {
    "operationId": "einvoicingDownloadInvoice",
    "product": "einvoicing",
    "method": "downloadInvoice",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/invoices/{irn}/download"
  },
  {
    "operationId": "einvoicingUpdatePayment",
    "product": "einvoicing",
    "method": "updatePayment",
    "httpMethod": "PATCH",
    "path": "/v1/einvoicing/invoices/{irn}/payment"
  },
  {
    "operationId": "einvoicingPaymentQr",
    "product": "einvoicing",
    "method": "paymentQr",
    "httpMethod": "POST",
    "path": "/v1/einvoicing/invoices/{irn}/payment-qr"
  },
  {
    "operationId": "einvoicingQr",
    "product": "einvoicing",
    "method": "qr",
    "httpMethod": "POST",
    "path": "/v1/einvoicing/invoices/{irn}/qr"
  },
  {
    "operationId": "einvoicingConfirmTransmission",
    "product": "einvoicing",
    "method": "confirmTransmission",
    "httpMethod": "PATCH",
    "path": "/v1/einvoicing/invoices/{irn}/transmit"
  },
  {
    "operationId": "einvoicingTransmit",
    "product": "einvoicing",
    "method": "transmit",
    "httpMethod": "POST",
    "path": "/v1/einvoicing/invoices/{irn}/transmit"
  },
  {
    "operationId": "einvoicingMakeIrn",
    "product": "einvoicing",
    "method": "makeIrn",
    "httpMethod": "POST",
    "path": "/v1/einvoicing/irn"
  },
  {
    "operationId": "einvoicingValidateIrn",
    "product": "einvoicing",
    "method": "validateIrn",
    "httpMethod": "POST",
    "path": "/v1/einvoicing/irn/validate"
  },
  {
    "operationId": "einvoicingListMerchants",
    "product": "einvoicing",
    "method": "listMerchants",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/merchants"
  },
  {
    "operationId": "einvoicingCreateMerchant",
    "product": "einvoicing",
    "method": "createMerchant",
    "httpMethod": "POST",
    "path": "/v1/einvoicing/merchants"
  },
  {
    "operationId": "einvoicingRemoveMerchant",
    "product": "einvoicing",
    "method": "removeMerchant",
    "httpMethod": "DELETE",
    "path": "/v1/einvoicing/merchants/{id}"
  },
  {
    "operationId": "einvoicingGetMerchant",
    "product": "einvoicing",
    "method": "getMerchant",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/merchants/{id}"
  },
  {
    "operationId": "einvoicingUpdateMerchant",
    "product": "einvoicing",
    "method": "updateMerchant",
    "httpMethod": "PATCH",
    "path": "/v1/einvoicing/merchants/{id}"
  },
  {
    "operationId": "einvoicingVatPostPayment",
    "product": "einvoicing",
    "method": "vatPostPayment",
    "httpMethod": "POST",
    "path": "/v1/einvoicing/reports/vat-postpayment"
  },
  {
    "operationId": "einvoicingResources",
    "product": "einvoicing",
    "method": "resources",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/resources/{list}"
  },
  {
    "operationId": "einvoicingLookupTin",
    "product": "einvoicing",
    "method": "lookupTin",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/transmit/lookup/tin/{tin}"
  },
  {
    "operationId": "einvoicingLookupIrn",
    "product": "einvoicing",
    "method": "lookupIrn",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/transmit/lookup/{irn}"
  },
  {
    "operationId": "pitListSessions",
    "product": "pit",
    "method": "listSessions",
    "httpMethod": "GET",
    "path": "/v1/pit/sessions"
  },
  {
    "operationId": "pitCreateSession",
    "product": "pit",
    "method": "createSession",
    "httpMethod": "POST",
    "path": "/v1/pit/sessions"
  },
  {
    "operationId": "pitGetSession",
    "product": "pit",
    "method": "getSession",
    "httpMethod": "GET",
    "path": "/v1/pit/sessions/{id}"
  },
  {
    "operationId": "pitCancelSession",
    "product": "pit",
    "method": "cancelSession",
    "httpMethod": "POST",
    "path": "/v1/pit/sessions/{id}/cancel"
  },
  {
    "operationId": "pitSessionLink",
    "product": "pit",
    "method": "sessionLink",
    "httpMethod": "POST",
    "path": "/v1/pit/sessions/{id}/link"
  },
  {
    "operationId": "countevListMerchants",
    "product": "countev",
    "method": "listMerchants",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants"
  },
  {
    "operationId": "countevCreateMerchant",
    "product": "countev",
    "method": "createMerchant",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants"
  },
  {
    "operationId": "countevGetMerchant",
    "product": "countev",
    "method": "getMerchant",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}"
  },
  {
    "operationId": "countevUpdateMerchant",
    "product": "countev",
    "method": "updateMerchant",
    "httpMethod": "PATCH",
    "path": "/v1/countev/merchants/{id}"
  },
  {
    "operationId": "countevListItems",
    "product": "countev",
    "method": "listItems",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/items"
  },
  {
    "operationId": "countevCreateItem",
    "product": "countev",
    "method": "createItem",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/items"
  },
  {
    "operationId": "countevGetItem",
    "product": "countev",
    "method": "getItem",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/items/{itemId}"
  },
  {
    "operationId": "countevUpdateItem",
    "product": "countev",
    "method": "updateItem",
    "httpMethod": "PATCH",
    "path": "/v1/countev/merchants/{id}/items/{itemId}"
  },
  {
    "operationId": "countevOpeningStock",
    "product": "countev",
    "method": "openingStock",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/items/{itemId}/opening-stock"
  },
  {
    "operationId": "countevListLocations",
    "product": "countev",
    "method": "listLocations",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/locations"
  },
  {
    "operationId": "countevCreateLocation",
    "product": "countev",
    "method": "createLocation",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/locations"
  },
  {
    "operationId": "countevUpdateLocation",
    "product": "countev",
    "method": "updateLocation",
    "httpMethod": "PATCH",
    "path": "/v1/countev/merchants/{id}/locations/{locationId}"
  },
  {
    "operationId": "countevReport",
    "product": "countev",
    "method": "report",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/reports/{report}"
  },
  {
    "operationId": "countevListSales",
    "product": "countev",
    "method": "listSales",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/sales"
  },
  {
    "operationId": "countevCreateSale",
    "product": "countev",
    "method": "createSale",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/sales"
  },
  {
    "operationId": "countevGetSale",
    "product": "countev",
    "method": "getSale",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/sales/{saleId}"
  },
  {
    "operationId": "countevReturnSale",
    "product": "countev",
    "method": "returnSale",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/sales/{saleId}/returns"
  },
  {
    "operationId": "countevVoidSale",
    "product": "countev",
    "method": "voidSale",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/sales/{saleId}/void"
  },
  {
    "operationId": "countevStockLevels",
    "product": "countev",
    "method": "stockLevels",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/stock"
  },
  {
    "operationId": "countevAdjustStock",
    "product": "countev",
    "method": "adjustStock",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/stock/adjustments"
  },
  {
    "operationId": "countevStockMovements",
    "product": "countev",
    "method": "stockMovements",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/stock/movements"
  },
  {
    "operationId": "countevReceiveStock",
    "product": "countev",
    "method": "receiveStock",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/stock/receipts"
  },
  {
    "operationId": "countevTransferStock",
    "product": "countev",
    "method": "transferStock",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/stock/transfers"
  },
  {
    "operationId": "countevGetTransfer",
    "product": "countev",
    "method": "getTransfer",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/stock/transfers/{transferId}"
  },
  {
    "operationId": "countevReceiveTransfer",
    "product": "countev",
    "method": "receiveTransfer",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/stock/transfers/{transferId}/receive"
  },
  {
    "operationId": "countevListTills",
    "product": "countev",
    "method": "listTills",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/tills"
  },
  {
    "operationId": "countevCreateTill",
    "product": "countev",
    "method": "createTill",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/tills"
  },
  {
    "operationId": "countevRemoveTill",
    "product": "countev",
    "method": "removeTill",
    "httpMethod": "DELETE",
    "path": "/v1/countev/merchants/{id}/tills/{tillId}"
  },
  {
    "operationId": "countevUpdateTill",
    "product": "countev",
    "method": "updateTill",
    "httpMethod": "PATCH",
    "path": "/v1/countev/merchants/{id}/tills/{tillId}"
  },
  {
    "operationId": "atlasListMerchants",
    "product": "atlas",
    "method": "listMerchants",
    "httpMethod": "GET",
    "path": "/v1/atlas/merchants"
  },
  {
    "operationId": "atlasCreateMerchant",
    "product": "atlas",
    "method": "createMerchant",
    "httpMethod": "POST",
    "path": "/v1/atlas/merchants"
  },
  {
    "operationId": "atlasGetMerchant",
    "product": "atlas",
    "method": "getMerchant",
    "httpMethod": "GET",
    "path": "/v1/atlas/merchants/{id}"
  },
  {
    "operationId": "atlasUpdateMerchant",
    "product": "atlas",
    "method": "updateMerchant",
    "httpMethod": "PATCH",
    "path": "/v1/atlas/merchants/{id}"
  },
  {
    "operationId": "atlasAccounts",
    "product": "atlas",
    "method": "accounts",
    "httpMethod": "GET",
    "path": "/v1/atlas/merchants/{id}/accounts"
  },
  {
    "operationId": "atlasCreateAccount",
    "product": "atlas",
    "method": "createAccount",
    "httpMethod": "POST",
    "path": "/v1/atlas/merchants/{id}/accounts"
  },
  {
    "operationId": "atlasFinancialStatements",
    "product": "atlas",
    "method": "financialStatements",
    "httpMethod": "POST",
    "path": "/v1/atlas/merchants/{id}/reports/financial-statements"
  },
  {
    "operationId": "atlasManagementReport",
    "product": "atlas",
    "method": "managementReport",
    "httpMethod": "POST",
    "path": "/v1/atlas/merchants/{id}/reports/management"
  },
  {
    "operationId": "atlasReport",
    "product": "atlas",
    "method": "report",
    "httpMethod": "GET",
    "path": "/v1/atlas/merchants/{id}/reports/{report}"
  },
  {
    "operationId": "atlasPostTransaction",
    "product": "atlas",
    "method": "postTransaction",
    "httpMethod": "POST",
    "path": "/v1/atlas/merchants/{id}/transactions"
  },
  {
    "operationId": "atlasGetTransaction",
    "product": "atlas",
    "method": "getTransaction",
    "httpMethod": "GET",
    "path": "/v1/atlas/merchants/{id}/transactions/{ref}"
  },
  {
    "operationId": "atlasReverseTransaction",
    "product": "atlas",
    "method": "reverseTransaction",
    "httpMethod": "POST",
    "path": "/v1/atlas/merchants/{id}/transactions/{ref}/reverse"
  },
  {
    "operationId": "connectListConnections",
    "product": "connect",
    "method": "listConnections",
    "httpMethod": "GET",
    "path": "/v1/connect/connections"
  },
  {
    "operationId": "connectDisconnect",
    "product": "connect",
    "method": "disconnect",
    "httpMethod": "DELETE",
    "path": "/v1/connect/connections/{id}"
  },
  {
    "operationId": "connectGetConnection",
    "product": "connect",
    "method": "getConnection",
    "httpMethod": "GET",
    "path": "/v1/connect/connections/{id}"
  },
  {
    "operationId": "connectListBills",
    "product": "connect",
    "method": "listBills",
    "httpMethod": "GET",
    "path": "/v1/connect/connections/{id}/bills"
  },
  {
    "operationId": "connectCreateBill",
    "product": "connect",
    "method": "createBill",
    "httpMethod": "POST",
    "path": "/v1/connect/connections/{id}/bills"
  },
  {
    "operationId": "connectGetBill",
    "product": "connect",
    "method": "getBill",
    "httpMethod": "GET",
    "path": "/v1/connect/connections/{id}/bills/{billId}"
  },
  {
    "operationId": "connectPayBill",
    "product": "connect",
    "method": "payBill",
    "httpMethod": "POST",
    "path": "/v1/connect/connections/{id}/bills/{billId}/payments"
  },
  {
    "operationId": "connectBusiness",
    "product": "connect",
    "method": "business",
    "httpMethod": "GET",
    "path": "/v1/connect/connections/{id}/business"
  },
  {
    "operationId": "connectFinancialStatements",
    "product": "connect",
    "method": "financialStatements",
    "httpMethod": "POST",
    "path": "/v1/connect/connections/{id}/financial-statements"
  },
  {
    "operationId": "connectListInvoices",
    "product": "connect",
    "method": "listInvoices",
    "httpMethod": "GET",
    "path": "/v1/connect/connections/{id}/invoices"
  },
  {
    "operationId": "connectCreateInvoice",
    "product": "connect",
    "method": "createInvoice",
    "httpMethod": "POST",
    "path": "/v1/connect/connections/{id}/invoices"
  },
  {
    "operationId": "connectGetInvoice",
    "product": "connect",
    "method": "getInvoice",
    "httpMethod": "GET",
    "path": "/v1/connect/connections/{id}/invoices/{invoiceId}"
  },
  {
    "operationId": "connectCreatePayout",
    "product": "connect",
    "method": "createPayout",
    "httpMethod": "POST",
    "path": "/v1/connect/connections/{id}/payouts"
  },
  {
    "operationId": "connectGetPayout",
    "product": "connect",
    "method": "getPayout",
    "httpMethod": "GET",
    "path": "/v1/connect/connections/{id}/payouts/{payoutId}"
  },
  {
    "operationId": "connectReport",
    "product": "connect",
    "method": "report",
    "httpMethod": "GET",
    "path": "/v1/connect/connections/{id}/reports/{report}"
  },
  {
    "operationId": "connectRequestReturn",
    "product": "connect",
    "method": "requestReturn",
    "httpMethod": "POST",
    "path": "/v1/connect/connections/{id}/returns"
  },
  {
    "operationId": "connectGetReturn",
    "product": "connect",
    "method": "getReturn",
    "httpMethod": "GET",
    "path": "/v1/connect/connections/{id}/returns/{returnId}"
  },
  {
    "operationId": "connectToken",
    "product": "connect",
    "method": "token",
    "httpMethod": "POST",
    "path": "/v1/connect/token"
  }
] as const;
