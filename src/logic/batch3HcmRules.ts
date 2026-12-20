// Pure, testable functional rule evaluators for Batch 3 (Final 4 HCM & Payroll 3D lessons)

// 1. Workforce Structures (Position Synchronization vs Job-Based)
export type WorkforceMode = 'position-sync' | 'job-based';
export type WorkerSampleId = 'anika' | 'ravi' | 'maya';

export interface WorkforceStructuresState {
  mode: WorkforceMode;
  worker: WorkerSampleId;
  allowOverride: boolean;
}

export interface WorkforceStructuresEvaluation {
  workerName: string;
  department: string;
  job: string;
  position: string | null;
  grade: string;
  location: string;
  positionSynced: boolean;
  headline: string;
  explanation: string;
}

export const DEFAULT_WORKFORCE_STATE: WorkforceStructuresState = {
  mode: 'position-sync',
  worker: 'anika',
  allowOverride: false
};

const WORKER_SAMPLES: Record<
  WorkerSampleId,
  { name: string; department: string; job: string; position: string; grade: string; location: string }
> = {
  anika: {
    name: 'Anika Sharma',
    department: 'Procurement',
    job: 'Buyer',
    position: 'BUY-01',
    grade: 'G5',
    location: 'Bengaluru Plant'
  },
  ravi: {
    name: 'Ravi Menon',
    department: 'Finance',
    job: 'Accountant',
    position: 'FIN-02',
    grade: 'G6',
    location: 'Bengaluru HQ'
  },
  maya: {
    name: 'Maya Iyer',
    department: 'Human Resources',
    job: 'HR Specialist',
    position: 'HR-01',
    grade: 'G5',
    location: 'Bengaluru HQ'
  }
};

export function evaluateWorkforceStructures(
  state: WorkforceStructuresState
): WorkforceStructuresEvaluation {
  const w = WORKER_SAMPLES[state.worker] ?? WORKER_SAMPLES.anika;

  if (state.mode === 'job-based') {
    return {
      workerName: w.name,
      department: w.department,
      job: w.job,
      position: null,
      grade: w.grade,
      location: w.location,
      positionSynced: false,
      headline: `Job-based model: ${w.name} assigned directly to ${w.job} in ${w.department} (no fixed position seat).`,
      explanation:
        'Without Position Management, HR assigns Department, Job, Grade, and Location directly on the worker assignment. Flexible for fast-changing teams without strict seat-by-seat headcount budgets.'
    };
  }

  const overrideNote = state.allowOverride
    ? ' Assignment-level override is permitted on selected fields.'
    : ' Synchronized fields inherit strictly from the position definition.';

  return {
    workerName: w.name,
    department: w.department,
    job: w.job,
    position: w.position,
    grade: w.grade,
    location: w.location,
    positionSynced: true,
    headline: `Position Synchronization active: ${w.name} inherits attributes from position ${w.position}.`,
    explanation: `Department (${w.department}), Job (${w.job}), Grade (${w.grade}), and Location (${w.location}) flow automatically from Position ${w.position}.${overrideNote}`
  };
}

// 2. Legal Employer, PSU, and TRU
export type LegalEmployerScenario = 'combined-1to1' | 'multi-le-one-psu' | 'multi-tru' | 'invalid-two-psus';

export interface LegalEmployerState {
  scenario: LegalEmployerScenario;
}

export interface LegalEmployerEvaluation {
  valid: boolean;
  psuCount: number;
  leCount: number;
  truCount: number;
  headline: string;
  explanation: string;
}

export const DEFAULT_LE_PSU_STATE: LegalEmployerState = {
  scenario: 'multi-le-one-psu'
};

export function evaluateLegalEmployerPsu(state: LegalEmployerState): LegalEmployerEvaluation {
  if (state.scenario === 'combined-1to1') {
    return {
      valid: true,
      psuCount: 1,
      leCount: 1,
      truCount: 1,
      headline: 'Combined 1:1 design: Cedar India Ltd acts as Legal Employer, PSU, and TRU.',
      explanation:
        'A single legal entity can simultaneously serve as Legal Employer and Payroll Statutory Unit when all payroll statutory reporting occurs at the single company level.'
    };
  }
  if (state.scenario === 'multi-tru') {
    return {
      valid: true,
      psuCount: 1,
      leCount: 2,
      truCount: 2,
      headline: 'Multi-TRU design: Bengaluru TRU and Mumbai TRU file regional tax registrations under one PSU.',
      explanation:
        'Tax Reporting Units associate indirectly with Legal Employers through the PSU. One Legal Employer can use multiple TRUs for regional tax establishments.'
    };
  }
  if (state.scenario === 'invalid-two-psus') {
    return {
      valid: false,
      psuCount: 2,
      leCount: 1,
      truCount: 2,
      headline: 'Blocked by Oracle HCM rule: a Legal Employer can belong to ONLY ONE Payroll Statutory Unit.',
      explanation:
        'Because the PSU is the highest boundary for aggregating a worker’s payroll balances, Oracle does not allow linking one Legal Employer to two different PSUs.'
    };
  }
  return {
    valid: true,
    psuCount: 1,
    leCount: 2,
    truCount: 1,
    headline: 'Grouped design: Cedar India LE and Cedar Exports LE roll up under one Payroll Statutory Unit.',
    explanation:
      'Multiple Legal Employers can share one PSU so statutory payroll balances aggregate cleanly while preserving separate employment contracts per Legal Employer.'
  };
}

// 3. Legislative Data Groups (LDG)
export type LdgScenario = 'india-ldg' | 'uk-ldg' | 'cross-ldg-error';

export interface LdgState {
  scenario: LdgScenario;
}

export interface LdgEvaluation {
  valid: boolean;
  activeCountry: string;
  currency: string;
  costFlexfield: string;
  elements: string[];
  headline: string;
  explanation: string;
}

export const DEFAULT_LDG_STATE: LdgState = {
  scenario: 'india-ldg'
};

export function evaluateLdgScope(state: LdgState): LdgEvaluation {
  if (state.scenario === 'uk-ldg') {
    return {
      valid: true,
      activeCountry: 'United Kingdom',
      currency: 'GBP',
      costFlexfield: 'UK_COST_ALLOCATION',
      elements: ['UK Basic Salary', 'UK PAYE Tax', 'UK National Insurance'],
      headline: 'UK Legislative Data Group active: GBP currency and UK PAYE/NI elements.',
      explanation:
        'UK LDG partitions payroll definitions, elements, payment methods, and Cost Allocation flexfield structure cleanly for UK statutory payroll.'
    };
  }
  if (state.scenario === 'cross-ldg-error') {
    return {
      valid: false,
      activeCountry: 'Cross-Country Conflict',
      currency: 'INR vs GBP',
      costFlexfield: 'Mismatch',
      elements: ['UK PAYE Tax (UK LDG) -> India Worker (India LDG)'],
      headline: 'Blocked: payroll elements cannot cross Legislative Data Group boundaries.',
      explanation:
        'Every element, payroll definition, and payment method belongs to exactly one LDG. You cannot assign a UK LDG element to an employee paid under India LDG.'
    };
  }
  return {
    valid: true,
    activeCountry: 'India',
    currency: 'INR',
    costFlexfield: 'IN_COST_ALLOCATION',
    elements: ['IN Basic Pay', 'IN Provident Fund (PF)', 'IN TDS Withholding'],
    headline: 'India Legislative Data Group active: INR currency and Indian statutory elements.',
    explanation:
      'India LDG scopes elements, payroll definitions, payment methods, and Cost Allocation accounting structure for Cedar India PSU.'
  };
}

// 4. Payroll Flows
export type PayrollFlowScenario = 'clean-cycle' | 'calc-error-retry' | 'rollback-blocked';

export interface PayrollFlowState {
  scenario: PayrollFlowScenario;
  stageProgress: number; // 0 to 100
}

export interface PayrollFlowEvaluation {
  payrollLockedByPrepayments: boolean;
  hasError: boolean;
  canRollbackPayrollDirectly: boolean;
  headline: string;
  explanation: string;
}

export const DEFAULT_PAYROLL_FLOW_STATE: PayrollFlowState = {
  scenario: 'clean-cycle',
  stageProgress: 85
};

export function evaluatePayrollFlow(state: PayrollFlowState): PayrollFlowEvaluation {
  if (state.scenario === 'calc-error-retry') {
    return {
      payrollLockedByPrepayments: false,
      hasError: true,
      canRollbackPayrollDirectly: true,
      headline: 'Calculation error detected before Prepayments: fix input and Retry / Roll Back.',
      explanation:
        'Because Calculate Prepayments has not run yet, Calculate Payroll results are unlocked. Correct the missing element entry or tax card, then run Roll Back Errors or Retry from the flow checklist.'
    };
  }
  if (state.scenario === 'rollback-blocked') {
    return {
      payrollLockedByPrepayments: true,
      hasError: true,
      canRollbackPayrollDirectly: false,
      headline: 'Direct Payroll Roll Back blocked: Calculate Prepayments has locked run results.',
      explanation:
        'Per Oracle Payroll dependency rules, Calculate Prepayments locks payroll run results. You must Roll Back Calculate Prepayments first before rolling back Calculate Payroll.'
    };
  }
  return {
    payrollLockedByPrepayments: true,
    hasError: false,
    canRollbackPayrollDirectly: false,
    headline: 'Payroll cycle complete: Inputs -> Calculate -> Review -> Prepayments -> EFT & Costing.',
    explanation:
      'Submitted via Submit a Flow under India LDG. After Gross-to-Net verification, Calculate Prepayments locks results for EFT payment generation and payroll costing transfer to GL.'
  };
}
