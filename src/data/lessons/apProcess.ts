import type { CompleteLessonContent } from '../../types/curriculum';

export const apProcessLesson: CompleteLessonContent = {
  kind: 'complete',
  id: 'ap-process',
  overline: 'ORACLE FUSION FINANCIALS · ACCOUNTS PAYABLE',
  lead: 'Invoice to Pay governs every supplier obligation from invoice capture through Validation, Subledger Accounting, and disbursement via a Payment Process Request.',
  illustrativeCompany: 'Illustrative company: Cedar Manufacturing Ltd',
  sceneId: 'ap-process',
  sceneEyebrow: 'INTERACTIVE INVOICE-TO-PAY LIFECYCLE CONVEYOR',
  sceneHeading: 'Trace an invoice from entry to bank payment.',
  sceneNote:
    'Illustrative 4-stage Accounts Payable pipeline (Invoice Entry -> Validation & Holds -> Create Accounting -> Payment Process Request).',
  businessPurpose: [
    'Accounts Payable ensures suppliers are paid accurately and on time while preventing duplicate bills, tax errors, and unauthorized cash outflows.',
    'In Oracle Fusion Payables, capturing an invoice is only step one. An invoice cannot be paid or accounted for until Invoice Validation runs tax calculation, tolerance checks, and hold rules.',
    'Once validated (and approved if invoice approval is enabled), Create Accounting posts the liability to General Ledger, and a Payment Process Request (PPR) groups due installments using a Payment Process Profile (PPP) to transmit payment files to the bank.'
  ],
  keyConcepts: [
    {
      term: 'Invoice Validation',
      definition:
        'Calculates transaction and withholding tax, verifies matching tolerances, runs budgetary control if enabled, and automatically places holds whenever exceptions occur.',
      tone: 'legal'
    },
    {
      term: 'Create Accounting (Draft vs. Final)',
      definition:
        'Generates Subledger Accounting journal entries (Expense / Accrual debit, AP Liability credit). Draft mode previews entries; Final mode locks accounting and transfers/posts to General Ledger.',
      tone: 'ledger'
    },
    {
      term: 'Payment Process Profile (PPP)',
      definition:
        'Configured in Manage Payment Process Profiles; links payment format (ISO 20022, NACHA, check), bank account, payment method, and transmission configuration.',
      tone: 'bu'
    },
    {
      term: 'Payment Process Request (PPR)',
      definition:
        'Batch payment run (Submit Payment Process Request) that selects due, validated, unheld installments by pay-through date, pay group, BU, and currency, then builds payment files.',
      tone: 'neutral'
    }
  ],
  setupTiming:
    'Configure Invoice Options, Payment Options, Invoice Tolerances, Payment Terms, Bank Accounts, and Payment Process Profiles after Business Units and Suppliers are ready, before AP invoice entry.',
  setupSteps: [
    {
      phase: '1. AP Options',
      taskName: 'Manage Invoice Options & Manage Payment Options',
      navigation: 'Setup and Maintenance > Financials > Payables (BU scope)',
      detail:
        'Set matching defaults, invoice approval requirements, discount handling, and accounting options per Business Unit.'
    },
    {
      phase: '2. Payment Formatting',
      taskName: 'Manage Payment Process Profiles',
      navigation: 'Setup and Maintenance > Financials > Payments',
      detail:
        'Define payment formats, usage rules (BU, currency, payment method, disbursement bank), and electronic transmission or check printing behavior.'
    },
    {
      phase: '3. Capture & Validate',
      taskName: 'Create Invoice & Validate Invoices',
      navigation: 'Payables > Invoices',
      detail:
        'Enter or import supplier invoices (PO-matched or non-PO) and run Invoice Validation to verify tax, distributions, and holds.'
    },
    {
      phase: '4. Account & Pay',
      taskName: 'Create Accounting & Submit Payment Process Request',
      navigation: 'Payables > Invoices / Payments',
      detail:
        'Run Create Accounting to post to General Ledger, then submit a Payment Process Request to select due installments and generate bank payment files.'
    }
  ],
  businessExample: {
    title: 'Paying a supplier invoice at Cedar Manufacturing Ltd',
    context:
      'In our illustrative company, Operations BU receives a ₹10,000 supplier invoice for factory consumables due Net 30.',
    walkthrough: [
      'Stage 1 (Capture): AP clerk enters the invoice under Operations BU and matches it to the supplier site.',
      'Stage 2 (Validation): Invoice Validation calculates GST, confirms zero tolerance breach, and marks the invoice Validated. If a hold is applied, the invoice stops right here and is excluded from payment runs.',
      'Stage 3 (Create Accounting): Final accounting creates the Expense / AP Liability entry and transfers it to India Primary Ledger.',
      'Stage 4 (PPR): On the due date, Treasury runs a Payment Process Request using the Electronic NEFT Payment Process Profile to settle the invoice and generate payment accounting.'
    ],
    note: 'Illustrative end-to-end AP sequence. Some organizations run payment before final invoice accounting depending on close cadence, though both invoice and payment accounting must finalize before period close.'
  },
  discoveryPrompts: [
    {
      question: 'Which invoices require BPM invoice approval in addition to PO matching?',
      businessExplanation:
        'Often non-PO invoices route for supervisory approval while 3-way PO-matched invoices within tolerance bypass redundant approval.'
    },
    {
      question: 'How frequently do you run supplier payment batches, and which electronic bank file formats are required?',
      businessExplanation:
        'Bank file format testing (ISO 20022 XML, local ACH/NEFT, positive pay) is one of the longest lead-time items in Payables implementations.'
    }
  ],
  fitGapOptions: [
    {
      option: 'Scheduled PPR templates with standard Payment Process Profiles',
      fitClassification: 'Standard fit',
      assumptions: 'Bank accepts standard Oracle payment formats or minor BI Publisher template adjustments.',
      evidenceNeeded: 'Bank test-file validation confirmation from client treasury bank.'
    },
    {
      option: 'Bypassing Invoice Validation to speed up urgent payments',
      fitClassification: 'Process change',
      assumptions: 'Oracle requires invoices to be Validated before Payment Process Requests can select them.',
      evidenceNeeded: 'Use a fast-track validation and Quick Payment procedure for urgent payments instead.'
    }
  ],
  changeImpact: {
    downstreamRisk: [
      'Modifying Payment Process Profile usage rules or bank formats without bank test validation can cause rejected payment files on pay day.',
      'Changing Invoice Options (such as Require Validation Before Approval or Allow Adjustments to Paid Invoices) impacts audit trails and hold queues.'
    ],
    approvals:
      'Require Accounts Payable Manager and Treasury Manager approval before modifying Payment Process Profiles or Invoice Options in production.',
    rollbackOrRecovery:
      'An invoice with Draft accounting can still be edited; once Final accounted, adjust via Credit Memo or Cancel Invoice. A submitted PPR can be terminated before payment file transmission; after settlement, use Void Payment.'
  },
  testCases: [
    {
      category: 'Positive',
      scenario: 'Enter, Validate, Final Account, and pay a clean supplier invoice via PPR.',
      expectedOutcome: 'GL reflects liability and payment clearing; bank payment file generates cleanly.'
    },
    {
      category: 'Negative',
      scenario: 'Run PPR while an invoice carries an active Validation Hold.',
      expectedOutcome: 'PPR excludes the held installment and lists it in the review report.'
    },
    {
      category: 'Boundary',
      scenario: 'Run Create Accounting in Draft mode and inspect subledger entries before Final posting.',
      expectedOutcome: 'Draft entries are reviewable without locking the invoice or posting to General Ledger.'
    },
    {
      category: 'Regression',
      scenario: 'Test both PO-matched and non-PO invoices through validation, tax calculation, accounting, and PPR.',
      expectedOutcome: 'Both invoice types derive expected accounts and settle accurately.'
    }
  ],
  sources: [
    {
      title: 'Using Payables Invoice to Pay: Invoice Validation, Accounting, and Payment Process Requests',
      release: 'Oracle Fusion Cloud Financials (25D / fappp)',
      url: 'https://docs.oracle.com/en/cloud/saas/financials/25d/fappp/invoice-tolerances.html'
    }
  ],
  limitations: [
    'This 3D conveyor illustrates the standard 4-stage AP lifecycle. Prepayments, withholding tax certificates, foreign currency payment gains/losses, and electronic bank transmission protocols require separate nonproduction testing.'
  ]
};
