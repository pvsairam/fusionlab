// Pure, testable functional rule evaluators for the 5 Enterprise Structures 3D lessons

// 1. Legal Entities
export type LegalEntityScenario = 'india-shared' | 'uk-separate' | 'invalid-mixed' | 'hcm-roles';

export interface LegalEntityState {
  scenario: LegalEntityScenario;
}

export interface LegalEntityEvaluation {
  valid: boolean;
  activeEntities: string[];
  indiaLedgerEntities: string[];
  ukLedgerEntities: string[];
  showHcmBadges: boolean;
  headline: string;
  explanation: string;
}

export const DEFAULT_LEGAL_ENTITY_STATE: LegalEntityState = {
  scenario: 'india-shared'
};

export function evaluateLegalEntityDesign(state: LegalEntityState): LegalEntityEvaluation {
  if (state.scenario === 'india-shared') {
    return {
      valid: true,
      activeEntities: ['01', '02'],
      indiaLedgerEntities: ['01', '02'],
      ukLedgerEntities: ['03'],
      showHcmBadges: false,
      headline: 'Two Indian legal entities sharing India Primary Ledger (INR).',
      explanation:
        'Cedar India Ltd (BSV 01) and Cedar Exports Ltd (BSV 02) share the same currency (INR), fiscal calendar, chart of accounts, and Ind AS standard, so both can be assigned to India Primary Ledger while balancing independently by balancing segment.'
    };
  }
  if (state.scenario === 'uk-separate') {
    return {
      valid: true,
      activeEntities: ['03'],
      indiaLedgerEntities: ['01', '02'],
      ukLedgerEntities: ['03'],
      showHcmBadges: false,
      headline: 'Cedar UK Ltd assigned to its own UK Primary Ledger (GBP).',
      explanation:
        'Because Cedar UK Ltd files statutory accounts in GBP under UK accounting rules, it requires a separate UK Primary Ledger rather than sharing the INR India Primary Ledger.'
    };
  }
  if (state.scenario === 'invalid-mixed') {
    return {
      valid: false,
      activeEntities: ['01', '02', '03'],
      indiaLedgerEntities: ['01', '02', '03'],
      ukLedgerEntities: [],
      showHcmBadges: false,
      headline: 'Design conflict: GBP statutory entity forced into an INR primary ledger.',
      explanation:
        'Assigning Cedar UK Ltd directly to the INR India Primary Ledger prevents native GBP primary statutory accounting. Create a separate GBP primary ledger for UK statutory compliance.'
    };
  }
  return {
    valid: true,
    activeEntities: ['01', '02', '03'],
    indiaLedgerEntities: ['01', '02'],
    ukLedgerEntities: ['03'],
    showHcmBadges: true,
    headline: 'HCM designations active: Legal Employer and Payroll Statutory Unit (PSU).',
    explanation:
      'In HCM, a legal entity can be designated as a Legal Employer (employing workers) and a Payroll Statutory Unit (statutory payroll reporting). Multiple legal employers can roll up to one PSU, and each legal employer belongs to only one PSU.'
  };
}

// 2. Business Units
export type BuServiceMode = 'self-service' | 'shared-payments' | 'missing-ledger';

export interface BusinessUnitState {
  apInvoicing: boolean;
  apPayment: boolean;
  procurement: boolean;
  billing: boolean;
  serviceMode: BuServiceMode;
}

export interface BusinessUnitEvaluation {
  valid: boolean;
  activeFunctions: string[];
  sharedPaymentActive: boolean;
  headline: string;
  explanation: string;
}

export const DEFAULT_BU_STATE: BusinessUnitState = {
  apInvoicing: true,
  apPayment: true,
  procurement: true,
  billing: false,
  serviceMode: 'self-service'
};

export function evaluateBusinessUnitDesign(state: BusinessUnitState): BusinessUnitEvaluation {
  const activeFunctions: string[] = [];
  if (state.apInvoicing) activeFunctions.push('Payables Invoicing');
  if (state.apPayment) activeFunctions.push('Payables Payment');
  if (state.procurement) activeFunctions.push('Procurement');
  if (state.billing) activeFunctions.push('Billing and Revenue');

  if (state.serviceMode === 'missing-ledger') {
    return {
      valid: false,
      activeFunctions,
      sharedPaymentActive: false,
      headline: 'Configuration blocked: financial business functions require a Primary Ledger and Default Legal Entity.',
      explanation:
        'In Assign Business Unit Business Function, enabling financial functions such as Payables Invoicing or Billing requires assigning a Primary Ledger and Default Legal Entity in the Financial Reporting section.'
    };
  }

  if (state.serviceMode === 'shared-payments') {
    return {
      valid: true,
      activeFunctions,
      sharedPaymentActive: true,
      headline: 'Shared services active: Corporate BU processes payments for Operations BU invoices.',
      explanation:
        'Operations BU enters and validates supplier invoices locally, while a Service Provider relationship lets Corporate BU centralize disbursements from shared bank accounts.'
    };
  }

  if (activeFunctions.length === 0) {
    return {
      valid: false,
      activeFunctions,
      sharedPaymentActive: false,
      headline: 'No business functions enabled on Operations BU.',
      explanation:
        'A business unit cannot process transactions until at least one business function is enabled in Assign Business Unit Business Function.'
    };
  }

  return {
    valid: true,
    activeFunctions,
    sharedPaymentActive: false,
    headline: `Operations BU active (${activeFunctions.length} enabled ${activeFunctions.length === 1 ? 'function' : 'functions'}).`,
    explanation: `Operations BU processes ${activeFunctions.join(', ')} independently and posts to India Primary Ledger under default legal entity Cedar India Ltd.`
  };
}

// 3. Primary and Secondary Ledgers
export type ConversionLevel = 'adjustment-only' | 'balance' | 'journal' | 'subledger';

export interface LedgerState {
  conversionLevel: ConversionLevel;
  reportingCurrency: boolean;
  flowProgress: number; // 0 to 100
}

export interface LedgerEvaluation {
  levelLabel: string;
  replicatesSubledger: boolean;
  replicatesJournals: boolean;
  replicatesBalances: boolean;
  manualAdjustmentsOnly: boolean;
  resourceProfile: 'Lowest' | 'Low-Moderate' | 'Moderate-High' | 'Highest';
  headline: string;
  explanation: string;
}

export const DEFAULT_LEDGER_STATE: LedgerState = {
  conversionLevel: 'journal',
  reportingCurrency: true,
  flowProgress: 75
};

export function evaluateLedgerConversion(state: LedgerState): LedgerEvaluation {
  const rcNote = state.reportingCurrency
    ? ' USD Reporting Currency is also active for currency presentation.'
    : '';

  if (state.conversionLevel === 'adjustment-only') {
    return {
      levelLabel: 'Adjustment Only',
      replicatesSubledger: false,
      replicatesJournals: false,
      replicatesBalances: false,
      manualAdjustmentsOnly: true,
      resourceProfile: 'Lowest',
      headline: 'Adjustment Only Secondary Ledger: manual or automated adjustment journals only.',
      explanation: `Routine transactions stay in India Primary Ledger; only adjustment journals needed for IFRS differences are entered in the Secondary Ledger (lowest storage and processing overhead).${rcNote}`
    };
  }
  if (state.conversionLevel === 'balance') {
    return {
      levelLabel: 'Balance Level',
      replicatesSubledger: false,
      replicatesJournals: false,
      replicatesBalances: true,
      manualAdjustmentsOnly: false,
      resourceProfile: 'Low-Moderate',
      headline: 'Balance Level Secondary Ledger: periodic GL account balances transferred.',
      explanation: `Summary General Ledger balances transfer periodically from India Primary Ledger to Group IFRS Secondary Ledger without duplicating journal lines or subledger detail.${rcNote}`
    };
  }
  if (state.conversionLevel === 'journal') {
    return {
      levelLabel: 'Journal Level',
      replicatesSubledger: false,
      replicatesJournals: true,
      replicatesBalances: true,
      manualAdjustmentsOnly: false,
      resourceProfile: 'Moderate-High',
      headline: 'Journal Level Secondary Ledger: GL journals and balances replicated.',
      explanation: `Each posted General Ledger journal in India Primary Ledger is automatically replicated to the Group IFRS Secondary Ledger using chart of accounts mapping and conversion rules.${rcNote}`
    };
  }
  return {
    levelLabel: 'Subledger Level',
    replicatesSubledger: true,
    replicatesJournals: true,
    replicatesBalances: true,
    manualAdjustmentsOnly: false,
    resourceProfile: 'Highest',
    headline: 'Subledger Level Secondary Ledger: full subledger, GL journals, and balances replicated.',
    explanation: `Subledger Accounting generates separate accounting entries directly from Payables, Receivables, and Assets into both ledgers. Complete audit trail, highest storage and processing cost.${rcNote}`
  };
}

// 4. Reference Data Sets
export type RefBuContext = 'ops-bu' | 'corp-bu';
export type RefObjectKind = 'payment-terms' | 'locations' | 'ar-types';
export type CustomTermPlacement = 'ops-set' | 'common-set';

export interface ReferenceSetState {
  activeBu: RefBuContext;
  objectKind: RefObjectKind;
  plantTermPlacement: CustomTermPlacement;
}

export interface ReferenceSetEvaluation {
  activeBuName: string;
  activeSetCode: string;
  visibleRecords: Array<{ name: string; setCode: string }>;
  hiddenRecords: Array<{ name: string; setCode: string }>;
  headline: string;
  explanation: string;
}

export const DEFAULT_REF_SET_STATE: ReferenceSetState = {
  activeBu: 'ops-bu',
  objectKind: 'payment-terms',
  plantTermPlacement: 'ops-set'
};

export function evaluateReferenceSetVisibility(state: ReferenceSetState): ReferenceSetEvaluation {
  const activeBuName = state.activeBu === 'ops-bu' ? 'Operations BU' : 'Corporate BU';
  const activeSetCode = state.activeBu === 'ops-bu' ? 'OPS_SET' : 'CORP_SET';

  const catalog: Record<
    RefObjectKind,
    Array<{ name: string; setCode: 'COMMON' | 'OPS_SET' | 'CORP_SET' }>
  > = {
    'payment-terms': [
      { name: 'Immediate', setCode: 'COMMON' },
      { name: 'Net 30', setCode: 'COMMON' },
      {
        name: 'Net 45 (Plant Suppliers)',
        setCode: state.plantTermPlacement === 'common-set' ? 'COMMON' : 'OPS_SET'
      },
      { name: 'Net 60 (Corporate Retainer)', setCode: 'CORP_SET' }
    ],
    locations: [
      { name: 'Global Registered Office', setCode: 'COMMON' },
      {
        name: 'Bengaluru Factory Gate',
        setCode: state.plantTermPlacement === 'common-set' ? 'COMMON' : 'OPS_SET'
      },
      { name: 'Bengaluru Corporate HQ', setCode: 'CORP_SET' }
    ],
    'ar-types': [
      { name: 'Standard Invoice', setCode: 'COMMON' },
      {
        name: 'Factory Scrap Sale',
        setCode: state.plantTermPlacement === 'common-set' ? 'COMMON' : 'OPS_SET'
      },
      { name: 'Intercompany Advisory', setCode: 'CORP_SET' }
    ]
  };

  const allItems = catalog[state.objectKind];
  const visibleRecords = allItems.filter(
    r => r.setCode === 'COMMON' || r.setCode === activeSetCode
  );
  const hiddenRecords = allItems.filter(
    r => r.setCode !== 'COMMON' && r.setCode !== activeSetCode
  );

  return {
    activeBuName,
    activeSetCode,
    visibleRecords,
    hiddenRecords,
    headline: `${activeBuName} sees ${visibleRecords.length} records (COMMON + ${activeSetCode}).`,
    explanation: `${activeBuName} inherits every record in the global COMMON set plus records in its assigned ${activeSetCode}, while ${hiddenRecords.length ? hiddenRecords.map(h => `${h.name} (${h.setCode})`).join(', ') : 'no records'} remain hidden from this business unit.`
  };
}

// 5. Balancing Segment Assignments & Intercompany
export type BalancingScenario =
  | 'single-entity'
  | 'cross-unbalanced'
  | 'cross-auto-balanced'
  | 'ledger-bsv';

export interface BalancingState {
  scenario: BalancingScenario;
}

export interface BalancingEvaluation {
  bsv01Debit: number;
  bsv01Credit: number;
  bsv02Debit: number;
  bsv02Credit: number;
  bsv99Active: boolean;
  balanced: boolean;
  intercompanyGenerated: boolean;
  headline: string;
  explanation: string;
}

export const DEFAULT_BALANCING_STATE: BalancingState = {
  scenario: 'cross-auto-balanced'
};

export function evaluateBalancingScenario(state: BalancingState): BalancingEvaluation {
  if (state.scenario === 'single-entity') {
    return {
      bsv01Debit: 10000,
      bsv01Credit: 10000,
      bsv02Debit: 0,
      bsv02Credit: 0,
      bsv99Active: false,
      balanced: true,
      intercompanyGenerated: false,
      headline: 'Single legal entity entry balanced within BSV 01 (Cedar India Ltd).',
      explanation:
        'Debits (10,000) equal credits (10,000) inside balancing segment value 01. No intercompany balancing lines are needed.'
    };
  }
  if (state.scenario === 'cross-unbalanced') {
    return {
      bsv01Debit: 10000,
      bsv01Credit: 0,
      bsv02Debit: 0,
      bsv02Credit: 10000,
      bsv99Active: false,
      balanced: false,
      intercompanyGenerated: false,
      headline: 'Out of balance by balancing segment: BSV 01 (Dr 10,000) vs BSV 02 (Cr 10,000).',
      explanation:
        'Even though total journal debits equal total credits, each legal entity must balance individually. Without Intercompany Balancing Rules, posting fails for cross-entity entries.'
    };
  }
  if (state.scenario === 'ledger-bsv') {
    return {
      bsv01Debit: 0,
      bsv01Credit: 0,
      bsv02Debit: 0,
      bsv02Credit: 0,
      bsv99Active: true,
      balanced: true,
      intercompanyGenerated: false,
      headline: 'Ledger-only BSV 99 used for non-legal-entity corporate adjustments.',
      explanation:
        'BSV 99 is not assigned to any legal entity, so it is eligible for Assign Balancing Segment Value to Ledger. Legal entity BSVs (01, 02) must always be assigned first before assigning ledger-level BSVs.'
    };
  }
  return {
    bsv01Debit: 10000,
    bsv01Credit: 10000,
    bsv02Debit: 10000,
    bsv02Credit: 10000,
    bsv99Active: false,
    balanced: true,
    intercompanyGenerated: true,
    headline: 'Intercompany Balancing Rules automatically balanced BSV 01 and BSV 02.',
    explanation:
      'Because BSV 01 (Cedar India) and BSV 02 (Cedar Exports) map to separate legal entities, Oracle automatically inserts Intercompany Payable (Cr 10,000 on 01) and Intercompany Receivable (Dr 10,000 on 02) so both balance sheets remain balanced.'
  };
}
