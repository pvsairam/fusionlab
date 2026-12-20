import type { CompleteLessonContent } from '../../types/curriculum';

export const ledgersLesson: CompleteLessonContent = {
  kind: 'complete',
  id: 'ledgers',
  overline: 'ORACLE FUSION FOUNDATIONS · ENTERPRISE STRUCTURES',
  lead: 'A Primary Ledger defines the core accounting context through four pillars (the 4Cs). When an enterprise also needs an alternate accounting standard or reporting currency, Secondary Ledgers and Reporting Currencies extend that foundation.',
  illustrativeCompany: 'Illustrative company: Cedar Manufacturing Ltd',
  sceneId: 'ledgers',
  sceneEyebrow: 'INTERACTIVE PRIMARY, SECONDARY & REPORTING CURRENCY MODEL',
  sceneHeading: 'Compare data conversion levels across ledgers.',
  sceneNote:
    'Illustrative multi-representation model (India Primary Ledger in INR / Ind AS paired with Group IFRS Secondary Ledger and USD Reporting Currency). Choose the lightest conversion level that satisfies reporting needs.',
  businessPurpose: [
    'Every financial transaction ultimately records debits and credits inside a Primary Ledger. The Primary Ledger locks in four fundamental decisions known as the 4Cs: Chart of Accounts, Accounting Calendar, Currency, and Accounting Method (Convention).',
    'Multinational groups frequently need to report the exact same economic activity under two accounting rules (for example, local Ind AS statutory books plus Group IFRS consolidation) or in a second presentation currency (USD).',
    'Oracle Fusion provides Secondary Ledgers for alternate accounting representations and Reporting Currencies when only the monetary unit differs. Choosing the right Data Conversion Level directly governs audit granularity, storage volume, and close speed.'
  ],
  keyConcepts: [
    {
      term: 'Primary Ledger (The 4Cs)',
      definition:
        'The main record-keeping ledger defined by Chart of Accounts, Accounting Calendar, Ledger Currency, and Accounting Method. All operational subledgers post here first.',
      tone: 'ledger'
    },
    {
      term: 'Secondary Ledger',
      definition:
        'An optional additional ledger linked to a Primary Ledger to maintain an alternate accounting representation (different COA, calendar, currency, or accounting method, such as IFRS vs. local GAAP).',
      tone: 'legal'
    },
    {
      term: 'Data Conversion Levels',
      definition:
        'Controls what replicates from Primary to Secondary Ledger: Adjustment Only (manual/adjustment journals only; lowest cost), Balance (GL balances), Journal (GL journals and balances), or Subledger (full subledger + GL entries; highest cost).',
      tone: 'bu'
    },
    {
      term: 'Reporting Currency',
      definition:
        'Used when the Chart of Accounts, Calendar, and Accounting Method are identical to the Primary Ledger and only a second currency representation is required (supports Balance, Journal, or Subledger level).',
      tone: 'neutral'
    }
  ],
  setupTiming:
    'Create Primary Ledgers right after deploying the Accounting Key Flexfield (Chart of Accounts) and defining Accounting Calendars. Decide Secondary Ledgers and Reporting Currencies during architecture design before transaction go-live.',
  setupSteps: [
    {
      phase: '1. Accounting Calendar',
      taskName: 'Manage Accounting Calendars',
      navigation: 'Setup and Maintenance > Financials > Financial Reporting Structures',
      detail:
        'Define fiscal year start, period frequency (such as Monthly), and adjusting periods before creating the ledger.'
    },
    {
      phase: '2. Primary Ledger',
      taskName: 'Manage Primary Ledgers & Specify Ledger Options',
      navigation: 'Setup and Maintenance > Financials > General Ledger',
      detail:
        'Combine Chart of Accounts, Accounting Calendar, Currency, and Accounting Method, then configure retained earnings account, suspense/rounding accounts, and journal options in Specify Ledger Options.',
      prerequisite: 'Chart of Accounts deployed and Accounting Calendar defined.'
    },
    {
      phase: '3. Secondary Ledger (If Needed)',
      taskName: 'Manage Secondary Ledgers & Complete Primary to Secondary Ledger Mapping',
      navigation: 'Setup and Maintenance > Financials > General Ledger (Primary Ledger scope)',
      detail:
        'Create the Secondary Ledger, select its Data Conversion Level (Adjustment Only, Balance, Journal, or Subledger), and configure Chart of Accounts Mapping and conversion rate rules if attributes differ.'
    },
    {
      phase: '4. Reporting Currency (If Needed)',
      taskName: 'Manage Reporting Currencies',
      navigation: 'Setup and Maintenance > Financials > General Ledger (Primary Ledger scope)',
      detail:
        'Attach a Balance, Journal, or Subledger level Reporting Currency when only currency presentation differs from the Primary Ledger.'
    }
  ],
  businessExample: {
    title: 'Dual statutory and IFRS reporting for Cedar Manufacturing Ltd',
    context:
      'In our illustrative company, Cedar India Ltd maintains its local statutory books in India Primary Ledger (INR, April-March calendar, Ind AS) while its parent group reports under IFRS in USD.',
    walkthrough: [
      'If Ind AS and IFRS differ only on a handful of period-end lease or revenue adjustments and share the same COA and calendar, an Adjustment Only Secondary Ledger keeps overhead minimal.',
      'If auditors require every GL journal translated into the Group IFRS chart of accounts, a Journal Level Secondary Ledger automatically replicates posted journals using COA Mapping.',
      'If local management only needs India Primary Ledger balances viewed in USD without changing accounting rules, a Balance or Journal level Reporting Currency avoids creating a full Secondary Ledger.'
    ],
    note: 'Illustrative scenario. Always verify whether Subledger Level Secondary Ledger is truly needed (for example, distinct Fixed Assets depreciation rules or IFRS 16 lease accounting) before accepting its higher processing volume.'
  },
  discoveryPrompts: [
    {
      question: 'Do your local statutory and group reports differ in accounting rules, or only in reporting currency?',
      businessExplanation:
        'If only the currency differs, a Reporting Currency is simpler and cleaner than a Secondary Ledger.'
    },
    {
      question: 'Do auditors require transaction-level subledger audit trails in the second standard, or are period-end adjustment entries sufficient?',
      businessExplanation:
        'This directly chooses between Adjustment Only / Balance / Journal / Subledger conversion levels and prevents unnecessary performance and storage overhead.'
    },
    {
      question: 'Do both representations share the same fiscal year and chart of accounts?',
      businessExplanation:
        'Adjustment Only Secondary Ledgers require sharing the same COA, calendar, and currency; differing COAs require Chart of Accounts Mapping rules.'
    }
  ],
  fitGapOptions: [
    {
      option: 'Reporting Currency (Balance or Journal level) for currency-only translation',
      fitClassification: 'Standard fit',
      assumptions: 'Accounting standard, calendar, and COA are identical to the Primary Ledger.',
      evidenceNeeded: 'Confirmation of daily vs. period-end FX rate requirements.'
    },
    {
      option: 'Adjustment Only Secondary Ledger for minor GAAP-to-IFRS differences',
      fitClassification: 'Standard fit',
      assumptions: 'Primary and Secondary share COA, calendar, and currency; differences are captured via manual or automated adjustment journals.',
      evidenceNeeded: 'List of GAAP-to-IFRS adjustment entries and verification of Ledger Set reporting.'
    },
    {
      option: 'Subledger Level Secondary Ledger for dual subledger accounting standards',
      fitClassification: 'Conditional fit',
      assumptions: 'Distinct Subledger Accounting rules (for example, different depreciation or revenue recognition) are mandatory at transaction level.',
      evidenceNeeded: 'Volume sizing, Create Accounting performance test, and close timeline validation in a nonproduction pod.'
    }
  ],
  changeImpact: {
    downstreamRisk: [
      'Fundamental Primary Ledger attributes (COA, Calendar, Currency) cannot be changed once accounting entries exist.',
      'Choosing Subledger Level unnecessarily doubles subledger accounting journal volume and lengthens Create Accounting and period-close runtimes.',
      'Missing or outdated Chart of Accounts Mapping or daily FX rates will cause Secondary Ledger journal replication errors during posting.'
    ],
    approvals:
      'Require sign-off from the Group Controller, External Audit Liaison, and Financial Systems Architect before locking ledger conversion levels.',
    rollbackOrRecovery:
      'You cannot alter a Primary Ledger’s 4Cs after go-live. A Secondary Ledger can be disabled for future periods if requirements change, though historical secondary ledger data remains in the database for audit retention.'
  },
  testCases: [
    {
      category: 'Positive',
      scenario: 'Post a manual GL journal in India Primary Ledger with Journal Level Secondary Ledger active.',
      expectedOutcome: 'Secondary Ledger automatically receives the mapped journal and updated trial balance.'
    },
    {
      category: 'Negative',
      scenario: 'Attempt to replicate a routine Payables invoice automatically into an Adjustment Only Secondary Ledger.',
      expectedOutcome: 'Routine transactions do not replicate; Adjustment Only holds only explicit adjustment journals.'
    },
    {
      category: 'Boundary',
      scenario: 'Post a journal using a new primary account not yet covered by Chart of Accounts Mapping.',
      expectedOutcome: 'Secondary Ledger replication flags a mapping exception for review rather than silently misclassifying.'
    },
    {
      category: 'Regression',
      scenario: 'Run Create Accounting, Post to GL, and Period Close across Primary Ledger, Secondary Ledger, and Reporting Currency.',
      expectedOutcome: 'All three representations reconcile cleanly with expected FX conversion rates.'
    }
  ],
  sources: [
    {
      title: 'Implementing Enterprise Structures and General Ledger: Secondary Ledgers and Data Conversion Levels',
      release: 'Oracle Fusion Cloud Financials (26D / faigl)',
      url: 'https://docs.oracle.com/en/cloud/saas/financials/26d/faigl/ledgers-legal-entities-balancing-segments-and-business-units.html'
    },
    {
      title: 'Getting Started with Your Financials Implementation',
      release: 'Oracle Fusion Cloud Financials (26A / facsf)',
      url: 'https://docs.oracle.com/en/cloud/saas/financials/26a/facsf/getting-started-with-your-financials-implementation.pdf'
    }
  ],
  limitations: [
    'This 3D scene compares the four Secondary Ledger conversion levels and Reporting Currency conceptually. Confirm exact Ledger Set reporting behavior and SLA rule assignment for Subledger Level secondary ledgers in a nonproduction pod.'
  ]
};
