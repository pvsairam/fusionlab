import {
  allPillars,
  allTopics,
  getCurriculumCounts,
  getModuleTopicCounts,
  statusLabelFor
} from '../logic/curriculumQueries';
import { esc } from './dom';

export function renderHomePage(): string {
  const counts = getCurriculumCounts();
  const completeTopics = allTopics.filter(t => t.status === 'complete');

  const completeHtml = completeTopics
    .map(
      t => `
    <button type="button" class="module-list-item" data-route="lesson=${esc(t.id)}">
      <span>
        <b>${esc(t.title)}</b>
        <small>${esc(t.pillar.name)} / ${esc(t.module.name)} / ${esc(t.submodule.name)}</small>
      </span>
      <em>Interactive 3D lesson</em>
    </button>`
    )
    .join('');

  const pillarsHtml = allPillars
    .map(pillar => {
      const modulesHtml = pillar.modules
        .map(m => {
          const mc = getModuleTopicCounts(m);
          const statusBits: string[] = [`${mc.total} topics`];
          if (mc.complete > 0) statusBits.push(`${mc.complete} complete 3D`);
          if (mc.draft > 0) statusBits.push(`${mc.draft} baseline drafts`);
          return `
          <button class="module-list-item" data-route="module=${esc(m.id)}" type="button">
            <span>
              <b>${esc(m.name)}</b>
              <small>${esc(statusBits.join(' · '))}</small>
            </span>
            <em>Explore</em>
          </button>`;
        })
        .join('');

      return `
      <section>
        <h2 id="home-${esc(pillar.id)}">${esc(pillar.name)}</h2>
        <p>${esc(pillar.description)}</p>
        <p><button type="button" class="quiet" data-route="pillar=${esc(pillar.id)}">Open ${esc(pillar.shortName)} overview</button></p>
        <div class="intro-list">${modulesHtml}</div>
      </section>`;
    })
    .join('');

  return `
  <div class="lesson-content">
    <p class="overline">THE ORACLE FUSION TEXTBOOK</p>
    <h1>Learn Fusion.<br>Understand the business.</h1>
    <p class="lead">An evolving interactive textbook for functional and techno-functional consultants. Start with the enterprise, then follow the structures and processes that connect finance, people, and operations.</p>
    <div class="learning-box">
      <b>${counts.complete} complete 3D lessons · ${counts.draft} baseline draft lessons · ${counts.planned} planned topics (${counts.topics} total across ${counts.pillars} pillars and ${counts.modules} modules)</b>
      <p>Complete lessons include source-checked Oracle guidance, setup sequence, fit-gap decisions, risk checks, test cases, and a topic-specific interactive Three.js model. Baseline drafts retain earlier introductory text while planned topics await full authoring and visual review.</p>
    </div>
    <section>
      <h2 id="featured-3d">Complete interactive 3D lessons</h2>
      <div class="intro-list">${completeHtml}</div>
    </section>
    ${pillarsHtml}
  </div>`;
}

export function renderSavedPage(savedIds: Set<string>): string {
  const items = allTopics.filter(t => savedIds.has(t.id));
  return `
  <div class="lesson-content">
    <p class="overline">YOUR READING LIST</p>
    <h1>Saved lessons</h1>
    ${
      items.length
        ? `<div class="intro-list">${items
            .map(
              t => `
          <button class="module-list-item" type="button" data-route="lesson=${esc(t.id)}">
            <span>
              <b>${esc(t.title)}</b>
              <small>${esc(t.pillar.name)} / ${esc(t.module.name)} · ${esc(statusLabelFor(t.status))}</small>
            </span>
            <em>Read</em>
          </button>`
            )
            .join('')}</div>`
        : '<p>No saved lessons yet. Open any lesson and select Save lesson.</p>'
    }
  </div>`;
}
