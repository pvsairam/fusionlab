import type { CompleteLessonContent } from '../../types/curriculum';

export const payrollFlowLesson: CompleteLessonContent = {
  kind: 'complete',
  id: 'payroll-flow',
  overline: 'ORACLE FUSION HCM · PAYROLL',
  lead: 'Payroll flows orchestrate end-to-end pay cycles from element inputs through Calculate Payroll, Gross-to-Net review, Calculate Prepayments, EFT payments, and GL costing, enforcing strict lock and rollback dependencies.',
  illustrativeCompany: 'Illustrative company: Cedar Manufacturing Ltd',
  sceneId: 'payroll-flow',
  sceneEyebrow: 'INTERACTIVE PAYROLL FLOW CHECKLIST & LOCK CONVEYOR',
  sceneHeading: 'Trace payroll calculation, prepayments locks, and rollback order.',
  sceneNote:
    'Illustrative payroll cycle flow under India LDG. Demonstrates why Calculate Prepayments locks Calculate Payroll results and must be rolled back first when corrections are needed.',
  businessPurpose: [
    'Running payroll is never a single button click: payroll specialists must gather element entries and time cards, calculate gross-to-net earnings and statutory taxes, audit exceptions, calculate payment splits, generate bank EFT files, produce payslips, and transfer labor costing to General Ledger.',
    'Oracle Fusion Payroll uses Payroll Flows (submitted via Submit a Flow and tracked through Flow Checklists) to execute these tasks in a governed, auditable sequence under a specific Legislative Data Group.',
    'Understanding task locking is essential for payroll operations: once Calculate Prepayments runs, it locks the Calculate Payroll run results so payment amounts cannot silently drift. To correct an error after Prepayments, you MUST roll back Prepayments before rolling back Calculate Payroll.'
  ],
  keyConcepts: [
    {
      term: 'Submit a Flow & Flow Checklist',
      definition:
        'Launched from My Client Groups > Payroll > Submit a Flow by choosing an LDG, flow pattern, descriptive Flow Instance Name, payroll definition, and dates. The Flow Checklist tracks task status and actions.',
      tone: 'bu'
    },
    {
      term: 'Calculate Payroll',
      definition:
        'Core gross-to-net calculation engine evaluating element entries, Fast Formulas, statutory taxes, deductions, and balances for eligible workers.',
      tone: 'ledger'
    },
    {
      term: 'Calculate Prepayments (Result Lock)',
      definition:
        'Distributes net pay across each employee’s personal payment methods (bank accounts / checks) and LOCKS the underlying payroll run results to preserve payment integrity.',
      tone: 'legal'
    },
    {
      term: 'Reverse Dependency Roll Back',
      definition:
        'If corrections are needed before bank payment, processes must be rolled back in strict reverse order (for example, Roll Back Calculate Prepayments first, then Roll Back Calculate Payroll).',
      tone: 'neutral'
    }
  ],
  setupTiming:
    'Configure Legislative Data Groups, Payroll Definitions, Elements, Organization Payment Methods, and Flow Patterns before running Parallel Payroll Testing and Go-Live cutover.',
  setupSteps: [
    {
      phase: '1. Select Scope & Submit',
      taskName: 'Submit a Flow (Calculate Payroll / Payroll Cycle)',
      navigation: 'My Client Groups > Payroll > Submit a Flow',
      detail:
        'Select the target LDG, choose the flow pattern, enter a clear Flow Instance Name (including pay period), set Payroll Definition and dates, and submit.'
    },
    {
      phase: '2. Audit Gross-to-Net',
      taskName: 'Review Flow Checklist & Gross-to-Net Report',
      navigation: 'My Client Groups > Payroll > View Flows',
      detail:
        'Inspect calculation errors, warnings, and variance reports BEFORE launching Calculate Prepayments.'
    },
    {
      phase: '3. Prepayments & Payments',
      taskName: 'Calculate Prepayments & Make EFT Payments',
      navigation: 'Flow Checklist / Submit a Flow',
      detail:
        'Run Calculate Prepayments (locking run results), then generate bank EFT payment files and employee payslips.'
    },
    {
      phase: '4. Costing to GL',
      taskName: 'Calculate Costing of Payments & Transfer to Subledger Accounting',
      navigation: 'Flow Checklist / Submit a Flow',
      detail:
        'Generate labor costing distributions using the LDG Cost Allocation Flexfield and transfer journal entries to General Ledger.'
    }
  ],
  businessExample: {
    title: 'Running April monthly payroll for Cedar Manufacturing Ltd',
    context:
      'In our illustrative company, Cedar’s payroll specialist submits the April Monthly Payroll Cycle under India LDG.',
    walkthrough: [
      'Clean Run: Inputs -> Calculate Payroll -> Gross-to-Net audit passes -> Calculate Prepayments locks net pay splits -> EFT bank file & GL costing transfer complete.',
      'Pre-Prepayment Error: One employee is missing a statutory tax card; Calculate Payroll flags an error before Prepayments runs, so the specialist fixes the card and retries immediately.',
      'Post-Prepayment Correction: After Calculate Prepayments has already run, Finance catches an incorrect bonus. Attempting to roll back Calculate Payroll directly is blocked until the specialist rolls back Calculate Prepayments first.'
    ],
    note: 'Illustrative payroll cycle. Never roll back payments that have already been transmitted to a bank; use Reversals, Balance Adjustments, or Retroactive Payroll per country policy.'
  },
  discoveryPrompts: [
    {
      question: 'Who reviews and signs off on the Gross-to-Net variance report before Prepayments and EFT payment files are released?',
      businessExplanation:
        'Adding an explicit manual review checkpoint between Calculate Payroll and Calculate Prepayments prevents locking and rolling back premature payment runs.'
    },
    {
      question: 'What is your cutoff policy when an HR change arrives after bank EFT files have already been generated?',
      businessExplanation:
        'Clarifies when to use Retroactive Payroll in the next cycle versus an off-cycle QuickPay payment.'
    }
  ],
  fitGapOptions: [
    {
      option: 'Standard Oracle Payroll Cycle flow with manual Gross-to-Net verification checkpoint',
      fitClassification: 'Standard fit',
      assumptions: 'Payroll team follows structured Flow Checklist sign-off before releasing Prepayments.',
      evidenceNeeded: 'Documented payroll runbook tested across at least two full parallel payroll cycles.'
    },
    {
      option: 'Fully automated touchless flow from Calculate Payroll directly to EFT bank transmission',
      fitClassification: 'Conditional fit',
      assumptions: 'High automated validation maturity and zero unverified manual adjustments.',
      evidenceNeeded: 'Explicit sign-off from Payroll Director and Internal Audit.'
    }
  ],
  changeImpact: {
    downstreamRisk: [
      'Rolling back a process carelessly or running Calculate Payroll twice without rolling back errors can cause duplicate or missing payments if unchecked.',
      'Modifying Payroll Flow Patterns or task linking rules without nonproduction testing can run tasks out of dependency sequence.'
    ],
    approvals:
      'Require Payroll Manager approval before altering Payroll Flow Patterns or performing bulk production rollbacks.',
    rollbackOrRecovery:
      'Follow strict reverse-dependency order (EFT/Payments if untransmitted -> Prepayments -> Calculate Payroll). Once funds have been transmitted to the bank, do NOT roll back; process corrections via Balance Adjustments, Reversals, or Retroactive Payroll.'
  },
  testCases: [
    {
      category: 'Positive',
      scenario: 'Execute a complete payroll cycle flow (Calculate Payroll -> Gross-to-Net -> Prepayments -> EFT -> Costing) in TEST.',
      expectedOutcome: 'Gross-to-Net, EFT payment totals, and GL costing debits/credits reconcile exactly.'
    },
    {
      category: 'Negative',
      scenario: 'Attempt to Roll Back Calculate Payroll while Calculate Prepayments is still active on the same run.',
      expectedOutcome: 'System blocks Calculate Payroll rollback until Calculate Prepayments is rolled back first.'
    },
    {
      category: 'Boundary',
      scenario: 'Fix an errored worker before Prepayments runs and execute Roll Back Errors / Retry.',
      expectedOutcome: 'Only the corrected worker recalculates cleanly without reprocessing the whole population.'
    },
    {
      category: 'Regression',
      scenario: 'Verify Transfer to Subledger Accounting posts balanced payroll costing journals into General Ledger.',
      expectedOutcome: 'GL payroll expense and clearing accounts match the Payroll Costing Report.'
    }
  ],
  sources: [
    {
      title: 'Administering Payroll Flows: Submit a Flow, Prepayments, and Roll Back',
      release: 'Oracle Fusion Cloud HCM (fapfl)',
      url: 'https://docs.oracle.com/en/cloud/saas/human-resources/fapfl/how-to-link-a-flow-to-a-current-flow.html'
    }
  ],
  limitations: [
    'This 3D conveyor illustrates a standard payroll cycle sequence and lock dependency. Country-specific statutory reporting tasks, QuickPay, Retroactive Payroll, and bank transmission integrations vary by localization.'
  ]
};
