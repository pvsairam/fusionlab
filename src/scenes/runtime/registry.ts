import type { SceneId } from '../../types/curriculum';
import type { SceneHandle, SceneMountFn, SceneMountOptions } from '../../types/scene';

const loaders: Record<SceneId, () => Promise<{ mountScene: SceneMountFn }>> = {
  'enterprise-model': () => import('../enterpriseScene'),
  'legal-entities': () => import('../legalEntitiesScene'),
  'business-units': () => import('../businessUnitsScene'),
  ledgers: () => import('../ledgersScene'),
  'chart-accounts': () => import('../chartOfAccountsScene'),
  'reference-sets': () => import('../referenceSetsScene'),
  intercompany: () => import('../balancingSegmentsScene'),
  'fit-gap': () => import('../fitGapScene'),
  'change-risk': () => import('../changeRiskScene'),
  journals: () => import('../journalsScene'),
  'ap-process': () => import('../apProcessScene'),
  'invoice-tolerance': () => import('../invoiceMatchingScene'),
  reconciliation: () => import('../bankReconciliationScene'),
  p2p: () => import('../procureToPayScene'),
  'hcm-structures': () => import('../workforceStructuresScene'),
  'legal-employer': () => import('../legalEmployerPsuScene'),
  employment: () => import('../hcmEmploymentScene'),
  ldg: () => import('../ldgScene'),
  'payroll-flow': () => import('../payrollFlowScene')
};

export async function mountLazyScene(
  sceneId: SceneId,
  options: SceneMountOptions
): Promise<SceneHandle> {
  const mod = await loaders[sceneId]();
  const handle = mod.mountScene(options);
  window.__fusionlabScene = handle;
  return handle;
}
