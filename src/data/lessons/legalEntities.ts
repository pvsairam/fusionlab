import type { CompleteLessonContent } from '../../types/curriculum';

export const legalEntitiesLesson: CompleteLessonContent = {
  kind: 'complete',
  id: 'legal-entities',
  overline: 'ORACLE FUSION FOUNDATIONS · ENTERPRISE STRUCTURES',
  lead: 'A legal entity is a registered company recognized by law. It answers who owns assets, signs supplier and customer contracts, employs workers, and files statutory financial and tax returns.',
  illustrativeCompany: 'Illustrative group: Cedar Manufacturing Group',
  sceneId: 'legal-entities',
  sceneEyebrow: 'INTERACTIVE LEGAL ENTITY & STATUTORY MODEL',
  sceneHeading: 'Map registered companies to ledgers and HCM roles.',
  sceneNote:
    'Illustrative corporate group (Cedar India Ltd, Cedar Exports Ltd, and Cedar UK Ltd). Actual legal structure depends on country incorporation laws and statutory reporting rules.',
  businessPurpose: [
    'Operational teams often work across factories, regions, or shared service centers, while governments and tax authorities care about the registered legal corporation behind each transaction. Oracle Fusion separates legal ownership (Legal Entity) from operational management (Business Unit).',
    'Every legal entity has a legal address, identifying jurisdiction, and statutory registrations such as tax registration numbers. In Financials, assigning legal entities to a primary ledger and primary balancing segment values lets you produce an auditable statutory balance sheet per company.',
    'In Human Capital Management, the same legal entity can also be designated as a Legal Employer and a Payroll Statutory Unit (PSU), bridging finance and HR on one shared enterprise foundation.'
  ],
  keyConcepts: [
    {
      term: 'Legal Entity & Identifying Jurisdiction',
      definition:
        'A recognized legal party registered in a specific country or territory (identifying jurisdiction) that grants the legal right to own property, trade, and pay taxes.',
      tone: 'legal'
    },
    {
      term: 'Legal Reporting Unit (LRU)',
      definition:
        'The lowest-level legal registration unit under a legal entity, used for local tax registrations and statutory reporting establishments.',
      tone: 'neutral'
    },
    {
      term: 'Ledger Assignment',
      definition:
        'Multiple legal entities can share one Primary Ledger when they share the same chart of accounts, fiscal calendar, currency, and accounting method. An entity with a different statutory currency or standard requires its own Primary Ledger.',
      tone: 'ledger'
    },
    {
      term: 'Legal Employer & PSU (HCM)',
      definition:
        'Designations set on a legal entity for HR and Payroll. A Legal Employer employs workers; a Payroll Statutory Unit handles statutory payroll tax reporting. A legal employer can belong to only one PSU.',
      tone: 'bu'
    }
  ],
  setupTiming:
    'Define Legal Addresses and Legal Entities early in enterprise structure setup, right after defining your Chart of Accounts and Primary Ledgers, before assigning balancing segments, creating financial Business Units, or hiring workers in HCM.',
  setupSteps: [
    {
      phase: '1. Legal Addresses',
      taskName: 'Manage Legal Addresses',
      navigation: 'Setup and Maintenance > Financials > Legal Structures',
      detail:
        'Create the registered official street addresses for each incorporated company before creating the legal entity records.'
    },
    {
      phase: '2. Create Legal Entities',
      taskName: 'Manage Legal Entity',
      navigation: 'Setup and Maintenance > Financials > Legal Structures',
      detail:
        'Enter legal entity name, Legal Entity Identifier, country, identifying jurisdiction, legal address, and statutory registration numbers (such as EIN/TIN). Mark HCM Legal Employer or PSU checkboxes if applicable.',
      prerequisite: 'Legal addresses created and confirmed with Corporate Legal and Tax.'
    },
    {
      phase: '3. Assign to Ledger',
      taskName: 'Assign Legal Entities',
      navigation: 'Setup and Maintenance > Financials > General Ledger (Ledger scope)',
      detail:
        'Link each legal entity to the appropriate Primary Ledger so subledger and GL transactions post into the right statutory accounting context.',
      prerequisite: 'Primary Ledger created.'
    },
    {
      phase: '4. Map Balancing Segments',
      taskName: 'Assign Balancing Segment Values to Legal Entities',
      navigation: 'Setup and Maintenance > Financials > General Ledger (Ledger scope)',
      detail:
        'Bind specific Primary Balancing Segment values (for example, 01 and 02) to each legal entity so balances isolate cleanly by company.'
    }
  ],
  businessExample: {
    title: 'Structuring three subsidiaries for Cedar Manufacturing Group',
    context:
      'In our illustrative group, Cedar operates two Indian incorporated companies (Cedar India Ltd and Cedar Exports Ltd) plus a British subsidiary (Cedar UK Ltd).',
    walkthrough: [
      'Cedar India Ltd (BSV 01) and Cedar Exports Ltd (BSV 02) both report in INR on an April-to-March calendar under Ind AS, so both are assigned to the shared India Primary Ledger.',
      'Cedar UK Ltd (BSV 03) must file statutory accounts in GBP under UK GAAP, so it is assigned to a dedicated UK Primary Ledger rather than the INR India Ledger.',
      'In HCM, Cedar India Ltd is marked as both a Legal Employer and a Payroll Statutory Unit so Indian employees are hired and reported cleanly under Indian payroll legislation.'
    ],
    note: 'Illustrative design. Always verify multi-country statutory accounting, tax registration, and local localization guides with Tax and Audit teams.'
  },
  discoveryPrompts: [
    {
      question: 'Which incorporated companies file independent statutory financial statements and tax returns?',
      businessExplanation:
        'Only genuine registered legal bodies should be modeled as Legal Entities. Internal divisions or regional sales teams should be modeled as Business Units or Cost Centers instead.'
    },
    {
      question: 'Do any subsidiaries operate in a different statutory currency, fiscal calendar, or local accounting standard?',
      businessExplanation:
        'Entities sharing all 4Cs can share a Primary Ledger; any subsidiary with a different statutory currency or calendar needs its own Primary Ledger.'
    },
    {
      question: 'Which legal entities directly employ staff and file statutory payroll taxes?',
      businessExplanation:
        'Confirming Legal Employer and PSU flags upfront prevents rework across Core HR, Payroll, and intercompany labor charging.'
    }
  ],
  fitGapOptions: [
    {
      option: 'Share one Primary Ledger across same-country legal entities using distinct Balancing Segment Values',
      fitClassification: 'Standard fit',
      assumptions: 'All entities share the same COA, calendar, currency, and accounting method.',
      evidenceNeeded: 'Confirmation from Tax, Audit, and Group Consolidation leads.'
    },
    {
      option: 'Separate Primary Ledgers for foreign subsidiaries with distinct currencies or statutory rules',
      fitClassification: 'Standard fit',
      assumptions: 'Each subsidiary has distinct local statutory currency or GAAP requirements.',
      evidenceNeeded: 'Country statutory matrix and consolidation translation design.'
    },
    {
      option: 'Creating a Legal Entity for an unincorporated internal division to get separate reports',
      fitClassification: 'Process change',
      assumptions: 'Management reporting can be achieved via Cost Center, Business Unit, or Balancing Segment without fabricating a legal entity.',
      evidenceNeeded: 'Demonstrate segmented trial balance and OTBI reports using standard dimensions.'
    }
  ],
  changeImpact: {
    downstreamRisk: [
      'Assigning a legal entity to the wrong primary ledger or balancing segment corrupts statutory trial balances, tax filings, and intercompany eliminations.',
      'Changing Legal Employer or PSU designations after workers are hired affects active work relationships and statutory payroll balances.',
      'Removing or merging legal entities after transaction history exists is complex and cannot simply be deleted.'
    ],
    approvals:
      'Require formal sign-off from Corporate Legal, Tax Director, Financial Controller, and Global HR Lead before finalizing legal entities in production.',
    rollbackOrRecovery:
      'Before any transactions or worker hires occur, incorrect legal entity ledger assignments can be corrected in Setup and Maintenance. After transactions exist, you generally end-date the old entity/BSV relationship and migrate open balances to the corrected entity rather than deleting historical records.'
  },
  testCases: [
    {
      category: 'Positive',
      scenario: 'Assign Cedar India Ltd (01) and Cedar Exports Ltd (02) to India Primary Ledger and post invoices for each.',
      expectedOutcome: 'Each company balances independently by primary balancing segment in the shared ledger.'
    },
    {
      category: 'Negative',
      scenario: 'Attempt to fulfill GBP UK statutory primary accounting inside an INR primary ledger.',
      expectedOutcome: 'Design review rejects the configuration; UK subsidiary must use a GBP primary ledger.'
    },
    {
      category: 'Boundary',
      scenario: 'Verify one Legal Employer cannot be linked to two different Payroll Statutory Units.',
      expectedOutcome: 'System enforces one PSU per Legal Employer.'
    },
    {
      category: 'Regression',
      scenario: 'Run Payables tax calculation, GL trial balance by balancing segment, and HCM hire after legal entity assignment.',
      expectedOutcome: 'Tax registration defaults properly, trial balances isolate per entity, and HCM hire succeeds under the Legal Employer.'
    }
  ],
  sources: [
    {
      title: 'Implementing Enterprise Structures and General Ledger: Ledgers, Legal Entities, Balancing Segments, and Business Units',
      release: 'Oracle Fusion Cloud Financials (26D / faigl)',
      url: 'https://docs.oracle.com/en/cloud/saas/financials/26d/faigl/ledgers-legal-entities-balancing-segments-and-business-units.html'
    },
    {
      title: 'How Legal Employers Work with Payroll Statutory Units and Tax Reporting Units',
      release: 'Oracle Fusion Cloud HCM (faipk)',
      url: 'https://docs.oracle.com/en/cloud/saas/human-resources/faipk/how-legal-employers-work-with-payroll-statutory-units-and-tax.html'
    }
  ],
  limitations: [
    'This 3D model illustrates three legal entities across two ledgers and high-level HCM Legal Employer / PSU flags. Country-specific statutory tax registrations and Legal Reporting Units must be validated against local Oracle localization guides.'
  ]
};
