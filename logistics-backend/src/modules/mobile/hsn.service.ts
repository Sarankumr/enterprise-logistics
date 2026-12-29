export interface HsnProduct {
  id: string;
  sku: string;
  name: string;
  hsnCode: string;
  category: string;
  description: string;
  defaultUnitPriceUsd: number;
  defaultWeightKg: number;
  hazmat: boolean;
  coldChain: boolean;
  restrictedCountries: string[];
  ratesByCountry: Record<
    string,
    {
      taxPct: number;       // GST / VAT / Sales Tax
      cessPct?: number;     // India compensation cess where applicable
      dutyPct: number;      // Import/customs tariff
      requiresPermit?: boolean;
      permitLabel?: string;
    }
  >;
}

export interface CountryFieldRule {
  key: string;
  label: string;
  placeholder: string;
  enabled: boolean;
  required: boolean;
  reason?: string;
  group: 'TAX_ID' | 'CUSTOMS' | 'COMPLIANCE';
}

export interface CountryHsnPolicy {
  countryCode: string;
  countryName: string;
  currency: string;
  currencySymbol: string;
  fxPerUsd: number;
  taxLabel: string;         // GST, Sales Tax, VAT, MwSt
  codeLabel: string;        // HSN, HTS, HS, UK Commodity, CN8
  supportsIntraInterState: boolean;
  eWayBillThresholdLocal: number;
  defaultStates: { code: string; name: string; salesTaxPct?: number }[];
  policyNote: string;
  fieldRules: Omit<CountryFieldRule, 'enabled' | 'required' | 'reason'>[];
}

export const COUNTRY_HSN_POLICIES: CountryHsnPolicy[] = [
  {
    countryCode: 'IN',
    countryName: 'India',
    currency: 'INR',
    currencySymbol: '₹',
    fxPerUsd: 83,
    taxLabel: 'GST',
    codeLabel: 'HSN Code',
    supportsIntraInterState: true,
    eWayBillThresholdLocal: 50000,
    defaultStates: [
      { code: 'TN', name: 'Tamil Nadu' },
      { code: 'MH', name: 'Maharashtra' },
      { code: 'KA', name: 'Karnataka' },
      { code: 'DL', name: 'Delhi NCR' },
      { code: 'GJ', name: 'Gujarat' },
    ],
    policyNote: 'India GST splits CGST+SGST for intra-state and charges IGST for inter-state. E-Way Bill required above ₹50,000.',
    fieldRules: [
      { key: 'gstin', label: 'GSTIN Number', placeholder: '33AADCA5566B1Z2', group: 'TAX_ID' },
      { key: 'eWayBill', label: 'E-Way Bill Number', placeholder: '12-digit EWB #', group: 'COMPLIANCE' },
      { key: 'cessPct', label: 'Compensation Cess %', placeholder: 'Auto from HSN', group: 'TAX_ID' },
      { key: 'iecCode', label: 'IEC Code (Export/Import)', placeholder: '10-digit IEC', group: 'CUSTOMS' },
      { key: 'einTin', label: 'US EIN / Tax ID', placeholder: 'Not used in India', group: 'TAX_ID' },
      { key: 'vatNumber', label: 'EU / UK VAT Number', placeholder: 'Not used in India', group: 'TAX_ID' },
      { key: 'eoriNumber', label: 'EORI Number', placeholder: 'Not used in India', group: 'CUSTOMS' },
      { key: 'trnNumber', label: 'UAE TRN Number', placeholder: 'Not used in India', group: 'TAX_ID' },
      { key: 'abnNumber', label: 'AU ABN Number', placeholder: 'Not used in India', group: 'TAX_ID' },
      { key: 'permitCode', label: 'Special Permit / Hazmat #', placeholder: 'Enter license #', group: 'COMPLIANCE' },
    ],
  },
  {
    countryCode: 'US',
    countryName: 'United States',
    currency: 'USD',
    currencySymbol: '$',
    fxPerUsd: 1,
    taxLabel: 'Sales Tax',
    codeLabel: 'HTS Code',
    supportsIntraInterState: false,
    eWayBillThresholdLocal: 0,
    defaultStates: [
      { code: 'CA', name: 'California', salesTaxPct: 8.25 },
      { code: 'TX', name: 'Texas', salesTaxPct: 6.25 },
      { code: 'NY', name: 'New York', salesTaxPct: 8.875 },
      { code: 'FL', name: 'Florida', salesTaxPct: 6.0 },
    ],
    policyNote: 'US applies HTS customs duty (cross-border) + state Sales Tax. EIN/TIN required; GSTIN & E-Way Bill disabled.',
    fieldRules: [
      { key: 'einTin', label: 'US EIN / Tax ID', placeholder: '84-2291044', group: 'TAX_ID' },
      { key: 'customsBond', label: 'CBP Customs Bond #', placeholder: 'Bond ID', group: 'CUSTOMS' },
      { key: 'gstin', label: 'GSTIN Number', placeholder: 'Not used in US', group: 'TAX_ID' },
      { key: 'eWayBill', label: 'E-Way Bill Number', placeholder: 'Not used in US', group: 'COMPLIANCE' },
      { key: 'cessPct', label: 'Compensation Cess %', placeholder: 'Not used in US', group: 'TAX_ID' },
      { key: 'vatNumber', label: 'EU / UK VAT Number', placeholder: 'Not used in US', group: 'TAX_ID' },
      { key: 'eoriNumber', label: 'EORI Number', placeholder: 'Not used in US', group: 'CUSTOMS' },
      { key: 'trnNumber', label: 'UAE TRN Number', placeholder: 'Not used in US', group: 'TAX_ID' },
      { key: 'abnNumber', label: 'AU ABN Number', placeholder: 'Not used in US', group: 'TAX_ID' },
      { key: 'permitCode', label: 'FDA / DOT Permit #', placeholder: 'Enter permit #', group: 'COMPLIANCE' },
    ],
  },
  {
    countryCode: 'AE',
    countryName: 'United Arab Emirates',
    currency: 'AED',
    currencySymbol: 'AED ',
    fxPerUsd: 3.67,
    taxLabel: 'VAT',
    codeLabel: 'HS Code',
    supportsIntraInterState: false,
    eWayBillThresholdLocal: 0,
    defaultStates: [
      { code: 'DXB', name: 'Dubai' },
      { code: 'AUH', name: 'Abu Dhabi' },
      { code: 'SHJ', name: 'Sharjah' },
    ],
    policyNote: 'UAE applies 5% Federal VAT + standard 5% GCC customs duty on imports. TRN required; GSTIN/EIN/EORI disabled.',
    fieldRules: [
      { key: 'trnNumber', label: 'UAE TRN (Tax Reg #)', placeholder: '100234567890003', group: 'TAX_ID' },
      { key: 'customsDeclaration', label: 'Dubai Trade Dec #', placeholder: 'DEC-DXB-XXXX', group: 'CUSTOMS' },
      { key: 'gstin', label: 'GSTIN Number', placeholder: 'Not used in UAE', group: 'TAX_ID' },
      { key: 'eWayBill', label: 'E-Way Bill Number', placeholder: 'Not used in UAE', group: 'COMPLIANCE' },
      { key: 'cessPct', label: 'Compensation Cess %', placeholder: 'Not used in UAE', group: 'TAX_ID' },
      { key: 'einTin', label: 'US EIN / Tax ID', placeholder: 'Not used in UAE', group: 'TAX_ID' },
      { key: 'vatNumber', label: 'EU / UK VAT Number', placeholder: 'Not used in UAE', group: 'TAX_ID' },
      { key: 'eoriNumber', label: 'EORI Number', placeholder: 'Not used in UAE', group: 'CUSTOMS' },
      { key: 'abnNumber', label: 'AU ABN Number', placeholder: 'Not used in UAE', group: 'TAX_ID' },
      { key: 'permitCode', label: 'MOH / Civil Defense Permit', placeholder: 'Enter permit #', group: 'COMPLIANCE' },
    ],
  },
  {
    countryCode: 'GB',
    countryName: 'United Kingdom',
    currency: 'GBP',
    currencySymbol: '£',
    fxPerUsd: 0.79,
    taxLabel: 'UK VAT',
    codeLabel: 'UK Commodity Code',
    supportsIntraInterState: false,
    eWayBillThresholdLocal: 0,
    defaultStates: [
      { code: 'ENG', name: 'England' },
      { code: 'SCT', name: 'Scotland' },
      { code: 'WLS', name: 'Wales' },
    ],
    policyNote: 'UK requires GB EORI & UK VAT number for commercial freight. 20% standard VAT (0% on books/essential pharma).',
    fieldRules: [
      { key: 'vatNumber', label: 'UK VAT Number', placeholder: 'GB123456789', group: 'TAX_ID' },
      { key: 'eoriNumber', label: 'GB EORI Number', placeholder: 'GB123456789000', group: 'CUSTOMS' },
      { key: 'gstin', label: 'GSTIN Number', placeholder: 'Not used in UK', group: 'TAX_ID' },
      { key: 'eWayBill', label: 'E-Way Bill Number', placeholder: 'Not used in UK', group: 'COMPLIANCE' },
      { key: 'cessPct', label: 'Compensation Cess %', placeholder: 'Not used in UK', group: 'TAX_ID' },
      { key: 'einTin', label: 'US EIN / Tax ID', placeholder: 'Not used in UK', group: 'TAX_ID' },
      { key: 'trnNumber', label: 'UAE TRN Number', placeholder: 'Not used in UK', group: 'TAX_ID' },
      { key: 'abnNumber', label: 'AU ABN Number', placeholder: 'Not used in UK', group: 'TAX_ID' },
      { key: 'permitCode', label: 'UK Import License #', placeholder: 'Enter license #', group: 'COMPLIANCE' },
    ],
  },
  {
    countryCode: 'DE',
    countryName: 'Germany (EU)',
    currency: 'EUR',
    currencySymbol: '€',
    fxPerUsd: 0.92,
    taxLabel: 'MwSt (VAT)',
    codeLabel: 'EU CN8 Code',
    supportsIntraInterState: false,
    eWayBillThresholdLocal: 0,
    defaultStates: [
      { code: 'BE', name: 'Berlin' },
      { code: 'BY', name: 'Bavaria' },
      { code: 'HH', name: 'Hamburg' },
    ],
    policyNote: 'Germany/EU requires EU VAT (DE...) & EORI number. Standard 19% MwSt (reduced 7% on books/food).',
    fieldRules: [
      { key: 'vatNumber', label: 'EU VAT (USt-IdNr)', placeholder: 'DE123456789', group: 'TAX_ID' },
      { key: 'eoriNumber', label: 'EU EORI Number', placeholder: 'DE123456789012345', group: 'CUSTOMS' },
      { key: 'gstin', label: 'GSTIN Number', placeholder: 'Not used in EU', group: 'TAX_ID' },
      { key: 'eWayBill', label: 'E-Way Bill Number', placeholder: 'Not used in EU', group: 'COMPLIANCE' },
      { key: 'cessPct', label: 'Compensation Cess %', placeholder: 'Not used in EU', group: 'TAX_ID' },
      { key: 'einTin', label: 'US EIN / Tax ID', placeholder: 'Not used in EU', group: 'TAX_ID' },
      { key: 'trnNumber', label: 'UAE TRN Number', placeholder: 'Not used in EU', group: 'TAX_ID' },
      { key: 'abnNumber', label: 'AU ABN Number', placeholder: 'Not used in EU', group: 'TAX_ID' },
      { key: 'permitCode', label: 'EU Compliance Cert #', placeholder: 'Enter cert #', group: 'COMPLIANCE' },
    ],
  },
  {
    countryCode: 'SG',
    countryName: 'Singapore',
    currency: 'SGD',
    currencySymbol: 'S$',
    fxPerUsd: 1.34,
    taxLabel: 'SG GST',
    codeLabel: 'AHTN Code',
    supportsIntraInterState: false,
    eWayBillThresholdLocal: 0,
    defaultStates: [{ code: 'SG', name: 'Singapore Central' }],
    policyNote: 'Singapore charges 9% GST with zero import duty on most general cargo. UEN/GST Reg required.',
    fieldRules: [
      { key: 'uenGst', label: 'Singapore UEN / GST #', placeholder: '202012345K', group: 'TAX_ID' },
      { key: 'gstin', label: 'India GSTIN', placeholder: 'Not used in SG', group: 'TAX_ID' },
      { key: 'eWayBill', label: 'E-Way Bill Number', placeholder: 'Not used in SG', group: 'COMPLIANCE' },
      { key: 'cessPct', label: 'Compensation Cess %', placeholder: 'Not used in SG', group: 'TAX_ID' },
      { key: 'einTin', label: 'US EIN / Tax ID', placeholder: 'Not used in SG', group: 'TAX_ID' },
      { key: 'vatNumber', label: 'EU / UK VAT Number', placeholder: 'Not used in SG', group: 'TAX_ID' },
      { key: 'eoriNumber', label: 'EORI Number', placeholder: 'Not used in SG', group: 'CUSTOMS' },
      { key: 'trnNumber', label: 'UAE TRN Number', placeholder: 'Not used in SG', group: 'TAX_ID' },
      { key: 'abnNumber', label: 'AU ABN Number', placeholder: 'Not used in SG', group: 'TAX_ID' },
      { key: 'permitCode', label: 'TradeNet Permit #', placeholder: 'Controlled goods permit', group: 'COMPLIANCE' },
    ],
  },
  {
    countryCode: 'AU',
    countryName: 'Australia',
    currency: 'AUD',
    currencySymbol: 'A$',
    fxPerUsd: 1.52,
    taxLabel: 'AU GST',
    codeLabel: 'AHECC Code',
    supportsIntraInterState: false,
    eWayBillThresholdLocal: 0,
    defaultStates: [
      { code: 'NSW', name: 'New South Wales' },
      { code: 'VIC', name: 'Victoria' },
    ],
    policyNote: 'Australia charges 10% GST + customs duty where applicable. ABN required; other regional IDs disabled.',
    fieldRules: [
      { key: 'abnNumber', label: 'Australian ABN #', placeholder: '51 824 753 556', group: 'TAX_ID' },
      { key: 'gstin', label: 'India GSTIN', placeholder: 'Not used in AU', group: 'TAX_ID' },
      { key: 'eWayBill', label: 'E-Way Bill Number', placeholder: 'Not used in AU', group: 'COMPLIANCE' },
      { key: 'cessPct', label: 'Compensation Cess %', placeholder: 'Not used in AU', group: 'TAX_ID' },
      { key: 'einTin', label: 'US EIN / Tax ID', placeholder: 'Not used in AU', group: 'TAX_ID' },
      { key: 'vatNumber', label: 'EU / UK VAT Number', placeholder: 'Not used in AU', group: 'TAX_ID' },
      { key: 'eoriNumber', label: 'EORI Number', placeholder: 'Not used in AU', group: 'CUSTOMS' },
      { key: 'trnNumber', label: 'UAE TRN Number', placeholder: 'Not used in AU', group: 'TAX_ID' },
      { key: 'permitCode', label: 'Biosecurity / Import Permit', placeholder: 'Enter permit #', group: 'COMPLIANCE' },
    ],
  },
];

export const HSN_PRODUCTS: HsnProduct[] = [
  {
    id: 'prd-li-bat',
    sku: 'SKU-BAT-8507',
    name: 'Lithium-Ion Battery Pack (Industrial)',
    hsnCode: '8507.60.00',
    category: 'Electronics & Energy',
    description: 'Rechargeable Li-Ion storage modules (UN3480 hazmat class 9).',
    defaultUnitPriceUsd: 420,
    defaultWeightKg: 18,
    hazmat: true,
    coldChain: false,
    restrictedCountries: ['IN', 'US', 'AE', 'GB', 'DE', 'SG', 'AU'],
    ratesByCountry: {
      IN: { taxPct: 18, cessPct: 0, dutyPct: 15, requiresPermit: true, permitLabel: 'BIS / DGCA UN3480 Approval' },
      US: { taxPct: 8.25, dutyPct: 3.4, requiresPermit: true, permitLabel: 'DOT PHMSA Hazmat Cert' },
      AE: { taxPct: 5, dutyPct: 5, requiresPermit: true, permitLabel: 'Civil Defense DG Clearance' },
      GB: { taxPct: 20, dutyPct: 2.7, requiresPermit: true, permitLabel: 'CAA Dangerous Goods Declaration' },
      DE: { taxPct: 19, dutyPct: 2.7, requiresPermit: true, permitLabel: 'ADR/UN3480 EU Safety Sheet' },
      SG: { taxPct: 9, dutyPct: 0, requiresPermit: true, permitLabel: 'SCDF Hazmat TradeNet Permit' },
      AU: { taxPct: 10, dutyPct: 5, requiresPermit: true, permitLabel: 'CASA Dangerous Goods Approval' },
    },
  },
  {
    id: 'prd-pharma',
    sku: 'SKU-MED-3004',
    name: 'Biologic Vaccines / Cold-Chain Pharma',
    hsnCode: '3004.90.99',
    category: 'Medical & Pharma',
    description: 'Prescription medicaments requiring 2°C–8°C thermal logistics.',
    defaultUnitPriceUsd: 650,
    defaultWeightKg: 8,
    hazmat: false,
    coldChain: true,
    restrictedCountries: ['IN', 'US', 'AE', 'GB', 'DE', 'SG', 'AU'],
    ratesByCountry: {
      IN: { taxPct: 5, cessPct: 0, dutyPct: 10, requiresPermit: true, permitLabel: 'CDSCO Drug Import License' },
      US: { taxPct: 0, dutyPct: 0, requiresPermit: true, permitLabel: 'FDA Prior Notice & NDA #' },
      AE: { taxPct: 5, dutyPct: 0, requiresPermit: true, permitLabel: 'MOHAP Pharma Clearance' },
      GB: { taxPct: 0, dutyPct: 0, requiresPermit: true, permitLabel: 'MHRA Import Authorization' },
      DE: { taxPct: 7, dutyPct: 0, requiresPermit: true, permitLabel: 'EU GDP Pharma Certificate' },
      SG: { taxPct: 9, dutyPct: 0, requiresPermit: true, permitLabel: 'HSA Health Product License' },
      AU: { taxPct: 0, dutyPct: 0, requiresPermit: true, permitLabel: 'TGA Therapeutic Goods Permit' },
    },
  },
  {
    id: 'prd-auto',
    sku: 'SKU-AUT-8466',
    name: 'Precision CNC & Automotive Components',
    hsnCode: '8466.93.00',
    category: 'Machinery & Auto',
    description: 'Heavy-duty machined steel parts & accessories for industrial rigs.',
    defaultUnitPriceUsd: 380,
    defaultWeightKg: 26,
    hazmat: false,
    coldChain: false,
    restrictedCountries: [],
    ratesByCountry: {
      IN: { taxPct: 28, cessPct: 3, dutyPct: 7.5 },
      US: { taxPct: 8.25, dutyPct: 3.2 },
      AE: { taxPct: 5, dutyPct: 5 },
      GB: { taxPct: 20, dutyPct: 2.5 },
      DE: { taxPct: 19, dutyPct: 3.2 },
      SG: { taxPct: 9, dutyPct: 0 },
      AU: { taxPct: 10, dutyPct: 5 },
    },
  },
  {
    id: 'prd-textile',
    sku: 'SKU-TEX-5208',
    name: 'Woven Cotton Fabrics (Bale)',
    hsnCode: '5208.11.00',
    category: 'Textiles & Apparel',
    description: 'Unbleached plain weave cotton bales for garment manufacturing.',
    defaultUnitPriceUsd: 160,
    defaultWeightKg: 22,
    hazmat: false,
    coldChain: false,
    restrictedCountries: [],
    ratesByCountry: {
      IN: { taxPct: 5, cessPct: 0, dutyPct: 10 },
      US: { taxPct: 6.25, dutyPct: 8.4 },
      AE: { taxPct: 5, dutyPct: 5 },
      GB: { taxPct: 20, dutyPct: 8.0 },
      DE: { taxPct: 19, dutyPct: 8.0 },
      SG: { taxPct: 9, dutyPct: 0 },
      AU: { taxPct: 10, dutyPct: 5 },
    },
  },
  {
    id: 'prd-cosmetics',
    sku: 'SKU-COS-3304',
    name: 'Skincare & Beauty Formulations',
    hsnCode: '3304.99.90',
    category: 'Cosmetics & FMCG',
    description: 'Packaged beauty preparations & personal care retail cartons.',
    defaultUnitPriceUsd: 240,
    defaultWeightKg: 12,
    hazmat: false,
    coldChain: false,
    restrictedCountries: [],
    ratesByCountry: {
      IN: { taxPct: 18, cessPct: 0, dutyPct: 20 },
      US: { taxPct: 8.25, dutyPct: 0 },
      AE: { taxPct: 5, dutyPct: 5 },
      GB: { taxPct: 20, dutyPct: 0 },
      DE: { taxPct: 19, dutyPct: 0 },
      SG: { taxPct: 9, dutyPct: 0 },
      AU: { taxPct: 10, dutyPct: 5 },
    },
  },
  {
    id: 'prd-steel',
    sku: 'SKU-STL-7318',
    name: 'Stainless Fasteners & Bolts (Crate)',
    hsnCode: '7318.15.00',
    category: 'Metals & Hardware',
    description: 'Industrial threaded bolts, nuts, and structural screws.',
    defaultUnitPriceUsd: 195,
    defaultWeightKg: 35,
    hazmat: false,
    coldChain: false,
    restrictedCountries: [],
    ratesByCountry: {
      IN: { taxPct: 18, cessPct: 0, dutyPct: 15 },
      US: { taxPct: 6.25, dutyPct: 4.5 },
      AE: { taxPct: 5, dutyPct: 5 },
      GB: { taxPct: 20, dutyPct: 3.7 },
      DE: { taxPct: 19, dutyPct: 3.7 },
      SG: { taxPct: 9, dutyPct: 0 },
      AU: { taxPct: 10, dutyPct: 5 },
    },
  },
  {
    id: 'prd-books',
    sku: 'SKU-BOK-4901',
    name: 'Printed Technical Manuals & Books',
    hsnCode: '4901.99.00',
    category: 'Education & Print',
    description: 'Bound printed educational books & reference documentation.',
    defaultUnitPriceUsd: 80,
    defaultWeightKg: 10,
    hazmat: false,
    coldChain: false,
    restrictedCountries: [],
    ratesByCountry: {
      IN: { taxPct: 0, cessPct: 0, dutyPct: 0 },
      US: { taxPct: 0, dutyPct: 0 },
      AE: { taxPct: 0, dutyPct: 0 },
      GB: { taxPct: 0, dutyPct: 0 },
      DE: { taxPct: 7, dutyPct: 0 },
      SG: { taxPct: 9, dutyPct: 0 },
      AU: { taxPct: 10, dutyPct: 0 },
    },
  },
  {
    id: 'prd-food',
    sku: 'SKU-FOD-1801',
    name: 'Organic Cocoa Beans (Export Sack)',
    hsnCode: '1801.00.00',
    category: 'Agriculture & Food',
    description: 'Raw or roasted organic cocoa beans in jute export sacks.',
    defaultUnitPriceUsd: 210,
    defaultWeightKg: 25,
    hazmat: false,
    coldChain: false,
    restrictedCountries: ['AU'],
    ratesByCountry: {
      IN: { taxPct: 5, cessPct: 0, dutyPct: 30 },
      US: { taxPct: 0, dutyPct: 0 },
      AE: { taxPct: 5, dutyPct: 0 },
      GB: { taxPct: 0, dutyPct: 0 },
      DE: { taxPct: 7, dutyPct: 0 },
      SG: { taxPct: 9, dutyPct: 0 },
      AU: { taxPct: 0, dutyPct: 0, requiresPermit: true, permitLabel: 'DAFF Biosecurity Import Permit' },
    },
  },
];

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

export class HsnPolicyService {
  public static getCatalog(countryCode?: string, search?: string) {
    const q = (search || '').toLowerCase().trim();
    const c = (countryCode || 'IN').toUpperCase();
    const policy =
      COUNTRY_HSN_POLICIES.find((p) => p.countryCode === c) || COUNTRY_HSN_POLICIES[0];

    const products = HSN_PRODUCTS.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.hsnCode.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
    ).map((p) => ({
      ...p,
      localUnitPrice: round2(p.defaultUnitPriceUsd * policy.fxPerUsd),
      countryRate: p.ratesByCountry[policy.countryCode] || { taxPct: 10, dutyPct: 5 },
    }));

    return {
      countries: COUNTRY_HSN_POLICIES.map((x) => ({
        countryCode: x.countryCode,
        countryName: x.countryName,
        currency: x.currency,
        currencySymbol: x.currencySymbol,
        taxLabel: x.taxLabel,
        codeLabel: x.codeLabel,
        supportsIntraInterState: x.supportsIntraInterState,
        defaultStates: x.defaultStates,
      })),
      activePolicy: policy,
      products,
    };
  }

  public static evaluate(input: {
    countryCode: string;
    stateCode?: string;
    hsnCode?: string;
    productId?: string;
    quantity?: number;
    unitValueLocal?: number;
    isCrossBorder?: boolean;
    isIntraState?: boolean;
  }) {
    const c = (input.countryCode || 'IN').toUpperCase();
    const policy =
      COUNTRY_HSN_POLICIES.find((p) => p.countryCode === c) || COUNTRY_HSN_POLICIES[0];
    const product =
      HSN_PRODUCTS.find((p) => p.id === input.productId || p.hsnCode === input.hsnCode) ||
      HSN_PRODUCTS[0];
    const rate = product.ratesByCountry[policy.countryCode] || { taxPct: 10, dutyPct: 5, cessPct: 0 };

    const qty = Math.max(1, Number(input.quantity) || 1);
    const unitVal =
      Number(input.unitValueLocal) > 0
        ? Number(input.unitValueLocal)
        : round2(product.defaultUnitPriceUsd * policy.fxPerUsd);
    const taxableValue = round2(unitVal * qty);

    const stateObj =
      policy.defaultStates.find((s) => s.code === (input.stateCode || '').toUpperCase()) ||
      policy.defaultStates[0];
    const effectiveTaxPct =
      policy.countryCode === 'US' && stateObj?.salesTaxPct !== undefined
        ? stateObj.salesTaxPct
        : rate.taxPct;

    const isCrossBorder = Boolean(input.isCrossBorder);
    const isIntraState = policy.supportsIntraInterState ? input.isIntraState !== false : false;

    let cgst = 0;
    let sgst = 0;
    let igst = 0;
    let otherTax = 0;
    let cess = 0;
    let customsDuty = 0;

    if (policy.countryCode === 'IN') {
      if (isIntraState && !isCrossBorder) {
        cgst = round2(taxableValue * (effectiveTaxPct / 2 / 100));
        sgst = round2(taxableValue * (effectiveTaxPct / 2 / 100));
      } else {
        igst = round2(taxableValue * (effectiveTaxPct / 100));
      }
      if ((rate.cessPct || 0) > 0) {
        cess = round2(taxableValue * ((rate.cessPct || 0) / 100));
      }
    } else {
      otherTax = round2(taxableValue * (effectiveTaxPct / 100));
    }

    if (isCrossBorder) {
      customsDuty = round2(taxableValue * (rate.dutyPct / 100));
    }

    const totalTax = round2(cgst + sgst + igst + otherTax + cess + customsDuty);
    const grandTotal = round2(taxableValue + totalTax);

    // Build dynamic enabled / disabled / required field rules from Country Policy + HSN Code
    const fieldRules: CountryFieldRule[] = policy.fieldRules.map((f) => {
      let enabled = false;
      let required = false;
      let reason = `Disabled by ${policy.countryName} policy`;

      if (f.key === 'gstin' && policy.countryCode === 'IN') {
        enabled = true;
        required = true;
        reason = 'Mandatory for India GST invoices';
      } else if (f.key === 'eWayBill' && policy.countryCode === 'IN') {
        const needsEwb = taxableValue > policy.eWayBillThresholdLocal && !isCrossBorder;
        enabled = taxableValue > 0 && !isCrossBorder;
        required = needsEwb;
        reason = isCrossBorder
          ? 'Disabled for cross-border exports (Shipping Bill applies)'
          : needsEwb
            ? `Mandatory above ₹${policy.eWayBillThresholdLocal.toLocaleString()}`
            : `Optional below ₹${policy.eWayBillThresholdLocal.toLocaleString()}`;
      } else if (f.key === 'cessPct' && policy.countryCode === 'IN') {
        const hasCess = (rate.cessPct || 0) > 0;
        enabled = hasCess;
        required = hasCess;
        reason = hasCess
          ? `Active: ${rate.cessPct}% Cess applies to HSN ${product.hsnCode}`
          : `Disabled: 0% Cess for HSN ${product.hsnCode}`;
      } else if (f.key === 'iecCode' && policy.countryCode === 'IN') {
        enabled = isCrossBorder;
        required = isCrossBorder;
        reason = isCrossBorder
          ? 'Mandatory for India cross-border export/import'
          : 'Disabled for domestic India shipments';
      } else if (f.key === 'einTin' && policy.countryCode === 'US') {
        enabled = true;
        required = true;
        reason = 'Mandatory US federal tax identifier';
      } else if (f.key === 'customsBond' && policy.countryCode === 'US') {
        enabled = isCrossBorder;
        required = isCrossBorder;
        reason = isCrossBorder
          ? 'Required for CBP cross-border entry'
          : 'Disabled for domestic US freight';
      } else if (f.key === 'trnNumber' && policy.countryCode === 'AE') {
        enabled = true;
        required = true;
        reason = 'Mandatory UAE Federal Tax TRN';
      } else if (f.key === 'customsDeclaration' && policy.countryCode === 'AE') {
        enabled = isCrossBorder;
        required = isCrossBorder;
        reason = isCrossBorder ? 'Required for Dubai Trade customs' : 'Disabled for domestic UAE';
      } else if ((f.key === 'vatNumber' || f.key === 'eoriNumber') && (policy.countryCode === 'GB' || policy.countryCode === 'DE')) {
        enabled = true;
        required = f.key === 'vatNumber' || isCrossBorder;
        reason =
          f.key === 'vatNumber'
            ? `Mandatory ${policy.countryName} VAT ID`
            : isCrossBorder
              ? `Mandatory EORI for ${policy.countryName} customs`
              : `Optional for domestic ${policy.countryName}`;
      } else if (f.key === 'uenGst' && policy.countryCode === 'SG') {
        enabled = true;
        required = true;
        reason = 'Mandatory Singapore UEN / GST ID';
      } else if (f.key === 'abnNumber' && policy.countryCode === 'AU') {
        enabled = true;
        required = true;
        reason = 'Mandatory Australian Business Number';
      } else if (f.key === 'permitCode') {
        enabled = Boolean(rate.requiresPermit);
        required = Boolean(rate.requiresPermit);
        reason = rate.requiresPermit
          ? `Required: ${rate.permitLabel}`
          : `Disabled: HSN ${product.hsnCode} needs no special permit in ${policy.countryCode}`;
      }

      return { ...f, enabled, required, reason };
    });

    return {
      countryCode: policy.countryCode,
      countryName: policy.countryName,
      stateCode: stateObj.code,
      stateName: stateObj.name,
      currency: policy.currency,
      currencySymbol: policy.currencySymbol,
      taxLabel: policy.taxLabel,
      codeLabel: policy.codeLabel,
      supportsIntraInterState: policy.supportsIntraInterState,
      policyNote: policy.policyNote,
      product: {
        id: product.id,
        sku: product.sku,
        name: product.name,
        hsnCode: product.hsnCode,
        category: product.category,
        hazmat: product.hazmat,
        coldChain: product.coldChain,
      },
      compliance: {
        requiresPermit: Boolean(rate.requiresPermit),
        permitLabel: rate.permitLabel || null,
        isRestricted: product.restrictedCountries.includes(policy.countryCode),
      },
      tax: {
        quantity: qty,
        unitValueLocal: unitVal,
        taxableValue,
        effectiveTaxPct,
        cessPct: rate.cessPct || 0,
        dutyPct: isCrossBorder ? rate.dutyPct : 0,
        isIntraState,
        isCrossBorder,
        cgst,
        sgst,
        igst,
        otherTax,
        cess,
        customsDuty,
        totalTax,
        grandTotal,
      },
      fieldRules,
    };
  }
}
