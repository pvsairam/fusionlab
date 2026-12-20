import type { CompleteLessonContent } from '../../types/curriculum';

export const changeRiskLesson: CompleteLessonContent = {
  kind: 'complete',
  id: 'change-risk',
  overline: 'ORACLE FUSION FOUNDATIONS · IMPLEMENTATION METHODOLOGY',
  lead: 'Every production configuration change sits inside a dependency network. Assessing downstream impact on transactions, security, reporting, and integrations before touching production prevents costly outages.',
  illustrativeCompany: 'Illustrative engagement: Cedar Manufacturing Cloud Operations',
  sceneId: 'change-risk',
  sceneEyebrow: 'INTERACTIVE CONFIGURATION DEPENDENCY & RISK HUB',
  sceneHeading: 'Inspect blast radius and production release gates.',
  sceneNote:
    'Illustrative change-governance dependency map (not an automated Oracle impact tool). Demonstrates how low-, medium-, and high-risk setup changes ripple across Fusion.',
  businessPurpose: [
    'In Oracle Fusion Cloud, setup objects rarely operate in isolation. Changing a single Payables tolerance, BPM approval rule, value set, or role privilege can ripple immediately into active user transactions, scheduled ESS jobs, OTBI dashboards, and external integrations.',
    'Even more importantly, not all Oracle configuration changes are reversible: adding a new Lookup code is low-risk and easy to end-date, whereas changing deployed Chart of Accounts segments, Primary Ledger 4Cs, or active HCM employment models after go-live is unsupported or severely disruptive.',
    'Treating every production change as a proportionate engineering review (baseline capture -> nonproduction regression -> rollback plan -> approval) turns reactive firefighting into predictable operations.'
  ],
  keyConcepts: [
    {
      term: 'Dependency Network (Blast Radius)',
      definition:
        'Four downstream areas to inspect before changing any setup: Active Transactions, Security & Roles, Reporting (OTBI / BI Publisher / Essbase), and Integrations / ESS Scheduled Processes.',
      tone: 'legal'
    },
    {
      term: 'Reversibility Classification',
      definition:
        'Distinguishes safe additive changes (such as new lookup values), bounded operational changes (such as invoice tolerances), and irreversible structural changes (such as COA segments or ledger currencies).',
      tone: 'ledger'
    },
    {
      term: 'Configuration Migration (FSM)',
      definition:
        'Functional Setup Manager Export and Import Setup Data packages allow capturing current baseline configurations and migrating verified setup consistently from TEST to PROD.',
      tone: 'bu'
    },
    {
      term: 'Nonproduction Regression & Sign-Off',
      definition:
        'Executing positive, negative, boundary, and end-to-end regression cases in a recently cloned nonproduction pod with explicit business owner sign-off before production promotion.',
      tone: 'neutral'
    }
  ],
  setupTiming:
    'Apply this impact and risk review before EVERY post-go-live production configuration change, quarterly Oracle release uptake, or major project cutover.',
  setupSteps: [
    {
      phase: '1. Baseline Snapshot',
      taskName: 'Export Current Setup via Functional Setup Manager',
      navigation: 'Setup and Maintenance > Manage Configuration Packages / Export Setup Data',
      detail:
        'Capture the exact pre-change setup state and document the before-and-after delta clearly.'
    },
    {
      phase: '2. Dependency Review',
      taskName: 'Assess Transactions, Security, Reports, and Integrations',
      navigation: 'Change Advisory Checklist (Functional + Technical Leads)',
      detail:
        'Check open unposted transactions, user roles, OTBI subject areas, BIP data models, FBDI/REST payloads, and scheduled ESS jobs.'
    },
    {
      phase: '3. Nonproduction Regression',
      taskName: 'Execute Baseline + Changed Scenarios in TEST Pod',
      navigation: 'Nonproduction Fusion Cloud Clone',
      detail:
        'Run positive, negative, boundary, and cross-module regression tests and confirm whether rollback or recovery steps actually work.'
    },
    {
      phase: '4. Approval & Promotion',
      taskName: 'CAB Sign-Off, Controlled Cutover & Post-Change Smoke Test',
      navigation: 'Production Change Window',
      detail:
        'Obtain formal approvals, migrate during an agreed maintenance window, and execute immediate post-change verification.'
    }
  ],
  businessExample: {
    title: 'Evaluating three production change requests at Cedar Manufacturing',
    context:
      'In our illustrative operations team, three setup requests arrive in the same week.',
    walkthrough: [
      'Low Risk (New Lookup Value): Adding a new expense reason code affects targeted dropdowns only, is easily end-dated if unused, and passes quick nonproduction testing.',
      'Medium Risk (Invoice Tolerance Update): Lowering ordered quantity tolerance from 5% to 2% impacts AP hold queues and matching reports; reversible by restoring 5% and re-validating open invoices.',
      'High Structural Risk (Modify Deployed COA Segment): Attempting to change Chart of Accounts segment length after transactions exist is unsupported and impacts every subledger, report, and integration; blocked immediately at governance review.'
    ],
    note: 'Illustrative governance examples. Always verify exact reversibility rules for specific Oracle tasks in official Oracle documentation and a nonproduction pod.'
  },
  discoveryPrompts: [
    {
      question: 'Which open transactions, scheduled jobs, or external integrations depend on this setup object today?',
      businessExplanation:
        'Checking active in-flight transactions (like open POs, unposted journals, or active payroll runs) prevents mid-cycle breaks.'
    },
    {
      question: 'If this change causes an unexpected issue 30 minutes after go-live, what is our exact tested rollback or recovery step?',
      businessExplanation:
        'Never assume "we will just change it back" without verifying whether Oracle actually permits reverting that field once transactions touch it.'
    }
  ],
  fitGapOptions: [
    {
      option: 'Standard FSM Setup Export/Import + Nonproduction Regression Gate',
      fitClassification: 'Standard fit',
      assumptions: 'Nonproduction pod is refreshed regularly so testing reflects production setup.',
      evidenceNeeded: 'FSM export snapshot, signed test evidence, and rollback runbook.'
    },
    {
      option: 'Emergency direct-to-production configuration edits without testing',
      fitClassification: 'Process change',
      assumptions: 'Unverified production changes introduce high outage and audit risk.',
      evidenceNeeded: 'Establish a fast-track nonproduction emergency test procedure instead of bypassing testing.'
    }
  ],
  changeImpact: {
    downstreamRisk: [
      'Skipping nonproduction testing masks hidden dependencies in SLA account derivation, BPM approval routing, or REST/FBDI integrations.',
      'Treating irreversible structural configurations (COA, Primary Ledger, active HCM employment models) as routine edits can require costly re-implementation.'
    ],
    approvals:
      'Require proportionate sign-off: Functional Lead for Low risk; Process Owner + CAB for Medium risk; Executive Sponsor + Architecture Board for High structural changes.',
    rollbackOrRecovery:
      'Keep dated FSM setup exports and document explicit recovery paths (re-import prior setup, end-date additive values, reverse posted journals, or re-validate open subledger transactions).'
  },
  testCases: [
    {
      category: 'Positive',
      scenario: 'Test an additive lookup change in TEST, confirm expected LOV visibility, and promote cleanly via FSM.',
      expectedOutcome: 'Change works with zero disruption to unrelated modules.'
    },
    {
      category: 'Negative',
      scenario: 'Submit a change request to Production without completed nonproduction regression test evidence.',
      expectedOutcome: 'Production release gate blocks promotion until TEST verification is signed off.'
    },
    {
      category: 'Boundary',
      scenario: 'Test a medium-risk tolerance change against open unvalidated invoices and verify rollback to original percentage.',
      expectedOutcome: 'Both forward change and rollback produce predictable, auditable hold behavior.'
    },
    {
      category: 'Regression',
      scenario: 'Run end-to-end P2P, O2C, Create Accounting, OTBI reports, and key integrations after a shared setup change.',
      expectedOutcome: 'No unintended failures across downstream modules or integrations.'
    }
  ],
  sources: [
    {
      title: 'Implementing Applications: Functional Setup Manager and Setup Data Migration',
      release: 'Oracle Fusion Cloud Applications Common (26B / facia)',
      url: 'https://docs.oracle.com/en/cloud/saas/applications-common/26b/facia/implementing-applications.pdf'
    }
  ],
  limitations: [
    'This 3D hub is an educational consulting checklist, not an automated Oracle Fusion impact analyzer. Always validate setup dependencies in a nonproduction clone of the client environment.'
  ]
};
