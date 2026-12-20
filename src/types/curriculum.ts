export type LessonStatus = 'complete' | 'draft' | 'planned';

export type SceneId =
  | 'enterprise-model'
  | 'legal-entities'
  | 'business-units'
  | 'ledgers'
  | 'chart-accounts'
  | 'reference-sets'
  | 'intercompany'
  | 'fit-gap'
  | 'change-risk'
  | 'journals'
  | 'ap-process'
  | 'invoice-tolerance'
  | 'reconciliation'
  | 'p2p'
  | 'hcm-structures'
  | 'legal-employer'
  | 'employment'
  | 'ldg'
  | 'payroll-flow';

export interface OracleSource {
  title: string;
  release: string;
  url: string;
  note?: string;
}

export interface OverviewVisualNode {
  id: string;
  label: string;
  caption: string;
  tone: 'legal' | 'bu' | 'ledger' | 'neutral';
  route?: string;
}

export interface OverviewVisualSpec {
  heading: string;
  summary: string;
  kind: 'stages' | 'layers' | 'hub';
  nodes: OverviewVisualNode[];
  caption: string;
}

export interface TopicMeta {
  id: string;
  slug: string;
  title: string;
  pillarId: string;
  moduleId: string;
  submoduleId: string;
  status: LessonStatus;
  sceneId?: SceneId;
}

export interface SubmoduleMeta {
  id: string;
  slug: string;
  name: string;
  description: string;
  pillarId: string;
  moduleId: string;
  visual: OverviewVisualSpec;
  topics: TopicMeta[];
}

export interface ModuleMeta {
  id: string;
  slug: string;
  name: string;
  description: string;
  pillarId: string;
  visual: OverviewVisualSpec;
  submodules: SubmoduleMeta[];
}

export interface PillarMeta {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  docUrl: string;
  docTitle: string;
  visual: OverviewVisualSpec;
  modules: ModuleMeta[];
}

export interface KeyConcept {
  term: string;
  definition: string;
  tone?: 'legal' | 'bu' | 'ledger' | 'neutral';
}

export interface SetupStep {
  phase: string;
  taskName: string;
  navigation: string;
  detail: string;
  prerequisite?: string;
}

export interface DiscoveryPrompt {
  question: string;
  businessExplanation: string;
}

export interface FitGapOption {
  option: string;
  fitClassification: 'Standard fit' | 'Conditional fit' | 'Process change' | 'Validate gap';
  assumptions: string;
  evidenceNeeded: string;
}

export interface TestScenario {
  category: 'Positive' | 'Negative' | 'Boundary' | 'Regression';
  scenario: string;
  expectedOutcome: string;
}

export interface CompleteLessonContent {
  kind: 'complete';
  id: string;
  overline: string;
  lead: string;
  illustrativeCompany: string;
  sceneId: SceneId;
  sceneEyebrow: string;
  sceneHeading: string;
  sceneNote: string;
  businessPurpose: string[];
  keyConcepts: KeyConcept[];
  setupTiming: string;
  setupSteps: SetupStep[];
  businessExample: {
    title: string;
    context: string;
    walkthrough: string[];
    note: string;
  };
  discoveryPrompts: DiscoveryPrompt[];
  fitGapOptions: FitGapOption[];
  changeImpact: {
    downstreamRisk: string[];
    approvals: string;
    rollbackOrRecovery: string;
  };
  testCases: TestScenario[];
  sources: OracleSource[];
  limitations: string[];
}

export interface DraftLessonContent {
  kind: 'draft';
  id: string;
  intro: string;
  concept: string;
  steps: string[];
  ask: string;
  risk: string;
  test: string;
  flow?: string[];
  visual?: 'workforce';
  source: string;
}

export type LessonContent = CompleteLessonContent | DraftLessonContent;

export type AppRoute =
  | { kind: 'home' }
  | { kind: 'saved' }
  | { kind: 'pillar'; id: string }
  | { kind: 'module'; id: string }
  | { kind: 'submodule'; id: string }
  | { kind: 'lesson'; id: string };
