import { curriculum } from '../data/curriculum';
import type { AppRoute, LessonStatus } from '../types/curriculum';
import { esc } from './dom';

export interface NavState {
  route: AppRoute;
  expandedPillars: Set<string>;
  expandedModules: Set<string>;
  expandedSubmodules: Set<string>;
}

function statusBadge(status: LessonStatus): string {
  if (status === 'complete') {
    return '<span class="nav-status complete" title="Verified 3D lesson">3D</span>';
  }
  if (status === 'draft') {
    return '<span class="nav-status draft" title="Baseline draft lesson">draft</span>';
  }
  return '<span class="nav-status" title="Planned topic">○</span>';
}

export function renderBookNav(container: HTMLElement, state: NavState): void {
  const isCurrent = (kind: AppRoute['kind'], id?: string) =>
    state.route.kind === kind && ('id' in state.route ? state.route.id === id : true);

  let html =
    `<button type="button" class="nav-link nav-home" data-route="lesson=home" ${
      isCurrent('home') ? 'aria-current="page"' : ''
    }><span class="nav-name">Getting started</span></button>` +
    `<button type="button" class="nav-link nav-home" data-route="lesson=saved" ${
      isCurrent('saved') ? 'aria-current="page"' : ''
    }><span class="nav-name">Saved lessons</span></button>`;

  for (const pillar of curriculum) {
    const pOpen = state.expandedPillars.has(pillar.id);
    html += `<div class="nav-row pillar-row">
      <button type="button" class="nav-toggle" data-toggle-p="${esc(pillar.id)}" aria-expanded="${pOpen}" aria-label="Toggle ${esc(pillar.name)}">
        <span class="chevron" aria-hidden="true">›</span>
      </button>
      <button type="button" class="pillar-link" data-route="pillar=${esc(pillar.id)}" ${
        isCurrent('pillar', pillar.id) ? 'aria-current="page"' : ''
      }><span class="nav-name">${esc(pillar.name)}</span></button>
    </div>`;

    html += `<div class="nav-group module-group" ${pOpen ? '' : 'hidden'}>`;

    for (const mod of pillar.modules) {
      const mOpen = state.expandedModules.has(mod.id);
      html += `<div class="nav-row">
        <button type="button" class="nav-toggle" data-toggle-m="${esc(mod.id)}" aria-expanded="${mOpen}" aria-label="Toggle ${esc(mod.name)}">
          <span class="chevron" aria-hidden="true">›</span>
        </button>
        <button type="button" class="module-link" data-route="module=${esc(mod.id)}" ${
          isCurrent('module', mod.id) ? 'aria-current="page"' : ''
        }><span class="nav-name">${esc(mod.name)}</span></button>
      </div>`;

      html += `<div class="nav-group submodule-group" ${mOpen ? '' : 'hidden'}>`;

      for (const sub of mod.submodules) {
        const sOpen = state.expandedSubmodules.has(sub.id);
        html += `<div class="nav-row">
          <button type="button" class="nav-toggle" data-toggle-s="${esc(sub.id)}" aria-expanded="${sOpen}" aria-label="Toggle ${esc(sub.name)}">
            <span class="chevron" aria-hidden="true">›</span>
          </button>
          <button type="button" class="submodule-link" data-route="submodule=${esc(sub.id)}" ${
            isCurrent('submodule', sub.id) ? 'aria-current="page"' : ''
          }><span class="nav-name">${esc(sub.name)}</span></button>
        </div>`;

        html += `<div class="nav-group topic-nav" ${sOpen ? '' : 'hidden'}>`;
        for (const topic of sub.topics) {
          html += `<button type="button" class="nav-link" data-route="lesson=${esc(topic.id)}" ${
            isCurrent('lesson', topic.id) ? 'aria-current="page"' : ''
          }><span class="nav-name">${esc(topic.title)}</span>${statusBadge(topic.status)}</button>`;
        }
        html += '</div>';
      }

      html += '</div>';
    }

    html += '</div>';
  }

  container.innerHTML = html;
}
