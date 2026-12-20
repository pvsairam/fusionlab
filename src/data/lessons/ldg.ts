import type { CompleteLessonContent } from '../../types/curriculum';

export const ldgLesson: CompleteLessonContent = {
  kind: 'complete',
  id: 'ldg',
  overline: 'ORACLE FUSION HCM · PAYROLL',
  lead: 'A Legislative Data Group (LDG) partitions payroll configuration by country legislation, defining the local currency, Cost Allocation flexfield structure, and strict boundary for elements, payroll definitions, and payment methods.',
  illustrativeCompany: 'Illustrative group: Cedar Manufacturing Group (India & UK)',
  sceneId: 'ldg',
  sceneEyebrow: 'INTERACTIVE LEGISLATIVE DATA GROUP PARTITIONER',
  sceneHeading: 'See how LDGs isolate country payroll objects and costing.',
  sceneNote:
    'Illustrative multi-country payroll partitioning comparing India LDG (INR) and UK LDG (GBP). Payroll elements and definitions cannot cross LDG boundaries.',
  businessPurpose: [
    'Payroll rules differ dramatically across countries: Indian payroll calculates Provident Fund (PF) and TDS in INR, whereas UK payroll calculates PAYE and National Insurance in GBP. Mixing those elements into a single global pool would break statutory compliance.',
    'Oracle Fusion Payroll requires at least one Legislative Data Group (LDG) for every country where the enterprise operates. Each LDG defines a country legislation, a local currency, and its own Cost Allocation Key Flexfield structure.',
    'Every payroll element, payroll definition, organization payment method, and payroll flow runs inside a single LDG context, keeping country legislations cleanly partitioned.'
  ],
  keyConcepts: [
    {
      term: 'Legislative Data Group (LDG)',
      definition:
        'A country-level partitioning construct for payroll and related objects. Links a Legislation (country), Currency, and Cost Allocation Key Flexfield structure.',
      tone: 'ledger'
    },
    {
      term: 'LDG-Scoped Payroll Objects',
      definition:
        'Elements (earnings and deductions), Payroll Definitions (monthly/biweekly calendars), and Organization Payment Methods are all created inside a specific LDG and cannot be shared across different LDGs.',
      tone: 'bu'
    },
    {
      term: 'Cost Allocation Key Flexfield',
      definition:
        'Attached to each LDG to define the accounting segments (Company, Cost Center, Natural Account, Project) used to transfer payroll labor costs into General Ledger.',
      tone: 'legal'
    },
    {
      term: 'PSU-to-LDG Association',
      definition:
        'Payroll Statutory Units map to an LDG so all underlying Legal Employers and workers inherit the correct country payroll context.',
      tone: 'neutral'
    }
  ],
  setupTiming:
    'Create the Cost Allocation Key Flexfield structure first, then create Legislative Data Groups in Manage Legislative Data Groups and associate them with Payroll Statutory Units BEFORE creating any payroll elements or payroll definitions.',
  setupSteps: [
    {
      phase: '1. Cost Allocation Flexfield',
      taskName: 'Manage Key Flexfields (Cost Allocation Key Flexfield)',
      navigation: 'Setup and Maintenance > Workforce Deployment > Payroll',
      detail:
        'Define and deploy the Cost Allocation flexfield structure matching your Financials Chart of Accounts mapping needs.'
    },
    {
      phase: '2. Create LDG',
      taskName: 'Manage Legislative Data Groups',
      navigation: 'Setup and Maintenance > Workforce Deployment > Enterprise Profile / Payroll',
      detail:
        'Enter LDG Name, select Country (Legislation), select Currency, and attach the deployed Cost Allocation Structure.'
    },
    {
      phase: '3. Associate with PSU',
      taskName: 'Manage Legal Entity HCM Information',
      navigation: 'Setup and Maintenance > Workforce Deployment > Legal Structures',
      detail:
        'Link each Payroll Statutory Unit to its country Legislative Data Group.'
    },
    {
      phase: '4. Build LDG Payroll Objects',
      taskName: 'Manage Elements, Manage Payroll Definitions, Manage Organization Payment Methods',
      navigation: 'My Client Groups > Payroll',
      detail:
        'Create country-specific earnings, deductions, pay frequencies, and bank payment methods strictly within the target LDG.'
    }
  ],
  businessExample: {
    title: 'Isolating India and UK payrolls for Cedar Manufacturing Group',
    context:
      'In our illustrative group, Cedar runs payroll in both India (INR) and the United Kingdom (GBP).',
    walkthrough: [
      'India LDG defines Country = India, Currency = INR, Cost Allocation = IN_COST_ALLOCATION, housing IN Basic Pay, Provident Fund, and TDS elements.',
      'UK LDG defines Country = United Kingdom, Currency = GBP, Cost Allocation = UK_COST_ALLOCATION, housing UK Basic Salary, PAYE Tax, and National Insurance elements.',
      'Hard Boundary: Attempting to attach a UK PAYE element to an Indian worker fails because elements are strictly partitioned inside their owning LDG.'
    ],
    note: 'Illustrative multi-country design. Even if you only deploy Core HR (without Fusion Payroll), an LDG is still required per country for certain localized HCM features and compensation setups.'
  },
  discoveryPrompts: [
    {
      question: 'Which countries are in scope for Oracle Fusion Payroll versus Core HR only?',
      businessExplanation:
        'Confirms every country LDG needed upfront and which country localization extensions (such as India, UK, US, or UAE) must be licensed and validated.'
    },
    {
      question: 'Should all Payroll Statutory Units in the same country share one LDG, or is there a strict security requirement for separate LDGs?',
      businessExplanation:
        'Sharing one LDG per country avoids duplicating elements, Fast Formulas, and payroll definitions across multiple PSUs in the same country.'
    }
  ],
  fitGapOptions: [
    {
      option: 'One LDG per country shared across all PSUs in that country',
      fitClassification: 'Standard fit',
      assumptions: 'Same-country entities share currency and benefit from reusing common statutory elements.',
      evidenceNeeded: 'Confirm payroll data security profiles isolate sensitive groups without splitting LDGs.'
    },
    {
      option: 'Multiple LDGs within the same country',
      fitClassification: 'Conditional fit',
      assumptions: 'Requires strict legal/divisional separation where duplicating elements, formulas, and payment methods is acceptable.',
      evidenceNeeded: 'Maintenance impact sign-off from Payroll Operations.'
    }
  ],
  changeImpact: {
    downstreamRisk: [
      'You cannot simply change an LDG’s country, currency, or Cost Allocation flexfield after payroll elements and transactions exist.',
      'Creating unnecessary extra LDGs inside the same country multiplies element, balance, and Fast Formula maintenance.'
    ],
    approvals:
      'Require Global Payroll Lead and Finance GL Costing Lead approval before locking LDG and Cost Allocation Flexfield structures.',
    rollbackOrRecovery:
      'LDG architecture is foundational and effectively irreversible after payroll runs occur; validate Cost Allocation segments and country payroll elements thoroughly in a nonproduction pod first.'
  },
  testCases: [
    {
      category: 'Positive',
      scenario: 'Create India LDG (INR) and UK LDG (GBP), build country elements in each, and verify workers see only their LDG’s elements.',
      expectedOutcome: 'India workers receive Indian elements in INR; UK workers receive UK elements in GBP.'
    },
    {
      category: 'Negative',
      scenario: 'Attempt to assign a UK LDG element to an employee assigned under India PSU / India LDG.',
      expectedOutcome: 'UK element is excluded from the India LDG element LOV and cannot be assigned.'
    },
    {
      category: 'Boundary',
      scenario: 'Verify payroll costing uses the LDG’s attached Cost Allocation Key Flexfield structure.',
      expectedOutcome: 'Costing entries populate expected Company, Cost Center, and Natural Account segments.'
    },
    {
      category: 'Regression',
      scenario: 'Test Global Transfer of an employee from Cedar India (India LDG) to Cedar UK (UK LDG).',
      expectedOutcome: 'New Work Relationship in UK PSU picks up UK LDG payroll context cleanly.'
    }
  ],
  sources: [
    {
      title: 'How Do I Set Up HR and Payroll for India (Legislative Data Groups & Cost Allocation)',
      release: 'Oracle Fusion Cloud HCM (faeii)',
      url: 'https://docs.oracle.com/en/cloud/saas/human-resources/faeii/how-do-i-set-up-hr-and-payroll-for-india.pdf'
    }
  ],
  limitations: [
    'This 3D model illustrates country LDG partitioning for India and UK. Local payroll statutory calculators, tax cards, and third-party payroll interfaces must be validated against country-specific Oracle guides.'
  ]
};
