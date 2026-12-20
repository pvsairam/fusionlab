import type { CompleteLessonContent } from '../../types/curriculum';

export const referenceSetsLesson: CompleteLessonContent = {
  kind: 'complete',
  id: 'reference-sets',
  overline: 'ORACLE FUSION FOUNDATIONS · ENTERPRISE STRUCTURES',
  lead: 'Reference Data Sets (SetID partitioning) let an enterprise share common setup lists globally across all business units while isolating division-specific values where needed, without duplicating master data.',
  illustrativeCompany: 'Illustrative company: Cedar Manufacturing Ltd',
  sceneId: 'reference-sets',
  sceneEyebrow: 'INTERACTIVE REFERENCE DATA SHARING MODEL',
  sceneHeading: 'See how COMMON and BU-specific sets filter transaction lists.',
  sceneNote:
    'Illustrative SetID partitioning across Operations BU (OPS_SET), Corporate BU (CORP_SET), and the global COMMON Set. Each business unit sees COMMON plus its own assigned set.',
  businessPurpose: [
    'Imagine an enterprise with five business units. Most Payables payment terms (like Immediate and Net 30) are identical everywhere, while one manufacturing division needs specialized supplier terms (like Net 45 Plant Suppliers) and Corporate needs retainer terms (Net 60).',
    'Without Reference Data Sharing, consultants would either recreate every payment term five separate times or expose every BU to a cluttered global dropdown full of irrelevant values.',
    'Oracle Fusion solves this with Reference Data Sets. You put global standards in the predefined Common Set and put specialized values in custom BU sets. At transaction time, Fusion automatically merges the Common Set with the active Business Unit’s assigned set.'
  ],
  keyConcepts: [
    {
      term: 'Common Set (COMMON)',
      definition:
        'A predefined enterprise-wide Reference Data Set automatically visible across all business units. Put globally standardized values here so you maintain them once.',
      tone: 'ledger'
    },
    {
      term: 'Custom Reference Data Set',
      definition:
        'A user-defined set (such as OPS_SET or CORP_SET) created via Manage Reference Data Sets to isolate region-specific or division-specific configuration records.',
      tone: 'bu'
    },
    {
      term: 'Business Unit Default Set & Overrides',
      definition:
        'Every Business Unit has a Default Reference Data Set assigned during Manage Business Unit, which can be overridden per reference data object (for example, Payment Terms vs. Locations) using Manage Business Unit Set Assignment.',
      tone: 'legal'
    },
    {
      term: 'Determinant (SetID Filtering)',
      definition:
        'The runtime context (typically Business Unit) that Oracle uses to filter list-of-values (LOV) dropdowns to COMMON plus the BU’s assigned set.',
      tone: 'neutral'
    }
  ],
  setupTiming:
    'Design your Reference Data Set strategy before creating Business Units and loading shared setup data (Payables Payment Terms, Receivables Transaction Types, HCM Locations, Jobs, Grades, and Departments).',
  setupSteps: [
    {
      phase: '1. Sharing Strategy',
      taskName: 'Classify global vs. BU-specific reference objects',
      navigation: 'Enterprise design workshop (Financials & HCM leads)',
      detail:
        'Identify which setup objects should live in Common Set globally versus which genuinely require BU-specific isolation.'
    },
    {
      phase: '2. Create Sets',
      taskName: 'Manage Reference Data Sets',
      navigation: 'Setup and Maintenance > Financials / Workforce Deployment > Enterprise Profile',
      detail:
        'Create only the custom Reference Data Sets truly needed (for example, OPS_SET and CORP_SET). Keep the predefined Common Set for shared standards.'
    },
    {
      phase: '3. Assign Default & Overrides',
      taskName: 'Manage Business Unit & Manage Business Unit Set Assignment',
      navigation: 'Setup and Maintenance > Financials > Organization Structures',
      detail:
        'Select each BU’s Default Set when creating the BU, then use Manage Business Unit Set Assignment to override specific reference data objects (such as Customer Account Site, Payables Payment Terms, or Locations) where needed.',
      prerequisite: 'Reference Data Sets and Business Units created.'
    },
    {
      phase: '4. Assign Records to Sets',
      taskName: 'Assign Set Codes on Reference Objects (e.g., Manage Payment Terms)',
      navigation: 'Relevant module setup task (Payables, Receivables, Core HR)',
      detail:
        'Tag each payment term, location, job, or transaction type with COMMON or the appropriate custom set code.'
    }
  ],
  businessExample: {
    title: 'Filtering payment terms for Operations BU and Corporate BU',
    context:
      'In our illustrative company, Cedar Manufacturing Ltd creates OPS_SET for Operations BU and CORP_SET for Corporate BU, alongside the predefined COMMON set.',
    walkthrough: [
      'Immediate and Net 30 are tagged with COMMON so both Operations BU and Corporate BU see them immediately without duplication.',
      'Net 45 (Plant Suppliers) is tagged with OPS_SET, while Net 60 (Corporate Retainer) is tagged with CORP_SET.',
      'When an AP clerk creates an invoice in Operations BU, the payment terms dropdown shows Immediate, Net 30, and Net 45 (Plant Suppliers) while hiding Net 60 (Corporate Retainer). Moving Net 45 into COMMON immediately makes it visible to Corporate BU too.'
    ],
    note: 'Illustrative example. Not every Oracle setup object supports SetID partitioning; verify per-object support in Oracle documentation before designing custom sets.'
  },
  discoveryPrompts: [
    {
      question: 'Which setup values (payment terms, jobs, grades, locations, transaction types) must be shared enterprise-wide versus restricted to one division?',
      businessExplanation:
        'Defaulting to Common Set wherever possible prevents duplicate data maintenance and simplifies cross-BU reporting and transfers.'
    },
    {
      question: 'If an employee transfers between two Business Units, should their Job and Grade codes stay identical?',
      businessExplanation:
        'In HCM, putting Jobs and Grades in Common Set avoids broken job/grade mappings during intra-company transfers.'
    },
    {
      question: 'Who governs adding new values to the Common Set versus BU-specific sets?',
      businessExplanation:
        'Because Common Set changes appear across every BU immediately, central governance prevents one team from polluting global dropdowns.'
    }
  ],
  fitGapOptions: [
    {
      option: 'Common Set default with targeted BU-specific sets only for genuinely isolated objects',
      fitClassification: 'Standard fit',
      assumptions: 'Most master setup lists can be standardized across the enterprise.',
      evidenceNeeded: 'Object-by-object Reference Data Sharing matrix approved by Financials and HCM leads.'
    },
    {
      option: 'Separate Reference Data Set per Business Unit for every object',
      fitClassification: 'Conditional fit',
      assumptions: 'High regulatory or divisional independence justifies duplicating and maintaining separate lists per BU.',
      evidenceNeeded: 'Confirmed maintenance staffing plan and HCM transfer impact assessment.'
    },
    {
      option: 'Using Reference Data Sets to restrict sensitive transactional data (like invoices)',
      fitClassification: 'Process change',
      assumptions: 'Reference Data Sets partition setup/reference lists, NOT transactional security; transactional access is controlled by Business Units and Data Access for Users.',
      evidenceNeeded: 'Review security model using Manage Data Access for Users.'
    }
  ],
  changeImpact: {
    downstreamRisk: [
      'Changing a Business Unit’s assigned Reference Data Set for an object after transactions exist can make previously used values disappear from dropdowns on open transactions or supplier sites.',
      'Over-fragmenting sets (creating dozens of unnecessary sets) multiplies setup effort and causes missing LOV values during UAT and production.',
      'In HCM, assigning Jobs, Grades, or Locations to isolated sets instead of Common Set complicates worker transfers across Business Units.'
    ],
    approvals:
      'Require sign-off from Enterprise Architecture, Financials Lead, and HCM Core HR Lead before modifying Business Unit Set Assignments in production.',
    rollbackOrRecovery:
      'Before moving records or reassigning a BU’s set code, export active reference records and verify open supplier sites, customer sites, and worker assignments. If a reassignment hides required records, restore the prior set assignment or add the missing records to the active set.'
  },
  testCases: [
    {
      category: 'Positive',
      scenario: 'Open Payables invoice entry in Operations BU (assigned OPS_SET) and inspect Payment Terms dropdown.',
      expectedOutcome: 'Shows COMMON terms (Immediate, Net 30) plus OPS_SET term (Net 45).'
    },
    {
      category: 'Negative',
      scenario: 'Check if Corporate BU’s isolated term (Net 60 in CORP_SET) appears in Operations BU.',
      expectedOutcome: 'Net 60 (CORP_SET) is hidden in Operations BU.'
    },
    {
      category: 'Boundary',
      scenario: 'Reassign Net 45 (Plant Suppliers) from OPS_SET to COMMON and re-check Corporate BU.',
      expectedOutcome: 'Corporate BU now sees Net 45 immediately alongside COMMON and CORP_SET records.'
    },
    {
      category: 'Regression',
      scenario: 'Verify existing supplier sites and HCM worker locations remain selectable after adding a new custom set for a new BU.',
      expectedOutcome: 'Existing BUs experience zero disruption to their LOV dropdowns.'
    }
  ],
  sources: [
    {
      title: 'Implementing Applications: Reference Data Sharing and Reference Data Sets',
      release: 'Oracle Fusion Cloud Applications Common (26B / facia)',
      url: 'https://docs.oracle.com/en/cloud/saas/applications-common/26b/facia/implementing-applications.pdf'
    },
    {
      title: 'Implementing Enterprise Structures and General Ledger: Business Unit Set Assignments',
      release: 'Oracle Fusion Cloud Financials (26D / faigl)',
      url: 'https://docs.oracle.com/en/cloud/saas/financials/26d/faigl/ledgers-legal-entities-balancing-segments-and-business-units.html'
    }
  ],
  limitations: [
    'This 3D scene illustrates Business Unit determinant filtering across three sample objects (Payment Terms, Locations, and AR Transaction Types). Verify exact set-enabled objects and determinant types (such as Asset Book or Cost Organization) for your release.'
  ]
};
