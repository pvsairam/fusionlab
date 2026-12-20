import type { CompleteLessonContent } from '../../types/curriculum';

export const businessUnitsLesson: CompleteLessonContent = {
  kind: 'complete',
  id: 'business-units',
  overline: 'ORACLE FUSION FOUNDATIONS · ENTERPRISE STRUCTURES',
  lead: 'A business unit organizes daily operational work and controls transaction data access. It is defined by the business functions it performs rather than solely by legal company boundaries.',
  illustrativeCompany: 'Illustrative company: Cedar Manufacturing Ltd',
  sceneId: 'business-units',
  sceneEyebrow: 'INTERACTIVE BUSINESS UNIT & SHARED SERVICES MODEL',
  sceneHeading: 'Enable business functions and explore shared services.',
  sceneNote:
    'Illustrative design showing Operations BU and Corporate BU sharing India Primary Ledger. Actual business function dependencies vary by enabled Fusion offerings.',
  businessPurpose: [
    'A single legal company often runs very different operational divisions, such as a manufacturing plant and a corporate headquarters, or regional offices that must not see each other’s supplier invoices or customer bills. In Oracle Fusion, the Business Unit (BU) is the primary operational partitioning unit.',
    'A business unit secures transaction access (users only see invoices, purchase orders, or receipts for BUs granted by their data access), governs reference data sharing via Reference Data Sets, and defines which business functions that team performs.',
    'Through Service Provider relationships, one BU can also perform centralized shared services such as Procurement or Payables Payment on behalf of multiple client business units.'
  ],
  keyConcepts: [
    {
      term: 'Business Unit (BU)',
      definition:
        'An operational unit of the enterprise that performs one or more business functions and can roll up in a management hierarchy. One BU can process transactions for multiple legal entities when supported by the design.',
      tone: 'bu'
    },
    {
      term: 'Business Functions',
      definition:
        'Operational capabilities enabled on a BU via Assign Business Unit Business Function, such as Payables Invoicing, Payables Payment, Procurement, Requisitioning, or Billing and Revenue Management.',
      tone: 'legal'
    },
    {
      term: 'Primary Ledger & Default Legal Entity',
      definition:
        'Mandatory financial reporting context assigned on a BU whenever financial business functions (such as Payables Invoicing or Receivables Billing) are enabled.',
      tone: 'ledger'
    },
    {
      term: 'Service Provider Relationship',
      definition:
        'Configuration that allows a shared-service BU (for example, Corporate BU) to execute centralized functions like Payables Payment or Procurement on behalf of another client BU (Operations BU).',
      tone: 'neutral'
    }
  ],
  setupTiming:
    'Create Business Units and assign their Business Functions after defining Reference Data Sets, Primary Ledgers, and Legal Entities, and before configuring module options (Invoice Options, Procurement BU setup, Data Access for Users).',
  setupSteps: [
    {
      phase: '1. Create Business Unit',
      taskName: 'Manage Business Unit',
      navigation: 'Setup and Maintenance > Financials > Organization Structures',
      detail:
        'Create each business unit with a clear operational name, optional manager/location, and a Default Reference Data Set code.',
      prerequisite: 'Reference Data Sets created (or using Common Set).'
    },
    {
      phase: '2. Assign Functions & Ledger',
      taskName: 'Assign Business Unit Business Function',
      navigation: 'Setup and Maintenance > Financials > Organization Structures (BU scope)',
      detail:
        'Check Enabled for every business function this BU performs (Payables Invoicing, Payables Payment, Procurement, Billing, etc.) and assign its Primary Ledger and Default Legal Entity under Financial Reporting.',
      prerequisite: 'Primary Ledger and Legal Entities configured.'
    },
    {
      phase: '3. Shared Services (Optional)',
      taskName: 'Manage Service Provider Relationships',
      navigation: 'Setup and Maintenance > Financials > Organization Structures (BU scope)',
      detail:
        'If a central BU handles payments, procurement, or customer payments for client BUs, configure the provider-to-client BU mapping here.'
    },
    {
      phase: '4. Grant User Access',
      taskName: 'Manage Data Access for Users',
      navigation: 'Setup and Maintenance > Financials > Users and Security',
      detail:
        'Assign job roles scoped to specific Business Units so AP, AR, and Procurement users can only access authorized transactions.'
    }
  ],
  businessExample: {
    title: 'Separating Operations BU and Corporate BU at Cedar Manufacturing Ltd',
    context:
      'In our illustrative company, Cedar Manufacturing Ltd is one registered legal entity, but factory operations and corporate shared services operate separately.',
    walkthrough: [
      'Operations BU has Payables Invoicing and Procurement enabled so plant buyers and AP clerks capture material invoices independently while posting to India Primary Ledger.',
      'If Cedar runs centralized treasury, Corporate BU is configured as a Payables Payment Service Provider for Operations BU so all bank disbursements execute from Corporate treasury.',
      'Users granted AP Specialist access only for Operations BU cannot view or alter Corporate BU executive invoices.'
    ],
    note: 'Illustrative design. Confirm whether intercompany or intra-BU tax and bank account rules apply before adopting centralized shared payments.'
  },
  discoveryPrompts: [
    {
      question: 'Which teams must be prevented from seeing or processing another division’s invoices, orders, or customer bills?',
      businessExplanation:
        'Transaction data security is the strongest justification for creating separate Business Units. If teams only need separate P&L reports, a Cost Center or Balancing Segment is far simpler.'
    },
    {
      question: 'Do you run centralized Shared Services for supplier payments or purchasing across divisions?',
      businessExplanation:
        'Service Provider relationships allow local invoice entry with central payment runs, avoiding duplicate bank setups across every BU.'
    },
    {
      question: 'Does each proposed BU have clear operational owners to maintain supplier sites, invoice options, and period close?',
      businessExplanation:
        'Every additional BU multiplies module option setup, supplier site maintenance, security role assignments, and month-end reconciliation workload.'
    }
  ],
  fitGapOptions: [
    {
      option: 'Few BUs aligned to transaction security and shared services',
      fitClassification: 'Standard fit',
      assumptions: 'Management reporting by department or branch is handled via Chart of Accounts segments.',
      evidenceNeeded: 'Security access matrix and list of required supplier site / BU option variations.'
    },
    {
      option: 'Centralized Payables Payment Service Provider BU serving multiple Requisitioning/Invoicing BUs',
      fitClassification: 'Conditional fit',
      assumptions: 'Shared bank accounts and statutory payment rules permit centralized disbursement across the client BUs.',
      evidenceNeeded: 'End-to-end test of invoice entry in client BU, payment run in provider BU, and intercompany/intracompany accounting.'
    },
    {
      option: 'Creating dozens of BUs purely to mimic legacy branch codes',
      fitClassification: 'Process change',
      assumptions: 'Branch reporting does not require separate AP/AR transaction security or distinct supplier sites.',
      evidenceNeeded: 'Show maintenance cost comparison and demonstrate segment-based branch reporting.'
    }
  ],
  changeImpact: {
    downstreamRisk: [
      'Disabling an active business function or changing a BU’s Primary Ledger after transactions exist is heavily restricted and can break open subledger accounting.',
      'Adding a new BU requires replicating module options (Invoice Options, Payment Options, Supplier Sites, Reference Data Set assignments, and User Data Access).',
      'Missing Data Access for Users after creating a BU causes blank LOVs and inability to enter invoices or POs.'
    ],
    approvals:
      'Require sign-off from Finance Operations, Procurement Lead, and Security Administrator before adding or restructuring Business Units.',
    rollbackOrRecovery:
      'New BUs with no transactions can be inactivated if unused. Once transactions exist in a BU, you cannot delete it; instead, stop new entry, complete open payments/receipts, close subledger periods, and migrate future activity to the target BU.'
  },
  testCases: [
    {
      category: 'Positive',
      scenario: 'Enable Payables Invoicing and Payment on Operations BU with India Primary Ledger and Cedar India Ltd, then enter and validate an invoice.',
      expectedOutcome: 'Invoice enters cleanly under Operations BU and accounts to India Primary Ledger.'
    },
    {
      category: 'Negative',
      scenario: 'Attempt to enable Payables Invoicing without assigning a Primary Ledger and Default Legal Entity.',
      expectedOutcome: 'Configuration validation blocks saving until Financial Reporting ledger and default legal entity are populated.'
    },
    {
      category: 'Boundary',
      scenario: 'Test an AP Clerk granted data access only to Operations BU trying to search Corporate BU invoices.',
      expectedOutcome: 'Corporate BU invoices are completely invisible to the Operations BU clerk.'
    },
    {
      category: 'Regression',
      scenario: 'Configure Corporate BU as Payables Payment Service Provider for Operations BU and run a Payment Process Request.',
      expectedOutcome: 'Corporate BU selects and pays approved Operations BU invoices and creates balanced payment accounting.'
    }
  ],
  sources: [
    {
      title: 'Implementing Enterprise Structures and General Ledger: Business Units and Business Functions',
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
    'This 3D model focuses on Payables, Procurement, and Billing functions across two BUs. Projects, Inventory, and Order Management BUs have additional function-specific prerequisites that must be validated in your target release.'
  ]
};
