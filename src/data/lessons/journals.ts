import type { CompleteLessonContent } from '../../types/curriculum';

export const journalsLesson: CompleteLessonContent = {
  kind: 'complete',
  id: 'journals',
  overline: 'ORACLE FUSION FINANCIALS · GENERAL LEDGER',
  lead: 'A journal translates a financial event into balanced debits and credits inside an accounting period. Period status, BPM approval rules, and balancing controls decide whether a journal can update the Trial Balance.',
  illustrativeCompany: 'Illustrative company: Cedar Manufacturing Ltd',
  sceneId: 'journals',
  sceneEyebrow: 'INTERACTIVE DOUBLE-ENTRY JOURNAL & POSTING GATE',
  sceneHeading: 'Test balancing, period status, approval, and suspense.',
  sceneNote:
    'Illustrative General Ledger journal posting model. Shows how Open vs. Future Enterable vs. Closed periods, BPM approval, and Suspense Accounting govern Trial Balance posting.',
  businessPurpose: [
    'Every financial statement balance in Oracle Fusion General Ledger comes from posted journals. Most journals arrive automatically from subledgers such as Payables, Receivables, Fixed Assets, and Payroll, while accountants also create manual journals for accruals, reclassifications, and adjustments.',
    'Before a journal updates the Trial Balance, General Ledger enforces strict accounting controls: the accounting period must be Open, required BPM journal approvals must be granted, and total debits must equal total credits per balancing segment.',
    'Understanding how Future Enterable periods, approval invalidation on edit, and Suspense Accounts work prevents common month-end posting surprises.'
  ],
  keyConcepts: [
    {
      term: 'Open vs. Future Enterable vs. Closed Periods',
      definition:
        'Journals can be entered and saved in Open or Future Enterable periods (up to the Number of Future Enterable Periods defined in Ledger Options), but can ONLY be posted when the period status is Open.',
      tone: 'ledger'
    },
    {
      term: 'Journal Sources and Categories',
      definition:
        'Journal Source identifies where an entry came from (Manual, Payables, Receivables, Spreadsheet); Journal Category describes its business purpose (Accrual, Adjustment, Purchase Invoices). Both drive BPM approval rules and reporting.',
      tone: 'bu'
    },
    {
      term: 'BPM Journal Approval',
      definition:
        'When approval is enabled on the ledger and journal source, Request Approval routes batches through Oracle BPM Worklist rules. Editing an approved unposted journal invalidates approval and forces resubmission.',
      tone: 'legal'
    },
    {
      term: 'Suspense Accounting',
      definition:
        'An optional ledger control. When Enable Suspense is off, unbalanced journals fail posting. When enabled, posting inserts an automatic balancing line to the configured Suspense Account so the batch posts while flagging the difference.',
      tone: 'neutral'
    }
  ],
  setupTiming:
    'Configure Ledger Options (Future Enterable Periods, Enable Journal Approval, Enable Suspense), Journal Sources/Categories, and BPM approval rules before opening the first production accounting period.',
  setupSteps: [
    {
      phase: '1. Ledger Options',
      taskName: 'Specify Ledger Options',
      navigation: 'Setup and Maintenance > Financials > General Ledger (Ledger scope)',
      detail:
        'Set Number of Future Enterable Periods, Enable Journal Approval, and Enable Suspense (generally left off for manual journals unless explicitly required).'
    },
    {
      phase: '2. Sources & Approval Flags',
      taskName: 'Manage Journal Sources & Manage Journal Approval Rules',
      navigation: 'Setup and Maintenance > Financials > General Ledger',
      detail:
        'Enable Require Journal Approval per journal source (typically Manual and Spreadsheet, not subledger imports) and configure BPM approval hierarchy thresholds.'
    },
    {
      phase: '3. Open Accounting Period',
      taskName: 'Manage Accounting Periods',
      navigation: 'General Accounting > Period Close',
      detail:
        'Open the target accounting period so validated journals can post to Trial Balance.'
    },
    {
      phase: '4. Create, Approve & Post',
      taskName: 'Create Journal & Manage Journals',
      navigation: 'General Accounting > Journals',
      detail:
        'Enter balanced debit and credit lines (or upload via ADFdi spreadsheet), submit Request Approval when required, and Post to update Trial Balance.'
    }
  ],
  businessExample: {
    title: 'Month-end utility accrual at Cedar Manufacturing Ltd',
    context:
      'In our illustrative company, an accountant prepares a ₹10,000 utility accrual journal in India Primary Ledger for April.',
    walkthrough: [
      'When April is Open, debits (₹10,000 Utility Expense) equal credits (₹10,000 Accrued Liabilities), and the controller approves the BPM task, posting updates Trial Balance cleanly.',
      'If the accountant accidentally selects May (status: Future Enterable), the batch saves cleanly for advance preparation, but the Post action stays blocked until May is opened.',
      'If a line is mistyped (Dr ₹10,000 vs. Cr ₹8,000) with Suspense disabled, posting fails immediately instead of hiding a ₹2,000 discrepancy.'
    ],
    note: 'Illustrative accrual example. Subledger journals typically post automatically via Create Accounting without requiring manual GL journal approval.'
  },
  discoveryPrompts: [
    {
      question: 'Which journal sources require supervisory approval, and above what amount threshold?',
      businessExplanation:
        'Require BPM approval for Manual and Spreadsheet journals while exempting validated subledger sources so Payables and Receivables posting stays automated.'
    },
    {
      question: 'Should Suspense Accounting be permitted for legacy data conversion or strictly disabled in production?',
      businessExplanation:
        'Most audit teams disable Suspense in production so unbalanced batches fail immediately rather than accumulating uninvestigated balances in a suspense clearing account.'
    }
  ],
  fitGapOptions: [
    {
      option: 'Standard GL Manual / ADFdi Spreadsheet Journals with BPM Approval',
      fitClassification: 'Standard fit',
      assumptions: 'Approval thresholds map cleanly to supervisory hierarchy or approval groups.',
      evidenceNeeded: 'Approved BPM approval matrix tested across preparer and approver roles.'
    },
    {
      option: 'Allowing users to edit approved journals without re-approval',
      fitClassification: 'Process change',
      assumptions: 'Oracle intentionally invalidates approval when an unposted journal is edited to protect audit integrity.',
      evidenceNeeded: 'Confirm internal audit control requirement with Finance.'
    }
  ],
  changeImpact: {
    downstreamRisk: [
      'Enabling Suspense Accounting unintentionally lets unbalanced imports post into a suspense account that must be manually reconciled at period close.',
      'Turning on Journal Approval for subledger sources (like Payables) stalls automated subledger-to-GL transfers until someone manually approves every batch.',
      'Opening too many Future Enterable periods increases accidental posting into wrong months once opened.'
    ],
    approvals:
      'Require Controller and Internal Audit sign-off before changing BPM journal approval rules or enabling Suspense Accounting.',
    rollbackOrRecovery:
      'Posted journals cannot be deleted in Oracle General Ledger; correct a posted mistake by using the Reverse Journal action (creating an auditable reversal entry) and posting the corrected journal.'
  },
  testCases: [
    {
      category: 'Positive',
      scenario: 'Create balanced journal (Dr 10,000 / Cr 10,000) in an Open period, approve via BPM, and Post.',
      expectedOutcome: 'Journal status becomes Posted and Trial Balance reflects the entry.'
    },
    {
      category: 'Negative',
      scenario: 'Attempt to Post an unbalanced journal (Dr 10,000 / Cr 8,000) with Suspense disabled.',
      expectedOutcome: 'Posting fails with an unbalanced journal error.'
    },
    {
      category: 'Boundary',
      scenario: 'Save a journal in a Future Enterable period and try to Post before opening the period.',
      expectedOutcome: 'Batch saves cleanly, but Post is blocked until the period status changes to Open.'
    },
    {
      category: 'Regression',
      scenario: 'Edit an already-approved unposted journal line and attempt to Post.',
      expectedOutcome: 'Approval status resets and the batch requires fresh BPM approval before posting.'
    }
  ],
  sources: [
    {
      title: 'Using General Ledger: Journals, Period Statuses, Approval, and Suspense Accounting',
      release: 'Oracle Fusion Cloud Financials (26D / faugj)',
      url: 'https://docs.oracle.com/en/cloud/saas/financials/'
    }
  ],
  limitations: [
    'This 3D model isolates a single-currency manual journal in one ledger. Foreign currency conversion, intercompany balancing, and statistical journals involve additional journal attributes.'
  ]
};
