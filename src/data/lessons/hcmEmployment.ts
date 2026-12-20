import type { CompleteLessonContent } from '../../types/curriculum';

export const hcmEmploymentLesson: CompleteLessonContent = {
  kind: 'complete',
  id: 'employment',
  overline: 'ORACLE FUSION HCM · CORE HR',
  lead: 'In Oracle Fusion Cloud HCM, a person is not simply a single job title. The two-tier employment model separates the legal tie to an employer (Work Relationship) from the specific role performed day to day (Assignment).',
  illustrativeCompany: 'Illustrative company: Cedar Manufacturing Ltd',
  sceneId: 'employment',
  sceneEyebrow: 'INTERACTIVE TWO-TIER EMPLOYMENT MODEL',
  sceneHeading: 'Explore work relationships, assignments, and role changes.',
  sceneNote:
    'Illustrative two-tier employment structure for Cedar Manufacturing Ltd. Shows Single Assignment vs. Multiple Assignments and an effective-dated Change Assignment transfer/promotion.',
  businessPurpose: [
    'Organizations frequently move people between departments, promote them to new jobs, change their work location, or ask them to hold two concurrent roles within the same company. If HR software treated every career change as a brand-new employee record, service history, payroll balances, and statutory reporting would break.',
    'Oracle Fusion Cloud HCM solves this with the two-tier employment model. A single global Person record anchors identity. Beneath it, Tier 1 is the Work Relationship linking that person to a Legal Employer. Tier 2 is the Assignment holding operational details such as Business Unit, Department, Job, Position, Grade, Manager, and Location.',
    'Because the operational role lives on the Assignment rather than the Work Relationship, routine promotions and department transfers update the Assignment with a new effective date while preserving the legal employment relationship intact.'
  ],
  keyConcepts: [
    {
      term: 'Person Record',
      definition:
        'The enterprise-wide identity of an individual (name, person number, date of birth, national identifiers). A person exists once even if they hold multiple work relationships over time or across legal employers.',
      tone: 'neutral'
    },
    {
      term: 'Work Relationship (Tier 1)',
      definition:
        'The legal association between a Person and a Legal Employer, classified by worker type (such as Employee, Contingent Worker, or Pending Worker). Once created, the Legal Employer and Worker Type cannot be edited directly.',
      tone: 'legal'
    },
    {
      term: 'Assignment (Tier 2)',
      definition:
        'The operational role a worker performs within a work relationship. Every work relationship requires at least one assignment, and one assignment is designated as the Primary Assignment. Assignments link to Business Unit, Department, Job, Position, Grade, and Location.',
      tone: 'bu'
    },
    {
      term: 'Two-Tier Employment Model Options',
      definition:
        'Configured at enterprise level and optionally overridden by legal employer: Single Assignment, Single Assignment with Contract, Multiple Assignments, or Multiple Contracts with Single Assignment.',
      tone: 'ledger'
    }
  ],
  setupTiming:
    'Decide and configure the employment model at enterprise and legal employer levels before hiring workers, loading data conversions, or configuring Payroll, Absence, and HCM data security.',
  setupSteps: [
    {
      phase: '1. Enterprise Default',
      taskName: 'Manage Enterprise HCM Information',
      navigation: 'Setup and Maintenance > Workforce Deployment > Enterprise Profile',
      detail:
        'Select the default enterprise two-tier employment model (for example, Single Assignment or Multiple Assignments) and review position synchronization and assignment numbering rules.'
    },
    {
      phase: '2. Legal Employer Override',
      taskName: 'Manage Legal Entity HCM Information',
      navigation: 'Setup and Maintenance > Workforce Deployment > Legal Structures',
      detail:
        'Designate legal entities as Legal Employers and, if a specific country or subsidiary requires a different employment model (such as contracts or multiple assignments), configure the override here.',
      prerequisite: 'Legal entities defined and designated as Legal Employers.'
    },
    {
      phase: '3. Workforce Structures',
      taskName: 'Manage Departments, Manage Jobs, Manage Positions, Manage Locations',
      navigation: 'Setup and Maintenance > Workforce Deployment > Workforce Structures',
      detail:
        'Create the Business Units, Departments, Jobs, Positions, Grades, and Locations that assignments reference during hire and transfer.'
    },
    {
      phase: '4. Lifecycle Actions & Security',
      taskName: 'Manage Actions, Manage Action Reasons, HCM Data Roles',
      navigation: 'Setup and Maintenance > Workforce Deployment > Workforce Lifecycle & Security',
      detail:
        'Configure business-facing actions and reasons (such as Hire, Promotion, Transfer, Add Assignment) and verify line manager and HR specialist data access.'
    },
    {
      phase: '5. Day-to-Day Role Update',
      taskName: 'Change Assignment',
      navigation: 'My Client Groups > Employment > Change Assignment (or My Team for Line Managers)',
      detail:
        'Process effective-dated promotions, department transfers, manager changes, and location moves without ending the underlying Work Relationship.'
    }
  ],
  businessExample: {
    title: 'Promoting and expanding Anika Sharma at Cedar Manufacturing Ltd',
    context:
      'In our illustrative scenario, Cedar Manufacturing Ltd is configured as a Legal Employer using the Two-Tier Multiple Assignments model.',
    walkthrough: [
      'Initial Hire (01 Apr 2024): HR hires Anika Sharma (Person #1042) as an Employee of Cedar Manufacturing Ltd. Fusion creates her Tier 1 Work Relationship and automatically creates Primary Assignment E1042-1 (Operations BU, Procurement, Buyer, Position BUY-01, Bengaluru Plant).',
      'Change Assignment (01 Oct 2025): Anika is promoted to Senior Buyer in Strategic Sourcing at Bengaluru HQ (Corporate BU, Position SBUY-04, Grade G6). Because she remains employed by the same Legal Employer, HR runs Change Assignment. Her assignment updates effective 01 Oct 2025 while her Person record and Work Relationship stay continuous.',
      'Secondary Assignment (15 Jan 2026): Anika takes on an additional part-time Plant Safety Coordinator role. Under Multiple Assignments, HR adds Secondary Assignment E1042-2 while keeping E1042-1 as her Primary Assignment. If Cedar had selected Single Assignment, this concurrent second assignment would be blocked.'
    ],
    note: 'Illustrative scenario. Moving an employee to a different Legal Employer requires a Global Transfer (creating a new Work Relationship) rather than Change Assignment.'
  },
  discoveryPrompts: [
    {
      question: 'Can an employee hold two concurrent roles within the same legal employer at the same time (for example, split across two departments or shifts)?',
      businessExplanation:
        'If concurrent roles occur in the business, you need Multiple Assignments at the enterprise or legal employer level; Single Assignment permits only one active assignment per work relationship.'
    },
    {
      question: 'Do local labor laws require tracking formal written employment contracts with start dates, extensions, and contract types?',
      businessExplanation:
        'Countries with statutory contract tracking often need Single Assignment with Contract or Multiple Contracts with Single Assignment rather than plain Single Assignment.'
    },
    {
      question: 'When an employee moves between divisions, do they stay under the same legal company or move to a different legal employer?',
      businessExplanation:
        'Moves inside the same legal employer use Change Assignment or Transfer; moves across legal employers require a Global Transfer that creates a new Work Relationship and impacts Payroll and statutory tax reporting.'
    }
  ],
  fitGapOptions: [
    {
      option: 'Two-Tier Single Assignment as default, with Multiple Assignments override only for specific Legal Employers',
      fitClassification: 'Standard fit',
      assumptions: 'Only selected subsidiaries or operational groups need concurrent assignments.',
      evidenceNeeded: 'Country-by-country employment matrix reviewed by HR Operations and Payroll leads.'
    },
    {
      option: 'Enable Multiple Assignments across the entire enterprise',
      fitClassification: 'Conditional fit',
      assumptions: 'Downstream Payroll, Absence, Time and Labor, Benefits, and OTBI reports are designed and tested for multi-assignment workers.',
      evidenceNeeded: 'Impact review of primary-assignment-only integrations, manager security profiles, and payroll costing splits.'
    },
    {
      option: 'Using Change Assignment to switch a worker to a different Legal Employer',
      fitClassification: 'Process change',
      assumptions: 'Legal Employer is immutable on an existing Work Relationship; changing Legal Employer requires a Global Transfer.',
      evidenceNeeded: 'Demonstrate Global Transfer versus Change Assignment in a nonproduction pod with Payroll and HR teams.'
    }
  ],
  changeImpact: {
    downstreamRisk: [
      'Switching fundamental employment models is restricted once active work relationships exist in the enterprise or legal employer; confirm allowed transitions for your release before committing.',
      'Changing an assignment Business Unit, Department, or Position affects approval routing, HCM data security visibility, manager hierarchy, absence eligibility, and payroll costing.',
      'Enabling Multiple Assignments impacts reporting queries and integrations that assume one row per person.'
    ],
    approvals:
      'Require sign-off from the Global HR Lead, Payroll Lead, HCM Security Lead, and Integration Architect before locking the employment model or altering position synchronization rules.',
    rollbackOrRecovery:
      'A mistaken date-effective Change Assignment can generally be corrected or deleted in Employment History before payroll calculation runs, subject to security and downstream locks. In contrast, changing an employment model after go-live is not trivially reversible; always test employment model choices thoroughly in a nonproduction instance first.'
  },
  testCases: [
    {
      category: 'Positive',
      scenario: 'Hire a new employee into Cedar Manufacturing Ltd, then run Change Assignment to update Department, Job, Position, and Location.',
      expectedOutcome: 'Work Relationship remains continuous with original hire date; Assignment shows effective-dated history of both roles.'
    },
    {
      category: 'Negative',
      scenario: 'Under a Single Assignment legal employer, attempt to add a second concurrent assignment under the same Work Relationship.',
      expectedOutcome: 'Action is unavailable or blocked because Single Assignment permits only one assignment per work relationship.'
    },
    {
      category: 'Boundary',
      scenario: 'Under Multiple Assignments, add Secondary Assignment E1042-2 and verify Primary Assignment flag remains on E1042-1.',
      expectedOutcome: 'Both assignments exist under the same Work Relationship with exactly one designated primary assignment.'
    },
    {
      category: 'Regression',
      scenario: 'After Change Assignment updates Business Unit and Manager, verify line manager self-service visibility, approval routing, and payroll costing.',
      expectedOutcome: 'New manager sees the updated assignment, prior manager loses access per security profile, and payroll costing reflects the new department.'
    }
  ],
  sources: [
    {
      title: 'Implementing Global Human Resources: Employment Model',
      release: 'Oracle Fusion Cloud HCM (faigh)',
      url: 'https://docs.oracle.com/en/cloud/saas/human-resources/faigh/employment-model.html',
      note: 'Covers two-tier employment model options (Single Assignment, Single Assignment with Contract, Multiple Assignments, Multiple Contracts with Single Assignment).'
    },
    {
      title: 'Using Global Human Resources: Work Relationships and Assignments',
      release: 'Oracle Fusion Cloud HCM (faigh)',
      url: 'https://docs.oracle.com/en/cloud/saas/human-resources/faigh/overview-of-global-human-resources.html',
      note: 'Verify exact Redwood UI page flows and Transaction Design Studio / Visual Builder Studio rules in your target release.'
    }
  ],
  limitations: [
    'This interactive 3D scene illustrates the two-tier Single Assignment and Multiple Assignments options and an intra-employer Change Assignment. It does not model contract-specific legislative fields, contingent worker placements, or cross-legal-employer Global Transfers.',
    'Exact restrictions on switching between two-tier options after data exists vary by release and legislative localization; validate in a nonproduction pod before finalizing design.'
  ]
};
