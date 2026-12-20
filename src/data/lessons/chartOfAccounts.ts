import type { CompleteLessonContent } from '../../types/curriculum';

export const chartOfAccountsLesson: CompleteLessonContent = {
  kind: 'complete',
  id: 'chart-accounts',
  overline: 'ORACLE FUSION FINANCIALS · GENERAL LEDGER',
  lead: 'A chart of accounts is the shared classification language for every financial transaction. Each segment answers a specific business question, and together they assemble into a code combination.',
  illustrativeCompany: 'Illustrative company: Cedar Manufacturing Ltd',
  sceneId: 'chart-accounts',
  sceneEyebrow: 'INTERACTIVE CODE COMBINATION ASSEMBLY',
  sceneHeading: 'Assemble a code combination and test validation rules.',
  sceneNote:
    'Illustrative three-segment structure (Company, Cost Center, Natural Account) with sample cross-validation rules. Real implementations often include additional segments such as Intercompany, Product, or Future.',
  businessPurpose: [
    'Every financial event in Oracle Fusion Cloud, from paying a supplier invoice to recording payroll expense, must be classified before it can appear on a balance sheet or income statement. The chart of accounts defines the structure of that classification.',
    'In Oracle Fusion Financials, the chart of accounts is built on the Accounting Key Flexfield. A key flexfield is an intelligent code composed of individual parts called segments. Instead of creating thousands of flat account numbers that mix legal entities, departments, and expense types, Finance defines independent segments and lets the system combine them as needed.',
    'A well-designed chart of accounts gives legal reporting, cost center ownership, and management analysis a clean foundation without forcing operational detail like customer names or individual purchase orders into the general ledger.'
  ],
  keyConcepts: [
    {
      term: 'Chart of Accounts Structure',
      definition:
        'The blueprint of the Accounting Key Flexfield. It defines the number of segments, their consecutive sequence starting at 1, segment prompts, delimiter character (such as a period or hyphen), default value sets, and segment labels.',
      tone: 'ledger'
    },
    {
      term: 'Chart of Accounts Structure Instance',
      definition:
        'The deployable version of a structure that is attached to a primary or secondary ledger. An instance inherits the parent structure but can assign specific account hierarchies and control whether dynamic combination creation is enabled.',
      tone: 'bu'
    },
    {
      term: 'Segment Labels',
      definition:
        'Functional tags that tell General Ledger and subledgers how to process each segment. The Primary Balancing Segment ensures debits equal credits per company or legal entity. The Natural Account Segment identifies Asset, Liability, Owners Equity, Revenue, or Expense. The Cost Center Segment tracks departmental spending.',
      tone: 'legal'
    },
    {
      term: 'Code Combination & Cross-Validation Rules',
      definition:
        'A code combination joins one valid value from each segment (for example, 01.210.6100). Cross-validation rules (CVRs) evaluate condition and validation filters to block invalid pairings when new combinations are created.',
      tone: 'neutral'
    }
  ],
  setupTiming:
    'Configure and deploy the chart of accounts early in the design phase, before creating primary ledgers, legal entity balancing segment assignments, subledger accounting rules, or any transactional setup. Fundamental segment and label changes are not supported after transactions exist.',
  setupSteps: [
    {
      phase: '1. Value Sets',
      taskName: 'Manage Chart of Accounts Value Sets',
      navigation: 'Setup and Maintenance > Financials > Financial Reporting Structures',
      detail:
        'Define independent value sets for each segment (for example, Company, Cost Center, and Natural Account) with consistent character types and lengths.',
      prerequisite: 'Approved reporting dimensions and coding conventions from Finance.'
    },
    {
      phase: '2. Structure',
      taskName: 'Manage Chart of Accounts Structures',
      navigation: 'Setup and Maintenance > Financials > Financial Reporting Structures',
      detail:
        'Create the Accounting Key Flexfield structure, order segments consecutively starting at 1, choose the delimiter, attach value sets, and assign required segment labels (Primary Balancing Segment and Natural Account at minimum).'
    },
    {
      phase: '3. Structure Instance',
      taskName: 'Manage Chart of Accounts Structure Instances',
      navigation: 'Setup and Maintenance > Financials > Financial Reporting Structures (or Manage Chart of Accounts Configurations)',
      detail:
        'Create an instance referencing the structure, bind account hierarchies (trees) if required, and decide whether dynamic combination creation is enabled.',
      prerequisite: 'Completed Chart of Accounts Structure.'
    },
    {
      phase: '4. Deploy Flexfield',
      taskName: 'Deploy Accounting Flexfield (Deploy Flexfield action)',
      navigation: 'Manage Chart of Accounts Structures > Deploy Flexfield',
      detail:
        'Compile the flexfield definition into runtime database views and synchronize reporting metadata. Deployment must complete without errors before ledger setup.',
      prerequisite: 'Structure and Structure Instance saved with all required labels.'
    },
    {
      phase: '5. Values & Cross-Validation',
      taskName: 'Manage Chart of Accounts Value Set Values & Manage Cross-Validation Rules',
      navigation: 'Setup and Maintenance > Financials > Financial Reporting Structures',
      detail:
        'Load segment values (with account types on Natural Account values), then define cross-validation rules or cross-validation combination sets to prevent incompatible segment pairings.'
    }
  ],
  businessExample: {
    title: 'Posting factory supplies for Cedar Manufacturing Ltd',
    context:
      'In our illustrative company, Cedar Manufacturing Ltd uses a three-segment chart of accounts: Company (2 digits, Primary Balancing Segment), Cost Center (3 digits, Cost Center Segment), and Natural Account (4 digits, Natural Account Segment).',
    walkthrough: [
      'When the factory buys office supplies, the expense line needs Company 01 (Cedar India), Cost Center 210 (Manufacturing), and Natural Account 6100 (Office Supplies Expense), assembling into 01.210.6100.',
      'The balancing liability goes to Company 01, Cost Center 000 (Unassigned for balance sheet), and Natural Account 2110 (AP Liability), assembling into 01.000.2110.',
      'If a user accidentally tries to post Office Supplies Expense (6100) to Cost Center 000, the illustrative cross-validation rule CVR_PL_REQ_OPERATIONAL_CC blocks creation of 01.000.6100 before the entry reaches the ledger.'
    ],
    note: 'Illustrative design only. Production charts of accounts frequently add Intercompany, Line of Business, Project, or Future segments depending on statutory and management reporting needs.'
  },
  discoveryPrompts: [
    {
      question: 'Which dimensions must appear on your statutory balance sheet and income statement versus operational subledger reports?',
      businessExplanation:
        'Keep the chart of accounts focused on financial reporting dimensions. Operational detail such as supplier, customer, item, or purchase order belongs in subledgers rather than extra GL segments.'
    },
    {
      question: 'Do your legal entities balance independently, and do they transact across entities?',
      businessExplanation:
        'This confirms whether each legal entity needs its own Primary Balancing Segment value and whether you also need an Intercompany segment to automate due-to and due-from balancing.'
    },
    {
      question: 'Should users be able to generate valid new combinations during entry, or should Finance pre-approve every combination?',
      businessExplanation:
        'This decides the Dynamic Insertion setting on the structure instance and determines how strict your cross-validation rules and combination maintenance processes must be.'
    }
  ],
  fitGapOptions: [
    {
      option: 'Standard Accounting Key Flexfield with Independent Value Sets and CVRs',
      fitClassification: 'Standard fit',
      assumptions: 'Finance agrees on stable reporting segments and parent-child account hierarchies.',
      evidenceNeeded: 'Signed chart of accounts design workbook and sample financial statement mockups tested in a nonproduction pod.'
    },
    {
      option: 'Disable dynamic combination creation and pre-load approved combinations',
      fitClassification: 'Conditional fit',
      assumptions: 'Finance has tight governance and a defined intake workflow for creating new combinations before period-end.',
      evidenceNeeded: 'Volume analysis of new combinations per month and confirmation of turnaround SLA for Manage Account Combinations.'
    },
    {
      option: 'Encoding granular customer, contract, or SKU codes into GL segments',
      fitClassification: 'Process change',
      assumptions: 'Reporting can be satisfied using subledger reports, OTBI, or Project Costing instead of inflating GL segment count.',
      evidenceNeeded: 'Side-by-side demonstration of subledger and OTBI reporting so Finance sees the data without over-segmenting GL.'
    }
  ],
  changeImpact: {
    downstreamRisk: [
      'Modifying segments, segment order, lengths, or segment labels after transactions are recorded is strongly discouraged and unsupported by Oracle.',
      'Adding a new Cross-Validation Rule prevents new invalid combinations from being created, but it does not automatically disable combinations that already existed before the rule was enabled.',
      'Value set changes, hierarchy updates, and disabled combinations directly affect Subledger Accounting derivation, integrations, FBDI imports, and Essbase balance cube reporting.'
    ],
    approvals:
      'Require formal sign-off from the Financial Controller, Reporting Lead, and Integration Lead before deploying the flexfield in production or altering cross-validation rules.',
    rollbackOrRecovery:
      'Structural COA mistakes discovered after go-live cannot simply be rolled back; recovery typically requires re-implementation into a new ledger. For cross-validation rules, keep a dated export of existing rules, test violations with Manage Account Combination Validation Rules in a nonproduction clone, and disable only verified non-compliant combinations.'
  },
  testCases: [
    {
      category: 'Positive',
      scenario: 'Create a journal line using valid combination 01.210.6100 (Cedar India, Manufacturing, Office Supplies).',
      expectedOutcome: 'Combination passes cross-validation and posts cleanly to the Income Statement under Manufacturing.'
    },
    {
      category: 'Negative',
      scenario: 'Attempt to create combination 01.000.6100 (Expense account paired with unassigned cost center 000).',
      expectedOutcome: 'Cross-validation rule CVR_PL_REQ_OPERATIONAL_CC rejects the combination with a clear error message.'
    },
    {
      category: 'Boundary',
      scenario: 'Disable Dynamic Insertion on the structure instance and enter a CVR-valid combination not yet in Manage Account Combinations (for example, 02.320.6100).',
      expectedOutcome: 'System prevents dynamic creation until an administrator explicitly creates the combination.'
    },
    {
      category: 'Regression',
      scenario: 'After adding a new cross-validation rule, run validation violation checks against existing combinations and test Payables, Receivables, and Payroll subledger accounting.',
      expectedOutcome: 'Existing valid subledger mapping sets continue to derive active combinations without accounting errors.'
    }
  ],
  sources: [
    {
      title: 'Implementing Enterprise Structures and General Ledger: Chart of Accounts, Segment Labels, and Cross-Validation Rules',
      release: 'Oracle Fusion Cloud Financials (26D / faigl)',
      url: 'https://docs.oracle.com/en/cloud/saas/financials/26d/faigl/ledgers-legal-entities-balancing-segments-and-business-units.html',
      note: 'Verify exact UI labels under Manage Chart of Accounts Configurations in your current release.'
    },
    {
      title: 'Getting Started with Your Financials Implementation',
      release: 'Oracle Fusion Cloud Financials (26A / facsf)',
      url: 'https://docs.oracle.com/en/cloud/saas/financials/26a/facsf/getting-started-with-your-financials-implementation.pdf',
      note: 'Covers rapid implementation spreadsheets and initial chart of accounts setup sequence.'
    }
  ],
  limitations: [
    'This interactive model isolates three segments and three illustrative cross-validation rules; production environments may also use Cross-Validation Combination Sets, Related Value Sets, and Account Hierarchies (Trees).',
    'Confirm whether your release uses the classic Manage Cross-Validation Rules page or the consolidated Manage Chart of Accounts Configurations page in your nonproduction instance.'
  ]
};
