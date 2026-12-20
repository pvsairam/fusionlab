// Pure, testable functional rule evaluators for Batch 2 (6 ERP, Procurement, Methodology 3D lessons)

// 1. Journals and Accounting
export type PeriodStatus = 'open' | 'future-enterable' | 'closed';

export interface JournalState {
  debit: number;
  credit: number;
  periodStatus: PeriodStatus;
  approvalGranted: boolean;
  suspenseEnabled: boolean;
}

export interface JournalEvaluation {
  balanced: boolean;
  suspenseAmount: number;
  canSave: boolean;
  canPost: boolean;
  statusTone: 'ok' | 'blocked';
  headline: string;
  explanation: string;
}

export const DEFAULT_JOURNAL_STATE: JournalState = {
  debit: 10000,
  credit: 10000,
  periodStatus: 'open',
  approvalGranted: true,
  suspenseEnabled: false
};

export function evaluateJournalPosting(state: JournalState): JournalEvaluation {
  const diff = state.debit - state.credit;
  const balanced = diff === 0;

  if (state.periodStatus === 'closed') {
    return {
      balanced,
      suspenseAmount: 0,
      canSave: false,
      canPost: false,
      statusTone: 'blocked',
      headline: 'Blocked: accounting period is Closed.',
      explanation:
        'General Ledger rejects journal entry and posting in a Closed period. Open the period or select an Open / Future Enterable period.'
    };
  }

  if (state.periodStatus === 'future-enterable') {
    return {
      balanced,
      suspenseAmount: 0,
      canSave: true,
      canPost: false,
      statusTone: 'blocked',
      headline: 'Saved only: Future Enterable period blocks posting.',
      explanation:
        'You can enter and save journals in a Future Enterable period, but Oracle prevents posting to Trial Balance until the period status changes to Open.'
    };
  }

  if (!state.approvalGranted) {
    return {
      balanced,
      suspenseAmount: 0,
      canSave: true,
      canPost: false,
      statusTone: 'blocked',
      headline: 'Pending BPM journal approval: posting held.',
      explanation:
        'When journal approval is enabled for the ledger and journal source, BPM workflow approval must complete before posting. Editing an approved unposted journal invalidates approval and requires resubmission.'
    };
  }

  if (!balanced && !state.suspenseEnabled) {
    return {
      balanced: false,
      suspenseAmount: 0,
      canSave: true,
      canPost: false,
      statusTone: 'blocked',
      headline: `Posting failed: unbalanced by ${Math.abs(diff).toLocaleString()} (Suspense disabled).`,
      explanation:
        'Debits must equal credits before posting. Because Enable Suspense is turned off on ledger options, General Ledger rejects the unbalanced batch.'
    };
  }

  if (!balanced && state.suspenseEnabled) {
    return {
      balanced: false,
      suspenseAmount: Math.abs(diff),
      canSave: true,
      canPost: true,
      statusTone: 'ok',
      headline: `Posted with automatic Suspense balancing line (${Math.abs(diff).toLocaleString()}).`,
      explanation:
        'Because Suspense Accounting is enabled, General Ledger inserts a balancing line to the configured Suspense Account so the batch posts while flagging the variance for review.'
    };
  }

  return {
    balanced: true,
    suspenseAmount: 0,
    canSave: true,
    canPost: true,
    statusTone: 'ok',
    headline: `Journal posted cleanly to Trial Balance (Dr ${state.debit.toLocaleString()} = Cr ${state.credit.toLocaleString()}).`,
    explanation:
      'Period is Open, BPM approval is complete, and debits equal credits. General Ledger updates account balances immediately.'
  };
}

// 2. Invoice to Pay (Accounts Payable)
export type ApScenario = 'clean-ppr' | 'validation-hold' | 'unaccounted-draft' | 'po-matched';

export interface ApProcessState {
  scenario: ApScenario;
  stageProgress: number; // 0 to 100
}

export interface ApProcessEvaluation {
  validated: boolean;
  accounted: boolean;
  paymentEligible: boolean;
  blockedAtStage: number | null; // 1..4
  headline: string;
  explanation: string;
}

export const DEFAULT_AP_STATE: ApProcessState = {
  scenario: 'clean-ppr',
  stageProgress: 85
};

export function evaluateApProcess(state: ApProcessState): ApProcessEvaluation {
  if (state.scenario === 'validation-hold') {
    return {
      validated: false,
      accounted: false,
      paymentEligible: false,
      blockedAtStage: 2,
      headline: 'Stopped at Invoice Validation: hold blocks payment selection.',
      explanation:
        'Invoice Validation detected an exception (such as a matching variance or missing distribution) and placed a hold. Payment Process Requests skip held invoices until resolved.'
    };
  }
  if (state.scenario === 'unaccounted-draft') {
    return {
      validated: true,
      accounted: false,
      paymentEligible: true,
      blockedAtStage: 3,
      headline: 'Validated (Draft accounting only): not yet transferred to General Ledger.',
      explanation:
        'Running Create Accounting in Draft mode lets AP review subledger journal lines before final posting. Final accounting transfers and posts liability and expense entries to GL.'
    };
  }
  if (state.scenario === 'po-matched') {
    return {
      validated: true,
      accounted: true,
      paymentEligible: true,
      blockedAtStage: null,
      headline: 'PO-matched invoice validated, accounted to GL, and settled via PPR.',
      explanation:
        'Supplier invoice matched cleanly against Purchase Order and Receipt, Create Accounting posted Accrual-to-Liability entries, and the Payment Process Request formatted disbursement via the Payment Process Profile.'
    };
  }
  return {
    validated: true,
    accounted: true,
    paymentEligible: true,
    blockedAtStage: null,
    headline: 'Invoice-to-Pay complete: validated, final accounted, and paid via PPR.',
    explanation:
      'The supplier invoice passed Validation (tax & checks), Create Accounting posted Expense/AP Liability to General Ledger, and the Payment Process Request disbursed funds using the assigned Payment Process Profile.'
  };
}

// 3. Procure to Pay (P2P)
export type P2pMode = 'goods-3way' | 'services-2way' | 'po-unapproved';

export interface P2pState {
  mode: P2pMode;
  stageProgress: number; // 0 to 100
}

export interface P2pEvaluation {
  receivingRequired: boolean;
  poApproved: boolean;
  blockedStage: number | null;
  headline: string;
  explanation: string;
}

export const DEFAULT_P2P_STATE: P2pState = {
  mode: 'goods-3way',
  stageProgress: 85
};

export function evaluateP2pFlow(state: P2pState): P2pEvaluation {
  if (state.mode === 'po-unapproved') {
    return {
      receivingRequired: true,
      poApproved: false,
      blockedStage: 2,
      headline: 'Blocked at Purchase Order approval: supplier commitment not released.',
      explanation:
        'Until the Purchase Order passes Purchasing approval, it cannot be communicated to the supplier, received at the warehouse, or matched in Payables.'
    };
  }
  if (state.mode === 'services-2way') {
    return {
      receivingRequired: false,
      poApproved: true,
      blockedStage: null,
      headline: '2-Way Services P2P: Receiving dock bypassed directly to Payables.',
      explanation:
        'For intangible services with 2-way match approval, the flow moves from Requisition and approved PO straight to Payables Invoice matching and Payment without requiring a physical warehouse receipt.'
    };
  }
  return {
    receivingRequired: true,
    poApproved: true,
    blockedStage: null,
    headline: 'Full 3-Way Goods P2P: Requisition -> PO -> Receiving -> Invoice -> Payment.',
    explanation:
      'Physical goods flow across Procurement, Supply Chain Receiving (Receive Expected Shipments), Payables 3-way invoice matching, and Payments settlement.'
  };
}

// 4. Bank Reconciliation (Cash Management)
export type ReconMatchType = 'one-to-one' | 'one-to-many' | 'many-to-one' | 'unmatched-fee';

export interface ReconState {
  matchType: ReconMatchType;
}

export interface ReconEvaluation {
  reconciled: boolean;
  bankLines: number;
  systemTxns: number;
  groupingRequired: string;
  headline: string;
  explanation: string;
}

export const DEFAULT_RECON_STATE: ReconState = {
  matchType: 'one-to-one'
};

export function evaluateBankRecon(state: ReconState): ReconEvaluation {
  if (state.matchType === 'one-to-many') {
    return {
      reconciled: true,
      bankLines: 1,
      systemTxns: 3,
      groupingRequired: 'System transaction grouping attributes required',
      headline: 'One-to-Many match: 1 lump-sum bank line reconciled to 3 system transactions.',
      explanation:
        'Used for consolidated payment batches or lump-sum deposits. Autoreconciliation groups the 3 system transactions using configured system grouping attributes to match the single bank statement line.'
    };
  }
  if (state.matchType === 'many-to-one') {
    return {
      reconciled: true,
      bankLines: 3,
      systemTxns: 1,
      groupingRequired: 'Bank statement line grouping attributes required',
      headline: 'Many-to-One match: 3 bank statement lines reconciled to 1 system transaction.',
      explanation:
        'When a bank splits one settlement into multiple statement lines, bank statement grouping attributes aggregate the 3 lines to match the single Fusion transaction.'
    };
  }
  if (state.matchType === 'unmatched-fee') {
    return {
      reconciled: false,
      bankLines: 1,
      systemTxns: 0,
      groupingRequired: 'Exception / Bank statement transaction creation rule',
      headline: 'Unmatched bank fee exception: no matching system transaction found.',
      explanation:
        'Bank charges appear on the bank statement before Fusion knows about them. Route to manual review or configure Bank Statement Transaction Creation Rules to generate an external cash transaction automatically.'
    };
  }
  return {
    reconciled: true,
    bankLines: 1,
    systemTxns: 1,
    groupingRequired: 'No grouping needed (sequence first in rule set)',
    headline: 'One-to-One match: 1 bank statement line matched to 1 system payment.',
    explanation:
      'Oracle recommends sequencing One-to-One rules ahead of broader rules in the Reconciliation Rule Set to maximize precise automatic matches by reference, date, and amount.'
  };
}

// 5. Fit-Gap Analysis
export type FitGapCase = 'standard-fit' | 'conditional-fit' | 'process-change' | 'premature-custom';

export interface FitGapState {
  caseId: FitGapCase;
}

export interface FitGapEvaluation {
  classification: string;
  upgradeRisk: 'Low' | 'Moderate' | 'High';
  recommendedPath: boolean;
  headline: string;
  explanation: string;
}

export const DEFAULT_FIT_GAP_STATE: FitGapState = {
  caseId: 'standard-fit'
};

export function evaluateFitGap(state: FitGapState): FitGapEvaluation {
  if (state.caseId === 'conditional-fit') {
    return {
      classification: 'Conditional Fit',
      upgradeRisk: 'Low',
      recommendedPath: true,
      headline: 'Conditional Fit: satisfied via supported configuration or Redwood extension.',
      explanation:
        'Demonstrate standard Fusion behavior first, confirm small configuration or supported Visual Builder Studio / OTBI adjustments, and document assumptions before UAT sign-off.'
    };
  }
  if (state.caseId === 'process-change') {
    return {
      classification: 'Process Adoption',
      upgradeRisk: 'Low',
      recommendedPath: true,
      headline: 'Process Change: adopt standard Fusion workflow instead of mimicking legacy screen.',
      explanation:
        'When a legacy requirement reflects old habits rather than statutory need, adopting the standard Fusion flow eliminates maintenance cost and keeps quarterly upgrades clean.'
    };
  }
  if (state.caseId === 'premature-custom') {
    return {
      classification: 'Anti-pattern: Premature Customization',
      upgradeRisk: 'High',
      recommendedPath: false,
      headline: 'Warning: skipping standard demo creates avoidable upgrade and maintenance exposure.',
      explanation:
        'Never assume a gap without demonstrating standard Fusion functionality in a nonproduction pod first. Unnecessary custom extensions increase quarterly regression risk.'
    };
  }
  return {
    classification: 'Standard Fit',
    upgradeRisk: 'Low',
    recommendedPath: true,
    headline: 'Standard Fit: delivered out-of-the-box with zero custom code.',
    explanation:
      'The client outcome is met directly using standard Oracle Fusion configuration and documented with test-pod demonstration evidence.'
  };
}

// 6. Change Impact and Risk
export type ChangeScope = 'low-lookup' | 'medium-tolerance' | 'high-coa-ledger';

export interface ChangeRiskState {
  scope: ChangeScope;
  nonprodTested: boolean;
}

export interface ChangeRiskEvaluation {
  riskLevel: 'Low' | 'Medium' | 'High';
  affectedNodes: string[];
  readyForProd: boolean;
  headline: string;
  explanation: string;
}

export const DEFAULT_CHANGE_RISK_STATE: ChangeRiskState = {
  scope: 'medium-tolerance',
  nonprodTested: true
};

export function evaluateChangeRisk(state: ChangeRiskState): ChangeRiskEvaluation {
  if (!state.nonprodTested) {
    return {
      riskLevel: 'High',
      affectedNodes: ['Transactions', 'Security', 'Reports', 'Integrations'],
      readyForProd: false,
      headline: 'Production gate blocked: nonproduction regression testing not completed.',
      explanation:
        'No configuration change should move to production without capturing a baseline, running regression scenarios in a nonproduction clone, confirming rollback feasibility, and obtaining business sign-off.'
    };
  }
  if (state.scope === 'low-lookup') {
    return {
      riskLevel: 'Low',
      affectedNodes: ['Transactions'],
      readyForProd: true,
      headline: 'Low impact: adding a new Lookup code affects targeted dropdowns only.',
      explanation:
        'Additive lookup values are typically reversible by end-dating. Verify LOV visibility and any integration mappings that filter by lookup code.'
    };
  }
  if (state.scope === 'high-coa-ledger') {
    return {
      riskLevel: 'High',
      affectedNodes: ['Transactions', 'Security', 'Reports', 'Integrations'],
      readyForProd: false,
      headline: 'High structural risk: fundamental COA / Ledger changes are not safely reversible.',
      explanation:
        'Altering deployed Chart of Accounts segments, calendars, or primary ledger attributes after transactions exist is unsupported and disrupts subledgers, security, OTBI/Essbase, and integrations.'
    };
  }
  return {
    riskLevel: 'Medium',
    affectedNodes: ['Transactions', 'Reports'],
    readyForProd: true,
    headline: 'Medium impact: Payables Invoice Tolerance change verified in nonproduction.',
    explanation:
      'Affects invoice validation holds, payment run volume, and matching hold reports. Reversible by restoring prior tolerance percentages and re-validating open invoices.'
  };
}
