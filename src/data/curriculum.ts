import type {
  LessonStatus,
  ModuleMeta,
  OverviewVisualSpec,
  PillarMeta,
  SceneId,
  SubmoduleMeta,
  TopicMeta
} from '../types/curriculum';

const DOC = 'https://docs.oracle.com/en/cloud/saas/';

const COMPLETE_SCENES: Partial<Record<string, SceneId>> = {
  'enterprise-model': 'enterprise-model',
  'legal-entities': 'legal-entities',
  'business-units': 'business-units',
  ledgers: 'ledgers',
  'chart-accounts': 'chart-accounts',
  'reference-sets': 'reference-sets',
  intercompany: 'intercompany',
  'fit-gap': 'fit-gap',
  'change-risk': 'change-risk',
  journals: 'journals',
  'ap-process': 'ap-process',
  'invoice-tolerance': 'invoice-tolerance',
  reconciliation: 'reconciliation',
  p2p: 'p2p',
  'hcm-structures': 'hcm-structures',
  'legal-employer': 'legal-employer',
  employment: 'employment',
  ldg: 'ldg',
  'payroll-flow': 'payroll-flow'
};

const DRAFT_IDS = new Set<string>([]);

type RawSubmodule = [id: string, name: string, description: string, topics: string[]];
type RawModule = [id: string, name: string, description: string, submodules: RawSubmodule[]];
type RawPillar = [
  id: string,
  name: string,
  shortName: string,
  docSlug: string,
  docTitle: string,
  description: string,
  modules: RawModule[]
];

const RAW_PILLARS: RawPillar[] = [
  [
    'common',
    'Foundations',
    'Foundations',
    'applications-common',
    'Oracle Fusion Cloud Applications Common',
    'Shared architecture that connects every pillar: legal entities, business units, ledgers, setup methodology, security, and common configuration tools.',
    [
      [
        'enterprise',
        'Enterprise Structures',
        'How an organization is represented across legal ownership, operational teams, and accounting ledgers.',
        [
          [
            'enterprise-core',
            'Core Legal & Operational Entities',
            'Foundational entities that answer who owns legal obligations and who processes daily work.',
            [
              'enterprise-model|The anatomy of an enterprise',
              'legal-entities|Legal entities',
              'business-units|Business units'
            ]
          ],
          [
            'enterprise-accounting',
            'Accounting Foundation & Sharing',
            'How ledgers, account classification, reference data sets, and balancing segments tie operations to financial statements.',
            [
              'ledgers|Primary and secondary ledgers',
              'chart-accounts|Chart of accounts',
              'reference-sets|Reference data sets',
              'intercompany|Balancing segment assignments'
            ]
          ]
        ]
      ],
      [
        'implementation',
        'Implementation Methodology',
        'Disciplined delivery practices from client discovery through configuration, testing, cutover, and production risk review.',
        [
          [
            'impl-design',
            'Discovery & Design',
            'Gathering business requirements and validating standard Oracle capabilities before proposing changes.',
            ['discovery|Discovery workshops', 'fit-gap|Fit-gap analysis']
          ],
          [
            'impl-build',
            'Build, Test & Cutover',
            'Executing setup tasks, migrating configurations safely, validating end-to-end flows, and governing production changes.',
            [
              'configuration|Functional Setup Manager',
              'migration|Configuration migration',
              'testing|SIT and UAT',
              'cutover|Cutover and go-live',
              'change-risk|Change impact and risk'
            ]
          ]
        ]
      ],
      [
        'security',
        'Security & Approvals',
        'Role-based functional privileges, transaction data access, workflow routing, and audit controls.',
        [
          [
            'sec-access',
            'Roles & Data Access',
            'Separating what a user can do (job and duty roles) from which organizations or ledgers they can see.',
            ['roles|Job and duty roles', 'data-access|Data roles and data access']
          ],
          [
            'sec-workflow',
            'Approvals & Audit',
            'Routing financial and HR approvals through BPM rules and preserving audit trails.',
            ['bpm|Approval workflows', 'approval-groups|Approval groups', 'audit|Audit and controls']
          ]
        ]
      ],
      [
        'configuration-common',
        'Common Configuration',
        'Cross-pillar building blocks used by both functional and technical consultants.',
        [
          [
            'common-extensibility',
            'Lookups & Flexfields',
            'Controlled value lists and structured extension fields shared across Oracle Fusion.',
            ['lookups|Lookups', 'flexfields|Flexfields and value sets']
          ],
          [
            'common-operations',
            'Batch Processing & Reporting',
            'Running scheduled background jobs and authoring operational or analytical reports.',
            ['ess|Scheduled processes', 'reporting|OTBI and BI Publisher']
          ]
        ]
      ]
    ]
  ],
  [
    'erp',
    'ERP · Financials',
    'Financials',
    'financials',
    'Oracle Fusion Cloud Financials',
    'Core accounting, supplier and customer subledgers, fixed assets, cash, tax, expenses, subledger accounting, and financial reporting.',
    [
      [
        'gl',
        'General Ledger',
        'Central accounting repository where subledger entries and manual journals combine into trial balances and financial statements.',
        [
          [
            'gl-recording',
            'Journals & Calendars',
            'Capturing accounting entries by period, source, and category.',
            [
              'journals|Journals and accounting',
              'periods|Accounting calendars and periods',
              'journal-sources|Journal sources and categories'
            ]
          ],
          [
            'gl-close-multi',
            'Multicurrency, Consolidation & Close',
            'Revaluing foreign balances, translating currencies, consolidating entities, and closing periods.',
            [
              'revaluation|Revaluation',
              'translation|Currency translation',
              'consolidation|Consolidation and reporting',
              'gl-close|Period close'
            ]
          ]
        ]
      ],
      [
        'ap',
        'Accounts Payable',
        'Managing supplier invoices from capture and matching through holds, accounting, payment readiness, and period close.',
        [
          [
            'ap-setup',
            'Invoice Capture & Setup',
            'Supplier sites, business unit invoice options, and payment terms that govern invoice entry.',
            [
              'ap-process|Invoice to pay',
              'supplier-sites|Suppliers and sites',
              'invoice-options|Invoice options',
              'payment-terms|Payment terms'
            ]
          ],
          [
            'ap-controls',
            'Matching, Holds & Period Close',
            'Controlling billing variances against purchase orders and receipts, managing holds, and reconciling Payables at month end.',
            [
              'invoice-tolerance|Invoice matching and tolerances',
              'holds|Invoice holds and validation',
              'ap-close|Payables period close'
            ]
          ]
        ]
      ],
      [
        'ar',
        'Accounts Receivable',
        'Billing customers, deriving revenue accounting, applying receipts, managing collections, and closing Receivables.',
        [
          [
            'ar-billing',
            'Customer Setup & Billing',
            'Customer accounts, transaction types, and AutoAccounting rules for outbound invoices.',
            [
              'ar-process|Order to cash',
              'customers|Customer accounts and sites',
              'transaction-types|Transaction types and sources',
              'autoaccount|AutoAccounting'
            ]
          ],
          [
            'ar-settlement',
            'Receipts, Collections & Close',
            'Applying customer payments, tracking aging balances, and closing Receivables periods.',
            [
              'receipts|Receipts and applications',
              'collections|Collections and aging',
              'ar-close|Receivables period close'
            ]
          ]
        ]
      ],
      [
        'fa',
        'Fixed Assets',
        'Tracking capital assets from addition through depreciation, transfers, adjustments, and retirement.',
        [
          [
            'fa-setup',
            'Asset Books & Categories',
            'Defining corporate and tax asset books, depreciation calendars, and category accounting defaults.',
            [
              'asset-life|Asset lifecycle',
              'asset-books|Asset books and calendars',
              'asset-categories|Asset categories'
            ]
          ],
          [
            'fa-transactions',
            'Depreciation & Lifecycle Events',
            'Running periodic depreciation and processing transfers, cost adjustments, and retirements.',
            [
              'depreciation|Depreciation',
              'asset-transfers|Transfers and adjustments',
              'retirements|Asset retirements'
            ]
          ]
        ]
      ],
      [
        'cm',
        'Cash Management',
        'Managing internal bank accounts, importing bank statements, reconciling cash, and forecasting liquidity.',
        [
          [
            'cm-banks',
            'Bank Accounts & Statements',
            'Maintaining bank accounts and bringing external bank statement lines into Fusion.',
            ['bank-accounts|Banks and bank accounts', 'bank-statements|Bank statement import']
          ],
          [
            'cm-reconcile',
            'Reconciliation & Positioning',
            'Matching statement lines to system payments and receipts and monitoring cash positions.',
            ['reconciliation|Bank reconciliation', 'cash-position|Cash positioning']
          ]
        ]
      ],
      [
        'payments',
        'Payments',
        'Shared disbursement engine that formats, validates, and transmits payments to banks.',
        [
          [
            'pay-setup',
            'Methods, Profiles & Formats',
            'Configuring how payments are grouped, formatted, and transmitted.',
            [
              'payment-methods|Payment methods',
              'payment-profiles|Payment process profiles',
              'payment-formats|Payment formats'
            ]
          ],
          [
            'pay-exec',
            'Payment Execution',
            'Selecting eligible invoices and running payment process requests.',
            ['payment-runs|Payment process requests']
          ]
        ]
      ],
      [
        'tax',
        'Tax',
        'Transaction tax configuration across regimes, applicability rules, rates, registrations, and recovery.',
        [
          [
            'tax-foundation',
            'Regimes, Rules & Rates',
            'Building the tax hierarchy and rule logic that determine tax on invoices.',
            [
              'tax-regimes|Tax regimes',
              'tax-rules|Taxes and tax rules',
              'tax-rates|Tax rates and registrations',
              'tax-recovery|Tax recovery'
            ]
          ]
        ]
      ],
      [
        'expenses',
        'Expenses',
        'Employee expense capture, policy enforcement, approval workflows, and corporate card integration.',
        [
          [
            'exp-controls',
            'Templates, Policies & Cards',
            'Controlling how employees submit expenses and how audit and approval rules evaluate claims.',
            [
              'expense-templates|Expense templates',
              'expense-policies|Expense policies',
              'expense-approval|Expense approvals',
              'corporate-cards|Corporate cards'
            ]
          ]
        ]
      ],
      [
        'sla',
        'Subledger Accounting',
        'Rules engine that transforms subledger transactions into journal entries according to accounting standards.',
        [
          [
            'sla-rules',
            'Methods & Account Derivation',
            'Linking accounting methods, journal entry rule sets, account rules, and mapping sets.',
            [
              'sla-overview|Subledger accounting flow',
              'accounting-method|Accounting methods',
              'journal-rules|Journal entry rules',
              'account-rules|Account rules and mapping sets'
            ]
          ]
        ]
      ],
      [
        'budget',
        'Budgetary Control',
        'Preventing overspending through control budgets, real-time funds checks, and encumbrance accounting.',
        [
          [
            'budget-controls',
            'Control Budgets & Encumbrance',
            'Setting budget limits and reserving funds at requisition, PO, and invoice stages.',
            [
              'control-budgets|Control budgets',
              'funds-check|Funds check and reservation',
              'encumbrance|Encumbrance accounting'
            ]
          ]
        ]
      ],
      [
        'revenue',
        'Revenue Management',
        'Identifying customer contracts, allocating performance obligations, and recognizing revenue over time.',
        [
          [
            'rev-lifecycle',
            'Contracts & Recognition',
            'Structuring customer contracts and satisfaction events for ASC 606 / IFRS 15 accounting.',
            [
              'revenue-contracts|Revenue contracts',
              'performance|Performance obligations',
              'revenue-recognition|Revenue recognition'
            ]
          ]
        ]
      ],
      [
        'financial-reporting',
        'Financial Reporting',
        'Authoring financial statements, ad-hoc Essbase analysis, and report distribution packages.',
        [
          [
            'fin-rep-tools',
            'Reporting Tools & Packages',
            'Delivering statutory and management financial statements from General Ledger balances.',
            [
              'frs|Financial Reporting Studio',
              'smartview|Smart View',
              'financial-reports|Financial Reporting Center'
            ]
          ]
        ]
      ],
      [
        'intercompany-module',
        'Intercompany',
        'Recording, balancing, and reconciling transactions between legal entities or balancing segments.',
        [
          [
            'ic-flow',
            'Intercompany Processing & Balancing',
            'Automating intercompany receivables and payables lines and reconciling balances at close.',
            [
              'intercompany-transactions|Intercompany transactions',
              'intercompany-balancing|Intercompany balancing',
              'intercompany-recon|Intercompany reconciliation'
            ]
          ]
        ]
      ]
    ]
  ],
  [
    'hcm',
    'Human Capital Management',
    'HCM',
    'human-resources',
    'Oracle Fusion Cloud Human Capital Management',
    'Workforce structures, employment relationships, payroll, absence, time, benefits, recruiting, learning, talent, compensation, and journeys.',
    [
      [
        'core-hr',
        'Core HR',
        'Foundation of HCM: workforce structures, legal employers, person records, work relationships, assignments, and lifecycle actions.',
        [
          [
            'core-hr-structures',
            'Workforce & Legal Structures',
            'Defining where people work and which legal entities employ them.',
            [
              'hcm-structures|Workforce structures',
              'legal-employer|Legal employer and PSU',
              'person|Person and worker records'
            ]
          ],
          [
            'core-hr-lifecycle',
            'Employment & Lifecycle Events',
            'Managing work relationships, assignments, hire, transfer, promotion, and termination flows.',
            [
              'employment|Work relationships and assignments',
              'actions|Actions and reasons',
              'hire|Hire and employment lifecycle',
              'transfer|Transfers and promotions',
              'termination|Termination and rehire'
            ]
          ],
          [
            'core-hr-security',
            'HCM Security',
            'Controlling who can view or update person records and workforce structures.',
            ['hcm-security|HCM data security']
          ]
        ]
      ],
      [
        'payroll',
        'Payroll',
        'Country-specific payroll configuration, elements, balances, Fast Formula, payroll flows, costing, and reconciliation.',
        [
          [
            'payroll-setup',
            'Legislative Context & Elements',
            'Setting up legislative data groups, payroll definitions, earnings and deductions, balances, and formulas.',
            [
              'ldg|Legislative data groups',
              'payroll-definitions|Payroll definitions',
              'elements|Elements and eligibility',
              'balances|Balances and dimensions',
              'fast-formula|Fast Formula'
            ]
          ],
          [
            'payroll-execution',
            'Flows, Costing & Settlement',
            'Running payroll cycles, generating costing distributions, issuing payments, and reconciling totals.',
            [
              'payroll-flow|Payroll flows',
              'payroll-costing|Payroll costing',
              'payroll-payments|Payroll payments',
              'payroll-reconciliation|Payroll reconciliation'
            ]
          ]
        ]
      ],
      [
        'absence',
        'Absence Management',
        'Configuring leave plans, absence types, accrual rules, eligibility, and approval routing.',
        [
          [
            'absence-core',
            'Plans, Accruals & Approvals',
            'Connecting absence entitlements to worker eligibility and payroll or time consumers.',
            [
              'absence-plans|Absence plans',
              'absence-types|Absence types',
              'accruals|Accrual and eligibility',
              'absence-approval|Absence approvals'
            ]
          ]
        ]
      ],
      [
        'time-labor',
        'Time and Labor',
        'Capturing worker time cards, validating hours through calculation rules, and transferring time to Payroll or Projects.',
        [
          [
            'tl-core',
            'Time Capture & Consumers',
            'Designing time entry layouts, overtime or shift rules, and downstream time consumers.',
            [
              'timecards|Time cards',
              'time-layout|Time entry layouts',
              'time-rules|Time calculation rules',
              'time-consumers|Time consumers'
            ]
          ]
        ]
      ],
      [
        'benefits',
        'Benefits',
        'Managing benefit programs, eligibility profiles, life event triggers, enrollment windows, and rates.',
        [
          [
            'ben-core',
            'Programs, Eligibility & Life Events',
            'Structuring benefit offerings and calculating employee and employer rates.',
            [
              'benefit-programs|Programs and plans',
              'benefit-eligibility|Eligibility profiles',
              'life-events|Life events and enrollment',
              'benefit-rates|Rates and coverage'
            ]
          ]
        ]
      ],
      [
        'recruiting',
        'Recruiting',
        'Requisition creation, candidate selection workflows, job offers, and conversion into Core HR workers.',
        [
          [
            'rec-core',
            'Requisitions to Hire',
            'Guiding candidates from job posting through selection and offer acceptance.',
            [
              'requisitions|Job requisitions',
              'candidate|Candidate selection',
              'job-offers|Offers and hiring',
              'candidate-experience|Candidate experience'
            ]
          ]
        ]
      ],
      [
        'learning',
        'Learning',
        'Training catalogs, digital content, compliance assignments, completion tracking, and learning communities.',
        [
          [
            'learn-core',
            'Catalog & Assignments',
            'Organizing courses and tracking mandatory or self-directed completion.',
            [
              'learning-catalog|Learning catalog',
              'learning-content|Learning content',
              'learning-assignments|Assignments and completion',
              'learning-communities|Learning communities'
            ]
          ]
        ]
      ],
      [
        'talent',
        'Talent Management',
        'Skills and talent profiles, goal alignment, performance evaluations, succession plans, and talent reviews.',
        [
          [
            'talent-core',
            'Performance & Succession',
            'Connecting individual goals and reviews to long-term leadership planning.',
            [
              'profiles|Talent profiles',
              'goals|Goal management',
              'performance-docs|Performance documents',
              'succession|Succession planning',
              'talent-review|Talent review'
            ]
          ]
        ]
      ],
      [
        'compensation',
        'Compensation',
        'Salary bases, workforce compensation cycles, merit plans, and compensation budgets.',
        [
          [
            'comp-core',
            'Salary & Compensation Cycles',
            'Managing base pay administration and periodic compensation allocation.',
            [
              'salary-basis|Salary basis',
              'workforce-comp|Workforce compensation',
              'comp-plans|Compensation plans',
              'comp-budget|Compensation budgets'
            ]
          ]
        ]
      ],
      [
        'journeys',
        'Journeys',
        'Guided task checklists that orchestrate onboarding, transfers, and employee lifecycle moments.',
        [
          [
            'journeys-core',
            'Templates & Onboarding',
            'Building reusable journey templates and assigning them automatically on HR events.',
            [
              'journey-template|Journey templates',
              'onboarding|Onboarding journeys',
              'journey-assignments|Journey assignment'
            ]
          ]
        ]
      ]
    ]
  ],
  [
    'procurement',
    'Procurement',
    'Procurement',
    'procurement',
    'Oracle Fusion Cloud Procurement',
    'End-to-end source-to-pay processes connecting requisitions, supplier qualification, sourcing, contracts, and purchase orders.',
    [
      [
        'purchasing',
        'Purchasing',
        'Converting approved demand into purchase orders and blanket agreements with supplier commitments.',
        [
          [
            'purch-core',
            'Orders, Agreements & Approvals',
            'Governing buyer commitments before goods receipt and supplier invoicing.',
            [
              'p2p|Procure to pay',
              'po|Purchase orders',
              'agreements|Purchase agreements',
              'buying-approval|Purchasing approvals'
            ]
          ]
        ]
      ],
      [
        'ssp',
        'Self Service Procurement',
        'Employee-facing requisitioning through catalogs, smart forms, and requisition approval routing.',
        [
          [
            'ssp-core',
            'Catalogs & Requisitions',
            'Guiding business users to approved suppliers and controlled spend.',
            [
              'requisition|Purchase requisitions',
              'catalogs|Catalogs and smart forms',
              'requisition-approval|Requisition approvals'
            ]
          ]
        ]
      ],
      [
        'supplier',
        'Supplier Management',
        'Onboarding, qualifying, and collaborating with suppliers through the Supplier Portal.',
        [
          [
            'supp-core',
            'Registration & Qualification',
            'Validating supplier compliance and banking controls before enabling transactions.',
            [
              'supplier-registration|Supplier registration',
              'supplier-qualification|Supplier qualification',
              'supplier-portal|Supplier Portal'
            ]
          ]
        ]
      ],
      [
        'sourcing',
        'Sourcing',
        'Running RFQs and negotiations, comparing supplier responses, and awarding agreements or orders.',
        [
          [
            'src-core',
            'Negotiations & Awards',
            'Structuring competitive bidding templates and converting awards into purchasing documents.',
            [
              'negotiations|Negotiations',
              'sourcing-awards|Award decisions',
              'sourcing-templates|Negotiation templates'
            ]
          ]
        ]
      ],
      [
        'contracts',
        'Procurement Contracts',
        'Authoring contract types, clause libraries, terms, and approval controls for supplier agreements.',
        [
          [
            'cnt-core',
            'Contract Authoring & Approvals',
            'Standardizing legal terms and tracking contract review sign-offs.',
            [
              'contract-types|Contract types',
              'contract-terms|Contract terms',
              'contract-approvals|Contract approvals'
            ]
          ]
        ]
      ]
    ]
  ],
  [
    'projects',
    'Project Management',
    'Projects',
    'project-management',
    'Oracle Fusion Cloud Project Management',
    'Project structures, expenditure costing, contract billing, revenue, and sponsored awards.',
    [
      [
        'project-foundation',
        'Project Foundation',
        'Shared setup for project types, project organizations, and project-task hierarchies.',
        [
          [
            'pf-core',
            'Types, Organizations & WBS',
            'Establishing templates and financial breakdown structures for project execution.',
            [
              'project-types|Project types and templates',
              'project-org|Project organizations',
              'project-structures|Projects and tasks'
            ]
          ]
        ]
      ],
      [
        'project-costing',
        'Project Costing',
        'Collecting time, expense, and supplier costs onto projects, applying burdening, and accounting to GL.',
        [
          [
            'pc-core',
            'Expenditures & Burdening',
            'Capturing direct project expenditures and calculating indirect overhead costs.',
            [
              'expenditures|Expenditure items',
              'cost-collection|Cost collection and accounting',
              'project-burden|Burdening'
            ]
          ]
        ]
      ],
      [
        'project-billing',
        'Project Billing',
        'Linking projects to customer contracts, generating billing events, and transferring invoices to Receivables.',
        [
          [
            'pb-core',
            'Contracts, Events & Invoices',
            'Recognizing project revenue and billing customers by milestone or cost.',
            [
              'project-contracts|Project contracts',
              'billing-events|Billing events',
              'project-invoices|Project invoices and revenue'
            ]
          ]
        ]
      ],
      [
        'grants',
        'Grants Management',
        'Administering sponsor awards, funding budgets, and compliance reporting for grant-funded projects.',
        [
          [
            'grants-core',
            'Awards & Sponsor Reporting',
            'Managing restricted funding periods and sponsor billing rules.',
            ['awards|Award setup', 'funding|Funding and sponsors', 'grant-reporting|Grant reporting']
          ]
        ]
      ]
    ]
  ],
  [
    'scm',
    'Supply Chain & Manufacturing',
    'SCM',
    'supply-chain-and-manufacturing',
    'Oracle Fusion Cloud Supply Chain & Manufacturing',
    'Inventory control, item master governance, order orchestration, manufacturing execution, costing, planning, and maintenance.',
    [
      [
        'inventory',
        'Inventory Management',
        'Tracking physical stock across inventory organizations, subinventories, locators, and cycle counts.',
        [
          [
            'inv-core',
            'Organizations & Stock Control',
            'Structuring warehouses and controlling material receipts, issues, and transfers.',
            [
              'inventory-org|Inventory organizations',
              'subinventory|Subinventories and locators',
              'inventory-transactions|Inventory transactions',
              'inventory-count|Cycle counting'
            ]
          ]
        ]
      ],
      [
        'product',
        'Product Management',
        'Governing the enterprise item master, item classes, attributes, and bill-of-material structures.',
        [
          [
            'prod-core',
            'Item Master & Structures',
            'Standardizing product definitions across purchasing, inventory, and manufacturing.',
            [
              'item-master|Item master',
              'item-classes|Item classes',
              'item-structures|Item structures'
            ]
          ]
        ]
      ],
      [
        'order',
        'Order Management',
        'Capturing customer sales orders, orchestrating fulfillment, and managing product returns.',
        [
          [
            'om-core',
            'Capture, Fulfillment & Returns',
            'Coordinating order lines from capture through shipment and invoicing.',
            [
              'order-capture|Order capture',
              'fulfillment|Fulfillment orchestration',
              'returns|Returns'
            ]
          ]
        ]
      ],
      [
        'manufacturing',
        'Manufacturing',
        'Defining production work definitions, releasing work orders, and reporting shop-floor execution.',
        [
          [
            'mfg-core',
            'Definitions & Shop Floor',
            'Converting raw components into finished goods with labor and resource tracking.',
            [
              'work-definition|Work definitions',
              'work-orders|Work orders',
              'production|Production execution'
            ]
          ]
        ]
      ],
      [
        'cost',
        'Cost Management',
        'Valuing inventory and production transactions through cost organizations, cost books, and cost profiles.',
        [
          [
            'cost-core',
            'Cost Books & Accounting',
            'Transforming supply chain movements into subledger cost accounting entries.',
            [
              'cost-org|Cost organizations and books',
              'cost-profiles|Cost profiles',
              'cost-accounting|Cost accounting'
            ]
          ]
        ]
      ],
      [
        'planning',
        'Supply Chain Planning',
        'Balancing demand forecasts, supply plans, and executive sales and operations planning.',
        [
          [
            'plan-core',
            'Demand, Supply & S&OP',
            'Synchronizing inventory targets and production capacity with customer demand.',
            [
              'demand-planning|Demand planning',
              'supply-planning|Supply planning',
              'sop|Sales and operations planning'
            ]
          ]
        ]
      ],
      [
        'maintenance',
        'Maintenance',
        'Maintaining operational equipment through asset registries, preventive programs, and maintenance work orders.',
        [
          [
            'maint-core',
            'Assets & Work Orders',
            'Scheduling preventive and corrective maintenance on plant and enterprise equipment.',
            [
              'maintenance-assets|Maintainable assets',
              'work-programs|Maintenance programs',
              'maintenance-orders|Maintenance work orders'
            ]
          ]
        ]
      ]
    ]
  ]
];

function statusForTopic(id: string): LessonStatus {
  if (COMPLETE_SCENES[id]) return 'complete';
  if (DRAFT_IDS.has(id)) return 'draft';
  return 'planned';
}

const TONES: Array<'legal' | 'bu' | 'ledger' | 'neutral'> = ['legal', 'bu', 'ledger', 'neutral'];

function buildSubmoduleVisual(
  subName: string,
  subDesc: string,
  topics: TopicMeta[]
): OverviewVisualSpec {
  return {
    heading: `${subName} structure`,
    summary: subDesc,
    kind: 'stages',
    nodes: topics.map((t, index) => ({
      id: t.id,
      label: t.title,
      caption:
        t.status === 'complete'
          ? '3D interactive lesson'
          : t.status === 'draft'
            ? 'Baseline draft'
            : 'Planned topic',
      tone: TONES[index % TONES.length],
      route: `lesson=${t.id}`
    })),
    caption: 'Select any node to open the topic lesson or planned outline.'
  };
}

function buildModuleVisual(
  modName: string,
  modDesc: string,
  submodules: SubmoduleMeta[]
): OverviewVisualSpec {
  return {
    heading: `How ${modName} is organized`,
    summary: modDesc,
    kind: submodules.length > 1 ? 'layers' : 'stages',
    nodes:
      submodules.length > 1
        ? submodules.map((s, index) => ({
            id: s.id,
            label: s.name,
            caption: `${s.topics.length} topics`,
            tone: TONES[index % TONES.length],
            route: `submodule=${s.id}`
          }))
        : submodules[0].topics.map((t, index) => ({
            id: t.id,
            label: t.title,
            caption:
              t.status === 'complete'
                ? '3D interactive lesson'
                : t.status === 'draft'
                  ? 'Baseline draft'
                  : 'Planned topic',
            tone: TONES[index % TONES.length],
            route: `lesson=${t.id}`
          })),
    caption:
      submodules.length > 1
        ? 'Select a submodule layer to inspect its topics and dependencies.'
        : 'Select any topic node to open its lesson.'
  };
}

function buildPillarVisual(
  pillarName: string,
  pillarDesc: string,
  modules: ModuleMeta[]
): OverviewVisualSpec {
  const featured = modules.slice(0, 6);
  return {
    heading: `${pillarName} module map`,
    summary: pillarDesc,
    kind: 'hub',
    nodes: featured.map((m, index) => {
      const topicCount = m.submodules.reduce((sum, s) => sum + s.topics.length, 0);
      return {
        id: m.id,
        label: m.name,
        caption: `${topicCount} topics`,
        tone: TONES[index % TONES.length],
        route: `module=${m.id}`
      };
    }),
    caption:
      modules.length > featured.length
        ? `Showing the first ${featured.length} of ${modules.length} modules in this pillar. Browse all modules below.`
        : 'Select any module to open its structural overview.'
  };
}

export const curriculum: PillarMeta[] = RAW_PILLARS.map(
  ([pillarId, name, shortName, docSlug, docTitle, description, rawModules]) => {
    const modules: ModuleMeta[] = rawModules.map(([moduleId, modName, modDesc, rawSubmodules]) => {
      const submodules: SubmoduleMeta[] = rawSubmodules.map(
        ([submoduleId, subName, subDesc, rawTopics]) => {
          const topics: TopicMeta[] = rawTopics.map(entry => {
            const [topicId, title] = entry.split('|');
            const status = statusForTopic(topicId);
            return {
              id: topicId,
              slug: topicId,
              title,
              pillarId,
              moduleId,
              submoduleId,
              status,
              sceneId: COMPLETE_SCENES[topicId]
            };
          });

          return {
            id: submoduleId,
            slug: submoduleId,
            name: subName,
            description: subDesc,
            pillarId,
            moduleId,
            visual: buildSubmoduleVisual(subName, subDesc, topics),
            topics
          };
        }
      );

      return {
        id: moduleId,
        slug: moduleId,
        name: modName,
        description: modDesc,
        pillarId,
        visual: buildModuleVisual(modName, modDesc, submodules),
        submodules
      };
    });

    return {
      id: pillarId,
      slug: pillarId,
      name,
      shortName,
      description,
      docUrl: `${DOC}${docSlug}/`,
      docTitle,
      visual: buildPillarVisual(name, description, modules),
      modules
    };
  }
);
