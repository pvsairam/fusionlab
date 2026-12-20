import type { CompleteLessonContent, LessonContent } from '../../types/curriculum';
import { apProcessLesson } from './apProcess';
import { balancingSegmentsLesson } from './balancingSegments';
import { bankReconciliationLesson } from './bankReconciliation';
import { businessUnitsLesson } from './businessUnits';
import { changeRiskLesson } from './changeRisk';
import { chartOfAccountsLesson } from './chartOfAccounts';
import { draftLessons } from './drafts';
import { fitGapLesson } from './fitGap';
import { hcmEmploymentLesson } from './hcmEmployment';
import { invoiceMatchingLesson } from './invoiceMatching';
import { journalsLesson } from './journals';
import { ldgLesson } from './ldg';
import { ledgersLesson } from './ledgers';
import { legalEmployerPsuLesson } from './legalEmployerPsu';
import { legalEntitiesLesson } from './legalEntities';
import { payrollFlowLesson } from './payrollFlow';
import { procureToPayLesson } from './procureToPay';
import { referenceSetsLesson } from './referenceSets';
import { workforceStructuresLesson } from './workforceStructures';

export const completeLessons: Record<string, CompleteLessonContent> = {
  'legal-entities': legalEntitiesLesson,
  'business-units': businessUnitsLesson,
  ledgers: ledgersLesson,
  'chart-accounts': chartOfAccountsLesson,
  'reference-sets': referenceSetsLesson,
  intercompany: balancingSegmentsLesson,
  'fit-gap': fitGapLesson,
  'change-risk': changeRiskLesson,
  journals: journalsLesson,
  'ap-process': apProcessLesson,
  'invoice-tolerance': invoiceMatchingLesson,
  reconciliation: bankReconciliationLesson,
  p2p: procureToPayLesson,
  'hcm-structures': workforceStructuresLesson,
  'legal-employer': legalEmployerPsuLesson,
  employment: hcmEmploymentLesson,
  ldg: ldgLesson,
  'payroll-flow': payrollFlowLesson
};

export const lessonsById: Record<string, LessonContent> = {
  ...draftLessons,
  ...completeLessons
};

export function getLessonContent(id: string): LessonContent | undefined {
  return lessonsById[id];
}
