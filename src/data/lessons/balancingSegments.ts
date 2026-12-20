import type { CompleteLessonContent } from '../../types/curriculum';

export const balancingSegmentsLesson: CompleteLessonContent = {
  kind: 'complete',
  id: 'intercompany',
  overline: 'ORACLE FUSION FOUNDATIONS · ENTERPRISE STRUCTURES',
  lead: 'Balancing segment assignments map primary balancing segment values to specific Legal Entities (or directly to a Ledger for non-legal-entity adjustments), ensuring every legal company produces a balanced trial balance and enabling automated intercompany balancing.',
  illustrativeCompany: 'Illustrative group: Cedar Manufacturing Group',
  sceneId: 'intercompany',
  sceneEyebrow: 'INTERACTIVE BALANCING SEGMENT & INTERCOMPANY SCALE',
  sceneHeading: 'Balance legal entities and see intercompany lines fire.',
  sceneNote:
    'Illustrative balance scale showing BSV 01 (Cedar India Ltd), BSV 02 (Cedar Exports Ltd), and ledger-only BSV 99 under India Primary Ledger.',
  businessPurpose: [
    'When two or more legal entities share a single Primary Ledger, General Ledger must know which transactions belong to which legal company. Assigning Primary Balancing Segment Values (BSVs) to Legal Entities establishes that strict ownership boundary.',
    'Because the Primary Balancing Segment guarantees that debits equal credits for every single BSV, a journal that debits Company 01 and credits Company 02 would leave BOTH companies out of balance unless balancing entries are inserted.',
    'Once BSVs are mapped to Legal Entities and Intercompany Balancing Rules are configured, Oracle automatically generates due-to and due-from Intercompany lines during posting so every legal entity stays perfectly balanced.'
  ],
  keyConcepts: [
    {
      term: 'Assign Balancing Segment Values to Legal Entities',
      definition:
        'Maps specific Primary Balancing Segment values (such as 01 and 02) to Legal Entities within a ledger scope so statutory financial statements isolate cleanly by legal company.',
      tone: 'legal'
    },
    {
      term: 'Assign Balancing Segment Value to Ledger',
      definition:
        'Assigns remaining unassigned BSVs (such as 99) directly to the ledger for non-legal-entity entries like corporate eliminations or ledger-wide adjustments. Legal entity BSVs must always be assigned first.',
      tone: 'ledger'
    },
    {
      term: 'Intercompany Balancing',
      definition:
        'When a transaction crosses two BSVs mapped to different Legal Entities, Oracle’s Balancing API automatically inserts Intercompany Receivable and Intercompany Payable lines per Intercompany Balancing Rules.',
      tone: 'bu'
    },
    {
      term: 'Intracompany Balancing',
      definition:
        'When a transaction crosses two BSVs mapped to the SAME Legal Entity (for example, two divisions within one corporation), intracompany balancing rules balance the entry internally using clearing accounts.',
      tone: 'neutral'
    }
  ],
  setupTiming:
    'Assign Balancing Segment Values to Legal Entities immediately after creating the Primary Ledger and assigning Legal Entities, and BEFORE assigning any non-legal-entity BSVs to the ledger or processing cross-entity transactions.',
  setupSteps: [
    {
      phase: '1. Assign Legal Entities',
      taskName: 'Assign Legal Entities',
      navigation: 'Setup and Maintenance > Financials > General Ledger (Ledger scope)',
      detail:
        'Associate all legal entities that will account in this Primary Ledger before mapping balancing segments.'
    },
    {
      phase: '2. Map Legal Entity BSVs First',
      taskName: 'Assign Balancing Segment Values to Legal Entities',
      navigation: 'Setup and Maintenance > Financials > General Ledger (Ledger scope)',
      detail:
        'Assign specific primary balancing segment values (for example, 01 to Cedar India Ltd and 02 to Cedar Exports Ltd) with optional start dates.',
      prerequisite: 'Legal entities assigned to the ledger and Company segment values loaded.'
    },
    {
      phase: '3. Map Ledger-Only BSVs (Optional)',
      taskName: 'Assign Balancing Segment Value to Ledger',
      navigation: 'Setup and Maintenance > Financials > General Ledger (Ledger scope)',
      detail:
        'Assign non-legal-entity BSVs (such as 99 for corporate adjustments) directly to the ledger. Only BSVs not already assigned to legal entities are available here.',
      prerequisite: 'All Legal Entity BSV assignments completed first.'
    },
    {
      phase: '4. Configure Balancing Rules',
      taskName: 'Manage Intercompany Balancing Rules',
      navigation: 'Setup and Maintenance > Financials > Intercompany',
      detail:
        'Define Primary, Ledger, Legal Entity, or Chart of Accounts level rules specifying Intercompany Receivable and Intercompany Payable accounts for cross-entity entries.'
    }
  ],
  businessExample: {
    title: 'Shared vendor bill crossing Cedar India (01) and Cedar Exports (02)',
    context:
      'In our illustrative group, BSV 01 belongs to Cedar India Ltd and BSV 02 belongs to Cedar Exports Ltd inside India Primary Ledger, while BSV 99 is assigned directly to the ledger for consolidation adjustments.',
    walkthrough: [
      'A shared logistics invoice charges ₹10,000 expense to Cedar India (01.210.6100 Dr) while the supplier liability sits on Cedar Exports (02.000.2110 Cr).',
      'Without Intercompany Balancing Rules, BSV 01 has a ₹10,000 debit imbalance and BSV 02 has a ₹10,000 credit imbalance, so posting fails.',
      'With Intercompany Balancing Rules active, Oracle automatically generates ₹10,000 Cr Intercompany Payable on BSV 01 and ₹10,000 Dr Intercompany Receivable on BSV 02, keeping both legal entities perfectly balanced.'
    ],
    note: 'Illustrative balancing flow. Real intercompany implementations also consider tax, invoicing (AR/AP intercompany invoices vs. GL balancing), and intercompany reconciliation reports.'
  },
  discoveryPrompts: [
    {
      question: 'Does every legal entity have a unique Company (Primary Balancing Segment) value, or does any legal entity manage multiple balancing divisions?',
      businessExplanation:
        'Knowing whether one legal entity owns multiple BSVs determines whether you need Intracompany Balancing Rules in addition to Intercompany Balancing Rules.'
    },
    {
      question: 'Do you need a non-legal-entity company code for corporate eliminations or top-side ledger adjustments?',
      businessExplanation:
        'That code must stay out of Legal Entity assignments and be assigned directly to the ledger via Assign Balancing Segment Value to Ledger.'
    },
    {
      question: 'When costs cross legal entities, is GL automatic intercompany balancing sufficient, or do tax laws require formal AR/AP intercompany invoices?',
      businessExplanation:
        'Many tax jurisdictions require formal intercompany billing (with GST/VAT) rather than pure GL due-to/due-from balancing lines.'
    }
  ],
  fitGapOptions: [
    {
      option: '1:1 Primary Balancing Segment per Legal Entity plus dedicated Ledger-only BSV for adjustments',
      fitClassification: 'Standard fit',
      assumptions: 'Clean legal-to-balancing mapping satisfies statutory reporting and tax rules.',
      evidenceNeeded: 'Legal entity to BSV mapping table signed by Controller and Tax Lead.'
    },
    {
      option: 'Multiple BSVs under one Legal Entity with Intracompany Balancing Rules',
      fitClassification: 'Conditional fit',
      assumptions: 'Divisions within a single legal entity require balanced balance sheets internally.',
      evidenceNeeded: 'Verify intracompany clearing accounts and combined legal entity statutory rollups.'
    },
    {
      option: 'Leaving BSVs unassigned to Legal Entities in a multi-entity ledger',
      fitClassification: 'Validate gap',
      assumptions: 'Skipping legal entity BSV assignments weakens statutory entity isolation and intercompany control.',
      evidenceNeeded: 'Review Oracle best-practice ledger scoping and tax/intercompany implications with Finance.'
    }
  ],
  changeImpact: {
    downstreamRisk: [
      'Assigning a BSV directly to the ledger before assigning legal entity BSVs blocks that value from being assigned to a legal entity cleanly.',
      'End-dating or changing a BSV-to-Legal-Entity mapping after transactions exist can strand open balances and break intercompany reconciliation.',
      'Incomplete Intercompany Balancing Rules cause journal posting and subledger Create Accounting failures whenever cross-entity distributions occur.'
    ],
    approvals:
      'Require sign-off from Group Accounting, Intercompany Lead, and Tax Lead before modifying balancing segment assignments or intercompany balancing rules.',
    rollbackOrRecovery:
      'Before posting transactions, BSV assignments can be adjusted in Setup and Maintenance. After transactions post, do not delete BSVs; instead reclassify historical balances with explicit audit-trailed journals and end-date obsolete mappings cleanly.'
  },
  testCases: [
    {
      category: 'Positive',
      scenario: 'Post a cross-entity journal (Dr BSV 01 ₹10,000, Cr BSV 02 ₹10,000) with Intercompany Balancing Rules configured.',
      expectedOutcome: 'Journal posts cleanly and automatically inserts balanced Due To / Due From lines on both BSV 01 and BSV 02.'
    },
    {
      category: 'Negative',
      scenario: 'Attempt to post a cross-entity journal (01 vs 02) when no applicable Intercompany Balancing Rule exists.',
      expectedOutcome: 'Posting rejects the unbalanced balancing segments with an intercompany balancing error.'
    },
    {
      category: 'Boundary',
      scenario: 'Verify that BSV 01 (already assigned to Cedar India Ltd) is excluded from the pool in Assign Balancing Segment Value to Ledger, while unassigned BSV 99 is available.',
      expectedOutcome: 'Oracle enforces the exclusive pool rule between legal entity BSVs and ledger-level BSVs.'
    },
    {
      category: 'Regression',
      scenario: 'Run single-entity journals (01 Dr = 01 Cr), cross-entity journals, and Intercompany Reconciliation after rule updates.',
      expectedOutcome: 'Single-entity entries generate zero extra IC lines; cross-entity entries reconcile to zero net intercompany balance.'
    }
  ],
  sources: [
    {
      title: 'Implementing Enterprise Structures and General Ledger: Assign Balancing Segment Values to Legal Entities and Ledgers',
      release: 'Oracle Fusion Cloud Financials (26D / faigl)',
      url: 'https://docs.oracle.com/en/cloud/saas/financials/26d/faigl/ledgers-legal-entities-balancing-segments-and-business-units.html'
    },
    {
      title: 'Implementing Intercompany: Intercompany Balancing Rules',
      release: 'Oracle Fusion Cloud Financials (26D)',
      url: 'https://docs.oracle.com/en/cloud/saas/financials/'
    }
  ],
  limitations: [
    'This 3D scale models primary balancing segment assignments and GL intercompany balancing lines. Second and third balancing segments, intracompany rules, and invoiced intercompany transactions (AGIS / Intercompany Transactions) should be validated separately in a nonproduction pod.'
  ]
};
