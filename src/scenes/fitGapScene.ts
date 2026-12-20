import * as T from 'three';
import {
  DEFAULT_FIT_GAP_STATE,
  evaluateFitGap,
  type FitGapCase,
  type FitGapState
} from '../logic/batch2Rules';
import type { SceneHandle, SceneMountOptions } from '../types/scene';
import {
  addCylinder,
  addEngravedPlate,
  addPlatform,
  addSphere,
  addTorus,
  positionRodBetween,
  type EngravedPlate
} from './runtime/primitives';
import { SceneStage } from './runtime/stage';

export function mountScene(options: SceneMountOptions): SceneHandle {
  const root = options.root;
  const holder = root.querySelector<HTMLElement>('#fg-model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#fg-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#fg-fallback');
  const instructionEl = root.querySelector<HTMLElement>('#fg-instruction');
  const resetBtn = root.querySelector<HTMLButtonElement>('#fg-reset')!;
  const statusBox = root.querySelector<HTMLElement>('#fg-status-box')!;
  const caseBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-fg-case]'));

  const activeBtn = caseBtns.find(b => b.getAttribute('aria-pressed') === 'true');
  const state: FitGapState = {
    caseId: (activeBtn?.dataset.fgCase as FitGapCase) || DEFAULT_FIT_GAP_STATE.caseId
  };

  const stage = new SceneStage({
    sceneId: 'fit-gap',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: 0.34,
    cameraPosition: [4.5, 9.0, 14.2],
    lookAt: [0, 1.5, 0],
    desktopFrustum: 5.7,
    mobileFrustum: 8.2,
    onReset: () => reset()
  });

  const p = stage.palette;
  const plates: EngravedPlate[] = [];

  addPlatform(stage.world, 10.2, 5.2, p.neutral, p);

  // TOP-BACK: Client Requirement Prism & Standard Fusion Demo Lens
  const demoLens = new T.Group();
  demoLens.position.set(0, 0.24, -1.35);
  stage.world.add(demoLens);
  addCylinder(demoLens, 1.25, 1.35, 0.3, 0, 0.15, 0, p.frame, 32);
  addCylinder(demoLens, 0.95, 1.05, 0.65, 0, 0.62, 0, p.glass, 28);
  const lensRing = addTorus(demoLens, 1.05, 0.06, 0, 0.98, 0, p.gold);
  lensRing.rotation.x = Math.PI / 2;
  const reqOrb = addSphere(demoLens, 0.34, 0, 1.48, 0, p.gold);
  plates.push(addEngravedPlate(demoLens, 1.55, 0.42, 0, 0.38, 1.3, 'STANDARD DEMO', 'TEST POD', '#486b67'));

  // FRONT THREE PEDESTALS: Standard Fit (-3.1), Conditional / Process (0.0), Premature Custom (+3.1)
  const buildPedestal = (x: number, sub: string, title: string, accent: T.Material, body: T.Material, hex: string) => {
    const g = new T.Group();
    g.position.set(x, 0.24, 1.35);
    stage.world.add(g);
    addPlatform(g, 2.45, 2.0, accent, p);
    const col = addCylinder(g, 0.65, 0.72, 0.85, 0, 0.62, 0, body, 24);
    const crown = addSphere(g, 0.22, 0, 1.25, 0, accent);
    plates.push(addEngravedPlate(g, 1.35, 0.44, 0, 0.38, 1.02, sub, title, hex));
    return { g, col, crown };
  };

  const pedFit = buildPedestal(-3.1, 'OUTCOME', 'STD FIT', p.pass, p.passPale, '#2e6154');
  const pedCond = buildPedestal(0.0, 'OUTCOME', 'CONFIG', p.ledger, p.ledgerPale, '#517ca4');
  const pedCustom = buildPedestal(3.1, 'RISK', 'CUSTOM', p.hold, p.holdPale, '#b85233');

  // Upgrade-debt weights piling on the Custom pedestal when premature customization is selected
  const debtRings: T.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const r = addCylinder(pedCustom.g, 0.56 - i * 0.06, 0.58 - i * 0.06, 0.22, 0, 1.22 + i * 0.26, 0, p.hold, 22);
    r.visible = false;
    debtRings.push(r);
  }

  // Routing brass conduit from Demo Lens to active outcome pedestal
  const activeRoute = addCylinder(stage.world, 0.055, 0.055, 1, 0, 0, 0, p.gold, 16);
  const routeToken = addSphere(stage.world, 0.22, 0, 1.4, 0, p.pass);

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];

  let animX = -3.1;
  let targetX = -3.1;

  const updateUI = () => {
    const ev = evaluateFitGap(state);
    for (const btn of caseBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.fgCase === state.caseId));
    }
    statusBox.classList.toggle('warning', !ev.recommendedPath);
    statusBox.innerHTML = `<strong>${ev.headline}</strong><p>${ev.explanation}</p>`;

    targetX =
      state.caseId === 'standard-fit'
        ? -3.1
        : state.caseId === 'premature-custom'
          ? 3.1
          : 0.0;

    reqOrb.material = ev.recommendedPath ? p.gold : p.hold;
    routeToken.material = ev.recommendedPath ? p.pass : p.hold;
    activeRoute.material = ev.recommendedPath ? p.gold : p.hold;

    pedFit.col.material = state.caseId === 'standard-fit' ? p.passPale : p.neutral;
    pedCond.col.material =
      state.caseId === 'conditional-fit' || state.caseId === 'process-change'
        ? p.ledgerPale
        : p.neutral;
    pedCustom.col.material = state.caseId === 'premature-custom' ? p.holdPale : p.neutral;
    for (const r of debtRings) r.visible = state.caseId === 'premature-custom';

    if (labelEls.length >= 4) {
      labelEls[0].innerHTML = `Standard demo <b>${ev.recommendedPath ? 'Verified in pod' : 'Skipped!'}</b>`;
      labelEls[0].classList.toggle('label-hold', !ev.recommendedPath);
      labelEls[1].innerHTML = `Standard Fit <b>Zero custom code</b>`;
      labelEls[2].innerHTML = `Config / Process <b>Supported Cloud path</b>`;
      labelEls[3].innerHTML = `Upgrade exposure <b>${ev.upgradeRisk} risk</b>`;
      labelEls[3].classList.toggle('label-hold', !ev.recommendedPath);
    }

    const fb = root.querySelector<HTMLElement>('#fg-fb-verdict');
    if (fb) {
      fb.textContent = ev.headline;
      fb.classList.toggle('warning', !ev.recommendedPath);
    }
  };

  updateUI();

  stage.setLabels(
    labelEls.map((el, i) => ({
      element: el,
      getWorldPoint: () => {
        if (i === 0) return new T.Vector3(0, 2.05, -1.35);
        if (i === 1) return new T.Vector3(-3.1, 1.75, 1.35);
        if (i === 2) return new T.Vector3(0, 1.75, 1.35);
        return new T.Vector3(3.1, 2.05, 1.35);
      }
    }))
  );

  stage.onFrame(snap => {
    const rate = snap ? 1 : 0.14;
    animX += (targetX - animX) * rate;
    positionRodBetween(
      activeRoute,
      new T.Vector3(0, 0.95, -0.45),
      new T.Vector3(animX, 0.95, 0.65)
    );
    routeToken.position.set(animX * 0.55, 1.25, 0.15);
    return Math.abs(animX - targetX) > 0.002;
  });

  const handlers: Array<[HTMLButtonElement, () => void]> = caseBtns.map(btn => {
    const fn = () => {
      state.caseId = btn.dataset.fgCase as FitGapCase;
      updateUI();
      stage.requestDraw();
    };
    btn.addEventListener('click', fn);
    return [btn, fn];
  });

  const reset = () => {
    state.caseId = DEFAULT_FIT_GAP_STATE.caseId;
    updateUI();
    stage.resetAngle();
    stage.requestDraw();
  };
  resetBtn.addEventListener('click', reset);
  stage.renderNow();

  return {
    sceneId: 'fit-gap',
    reset,
    setState(patch) {
      if (typeof patch.caseId === 'string') {
        state.caseId = patch.caseId as FitGapCase;
        updateUI();
      }
      if (typeof patch.angle === 'number' || typeof patch.elevation === 'number') {
        stage.setAngleImmediate(
          typeof patch.angle === 'number' ? patch.angle : 0,
          typeof patch.elevation === 'number' ? patch.elevation : undefined
        );
      }
      stage.renderNow();
    },
    getTelemetry: () => stage.getTelemetry(),
    dispose() {
      resetBtn.removeEventListener('click', reset);
      for (const [b, fn] of handlers) b.removeEventListener('click', fn);
      for (const pl of plates) pl.dispose();
      stage.dispose();
    }
  };
}
