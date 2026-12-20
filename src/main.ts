import './styles/essay.css';
import './styles/book.css';

import { getLessonContent } from './data/lessons';
import {
  getModuleById,
  getNeighborTopics,
  getPillarById,
  getSubmoduleById,
  getTopicById,
  parseHashRoute,
  routeToHash
} from './logic/curriculumQueries';
import { mountLazyScene } from './scenes/runtime/registry';
import type { AppRoute, SceneId } from './types/curriculum';
import type { SceneHandle } from './types/scene';
import { byId, esc } from './ui/dom';
import { renderHomePage, renderSavedPage } from './ui/homeRenderer';
import {
  bindDraftInteractions,
  bindEnterpriseInteractions,
  renderCompleteLessonHtml,
  renderDraftLessonHtml,
  renderEnterpriseLessonHtml,
  renderPlannedTopicHtml
} from './ui/lessonRenderer';
import { renderBookNav } from './ui/nav';
import {
  renderModuleOverview,
  renderPillarOverview,
  renderSubmoduleOverview
} from './ui/overviewRenderer';
import { initSearchDialog } from './ui/search';

const STORAGE_KEY = 'fusionlab-saved';

function loadSaved(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function persistSaved(saved: Set<string>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...saved]));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

function bootstrap(): void {
  const navEl = byId('book-nav')!;
  const stagePanel = byId('stage-panel')!;
  const breadcrumbEl = byId('breadcrumb')!;
  const bookmarkBtn = byId<HTMLButtonElement>('bookmark')!;
  const outlineEl = byId('page-outline')!;
  const footerEl = byId('lesson-footer')!;
  const menuBtn = byId<HTMLButtonElement>('menu')!;
  const sidebarEl = byId('contents')!;
  const backdropEl = byId('sidebar-backdrop')!;
  const collapseAllBtn = byId<HTMLButtonElement>('collapse-all')!;

  const saved = loadSaved();
  const expandedPillars = new Set<string>(['common', 'erp', 'hcm']);
  const expandedModules = new Set<string>(['enterprise', 'ap', 'core-hr']);
  const expandedSubmodules = new Set<string>(['enterprise-core', 'enterprise-accounting']);

  let currentRoute: AppRoute = { kind: 'lesson', id: 'enterprise-model' };
  let activeScene: SceneHandle | null = null;
  let cleanupPageBindings: (() => void) | null = null;
  let renderGeneration = 0;

  const closeMobileSidebar = () => {
    sidebarEl.classList.remove('open');
    backdropEl.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
  };

  const toggleMobileSidebar = () => {
    const open = sidebarEl.classList.toggle('open');
    backdropEl.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
  };

  const navigateToRouteString = (routeString: string) => {
    const hash = routeString.startsWith('#') ? routeString : `#${routeString}`;
    if (window.location.hash === hash) {
      void renderRoute(parseHashRoute(hash));
    } else {
      window.location.hash = hash;
    }
  };

  const renderBreadcrumb = (route: AppRoute) => {
    const crumbs: Array<{ label: string; route?: string }> = [];
    if (route.kind === 'home') {
      crumbs.push({ label: 'Getting started' });
    } else if (route.kind === 'saved') {
      crumbs.push({ label: 'Saved lessons' });
    } else if (route.kind === 'pillar') {
      const p = getPillarById(route.id);
      if (p) crumbs.push({ label: p.name });
    } else if (route.kind === 'module') {
      const m = getModuleById(route.id);
      if (m) {
        crumbs.push({ label: m.pillar.name, route: `pillar=${m.pillar.id}` });
        crumbs.push({ label: m.name });
      }
    } else if (route.kind === 'submodule') {
      const s = getSubmoduleById(route.id);
      if (s) {
        crumbs.push({ label: s.pillar.name, route: `pillar=${s.pillar.id}` });
        crumbs.push({ label: s.module.name, route: `module=${s.module.id}` });
        crumbs.push({ label: s.name });
      }
    } else {
      const t = getTopicById(route.id);
      if (t) {
        crumbs.push({ label: t.pillar.name, route: `pillar=${t.pillar.id}` });
        crumbs.push({ label: t.module.name, route: `module=${t.module.id}` });
        crumbs.push({ label: t.submodule.name, route: `submodule=${t.submodule.id}` });
        crumbs.push({ label: t.title });
      }
    }

    breadcrumbEl.innerHTML = crumbs
      .map((c, idx) => {
        const sep = idx > 0 ? '<span aria-hidden="true">/</span>' : '';
        if (c.route) {
          return `${sep}<button type="button" data-route="${esc(c.route)}">${esc(c.label)}</button>`;
        }
        return `${sep}<span>${esc(c.label)}</span>`;
      })
      .join('');
  };

  const renderOutline = () => {
    const headings = Array.from(stagePanel.querySelectorAll<HTMLElement>('h2')).filter(
      h => Boolean(h.textContent?.trim()) && !h.closest('.model-head')
    );
    outlineEl.replaceChildren(
      ...headings.map(h => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = h.textContent?.trim() ?? '';
        btn.addEventListener('click', () => {
          h.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        return btn;
      })
    );
  };

  const renderFooter = (route: AppRoute) => {
    if (route.kind !== 'lesson') {
      footerEl.innerHTML = '';
      return;
    }
    const { prev, next } = getNeighborTopics(route.id);
    footerEl.innerHTML = `
      <button type="button" ${prev ? `data-route="lesson=${esc(prev.id)}"` : 'disabled'}>
        Previous lesson${prev ? `<br><b>${esc(prev.title)}</b>` : ''}
      </button>
      <button type="button" ${next ? `data-route="lesson=${esc(next.id)}"` : 'disabled'}>
        Next lesson${next ? `<br><b>${esc(next.title)}</b>` : ''}
      </button>`;
  };

  const syncBookmarkButton = (route: AppRoute) => {
    if (route.kind !== 'lesson') {
      bookmarkBtn.hidden = true;
      return;
    }
    bookmarkBtn.hidden = false;
    const isSaved = saved.has(route.id);
    bookmarkBtn.setAttribute('aria-pressed', String(isSaved));
    bookmarkBtn.textContent = isSaved ? 'Saved' : 'Save lesson';
  };

  const teardownActiveView = () => {
    if (activeScene) {
      activeScene.dispose();
      activeScene = null;
      window.__fusionlabScene = null;
    }
    if (cleanupPageBindings) {
      cleanupPageBindings();
      cleanupPageBindings = null;
    }
  };

  const renderRoute = async (route: AppRoute) => {
    const myGen = ++renderGeneration;
    teardownActiveView();
    currentRoute = route;

    // Expand tree ancestors cleanly
    if (route.kind === 'pillar') {
      expandedPillars.add(route.id);
    } else if (route.kind === 'module') {
      const m = getModuleById(route.id);
      if (m) {
        expandedPillars.add(m.pillar.id);
        expandedModules.add(m.id);
      }
    } else if (route.kind === 'submodule') {
      const s = getSubmoduleById(route.id);
      if (s) {
        expandedPillars.add(s.pillar.id);
        expandedModules.add(s.module.id);
        expandedSubmodules.add(s.id);
      }
    } else if (route.kind === 'lesson') {
      const t = getTopicById(route.id);
      if (t) {
        expandedPillars.add(t.pillar.id);
        expandedModules.add(t.module.id);
        expandedSubmodules.add(t.submodule.id);
      }
    }

    let title = 'FusionLab';
    let sceneToMount: SceneId | null = null;

    if (route.kind === 'home') {
      stagePanel.innerHTML = renderHomePage();
      title = 'Getting started';
    } else if (route.kind === 'saved') {
      stagePanel.innerHTML = renderSavedPage(saved);
      title = 'Saved lessons';
    } else if (route.kind === 'pillar') {
      stagePanel.innerHTML = renderPillarOverview(route.id);
      title = getPillarById(route.id)?.name ?? 'Pillar';
    } else if (route.kind === 'module') {
      stagePanel.innerHTML = renderModuleOverview(route.id);
      title = getModuleById(route.id)?.name ?? 'Module';
    } else if (route.kind === 'submodule') {
      stagePanel.innerHTML = renderSubmoduleOverview(route.id);
      title = getSubmoduleById(route.id)?.name ?? 'Submodule';
    } else {
      const topic = getTopicById(route.id);
      if (!topic) {
        stagePanel.innerHTML = renderHomePage();
      } else {
        title = topic.title;
        if (topic.id === 'enterprise-model') {
          stagePanel.innerHTML = renderEnterpriseLessonHtml();
          cleanupPageBindings = bindEnterpriseInteractions(stagePanel);
          sceneToMount = 'enterprise-model';
        } else {
          const content = getLessonContent(topic.id);
          if (content?.kind === 'complete') {
            stagePanel.innerHTML = renderCompleteLessonHtml(topic, content);
            sceneToMount = content.sceneId;
          } else if (content?.kind === 'draft') {
            stagePanel.innerHTML = renderDraftLessonHtml(topic, content);
            cleanupPageBindings = bindDraftInteractions(stagePanel);
          } else {
            stagePanel.innerHTML = renderPlannedTopicHtml(topic);
          }
        }
      }
    }

    document.title = `${title} | FusionLab`;
    renderBreadcrumb(route);
    syncBookmarkButton(route);
    renderBookNav(navEl, {
      route: currentRoute,
      expandedPillars,
      expandedModules,
      expandedSubmodules
    });
    renderOutline();
    renderFooter(route);
    closeMobileSidebar();
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    if (sceneToMount) {
      const mounted = await mountLazyScene(sceneToMount, { root: stagePanel });
      if (myGen !== renderGeneration) {
        mounted.dispose();
        return;
      }
      activeScene = mounted;
    }
  };

  // Delegated click handler for routes and tree toggles
  document.addEventListener('click', e => {
    const target = e.target as HTMLElement;
    const routeEl = target.closest<HTMLElement>('[data-route]');
    if (routeEl && routeEl.dataset.route) {
      navigateToRouteString(routeEl.dataset.route);
      return;
    }

    const pBtn = target.closest<HTMLElement>('[data-toggle-p]');
    if (pBtn && pBtn.dataset.toggleP) {
      const id = pBtn.dataset.toggleP;
      expandedPillars.has(id) ? expandedPillars.delete(id) : expandedPillars.add(id);
      renderBookNav(navEl, {
        route: currentRoute,
        expandedPillars,
        expandedModules,
        expandedSubmodules
      });
      return;
    }

    const mBtn = target.closest<HTMLElement>('[data-toggle-m]');
    if (mBtn && mBtn.dataset.toggleM) {
      const id = mBtn.dataset.toggleM;
      expandedModules.has(id) ? expandedModules.delete(id) : expandedModules.add(id);
      renderBookNav(navEl, {
        route: currentRoute,
        expandedPillars,
        expandedModules,
        expandedSubmodules
      });
      return;
    }

    const sBtn = target.closest<HTMLElement>('[data-toggle-s]');
    if (sBtn && sBtn.dataset.toggleS) {
      const id = sBtn.dataset.toggleS;
      expandedSubmodules.has(id) ? expandedSubmodules.delete(id) : expandedSubmodules.add(id);
      renderBookNav(navEl, {
        route: currentRoute,
        expandedPillars,
        expandedModules,
        expandedSubmodules
      });
    }
  });

  collapseAllBtn.addEventListener('click', () => {
    expandedPillars.clear();
    expandedModules.clear();
    expandedSubmodules.clear();
    renderBookNav(navEl, {
      route: currentRoute,
      expandedPillars,
      expandedModules,
      expandedSubmodules
    });
  });

  menuBtn.addEventListener('click', toggleMobileSidebar);
  backdropEl.addEventListener('click', closeMobileSidebar);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && sidebarEl.classList.contains('open')) {
      closeMobileSidebar();
      menuBtn.focus();
    }
  });

  bookmarkBtn.addEventListener('click', () => {
    if (currentRoute.kind !== 'lesson') return;
    if (saved.has(currentRoute.id)) saved.delete(currentRoute.id);
    else saved.add(currentRoute.id);
    persistSaved(saved);
    syncBookmarkButton(currentRoute);
  });

  initSearchDialog(routeStr => navigateToRouteString(routeStr));

  const onHashChange = () => {
    const parsed = parseHashRoute(window.location.hash);
    if (routeToHash(parsed) !== window.location.hash && window.location.hash === '') {
      // Keep clean default URL on initial load without mutating history unnecessarily
    }
    void renderRoute(parsed);
  };

  window.addEventListener('hashchange', onHashChange);
  onHashChange();
}

bootstrap();
