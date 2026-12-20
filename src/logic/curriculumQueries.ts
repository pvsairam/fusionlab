import { curriculum } from '../data/curriculum';
import type {
  AppRoute,
  ModuleMeta,
  PillarMeta,
  SubmoduleMeta,
  TopicMeta
} from '../types/curriculum';

export interface EnrichedTopic extends TopicMeta {
  pillar: PillarMeta;
  module: ModuleMeta;
  submodule: SubmoduleMeta;
}

export interface CurriculumCounts {
  pillars: number;
  modules: number;
  submodules: number;
  topics: number;
  complete: number;
  draft: number;
  planned: number;
}

export interface SearchHit {
  kind: 'pillar' | 'module' | 'submodule' | 'lesson';
  id: string;
  route: string;
  title: string;
  context: string;
  statusLabel: string;
}

export const allPillars: PillarMeta[] = curriculum;

export const allModules: Array<ModuleMeta & { pillar: PillarMeta }> = curriculum.flatMap(pillar =>
  pillar.modules.map(module => ({ ...module, pillar }))
);

export const allSubmodules: Array<SubmoduleMeta & { pillar: PillarMeta; module: ModuleMeta }> =
  curriculum.flatMap(pillar =>
    pillar.modules.flatMap(module =>
      module.submodules.map(submodule => ({ ...submodule, pillar, module }))
    )
  );

export const allTopics: EnrichedTopic[] = curriculum.flatMap(pillar =>
  pillar.modules.flatMap(module =>
    module.submodules.flatMap(submodule =>
      submodule.topics.map(topic => ({ ...topic, pillar, module, submodule }))
    )
  )
);

const pillarMap = new Map(allPillars.map(p => [p.id, p]));
const moduleMap = new Map(allModules.map(m => [m.id, m]));
const submoduleMap = new Map(allSubmodules.map(s => [s.id, s]));
const topicMap = new Map(allTopics.map(t => [t.id, t]));

export function getPillarById(id: string): PillarMeta | undefined {
  return pillarMap.get(id);
}

export function getModuleById(id: string): (ModuleMeta & { pillar: PillarMeta }) | undefined {
  return moduleMap.get(id);
}

export function getSubmoduleById(
  id: string
): (SubmoduleMeta & { pillar: PillarMeta; module: ModuleMeta }) | undefined {
  return submoduleMap.get(id);
}

export function getTopicById(id: string): EnrichedTopic | undefined {
  return topicMap.get(id);
}

export function getCurriculumCounts(): CurriculumCounts {
  let complete = 0;
  let draft = 0;
  let planned = 0;
  for (const t of allTopics) {
    if (t.status === 'complete') complete++;
    else if (t.status === 'draft') draft++;
    else planned++;
  }
  return {
    pillars: allPillars.length,
    modules: allModules.length,
    submodules: allSubmodules.length,
    topics: allTopics.length,
    complete,
    draft,
    planned
  };
}

export function getModuleTopicCounts(module: ModuleMeta): {
  total: number;
  complete: number;
  draft: number;
  planned: number;
} {
  let total = 0;
  let complete = 0;
  let draft = 0;
  let planned = 0;
  for (const sub of module.submodules) {
    for (const t of sub.topics) {
      total++;
      if (t.status === 'complete') complete++;
      else if (t.status === 'draft') draft++;
      else planned++;
    }
  }
  return { total, complete, draft, planned };
}

export function getNeighborTopics(topicId: string): {
  prev: EnrichedTopic | null;
  next: EnrichedTopic | null;
} {
  const index = allTopics.findIndex(t => t.id === topicId);
  if (index < 0) return { prev: null, next: null };
  return {
    prev: index > 0 ? allTopics[index - 1] : null,
    next: index < allTopics.length - 1 ? allTopics[index + 1] : null
  };
}

export function parseHashRoute(hash: string): AppRoute {
  const clean = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!clean || clean === 'lesson=enterprise-model') {
    return { kind: 'lesson', id: 'enterprise-model' };
  }
  if (clean === 'lesson=home' || clean === 'home') {
    return { kind: 'home' };
  }
  if (clean === 'lesson=saved' || clean === 'saved') {
    return { kind: 'saved' };
  }
  if (clean.startsWith('pillar=')) {
    const id = clean.slice('pillar='.length);
    if (pillarMap.has(id)) return { kind: 'pillar', id };
  }
  if (clean.startsWith('module=')) {
    const id = clean.slice('module='.length);
    if (moduleMap.has(id)) return { kind: 'module', id };
  }
  if (clean.startsWith('submodule=')) {
    const id = clean.slice('submodule='.length);
    if (submoduleMap.has(id)) return { kind: 'submodule', id };
  }
  if (clean.startsWith('lesson=')) {
    const id = clean.slice('lesson='.length);
    if (topicMap.has(id)) return { kind: 'lesson', id };
  }
  return { kind: 'lesson', id: 'enterprise-model' };
}

export function routeToHash(route: AppRoute): string {
  switch (route.kind) {
    case 'home':
      return '#lesson=home';
    case 'saved':
      return '#lesson=saved';
    case 'pillar':
      return `#pillar=${route.id}`;
    case 'module':
      return `#module=${route.id}`;
    case 'submodule':
      return `#submodule=${route.id}`;
    case 'lesson':
      return `#lesson=${route.id}`;
  }
}

export function statusLabelFor(status: TopicMeta['status']): string {
  if (status === 'complete') return '3D lesson';
  if (status === 'draft') return 'Baseline draft';
  return 'Planned';
}

export function searchCurriculum(rawQuery: string, limit = 60): SearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    const featured = allTopics
      .filter(t => t.status !== 'planned')
      .sort((a, b) => (a.status === 'complete' ? -1 : b.status === 'complete' ? 1 : 0));
    return featured.slice(0, limit).map(t => ({
      kind: 'lesson',
      id: t.id,
      route: `lesson=${t.id}`,
      title: t.title,
      context: `${t.pillar.name} / ${t.module.name} / ${t.submodule.name}`,
      statusLabel: statusLabelFor(t.status)
    }));
  }

  const scored: Array<{ score: number; hit: SearchHit }> = [];

  const scoreMatch = (title: string, extra: string, isLesson: boolean): number => {
    const t = title.toLowerCase();
    if (t === q) return isLesson ? 120 : 110;
    if (t.startsWith(q)) return isLesson ? 100 : 90;
    if (t.includes(q)) return isLesson ? 80 : 70;
    if (extra.toLowerCase().includes(q)) return isLesson ? 40 : 30;
    return 0;
  };

  for (const p of allPillars) {
    const score = scoreMatch(p.name, p.description, false);
    if (score > 0) {
      scored.push({
        score,
        hit: {
          kind: 'pillar',
          id: p.id,
          route: `pillar=${p.id}`,
          title: p.name,
          context: 'Pillar overview',
          statusLabel: `${p.modules.length} modules`
        }
      });
    }
  }

  for (const m of allModules) {
    const score = scoreMatch(m.name, `${m.description} ${m.pillar.name}`, false);
    if (score > 0) {
      scored.push({
        score,
        hit: {
          kind: 'module',
          id: m.id,
          route: `module=${m.id}`,
          title: m.name,
          context: `${m.pillar.name} · Module overview`,
          statusLabel: `${m.submodules.length} submodules`
        }
      });
    }
  }

  for (const s of allSubmodules) {
    const score = scoreMatch(s.name, `${s.description} ${s.module.name}`, false);
    if (score > 0) {
      scored.push({
        score,
        hit: {
          kind: 'submodule',
          id: s.id,
          route: `submodule=${s.id}`,
          title: s.name,
          context: `${s.pillar.name} / ${s.module.name} · Submodule overview`,
          statusLabel: `${s.topics.length} topics`
        }
      });
    }
  }

  for (const t of allTopics) {
    const score = scoreMatch(
      t.title,
      `${t.submodule.name} ${t.module.name} ${t.pillar.name}`,
      true
    );
    if (score > 0) {
      const readinessBonus = t.status === 'complete' ? 5 : t.status === 'draft' ? 2 : 0;
      scored.push({
        score: score + readinessBonus,
        hit: {
          kind: 'lesson',
          id: t.id,
          route: `lesson=${t.id}`,
          title: t.title,
          context: `${t.pillar.name} / ${t.module.name} / ${t.submodule.name}`,
          statusLabel: statusLabelFor(t.status)
        }
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(entry => entry.hit);
}
