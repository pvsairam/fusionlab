import type { CompleteLessonContent } from '../../types/curriculum';

export const invoiceMatchingLesson: CompleteLessonContent = {
  kind: 'complete',
  id: 'invoice-tolerance',
  overline: 'ORACLE FUSION FINANCIALS · ACCOUNTS PAYABLE',
  lead: 'Invoice matching compares a supplier bill against the purchase order and goods receipt before money leaves the company. Tolerances define how much variance is acceptable before validation places a matching hold.',
  illustrativeCompany: 'Illustrative company: Cedar Manufacturing Ltd',
  sceneId: 'invoice-tolerance',
  sceneEyebrow: 'INTERACTIVE MATCHING & TOLERANCE MODEL',
  sceneHeading: 'Compare ordered, received, and invoiced quantities.',
  sceneNote:
    'Illustrative quantity-based matching model (2-way and 3-way) for a single purchase order schedule line. Actual Oracle invoice validation also evaluates price, amount, tax, and other configured holds.',
  businessPurpose: [
    'When a supplier sends an invoice for materials or services, Accounts Payable needs proof that the company actually ordered the items and received what is being billed. Invoice matching automates that comparison between Payables and Procurement.',
    'Minor real-world variances happen frequently, such as bulk raw materials arriving slightly over or under the ordered weight. Without tolerances, every small rounding or shipping difference would freeze payment and overload AP clerks. Without upper limits, suppliers could overbill unchecked.',
    'Invoice tolerances let Finance and Procurement set explicit numerical boundaries. During the Invoice Validation process, Oracle evaluates matched lines against those boundaries and automatically places a matching hold whenever a variance exceeds the allowed threshold.'
  ],
  keyConcepts: [
    {
      term: 'Match Approval Levels (2-Way, 3-Way, 4-Way)',
      definition:
        'Determines which documents must reconcile before payment. 2-Way compares Purchase Order and Invoice (common for services). 3-Way adds the Goods Receipt (standard for physical goods). 4-Way adds Quality Inspection acceptance.',
      tone: 'ledger'
    },
    {
      term: 'Quantity-Based Tolerances',
      definition:
        'Used when the match basis is Quantity. Ordered Percentage caps how much more than the PO ordered quantity can be billed. Received Percentage caps how much more than the received quantity can be billed. Maximum Ordered and Maximum Received set absolute unit caps.',
      tone: 'bu'
    },
    {
      term: 'Zero vs. Blank Tolerance Rule',
      definition:
        'According to Oracle Payables documentation, entering 0 for a percentage tolerance allows zero variance (any excess triggers a hold). Leaving an active tolerance field blank allows infinite variance for that check.',
      tone: 'legal'
    },
    {
      term: 'Matching Hold & Resolution',
      definition:
        'When Invoice Validation detects a breach, Payables places a matching hold on the invoice. Held invoices cannot be paid until resolved by recording a missing receipt, revising the PO, adjusting or crediting the invoice, or releasing the hold by an authorized user.',
      tone: 'neutral'
    }
  ],
  setupTiming:
    'Configure invoice tolerance templates during Payables and Procurement design, after defining business units and invoice options, and assign them to supplier sites before supplier conversion and UAT.',
  setupSteps: [
    {
      phase: '1. Policy Agreement',
      taskName: 'Align 2-Way / 3-Way / 4-Way policy and variance limits',
      navigation: 'Client design workshop (Finance, Procurement, Receiving)',
      detail:
        'Decide which purchasing categories require goods receipts, which tolerances should be 0% versus a small percentage, and who has authority to release matching holds.'
    },
    {
      phase: '2. Tolerance Templates',
      taskName: 'Manage Invoice Tolerances',
      navigation: 'Setup and Maintenance > Financials > Payables',
      detail:
        'Create quantity-based and amount-based tolerance templates (such as Ordered Percentage, Maximum Ordered, Received Percentage, Maximum Received, and Price Percentage). Double check that fields intended to be strict are set to 0 rather than left blank.',
      prerequisite: 'Payables functional area enabled.'
    },
    {
      phase: '3. Business Unit Defaults',
      taskName: 'Manage Invoice Options',
      navigation: 'Setup and Maintenance > Financials > Payables (scoped by Business Unit)',
      detail:
        'Review invoice matching defaults and hold behavior at the business unit level, which act as fallback when no supplier site tolerance is assigned.',
      prerequisite: 'Payables Business Unit configured.'
    },
    {
      phase: '4. Supplier Site Assignment',
      taskName: 'Manage Suppliers > Sites > Invoicing',
      navigation: 'Procurement > Suppliers > Manage Suppliers',
      detail:
        'Assign the applicable Quantity Tolerance template, Amount Tolerance template, and Match Approval Level to each supplier site. PO schedules inherit defaults and can be overridden when justified.',
      prerequisite: 'Tolerance templates created and supplier sites active.'
    },
    {
      phase: '5. Monitoring & Hold Governance',
      taskName: 'Payables Matching Hold Detail Report',
      navigation: 'Tools > Scheduled Processes',
      detail:
        'Schedule or run the Payables Matching Hold Detail Report to monitor recurring supplier variances and review hold release history.'
    }
  ],
  businessExample: {
    title: 'Receiving steel fasteners at Cedar Manufacturing Ltd',
    context:
      'In our illustrative scenario, Cedar Manufacturing issues a 3-way matched Purchase Order for 100 cartons of steel fasteners. The supplier site is assigned a 5% Ordered Percentage tolerance and a 5% Received Percentage tolerance.',
    walkthrough: [
      'The warehouse receives 96 cartons and records the goods receipt in Receiving. The supplier submits an invoice for 106 cartons.',
      'During Invoice Validation, Payables compares 106 billed cartons against the ordered ceiling of 105 cartons (100 + 5%) and the received ceiling of 100.8 cartons (96 + 5%).',
      'Both ceilings are exceeded, so Payables places matching holds and blocks the invoice from payment selection. If the warehouse later receives the remaining 10 cartons (bringing receipts to 106) and the buyer approves a PO quantity update or authorized hold resolution, re-validating clears the hold.'
    ],
    note: 'Illustrative scenario isolating quantity tolerances. Real validation also checks unit price variance, distribution variance, tax, and budgetary control if enabled.'
  },
  discoveryPrompts: [
    {
      question: 'Which purchases require a warehouse receipt before Accounts Payable can pay, and which are service invoices matched 2-way?',
      businessExplanation:
        'Separating physical goods (3-way) from intangible services (2-way) prevents AP clerks from waiting on receipts that receiving docks never create.'
    },
    {
      question: 'What small variance is cheaper to accept automatically than to investigate manually?',
      businessExplanation:
        'A tiny tolerance on high-volume commodities reduces manual hold rework, while a 0% tolerance protects high-value or strictly audited contracts.'
    },
    {
      question: 'Who is permitted to manually release a matching hold, and must the release require a reason code or approval?',
      businessExplanation:
        'Segregation of duties matters: the person entering supplier invoices should generally not have unrestricted power to override quantity or price holds.'
    }
  ],
  fitGapOptions: [
    {
      option: 'Standard Supplier Site Tolerance Templates with BU Fallback',
      fitClassification: 'Standard fit',
      assumptions: 'Variance policies can be grouped cleanly by supplier type or purchasing category.',
      evidenceNeeded: 'List of tolerance templates mapped to supplier groups and tested across 2-way and 3-way POs.'
    },
    {
      option: 'Different tolerances by Purchasing Category, Currency, or Legal Entity',
      fitClassification: 'Conditional fit',
      assumptions: 'Requires configuring Payables matching rules or differentiated supplier site assignments depending on release capabilities.',
      evidenceNeeded: 'Verify exact Compliance and Controls matching rule attributes available in the client release.'
    },
    {
      option: 'Apply quantity tolerance to freight or miscellaneous invoice lines',
      fitClassification: 'Validate gap',
      assumptions: 'Oracle documentation notes that freight and miscellaneous lines are generally not supported natively as part of standard invoice matching tolerance setups.',
      evidenceNeeded: 'Test freight line handling in a nonproduction pod and agree on an AP policy for freight variances.'
    }
  ],
  changeImpact: {
    downstreamRisk: [
      'Raising tolerances weakens financial controls and can allow unnoticed supplier overbilling to pass directly to payment runs.',
      'Tightening tolerances or setting them to 0% without preparing Receiving and Procurement increases held invoices, risking late-payment penalties and missed early-payment discounts.',
      'Accidentally leaving an active tolerance field blank removes the ceiling altogether (infinite variance allowed), creating an audit finding.'
    ],
    approvals:
      'Require joint sign-off from the Accounts Payable Manager, Procurement Lead, and Internal Controls / Audit before changing tolerance templates in production.',
    rollbackOrRecovery:
      'Tolerance template changes apply when Invoice Validation runs on invoices. To revert an unintended change, restore the prior tolerance percentage values on the template, re-validate open un-paid invoices, and inspect the Payables Matching Hold Detail Report for any invoices paid during the exposure window.'
  },
  testCases: [
    {
      category: 'Positive',
      scenario: '3-way match: PO = 100, Receipt = 100, Invoice = 103, Ordered Tol = 5%, Received Tol = 5%.',
      expectedOutcome: 'Invoice Validation passes with no quantity matching hold; invoice is eligible for payment.'
    },
    {
      category: 'Negative',
      scenario: '3-way match: PO = 100, Receipt = 96, Invoice = 106, Ordered Tol = 5%, Received Tol = 5%.',
      expectedOutcome: 'Validation places ordered and received quantity matching holds and blocks payment.'
    },
    {
      category: 'Boundary',
      scenario: 'Test exact ceiling (Invoice = 105 with 5% tolerance on PO 100), strict zero tolerance (0% with Invoice = 101), and blank tolerance (no value entered with Invoice = 120).',
      expectedOutcome: 'Exact 105 passes; 101 at 0% triggers hold; blank tolerance allows 120 without triggering that specific check.'
    },
    {
      category: 'Regression',
      scenario: 'Switch a service PO line to 2-way matching with Receipt = 0 and Invoice = 100, while keeping physical goods POs at 3-way.',
      expectedOutcome: '2-way service invoice validates without requiring a receipt; 3-way physical goods invoice still holds until receipt is recorded.'
    }
  ],
  sources: [
    {
      title: 'Implementing Payables Invoice to Pay: Invoice Tolerances',
      release: 'Oracle Fusion Cloud Financials (25D / fappp)',
      url: 'https://docs.oracle.com/en/cloud/saas/financials/25d/fappp/invoice-tolerances.html',
      note: 'Documents quantity and amount tolerances, zero vs. blank behavior, and supplier site assignment.'
    },
    {
      title: 'Oracle Fusion Cloud Financials: Payables Documentation Library',
      release: 'Oracle Fusion Cloud Financials (26D)',
      url: 'https://docs.oracle.com/en/cloud/saas/financials/',
      note: 'Confirm whether release-specific Compliance and Controls matching rules are enabled in your pod.'
    }
  ],
  limitations: [
    'This 3D model isolates quantity matching (2-way and 3-way) and ordered/received percentage tolerances. It does not simulate 4-way inspection acceptance, unit price tolerances, tax variances, or currency conversion differences.',
    'Whether a matching hold also prevents subledger accounting depends on hold setup and accounting options; validate exact hold accounting behavior in a nonproduction instance.'
  ]
};
