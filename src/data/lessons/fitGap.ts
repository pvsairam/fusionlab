import type { CompleteLessonContent } from '../../types/curriculum';

export const fitGapLesson: CompleteLessonContent = {
  kind: 'complete',
  id: 'fit-gap',
  overline: 'ORACLE FUSION FOUNDATIONS · IMPLEMENTATION METHODOLOGY',
  lead: 'Fit-gap analysis compares a business outcome against standard Oracle Fusion Cloud capabilities using live nonproduction evidence, separating genuine gaps from legacy screen habits.',
  illustrativeCompany: 'Illustrative engagement: Cedar Manufacturing Cloud Program',
  sceneId: 'fit-gap',
  sceneEyebrow: 'INTERACTIVE FIT-GAP EVALUATION & UPGRADE RISK MODEL',
  sceneHeading: 'Route client requirements through standard demos first.',
  sceneNote:
    'Illustrative consulting governance model showing how Standard Fit, Conditional Fit, Process Adoption, and Premature Customization affect quarterly Cloud upgrade risk.',
  businessPurpose: [
    'When migrating from legacy ERP or manual spreadsheets to Oracle Fusion Cloud, teams often describe solutions in terms of old buttons and custom reports instead of underlying business outcomes.',
    'Because Oracle Fusion Cloud delivers mandatory quarterly updates, unnecessary customizations create permanent regression testing costs and can break across releases. Disciplined fit-gap analysis protects both budget and upgradeability.',
    'A strong functional consultant never declares a gap from memory: you capture the desired outcome, demonstrate the standard Fusion process in a test pod, record concrete evidence, and only escalate verified gaps.'
  ],
  keyConcepts: [
    {
      term: 'Standard Fit',
      definition:
        'Requirement is met directly by delivered Oracle Fusion configuration with zero custom code or workarounds.',
      tone: 'bu'
    },
    {
      term: 'Conditional Fit',
      definition:
        'Requirement is met using supported configuration options, Redwood / Visual Builder Studio rules, OTBI / BI Publisher reporting, or minor documented assumptions.',
      tone: 'ledger'
    },
    {
      term: 'Process Adoption (Change)',
      definition:
        'Standard Oracle Fusion workflow delivers the required business and compliance outcome cleanly if the client retires an outdated legacy habit.',
      tone: 'legal'
    },
    {
      term: 'Validated Gap',
      definition:
        'A genuine statutory, commercial, or operational need verified in a nonproduction pod as unsupported out of the box, requiring formal architecture review for a PaaS extension, OIC integration, or phased deferral.',
      tone: 'neutral'
    }
  ],
  setupTiming:
    'Run Fit-Gap workshops immediately after initial discovery and before Solution Design sign-off (CRP1 / Design Playback), using a seeded Oracle Fusion nonproduction pod for live demonstrations.',
  setupSteps: [
    {
      phase: '1. Capture Outcome',
      taskName: 'Document Business Requirement, Owner & Acceptance Criteria',
      navigation: 'Program Requirement Traceability Matrix (RTM)',
      detail:
        'Write down WHAT outcome is required and WHY (statutory law vs. management preference), not a legacy screen layout.'
    },
    {
      phase: '2. Live Standard Demo',
      taskName: 'Demonstrate Standard Fusion Flow in Nonproduction Pod',
      navigation: 'Nonproduction Fusion Cloud Environment (CRP)',
      detail:
        'Walk business owners through the actual end-to-end Oracle Fusion screens and standard reports before discussing any customization.'
    },
    {
      phase: '3. Classify with Evidence',
      taskName: 'Assign Fit / Conditional Fit / Process Change / Validated Gap',
      navigation: 'Design Authority & Solution Workbook',
      detail:
        'Record the Oracle doc reference, setup option tested, assumptions, and open questions for every decision.'
    },
    {
      phase: '4. Design Authority Sign-Off',
      taskName: 'Approve Exceptions & Extension Governance',
      navigation: 'Steering Committee / Architecture Review Board',
      detail:
        'Require business-case justification and quarterly upgrade ownership before approving any custom extension.'
    }
  ],
  businessExample: {
    title: 'Evaluating a legacy approval form at Cedar Manufacturing',
    context:
      'In our illustrative implementation, Cedar’s procurement team asks to rebuild a legacy 12-field custom purchase approval screen.',
    walkthrough: [
      'Standard Fit: Demonstrating Oracle’s native BPM Purchasing Approval rules + Redwood requisition summary satisfies 90% of the requirement out of the box.',
      'Conditional Fit: Adding two company-specific classification fields via Descriptive Flexfields (DFF) and Visual Builder Studio business rules handles the remaining tracking needs with zero custom code.',
      'Anti-pattern avoided: Building a bespoke external approval app without running the standard demo would have added unnecessary integration failure points and quarterly upgrade overhead.'
    ],
    note: 'Illustrative consulting scenario. Always confirm statutory country localization requirements against current Oracle release readiness notes.'
  },
  discoveryPrompts: [
    {
      question: 'Is this step required by law, external audit, or customer contract, or is it how the previous system forced you to work?',
      businessExplanation:
        'Distinguishing true compliance rules from legacy software workarounds unlocks high-value standard adoption.'
    },
    {
      question: 'Who will own regression testing and maintaining this customization across four Oracle quarterly releases every year?',
      businessExplanation:
        'Making ongoing Cloud lifecycle cost visible helps sponsors choose standard processes unless a custom extension clearly pays for itself.'
    }
  ],
  fitGapOptions: [
    {
      option: 'Adopt standard Fusion workflow + supported DFF / Visual Builder Studio rules',
      fitClassification: 'Standard fit',
      assumptions: 'Business owners participate in live nonproduction demos and approve process alignment.',
      evidenceNeeded: 'Signed CRP playback minutes and RTM traceability.'
    },
    {
      option: 'Approve custom PaaS / OIC extension only for verified statutory or high-ROI gaps',
      fitClassification: 'Conditional fit',
      assumptions: 'Standard options were explicitly tested and proven insufficient in a nonproduction pod.',
      evidenceNeeded: 'Written gap evidence, Oracle Support SR or doc citation, and Architecture Review sign-off.'
    }
  ],
  changeImpact: {
    downstreamRisk: [
      'Declaring an unverified "Fit" without testing in a pod causes late UAT failures and go-live delays.',
      'Approving unnecessary customizations creates recurring quarterly release regression risk and security maintenance debt.'
    ],
    approvals:
      'Require Process Owner, Functional Lead, and Technical Architect sign-off on all Fit-Gap classifications before Build phase starts.',
    rollbackOrRecovery:
      'Maintain a versioned Requirement Traceability Matrix (RTM) so reversed design decisions can be traced cleanly to affected configuration tasks and test scripts.'
  },
  testCases: [
    {
      category: 'Positive',
      scenario: 'Demonstrate standard Fusion flow in CRP and obtain business owner sign-off as Standard Fit.',
      expectedOutcome: 'Requirement closes cleanly with zero custom code and passes UAT.'
    },
    {
      category: 'Negative',
      scenario: 'Reject an unverified customization proposal that skipped a live nonproduction demo.',
      expectedOutcome: 'Design Authority returns the proposal until standard Fusion capabilities are demonstrated.'
    },
    {
      category: 'Boundary',
      scenario: 'Evaluate a borderline requirement using Descriptive Flexfields + OTBI instead of a custom database extension.',
      expectedOutcome: 'Meets reporting need cleanly with low quarterly upgrade impact.'
    },
    {
      category: 'Regression',
      scenario: 'Re-test every Conditional Fit extension during quarterly Oracle Fusion Cloud release preview windows.',
      expectedOutcome: 'Redwood rules, flexfields, and reports continue working cleanly after release update.'
    }
  ],
  sources: [
    {
      title: 'Implementing Applications',
      release: 'Oracle Fusion Cloud Applications Common (26B / facia)',
      url: 'https://docs.oracle.com/en/cloud/saas/applications-common/26b/facia/implementing-applications.pdf'
    }
  ],
  limitations: [
    'Fit-gap governance is a consulting methodology rather than an automated Oracle tool. Verify exact product capabilities and opt-in features in the client’s target Oracle Fusion release.'
  ]
};
