import type { CompleteLessonContent } from '../../types/curriculum';

export const workforceStructuresLesson: CompleteLessonContent = {
  kind: 'complete',
  id: 'hcm-structures',
  overline: 'ORACLE FUSION HCM · CORE HR',
  lead: 'Workforce structures describe where people work and what roles exist across the enterprise: Locations, Departments, Jobs, Positions, and Grades. Choosing between Position Synchronization and Job-based management shapes every HR transaction.',
  illustrativeCompany: 'Illustrative company: Cedar Manufacturing Ltd',
  sceneId: 'hcm-structures',
  sceneEyebrow: 'INTERACTIVE WORKFORCE STRUCTURES & POSITION SYNC MODEL',
  sceneHeading: 'Compare Position Synchronization against Job-based assignments.',
  sceneNote:
    'Illustrative Core HR workforce structures for Cedar Manufacturing Ltd. Shows how Position Synchronization automatically inherits Department, Job, Grade, and Location onto worker assignments.',
  businessPurpose: [
    'Before hiring the first employee in Oracle Fusion HCM, HR must define the building blocks that describe work: physical Locations, organizational Departments, generic Jobs (types of work), specific budgeted seats called Positions, and compensation Grades.',
    'A central architectural decision in Core HR is whether to manage headcount through Positions (using Position Synchronization so assignments automatically inherit Department, Job, Grade, Location, and Manager from the position) or through flexible Job-based assignments.',
    'Getting workforce structures right early keeps recruiting requisitions, approval hierarchies, headcount budgets, and payroll costing aligned across the entire employee lifecycle.'
  ],
  keyConcepts: [
    {
      term: 'Job vs. Position',
      definition:
        'A Job is a generic type of work shared across departments (for example, Buyer or Accountant). A Position is a specific budgeted seat in one department and location (for example, BUY-01 in Procurement at Bengaluru Plant).',
      tone: 'bu'
    },
    {
      term: 'Position Synchronization',
      definition:
        'Enabled via Manage Enterprise HCM Information or overridden per legal employer in Manage Legal Entity HCM Information (legal employer takes precedence). Automatically pushes configured Position attributes down to worker assignments.',
      tone: 'legal'
    },
    {
      term: 'Departments, Locations & Grades',
      definition:
        'Departments group organizational units and cost centers; Locations define physical work sites; Grades and Grade Ladders define pay bands.',
      tone: 'ledger'
    },
    {
      term: 'Synchronize Person Assignments from Position',
      definition:
        'Scheduled ESS process required to propagate mass position updates (such as HDL bulk uploads or hierarchy changes) down to existing worker assignments.',
      tone: 'neutral'
    }
  ],
  setupTiming:
    'Design Reference Data Sets and configure Locations, Departments, Grades, Jobs, and Positions (plus Position Synchronization settings) in Core HR before hiring workers, configuring Recruiting, or loading employee data conversions.',
  setupSteps: [
    {
      phase: '1. Enable Sync Policy',
      taskName: 'Manage Enterprise HCM Information & Manage Legal Entity HCM Information',
      navigation: 'Setup and Maintenance > Workforce Deployment > Enterprise Profile / Legal Structures',
      detail:
        'Decide whether Position Synchronization is enabled, select which attributes synchronize (Department, Job, Grade, Location, Manager, Working Hours), and decide whether assignment overrides are permitted.'
    },
    {
      phase: '2. Locations & Departments',
      taskName: 'Manage Locations & Manage Departments',
      navigation: 'Setup and Maintenance > Workforce Deployment > Workforce Structures',
      detail:
        'Create physical work sites and organizational departments mapped to appropriate Reference Data Sets.'
    },
    {
      phase: '3. Grades & Jobs',
      taskName: 'Manage Grades & Manage Jobs',
      navigation: 'Setup and Maintenance > Workforce Deployment > Workforce Structures',
      detail:
        'Define pay grades and generic job definitions (typically placed in COMMON set so transfers across BUs stay clean).'
    },
    {
      phase: '4. Positions & Mass Sync',
      taskName: 'Manage Positions & Synchronize Person Assignments from Position',
      navigation: 'My Client Groups > Workforce Structures / Tools > Scheduled Processes',
      detail:
        'If using Position Management, create budgeted positions linked to Business Unit, Department, Job, Location, and Grade, and schedule the sync ESS process after bulk updates.'
    }
  ],
  businessExample: {
    title: 'Comparing Position Sync vs. Job-based staffing at Cedar Manufacturing Ltd',
    context:
      'In our illustrative company, HR evaluates how Anika Sharma (Buyer), Ravi Menon (Accountant), and Maya Iyer (HR Specialist) inherit assignment attributes.',
    walkthrough: [
      'Position Sync ON: Placing Anika into Position BUY-01 automatically populates Procurement (Department), Buyer (Job), G5 (Grade), and Bengaluru Plant (Location). Updating BUY-01 updates Anika’s synchronized attributes consistently.',
      'Job-Based Mode: HR assigns Anika directly to Procurement + Buyer + G5 without creating seat-by-seat positions, avoiding position maintenance overhead for agile project teams.'
    ],
    note: 'Illustrative workforce design. Some organizations enable Position Synchronization only for specific Legal Employers (for example, unionized plants) while keeping corporate entities Job-based.'
  },
  discoveryPrompts: [
    {
      question: 'Does Finance budget headcount against numbered seats (positions) that stay vacant when someone leaves, or against total departmental budgets?',
      businessExplanation:
        'Strict seat-level headcount control justifies Position Management; otherwise, Job-based management avoids maintaining thousands of position records.'
    },
    {
      question: 'When a position’s department or manager changes, should all incumbents automatically inherit the update?',
      businessExplanation:
        'This confirms which checkboxes to enable under Position Synchronization and whether line managers can override attributes at the assignment level.'
    }
  ],
  fitGapOptions: [
    {
      option: 'Hybrid model: Legal Employer-level Position Sync for Manufacturing, Job-based for Corporate',
      fitClassification: 'Standard fit',
      assumptions: 'Manage Legal Entity HCM Information overrides enterprise defaults cleanly.',
      evidenceNeeded: 'Confirm approval routing and Recruiting requisition templates for both populations.'
    },
    {
      option: 'Enabling Position Sync on all attributes without allowing overrides when exceptions happen daily',
      fitClassification: 'Conditional fit',
      assumptions: 'Every exception would require creating a new position before updating an assignment.',
      evidenceNeeded: 'Audit real HR exception volume before locking Allow Override at Assignment Level.'
    }
  ],
  changeImpact: {
    downstreamRisk: [
      'Changing Position Synchronization checkboxes after go-live affects Recruiting, Approvals, Manager Hierarchy, and mass worker assignments.',
      'Bulk-updating positions via HCM Data Loader (HDL) without running Synchronize Person Assignments from Position leaves worker assignments stale.'
    ],
    approvals:
      'Require HR Operations Lead, Recruiting Lead, and Compensation Lead sign-off before altering Position Synchronization rules.',
    rollbackOrRecovery:
      'Test any Position Synchronization rule change in a nonproduction clone first and review affected incumbents before running Synchronize Person Assignments from Position in production.'
  },
  testCases: [
    {
      category: 'Positive',
      scenario: 'Hire a worker into Position BUY-01 with Position Synchronization enabled for Department, Job, Grade, and Location.',
      expectedOutcome: 'All four synchronized fields auto-populate accurately from Position BUY-01.'
    },
    {
      category: 'Negative',
      scenario: 'Attempt to edit a locked synchronized field on the assignment when Allow Override is unchecked.',
      expectedOutcome: 'Field stays read-only on the assignment and must be updated on the Position.'
    },
    {
      category: 'Boundary',
      scenario: 'Update Position BUY-01 location via HDL and run Synchronize Person Assignments from Position.',
      expectedOutcome: 'Active incumbent assignment updates cleanly to the new location.'
    },
    {
      category: 'Regression',
      scenario: 'Verify Job-based legal employer continues hiring workers without requiring a Position.',
      expectedOutcome: 'Legal employer override isolates Job-based hiring cleanly.'
    }
  ],
  sources: [
    {
      title: 'Implementing Global Human Resources: Workforce Structures and Position Synchronization',
      release: 'Oracle Fusion Cloud HCM (faigh)',
      url: 'https://docs.oracle.com/en/cloud/saas/human-resources/faigh/overview-of-global-human-resources.html'
    }
  ],
  limitations: [
    'This 3D scene illustrates core Job, Position, Department, Grade, and Location linkages. Position Hierarchy approval routing and Grade Step Progression require additional HCM configuration.'
  ]
};
