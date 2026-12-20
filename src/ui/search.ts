import { searchCurriculum, type SearchHit } from '../logic/curriculumQueries';
import { esc } from './dom';

export function initSearchDialog(onNavigate: (routeString: string) => void): {
  open: () => void;
} {
  const dialog = document.getElementById('search-dialog') as HTMLDialogElement;
  const openBtn = document.getElementById('search-open') as HTMLButtonElement;
  const closeBtn = document.getElementById('search-close') as HTMLButtonElement;
  const input = document.getElementById('search-input') as HTMLInputElement;
  const resultsEl = document.getElementById('search-results') as HTMLElement;

  let hits: SearchHit[] = [];
  let activeIndex = 0;

  const renderHits = () => {
    hits = searchCurriculum(input.value);
    activeIndex = 0;
    if (!hits.length) {
      resultsEl.innerHTML = '<p class="search-empty">No matching pillars, modules, or topics.</p>';
      return;
    }

    resultsEl.innerHTML = hits
      .map(
        (h, i) => `
      <button
        type="button"
        role="option"
        class="result-btn"
        data-search-route="${esc(h.route)}"
        aria-selected="${i === activeIndex}"
      >
        ${esc(h.title)}
        <small>${esc(h.context)} · ${esc(h.statusLabel)}</small>
      </button>`
      )
      .join('');
  };

  const updateSelection = (nextIndex: number) => {
    if (!hits.length) return;
    activeIndex = (nextIndex + hits.length) % hits.length;
    const buttons = resultsEl.querySelectorAll<HTMLButtonElement>('.result-btn');
    buttons.forEach((btn, idx) => {
      const selected = idx === activeIndex;
      btn.setAttribute('aria-selected', String(selected));
      if (selected) btn.scrollIntoView({ block: 'nearest' });
    });
  };

  const selectCurrent = () => {
    const hit = hits[activeIndex];
    if (!hit) return;
    dialog.close();
    onNavigate(hit.route);
  };

  const open = () => {
    if (!dialog.open) dialog.showModal();
    input.value = '';
    renderHits();
    input.focus();
  };

  openBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', () => {
    dialog.close();
    openBtn.focus();
  });

  dialog.addEventListener('click', e => {
    if (e.target === dialog) {
      dialog.close();
      openBtn.focus();
    }
  });

  input.addEventListener('input', renderHits);
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      updateSelection(activeIndex + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      updateSelection(activeIndex - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      selectCurrent();
    }
  });

  resultsEl.addEventListener('click', e => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-search-route]');
    if (!btn || !btn.dataset.searchRoute) return;
    dialog.close();
    onNavigate(btn.dataset.searchRoute);
  });

  document.addEventListener('keydown', e => {
    const tag = (document.activeElement?.tagName ?? '').toUpperCase();
    if (
      e.key === '/' &&
      !dialog.open &&
      !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)
    ) {
      e.preventDefault();
      open();
    }
  });

  return { open };
}
