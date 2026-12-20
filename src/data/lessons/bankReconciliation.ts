import type { CompleteLessonContent } from '../../types/curriculum';

export const bankReconciliationLesson: CompleteLessonContent = {
  kind: 'complete',
  id: 'reconciliation',
  overline: 'ORACLE FUSION FINANCIALS · CASH MANAGEMENT',
  lead: 'Bank reconciliation matches external bank statement lines against internal Oracle Fusion payments, receipts, and payroll disbursements so Finance can verify real cash balances and explain every discrepancy.',
  illustrativeCompany: 'Illustrative company: Cedar Manufacturing Ltd',
  sceneId: 'reconciliation',
  sceneEyebrow: 'INTERACTIVE BANK STATEMENT MATCHING LOOM',
  sceneHeading: 'Compare 1-to-1, 1-to-Many, Many-to-1, and exception flows.',
  sceneNote:
    'Illustrative Cash Management Autoreconciliation model. Shows how matching rules and grouping attributes reconcile bank lines to Fusion system transactions.',
  businessPurpose: [
    'Your General Ledger records when Oracle creates supplier payments or customer receipts, while your bank statement records when cash actually clears the bank account. Timing gaps, batch settlements, and bank charges mean the two balances rarely match without reconciliation.',
    'Oracle Fusion Cash Management automates this comparison using Reconciliation Matching Rules bundled into Rule Sets assigned to each bank account. Running Submit Autoreconciliation executes rules in sequence number order.',
    'Understanding One-to-One, One-to-Many, Many-to-One, and Many-to-Many matching types plus Bank Statement Transaction Creation Rules dramatically increases automatic reconciliation rates and cuts month-end manual effort.'
  ],
  keyConcepts: [
    {
      term: 'One-to-One Matching',
      definition:
        'Matches a single bank statement line to a single system transaction using high-precision criteria like reference number, amount, and date. Oracle recommends sequencing One-to-One rules first.',
      tone: 'bu'
    },
    {
      term: 'One-to-Many & Many-to-One Matching',
      definition:
        'One-to-Many reconciles one consolidated bank line (such as a batch deposit or lump-sum wire) against multiple system transactions using system grouping attributes. Many-to-One groups multiple bank lines against one system transaction using bank statement grouping attributes.',
      tone: 'ledger'
    },
    {
      term: 'Many-to-Many Matching',
      definition:
        'Groups multiple bank statement lines against multiple system transactions using both bank statement and system transaction grouping attributes.',
      tone: 'neutral'
    },
    {
      term: 'External Transactions & Exceptions',
      definition:
        'Items appearing only on the bank statement (such as monthly bank service fees or interest) have no pre-existing AP/AR transaction; Bank Statement Transaction Creation Rules can generate external cash transactions automatically.',
      tone: 'legal'
    }
  ],
  setupTiming:
    'Configure Banks, Branches, Bank Accounts, Bank Statement Transaction Codes, Reconciliation Matching Rules, Tolerance Rules, and Rule Sets during Cash Management setup before bank statement import testing.',
  setupSteps: [
    {
      phase: '1. Bank Accounts & Codes',
      taskName: 'Manage Bank Accounts & Manage Bank Statement Transaction Codes',
      navigation: 'Setup and Maintenance > Financials > Cash Management and Banking',
      detail:
        'Set up internal bank accounts (with cash and cash clearing GL accounts) and map ISO/BAI2/MT940 bank transaction codes.'
    },
    {
      phase: '2. Matching & Tolerance Rules',
      taskName: 'Manage Bank Statement Reconciliation Matching Rules & Tolerance Rules',
      navigation: 'Setup and Maintenance > Financials > Cash Management and Banking',
      detail:
        'Define matching types (One to One, One to Many, Many to One, Many to Many), transaction sources (Payables, Receivables, Payroll, External), grouping attributes, and amount/date tolerances.'
    },
    {
      phase: '3. Rule Sets',
      taskName: 'Manage Bank Statement Reconciliation Rule Sets',
      navigation: 'Setup and Maintenance > Financials > Cash Management and Banking',
      detail:
        'Sequence high-precision One-to-One rules ahead of broader multi-item rules and assign the Rule Set to each applicable bank account.'
    },
    {
      phase: '4. Import & Reconcile',
      taskName: 'Process Electronic Bank Statements & Submit Autoreconciliation',
      navigation: 'Cash Management > Bank Statements and Reconciliation',
      detail:
        'Import daily bank files (BAI2, CAMT.053, MT940), run Autoreconciliation, and resolve any remaining unmatched lines manually or via creation rules.'
    }
  ],
  businessExample: {
    title: 'Reconciling Cedar India operating bank account',
    context:
      'In our illustrative company, Cedar Manufacturing Ltd imports daily CAMT.053 statements for its INR operating bank account.',
    walkthrough: [
      'One-to-One: Supplier wire #8841 for ₹45,000 matches the exact Payables payment #8841 automatically on rule sequence 10.',
      'One-to-Many: A single consolidated bank credit of ₹120,000 matches three Receivables customer receipts grouped by remittance batch reference on rule sequence 20.',
      'Unmatched Fee: A ₹500 bank service fee appears with no Payables payment; it drops into the Exception Tray (or triggers an External Transaction Creation Rule to book Bank Charges automatically).'
    ],
    note: 'Illustrative matching scenarios. Always validate actual bank statement reference fields (such as EndToEndId or Check Number) from real sample bank files before finalizing matching rules.'
  },
  discoveryPrompts: [
    {
      question: 'Does your bank report payment runs as one lump-sum debit or one line per supplier payment?',
      businessExplanation:
        'Lump-sum bank reporting requires One-to-Many matching with Payment Batch / File Reference grouping attributes.'
    },
    {
      question: 'Which bank statement fields reliably carry Oracle check numbers, wire references, or remittance batch IDs?',
      businessExplanation:
        'Inspecting real sample BAI2 / CAMT.053 / MT940 statements from the bank prevents designing matching rules on empty or truncated fields.'
    }
  ],
  fitGapOptions: [
    {
      option: 'Sequenced Rule Sets (One-to-One first, then One-to-Many / Many-to-One)',
      fitClassification: 'Standard fit',
      assumptions: 'Consistent bank reference fields exist across statement files.',
      evidenceNeeded: 'Test Autoreconciliation match-rate benchmark using 1 month of anonymized real bank statements.'
    },
    {
      option: 'Bank Statement Transaction Creation Rules for recurring bank fees and interest',
      fitClassification: 'Standard fit',
      assumptions: 'Bank uses distinct transaction codes for fees and interest.',
      evidenceNeeded: 'Verify external cash transaction accounting and GL cash clearing mapping.'
    }
  ],
  changeImpact: {
    downstreamRisk: [
      'Overly loose matching rules (for example, matching on amount alone with a wide date range) can reconcile the wrong transactions and hide real missing cash.',
      'Overly rigid rules drop auto-match rates and create heavy manual reconciliation queues during month-end close.'
    ],
    approvals:
      'Require Treasury Manager and Accounting Manager sign-off before relaxing amount/date tolerances or altering reconciliation rule sequences.',
    rollbackOrRecovery:
      'Incorrectly reconciled lines can be reversed using Unreconcile in Cash Management before period close, after which corrected rules can be re-run.'
  },
  testCases: [
    {
      category: 'Positive',
      scenario: 'Run Autoreconciliation on a single supplier wire matching exact reference, date, and amount.',
      expectedOutcome: 'One-to-One rule reconciles statement line to AP payment automatically.'
    },
    {
      category: 'Negative',
      scenario: 'Import a bank service charge with no matching AP/AR transaction and no creation rule.',
      expectedOutcome: 'Line remains Unreconciled in exceptions rather than falsely matching another transaction.'
    },
    {
      category: 'Boundary',
      scenario: 'Reconcile 1 consolidated bank deposit line against 3 AR receipts using One-to-Many system grouping.',
      expectedOutcome: 'All 3 AR receipts reconcile cleanly to the single bank line with zero residual difference.'
    },
    {
      category: 'Regression',
      scenario: 'Verify Unreconcile reverses clearing status cleanly and leaves GL cash clearing balances consistent.',
      expectedOutcome: 'Transaction returns to Available for Reconciliation.'
    }
  ],
  sources: [
    {
      title: 'Implementing Cash Management: Reconciliation Matching Rules',
      release: 'Oracle Fusion Cloud Financials (26D / fairp)',
      url: 'https://docs.oracle.com/en/cloud/saas/financials/26d/fairp/reconciliation-matching-rules.html'
    }
  ],
  limitations: [
    'This 3D matching loom demonstrates One-to-One, One-to-Many, Many-to-One, and unmatched bank fee flows. Multi-currency bank clearing gains/losses, sweep transactions, and cash-in-transit timing should be validated separately in a nonproduction pod.'
  ]
};
