import type { CompleteLessonContent } from '../../types/curriculum';

export const procureToPayLesson: CompleteLessonContent = {
  kind: 'complete',
  id: 'p2p',
  overline: 'ORACLE FUSION PROCUREMENT · PURCHASING & PAYABLES',
  lead: 'Procure to Pay connects an employee’s purchase request all the way to supplier bank settlement across three Oracle Fusion pillars: Procurement, Supply Chain Receiving, and Financials Payables.',
  illustrativeCompany: 'Illustrative company: Cedar Manufacturing Ltd',
  sceneId: 'p2p',
  sceneEyebrow: 'INTERACTIVE CROSS-PILLAR PROCURE-TO-PAY CAMPUS',
  sceneHeading: 'Follow demand across Procurement, Receiving, and Payables.',
  sceneNote:
    'Illustrative 5-station P2P lifecycle comparing 3-Way physical goods (with Receiving) against 2-Way services (bypassing Receiving) and unapproved PO holds.',
  businessPurpose: [
    'Organizations lose money when purchases happen without approval, deliveries go unverified, or duplicate invoices slip through. Procure to Pay (P2P) joins three separate departments onto one traceable chain of linked documents.',
    'A Requisition captures approved internal demand; a Purchase Order records the formal legal commitment to the supplier; Receiving confirms physical arrival via Receive Expected Shipments; Payables matches the supplier invoice against PO and receipt before Payments disburses cash.',
    'Understanding where Procurement hands off to Receiving and where Receiving hands off to Payables helps techno-functional consultants diagnose cross-module accounting and matching issues quickly.'
  ],
  keyConcepts: [
    {
      term: 'Purchase Requisition',
      definition:
        'Internal spending request created in Self Service Procurement. After requisition approval, approved lines become eligible for conversion into Purchase Orders.',
      tone: 'neutral'
    },
    {
      term: 'Purchase Order (PO)',
      definition:
        'Formal commercial commitment sent to the supplier specifying items, quantities, price, schedule, destination, and Match Approval Level (2-way, 3-way, or 4-way).',
      tone: 'legal'
    },
    {
      term: 'Receive Expected Shipments',
      definition:
        'Warehouse receiving action (Standard Receipt or Direct Delivery) confirming physical delivery against PO schedules. Required for 3-way physical goods; bypassed for 2-way services.',
      tone: 'bu'
    },
    {
      term: 'Invoice Match & Settlement',
      definition:
        'Payables matches the supplier invoice against PO and receipt quantities/prices, creates subledger accounting, and settles payment via a Payment Process Request.',
      tone: 'ledger'
    }
  ],
  setupTiming:
    'Align Procurement BU, Requisitioning BU, Inventory Organization / Receiving Parameters, Supplier Sites, and Payables Invoice Options together during cross-pillar design before end-to-end SIT.',
  setupSteps: [
    {
      phase: '1. Procurement Foundation',
      taskName: 'Configure Procurement Business Function & Configure Requisitioning Business Function',
      navigation: 'Setup and Maintenance > Procurement > Procurement Foundation',
      detail:
        'Define default purchasing options, match approval defaults, and buyer/requisitioning business unit relationships.'
    },
    {
      phase: '2. Approvals & Suppliers',
      taskName: 'Manage Requisition Approvals, Manage Purchasing Document Approvals & Manage Suppliers',
      navigation: 'Setup and Maintenance > Procurement',
      detail:
        'Set approval hierarchies for requisitions and POs and activate supplier sites with invoicing and purchasing flags enabled.'
    },
    {
      phase: '3. Receiving Setup',
      taskName: 'Manage Receiving Parameters',
      navigation: 'Setup and Maintenance > Manufacturing and Supply Chain Materials Management > Receiving',
      detail:
        'Configure receipt routing (Standard Receipt, Direct Delivery, Inspection Required) and receipt tolerances per inventory organization.'
    },
    {
      phase: '4. Execute End-to-End Flow',
      taskName: 'Requisitions > Purchase Orders > Receive Expected Shipments > Invoices > Payments',
      navigation: 'Procurement, Supply Chain Execution, and Payables work areas',
      detail:
        'Run a realistic purchase across all five stations and reconcile receipt accruals, invoice liability, and payment clearing in General Ledger.'
    }
  ],
  businessExample: {
    title: 'Ordering factory steel parts vs. consulting services at Cedar Manufacturing Ltd',
    context:
      'In our illustrative company, Cedar buys both physical factory supplies (3-way match) and advisory services (2-way match).',
    walkthrough: [
      'Physical goods (3-Way): Plant supervisor submits a Requisition -> Buyer approves PO -> Warehouse records arrival in Receive Expected Shipments -> AP matches invoice to PO + Receipt -> Treasury pays supplier.',
      'Advisory services (2-Way): Finance submits a Requisition -> Buyer issues 2-way PO -> Receiving dock is skipped -> AP matches invoice directly to PO -> Treasury pays supplier.',
      'Blocked PO: If the Purchase Order fails or stalls in Purchasing Approval, Receiving cannot log expected shipments and Payables cannot match an invoice against it.'
    ],
    note: 'Illustrative P2P flows. Non-PO utility bills and procurement card expenses follow simplified AP/Expense paths outside PO matching.'
  },
  discoveryPrompts: [
    {
      question: 'Which spend categories require a formal PO before the supplier delivers, and which exceptions allow non-PO invoices?',
      businessExplanation:
        'Clear "No PO, No Pay" boundaries stop maverick spend while avoiding bureaucracy for regulated utilities or taxes.'
    },
    {
      question: 'Who is responsible for recording receipts when services or non-warehouse items are delivered directly to an office?',
      businessExplanation:
        'Using Self-Service Receiving or 2-way matching prevents invoices from sitting stuck waiting for a warehouse dock that never receives office services.'
    }
  ],
  fitGapOptions: [
    {
      option: '3-Way Matching for physical inventory/goods + 2-Way Matching for services',
      fitClassification: 'Standard fit',
      assumptions: 'Purchasing categories clearly distinguish physical goods from services.',
      evidenceNeeded: 'Category-to-match-level mapping approved by Procurement and AP.'
    },
    {
      option: 'Auto-creating POs from approved Requisitions linked to Blanket Purchase Agreements',
      fitClassification: 'Standard fit',
      assumptions: 'Negotiated supplier agreements exist with pre-approved pricing.',
      evidenceNeeded: 'Test Touchless Buying flow in a nonproduction pod.'
    }
  ],
  changeImpact: {
    downstreamRisk: [
      'Changing receipt accrual options (Accrue at Receipt vs. Accrue at Period End) directly impacts Inventory, Receipt Accounting, and AP clearing account reconciliations.',
      'Misaligned Inventory Organization to Business Unit relationships prevent Receive Expected Shipments from seeing PO lines.'
    ],
    approvals:
      'Require joint sign-off from Procurement Lead, Supply Chain / Warehouse Lead, and Financial Controller before changing P2P receipt routing or accrual policies.',
    rollbackOrRecovery:
      'Unapproved requisitions and POs can be edited or canceled. Received goods require Return to Supplier or Receipt Correction before canceling PO schedules; matched invoices must be un-matched or canceled first.'
  },
  testCases: [
    {
      category: 'Positive',
      scenario: 'Execute a 3-way goods Requisition -> PO -> Receive Expected Shipments -> Invoice -> Payment end to end.',
      expectedOutcome: 'All five document statuses close cleanly and Receipt Accrual clears to zero in GL.'
    },
    {
      category: 'Negative',
      scenario: 'Attempt to receive goods against an unapproved (Incomplete / Pending Approval) Purchase Order.',
      expectedOutcome: 'PO line does not appear in Receive Expected Shipments until PO status is Open.'
    },
    {
      category: 'Boundary',
      scenario: 'Process a 2-way service PO directly into Payables with zero warehouse receipts.',
      expectedOutcome: 'Invoice validates and pays cleanly without a receipt hold.'
    },
    {
      category: 'Regression',
      scenario: 'Verify partial receipt (60 of 100 units) followed by remaining receipt (40 units) and two partial supplier invoices.',
      expectedOutcome: 'Both partial invoices match accurately without overbilling beyond 100 units.'
    }
  ],
  sources: [
    {
      title: 'Implementing Procurement',
      release: 'Oracle Fusion Cloud Procurement (26B / oapro)',
      url: 'https://docs.oracle.com/en/cloud/saas/procurement/26b/oapro/implement-procurement.html'
    }
  ],
  limitations: [
    'This 3D campus models the core 5-station P2P sequence. Receipt Accounting, Cost Management inventory valuation, consignment inventory, and complex retainage/progress payment schedules require dedicated module configuration.'
  ]
};
