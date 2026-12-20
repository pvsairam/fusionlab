import { describe, expect, it } from 'vitest';
import { curriculum } from '../../src/data/curriculum';
import { completeLessons, lessonsById } from '../../src/data/lessons';
import {
  allModules,
  allSubmodules,
  allTopics,
  getCurriculumCounts,
  getNeighborTopics,
  parseHashRoute,
  routeToHash,
  searchCurriculum
} from '../../src/logic/curriculumQueries';

describe('curriculum integrity and schema', () => {
  it('retains all 6 pillars, 43 modules, and 182 topics with unique IDs', () => {
    const counts = getCurriculumCounts();
    expect(counts.pillars).toBe(6);
    expect(counts.modules).toBe(43);
    expect(counts.topics).toBe(182);
    expect(counts.submodules).toBeGreaterThanOrEqual(43);

    const topicIds = new Set(allTopics.map(t => t.id));
    expect(topicIds.size).toBe(182);
    const modIds = new Set(allModules.map(m => m.id));
    expect(modIds.size).toBe(43);
    const subIds = new Set(allSubmodules.map(s => s.id));
    expect(subIds.size).toBe(allSubmodules.length);
  });

  it('honestly distinguishes 19 complete 3D lessons, 0 baseline drafts, and 163 planned topics', () => {
    const counts = getCurriculumCounts();
    expect(counts.complete).toBe(19);
    expect(counts.draft).toBe(0);
    expect(counts.planned).toBe(163);
    expect(counts.complete + counts.draft + counts.planned).toBe(182);
  });

  it('parses deep links for lessons, pillars, modules, submodules, home, and saved', () => {
    expect(parseHashRoute('')).toEqual({ kind: 'lesson', id: 'enterprise-model' });
    expect(parseHashRoute('#lesson=chart-accounts')).toEqual({
      kind: 'lesson',
      id: 'chart-accounts'
    });
    expect(parseHashRoute('#pillar=erp')).toEqual({ kind: 'pillar', id: 'erp' });
    expect(parseHashRoute('#module=ap')).toEqual({ kind: 'module', id: 'ap' });
    expect(parseHashRoute('#submodule=ap-controls')).toEqual({
      kind: 'submodule',
      id: 'ap-controls'
    });
    expect(parseHashRoute('#lesson=home')).toEqual({ kind: 'home' });
    expect(parseHashRoute('#lesson=saved')).toEqual({ kind: 'saved' });
    expect(parseHashRoute('#lesson=does-not-exist')).toEqual({
      kind: 'lesson',
      id: 'enterprise-model'
    });

    expect(routeToHash({ kind: 'module', id: 'core-hr' })).toBe('#module=core-hr');
  });

  it('computes previous and next neighbor topics cleanly', () => {
    const first = getNeighborTopics('enterprise-model');
    expect(first.prev).toBeNull();
    expect(first.next?.id).toBe('legal-entities');

    const lastTopic = allTopics[allTopics.length - 1];
    const last = getNeighborTopics(lastTopic.id);
    expect(last.prev).not.toBeNull();
    expect(last.next).toBeNull();
  });

  it('searches across pillars, modules, submodules, and topics', () => {
    const invoiceHits = searchCurriculum('invoice');
    expect(invoiceHits.some(h => h.id === 'invoice-tolerance')).toBe(true);

    const hcmHits = searchCurriculum('employment');
    expect(hcmHits.some(h => h.id === 'employment')).toBe(true);

    const moduleHits = searchCurriculum('Accounts Payable');
    expect(moduleHits.some(h => h.kind === 'module' && h.id === 'ap')).toBe(true);
  });

  it('contains zero em dashes across all curriculum metadata and lesson content', () => {
    const serialized = JSON.stringify({ curriculum, lessonsById, completeLessons });
    expect(serialized).not.toContain('\u2014');
  });
});
