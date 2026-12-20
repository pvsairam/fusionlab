import {
  getModuleById,
  getModuleTopicCounts,
  getPillarById,
  getSubmoduleById,
  statusLabelFor
} from '../logic/curriculumQueries';
import type { OverviewVisualSpec } from '../types/curriculum';
import { esc } from './dom';

function renderVisualStage(visual: OverviewVisualSpec): string {
  const nodesHtml = visual.nodes
    .map(
      n => `
    <button
      type="button"
      class="overview-node tone-${esc(n.tone)}"
      ${n.route ? `data-route="${esc(n.route)}"` : ''}
    >
      <b>${esc(n.label)}</b>
      <small>${esc(n.caption)}</small>
    </button>`
    )
    .join('');

  return `
  <section class="overview-visual" aria-label="${esc(visual.heading)}">
    <p class="eyebrow">STRUCTURAL OVERVIEW</p>
    <h2>${esc(visual.heading)}</h2>
    <p>${esc(visual.summary)}</p>
    <div class="overview-grid">${nodesHtml}</div>
    <p class="visual-caption">${esc(visual.caption)}</p>
  </section>`;
}

export function renderPillarOverview(pillarId: string): string {
  const pillar = getPillarById(pillarId);
  if (!pillar) return '';

  let complete = 0;
  let draft = 0;
  let total = 0;
  for (const m of pillar.modules) {
    const c = getModuleTopicCounts(m);
    complete += c.complete;
    draft += c.draft;
    total += c.total;
  }

  const modulesHtml = pillar.modules
    .map(m => {
      const c = getModuleTopicCounts(m);
      const summaryParts = [`${c.total} topics`];
      if (c.complete > 0) summaryParts.push(`${c.complete} 3D lessons`);
      if (c.draft > 0) summaryParts.push(`${c.draft} baseline drafts`);
      return `
      <button type="button" class="module-list-item" data-route="module=${esc(m.id)}">
        <span>
          <b>${esc(m.name)}</b>
          <small>${esc(m.description)} · ${esc(summaryParts.join(' · '))}</small>
        </span>
        <em>Module overview</em>
      </button>`;
    })
    .join('');

  return `
  <div class="lesson-content">
    <p class="overline">CURRICULUM PILLAR</p>
    <h1>${esc(pillar.name)}</h1>
    <p class="lead">${esc(pillar.description)}</p>
    <div class="learning-box">
      <b>${pillar.modules.length} modules · ${total} topics (${complete} complete 3D lessons, ${draft} baseline drafts, ${total - complete - draft} planned)</b>
      <p>Every topic remains marked as planned until its functional content is verified against official Oracle documentation and paired with a topic-specific interactive 3D visual.</p>
    </div>
    ${renderVisualStage(pillar.visual)}
    <section>
      <h2 id="pillar-modules">Modules in ${esc(pillar.shortName)}</h2>
      <div class="intro-list">${modulesHtml}</div>
    </section>
    <section class="lesson-source">
      <h2 id="pillar-docs">Official Oracle documentation</h2>
      <a target="_blank" rel="noopener" href="${esc(pillar.docUrl)}">${esc(pillar.docTitle)} documentation library</a>
      <p>Validate exact setup tasks, feature opt-ins, and release behavior against the client pod release.</p>
    </section>
  </div>`;
}

export function renderModuleOverview(moduleId: string): string {
  const mod = getModuleById(moduleId);
  if (!mod) return '';

  const counts = getModuleTopicCounts(mod);
  const subHtml = mod.submodules
    .map(sub => {
      const topicsList = sub.topics
        .map(
          t => `
        <button type="button" class="module-list-item" data-route="lesson=${esc(t.id)}">
          <span>
            <b>${esc(t.title)}</b>
            <small>${esc(statusLabelFor(t.status))}</small>
          </span>
          <em>${t.status === 'planned' ? 'Outline' : 'Open lesson'}</em>
        </button>`
        )
        .join('');

      return `
      <section>
        <h2 id="sub-${esc(sub.id)}">${esc(sub.name)}</h2>
        <p>${esc(sub.description)}</p>
        <div class="intro-list">${topicsList}</div>
      </section>`;
    })
    .join('');

  return `
  <div class="lesson-content">
    <p class="overline">${esc(mod.pillar.name)} · MODULE OVERVIEW</p>
    <h1>${esc(mod.name)}</h1>
    <p class="lead">${esc(mod.description)}</p>
    <div class="learning-box">
      <b>${mod.submodules.length} ${mod.submodules.length === 1 ? 'submodule' : 'submodules'} · ${counts.total} topics (${counts.complete} complete 3D, ${counts.draft} baseline drafts, ${counts.planned} planned)</b>
      <p>Follow submodules in sequence from core structures and setup prerequisites to operational transactions and controls.</p>
    </div>
    ${renderVisualStage(mod.visual)}
    ${subHtml}
    <section class="lesson-source">
      <h2 id="module-docs">Official Oracle documentation</h2>
      <a target="_blank" rel="noopener" href="${esc(mod.pillar.docUrl)}">${esc(mod.pillar.docTitle)} documentation library</a>
    </section>
  </div>`;
}

export function renderSubmoduleOverview(submoduleId: string): string {
  const sub = getSubmoduleById(submoduleId);
  if (!sub) return '';

  const topicsHtml = sub.topics
    .map(
      t => `
    <button type="button" class="module-list-item" data-route="lesson=${esc(t.id)}">
      <span>
        <b>${esc(t.title)}</b>
        <small>${esc(statusLabelFor(t.status))}</small>
      </span>
      <em>${t.status === 'planned' ? 'Planned outline' : 'Read lesson'}</em>
    </button>`
    )
    .join('');

  return `
  <div class="lesson-content">
    <p class="overline">${esc(sub.pillar.name)} · ${esc(sub.module.name)} · SUBMODULE</p>
    <h1>${esc(sub.name)}</h1>
    <p class="lead">${esc(sub.description)}</p>
    ${renderVisualStage(sub.visual)}
    <section>
      <h2 id="submodule-topics">Topics in this submodule</h2>
      <div class="intro-list">${topicsHtml}</div>
    </section>
    <section class="lesson-source">
      <h2 id="submodule-docs">Official Oracle documentation</h2>
      <a target="_blank" rel="noopener" href="${esc(sub.pillar.docUrl)}">${esc(sub.pillar.docTitle)} documentation library</a>
    </section>
  </div>`;
}
