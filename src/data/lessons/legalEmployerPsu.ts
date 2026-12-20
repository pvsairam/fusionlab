import type { CompleteLessonContent } from '../../types/curriculum';

export const legalEmployerPsuLesson: CompleteLessonContent = {
  kind: 'complete',
  id: 'legal-employer',
  overline: 'ORACLE FUSION HCM · CORE HR & STATUTORY STRUCTURES',
  lead: 'In Oracle Fusion HCM, a Legal Employer hires workers, a Payroll Statutory Unit (PSU) aggregates statutory payroll calculations and balances, and a Tax Reporting Unit (TRU) files regional payroll tax returns.',
  illustrativeCompany: 'Illustrative group: Cedar Manufacturing Group',
  sceneId: 'legal-employer',
  sceneEyebrow: 'INTERACTIVE LEGAL EMPLOYER, PSU & TRU STATUTORY PYRAMID',
  sceneHeading: 'Explore how Legal Employers, PSUs, and TRUs connect.',
  sceneNote:
    'Illustrative statutory HCM hierarchy. A Legal Employer can belong to ONLY ONE Payroll Statutory Unit, while one PSU can group multiple Legal Employers and link to multiple TRUs.',
  businessPurpose: [
    'HR employment contracts and government payroll tax filings do not always follow identical boundaries. A corporate group might employ people across two registered subsidiary companies (Legal Employers) while running statutory payroll reporting under one shared Payroll Statutory Unit (PSU), or file regional taxes across multiple Tax Reporting Units (TRUs).',
    'Oracle Fusion HCM models this explicitly: Legal Employer governs the Work Relationship; PSU is the highest boundary for aggregating a worker’s payroll balances (balances never aggregate across PSUs); and TRU represents the HCM counterpart to a Legal Reporting Unit for tax filings.',
    'Understanding the strict cardinality rules (one Legal Employer -> at most one PSU; TRUs associated indirectly via the PSU) prevents irreversible statutory payroll mistakes.'
  ],
  keyConcepts: [
    {
      term: 'Legal Employer',
      definition:
        'A legal entity designated for employing workers in HCM. Required for every Fusion HCM implementation. A Legal Employer can belong to ONLY ONE Payroll Statutory Unit.',
      tone: 'legal'
    },
    {
      term: 'Payroll Statutory Unit (PSU)',
      definition:
        'A legal entity designated to run payroll and perform statutory calculations/reporting. Represents the highest level of aggregation for a person’s payroll balances.',
      tone: 'ledger'
    },
    {
      term: 'Tax Reporting Unit (TRU)',
      definition:
        'The HCM counterpart to a Legal Reporting Unit used to group workers for tax and social insurance filings. Associated indirectly with Legal Employers through the PSU.',
      tone: 'bu'
    },
    {
      term: 'Combined vs. Grouped Design',
      definition:
        'One legal entity can act as both Legal Employer and PSU (1:1), or multiple Legal Employers can roll up to one parent PSU depending on local tax law.',
      tone: 'neutral'
    }
  ],
  setupTiming:
    'Designate Legal Employers, Payroll Statutory Units, and Tax Reporting Units during initial Enterprise and Legal Structures setup, before defining Legislative Data Groups, hiring workers, or creating payroll calculation cards.',
  setupSteps: [
    {
      phase: '1. Designate LE & PSU',
      taskName: 'Manage Legal Entity & Manage Legal Entity HCM Information',
      navigation: 'Setup and Maintenance > Workforce Deployment > Legal Structures',
      detail:
        'Check Legal Employer and/or Payroll Statutory Unit on applicable legal entities. If a Legal Employer is not its own PSU, select its parent Payroll Statutory Unit.'
    },
    {
      phase: '2. Link LDG to PSU',
      taskName: 'Manage Legal Entity HCM Information (PSU tab)',
      navigation: 'Setup and Maintenance > Workforce Deployment > Legal Structures',
      detail:
        'Associate each Payroll Statutory Unit with the appropriate country Legislative Data Group (LDG).'
    },
    {
      phase: '3. Configure TRUs',
      taskName: 'Manage Legal Reporting Unit & Manage Legal Reporting Unit HCM Information',
      navigation: 'Setup and Maintenance > Workforce Deployment > Legal Structures',
      detail:
        'Define Tax Reporting Units (with country tax registration identifiers) under the PSU and assign TRU defaults on worker tax calculation cards.'
    }
  ],
  businessExample: {
    title: 'Grouping Cedar India subsidiaries under one PSU with regional TRUs',
    context:
      'In our illustrative corporate group, Cedar India Ltd and Cedar Exports Ltd both employ Indian workers.',
    walkthrough: [
      'Grouped Model: Cedar India Ltd is designated as both Legal Employer and PSU, and Cedar Exports Ltd is designated as a Legal Employer linked to Cedar India PSU.',
      'Multi-TRU Reporting: Under Cedar India PSU, HR configures Bengaluru TRU and Mumbai TRU for separate regional tax/statutory registrations.',
      'Hard Constraint: Attempting to link Cedar India Legal Employer to two different PSUs is blocked because Oracle enforces one PSU per Legal Employer.'
    ],
    note: 'Illustrative structure. Always validate statutory grouping rules (such as Indian TAN/PF establishments, US EINs, or UK PAYE schemes) with local Payroll Tax advisors and Oracle country implementation guides.'
  },
  discoveryPrompts: [
    {
      question: 'Do your subsidiaries share one statutory payroll tax registration, or does each company file completely independent tax returns?',
      businessExplanation:
        'Independent statutory tax boundaries typically map to separate PSUs (1:1 with Legal Employer); shared statutory limits or payroll reporting group multiple Legal Employers under one PSU.'
    },
    {
      question: 'Does a single employing company file regional payroll taxes under multiple branch registrations (such as state EINs or TANs)?',
      businessExplanation:
        'Multiple regional tax registrations inside one legal company are modeled as multiple Tax Reporting Units (TRUs) under the same PSU.'
    }
  ],
  fitGapOptions: [
    {
      option: '1:1 Legal Entity = Legal Employer = PSU with regional TRUs as needed',
      fitClassification: 'Standard fit',
      assumptions: 'Each company files independent statutory payroll reports.',
      evidenceNeeded: 'Country payroll tax registration list confirmed by Payroll & Tax.'
    },
    {
      option: 'Multiple Legal Employers grouped under one PSU',
      fitClassification: 'Conditional fit',
      assumptions: 'Local country legislation permits statutory balance aggregation under one PSU.',
      evidenceNeeded: 'Verify country-specific Oracle Payroll localization guide for PSU grouping rules.'
    }
  ],
  changeImpact: {
    downstreamRisk: [
      'Changing a Legal Employer’s parent PSU after payroll calculations have run breaks statutory balance aggregation and year-end tax filings.',
      'Misconfigured TRU associations cause payroll calculation card errors and incorrect statutory tax reports.'
    ],
    approvals:
      'Require Payroll Director, Corporate Tax, and Global HR Lead sign-off before finalizing PSU and TRU designations.',
    rollbackOrRecovery:
      'PSU and Legal Employer links cannot be casually reversed once workers are hired and paid; validate all statutory filings in parallel payroll testing before production go-live.'
  },
  testCases: [
    {
      category: 'Positive',
      scenario: 'Hire workers into Cedar India LE and Cedar Exports LE under Cedar India PSU and run test payroll.',
      expectedOutcome: 'Workers belong to their respective Legal Employers while statutory reporting groups cleanly under the PSU.'
    },
    {
      category: 'Negative',
      scenario: 'Attempt to assign one Legal Employer to two separate Payroll Statutory Units.',
      expectedOutcome: 'System enforces one PSU per Legal Employer.'
    },
    {
      category: 'Boundary',
      scenario: 'Transfer a worker between Bengaluru TRU and Mumbai TRU inside the same PSU and inspect tax calculation card.',
      expectedOutcome: 'TRU association updates cleanly while maintaining continuous Work Relationship.'
    },
    {
      category: 'Regression',
      scenario: 'Run statutory payroll balance reports and year-end tax extracts after adding a new TRU.',
      expectedOutcome: 'Existing TRUs remain unaffected and new TRU balances isolate accurately.'
    }
  ],
  sources: [
    {
      title: 'How Legal Employers Work with Payroll Statutory Units and Tax Reporting Units',
      release: 'Oracle Fusion Cloud HCM (faipk)',
      url: 'https://docs.oracle.com/en/cloud/saas/human-resources/faipk/how-legal-employers-work-with-payroll-statutory-units-and-tax.html'
    }
  ],
  limitations: [
    'This 3D statutory pyramid illustrates Oracle’s global Legal Employer / PSU / TRU relationship model. Exact statutory tax card rules vary significantly by country legislation and must be validated against country-specific Oracle guides.'
  ]
};
