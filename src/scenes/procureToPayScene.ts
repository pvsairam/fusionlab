import * as T from 'three';
import {
  DEFAULT_P2P_STATE,
  evaluateP2pFlow,
  type P2pMode,
  type P2pState
} from '../logic/batch2Rules';
import type { SceneHandle, SceneMountOptions } from '../types/scene';
import {
  addBox,
  addCylinder,
  addEngravedPlate,
  addGableRoof,
  addPlatform,
  addSphere,
  addWedgeRoof,
  type EngravedPlate
} from './runtime/primitives';
import { SceneStage } from './runtime/stage';

export function mountScene(options: SceneMountOptions): SceneHandle {
  const root = options.root;
  const holder = root.querySelector<HTMLElement>('#p2p-model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#p2p-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#p2p-fallback');
  const instructionEl = root.querySelector<HTMLElement>('#p2p-instruction');
  const resetBtn = root.querySelector<HTMLButtonElement>('#p2p-reset')!;
  const statusBox = root.querySelector<HTMLElement>('#p2p-status-box')!;
  const progSlider = root.querySelector<HTMLInputElement>('#p2p-progress')!;
  const progOut = root.querySelector<HTMLOutputElement>('#p2p-progress-val')!;
  const modeBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-p2p-mode]'));

  const activeBtn = modeBtns.find(b => b.getAttribute('aria-pressed') === 'true');
  const state: P2pState = {
    mode: (activeBtn?.dataset.p2pMode as P2pMode) || DEFAULT_P2P_STATE.mode,
    stageProgress: Number(progSlider.value)
  };

  let animProg = state.stageProgress / 100;
  let targetProg = animProg;

  const stage = new SceneStage({
    sceneId: 'p2p',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: 0.34,
    cameraPosition: [4.4, 9.0, 14.5],
    lookAt: [0, 1.35, 0],
    desktopFrustum: 5.7,
    mobileFrustum: 8.3,
    onKeyboardStep: delta => {
      const next = Math.max(0, Math.min(100, Number(progSlider.value) + delta * 15));
      progSlider.value = String(next);
      progSlider.dispatchEvent(new Event('input'));
    },
    onReset: () => reset()
  });

  const p = stage.palette;
  const plates: EngravedPlate[] = [];

  addPlatform(stage.world, 10.8, 4.8, p.neutral, p);

  // Brass track across 5 stations
  for (const z of [-0.4, 0.4]) {
    addCylinder(stage.world, 0.04, 0.04, 9.4, 0, 0.3, z, p.gold, 14).rotation.z = Math.PI / 2;
  }

  // 1. Requisition (-4.1)
  addBox(stage.world, 1.35, 0.2, 1.75, -4.1, 0.3, -0.5, p.neutral);
  addBox(stage.world, 0.95, 0.55, 1.0, -4.1, 0.68, -0.5, p.ivory);
  plates.push(addEngravedPlate(stage.world, 1.05, 0.4, -4.1, 0.42, 1.25, 'STEP 1', 'REQ', '#607078'));

  // 2. Purchase Order Hall (-2.05)
  addBox(stage.world, 1.45, 0.2, 1.85, -2.05, 0.3, -0.5, p.legal);
  addBox(stage.world, 1.15, 0.72, 1.15, -2.05, 0.76, -0.5, p.legalPale);
  addGableRoof(stage.world, 1.25, 0.34, 1.22, -2.05, 1.12, -0.5, p.legal);
  const poSeal = addSphere(stage.world, 0.14, -2.05, 1.62, -0.5, p.pass);
  plates.push(addEngravedPlate(stage.world, 1.05, 0.4, -2.05, 0.42, 1.25, 'STEP 2', 'PO', '#b8764f'));

  // 3. Sawtooth Receiving Warehouse (0.0)
  const recGroup = new T.Group();
  recGroup.position.set(0, 0, -0.5);
  stage.world.add(recGroup);
  addBox(recGroup, 1.55, 0.2, 1.9, 0, 0.3, 0, p.bu);
  const recBody = addBox(recGroup, 1.25, 0.72, 1.25, 0, 0.76, 0, p.buPale);
  addWedgeRoof(recGroup, 0.6, 0.35, 1.25, -0.3, 1.12, 0, p.bu);
  addWedgeRoof(recGroup, 0.6, 0.35, 1.25, 0.3, 1.12, 0, p.bu);
  plates.push(addEngravedPlate(stage.world, 1.05, 0.4, 0, 0.42, 1.25, 'STEP 3', 'RECEIPT', '#5b9685'));

  // 4. AP Invoice Matching (+2.05)
  addBox(stage.world, 1.45, 0.2, 1.85, 2.05, 0.3, -0.5, p.ledger);
  addBox(stage.world, 1.15, 0.78, 1.15, 2.05, 0.79, -0.5, p.ledgerPale);
  addBox(stage.world, 1.22, 0.08, 1.22, 2.05, 1.22, -0.5, p.ledger);
  plates.push(addEngravedPlate(stage.world, 1.05, 0.4, 2.05, 0.42, 1.25, 'STEP 4', 'INVOICE', '#517ca4'));

  // 5. Payments Vault (+4.1)
  addBox(stage.world, 1.45, 0.2, 1.85, 4.1, 0.3, -0.5, p.pass);
  addCylinder(stage.world, 0.56, 0.6, 0.85, 4.1, 0.82, -0.5, p.passPale, 24);
  addCylinder(stage.world, 0.62, 0.62, 0.14, 4.1, 1.3, -0.5, p.pass, 24);
  plates.push(addEngravedPlate(stage.world, 1.05, 0.4, 4.1, 0.42, 1.25, 'STEP 5', 'PAY', '#2e6154'));

  // Moving document packet
  const docCart = new T.Group();
  stage.world.add(docCart);
  addBox(docCart, 0.68, 0.14, 0.78, 0, 0.46, 0.55, p.gold);
  addBox(docCart, 0.54, 0.26, 0.62, 0, 0.66, 0.55, p.paper);

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];

  let ev = evaluateP2pFlow(state);

  const updateUI = () => {
    ev = evaluateP2pFlow(state);
    progOut.textContent = `${state.stageProgress}%`;
    for (const btn of modeBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.p2pMode === state.mode));
    }
    statusBox.classList.toggle('warning', !ev.poApproved);
    statusBox.innerHTML = `<strong>${ev.headline}</strong><p>${ev.explanation}</p>`;

    poSeal.material = ev.poApproved ? p.pass : p.hold;
    recBody.material = ev.receivingRequired ? p.buPale : p.neutral;

    if (labelEls.length >= 4) {
      labelEls[0].innerHTML = `Procurement <b>Req -> ${ev.poApproved ? 'Approved PO' : 'PO Held'}</b>`;
      labelEls[0].classList.toggle('label-hold', !ev.poApproved);
      labelEls[1].innerHTML = `Receiving <b>${ev.receivingRequired ? 'Goods Receipt' : 'Skipped (2-Way)'}</b>`;
      labelEls[2].innerHTML = `Payables <b>Invoice Match</b>`;
      labelEls[3].innerHTML = `Payments <b>${ev.poApproved ? 'Bank Settlement' : 'Blocked'}</b>`;
      labelEls[3].classList.toggle('label-hold', !ev.poApproved);
    }

    const fb = root.querySelector<HTMLElement>('#p2p-fb-verdict');
    if (fb) {
      fb.textContent = ev.headline;
      fb.classList.toggle('warning', !ev.poApproved);
    }
  };

  updateUI();

  stage.setLabels(
    labelEls.map((el, i) => ({
      element: el,
      getWorldPoint: () => {
        if (i === 0) return new T.Vector3(-2.6, 1.85, -0.5);
        if (i === 1) return new T.Vector3(0, 1.75, -0.5);
        if (i === 2) return new T.Vector3(2.05, 1.55, -0.5);
        return new T.Vector3(4.1, 1.65, -0.5);
      }
    }))
  );

  stage.onFrame(snap => {
    const rate = snap ? 1 : 0.14;
    animProg += (targetProg - animProg) * rate;
    const eff = ev.poApproved ? animProg : Math.min(animProg, 0.25);
    docCart.position.x = -4.1 + eff * 8.2;
    // Slight arc bypass over Receiving dock in 2-way service mode
    const overRec = !ev.receivingRequired && Math.abs(docCart.position.x) < 1.3;
    docCart.position.y = overRec ? 0.55 * Math.cos((docCart.position.x / 1.3) * (Math.PI / 2)) : 0;
    return Math.abs(animProg - targetProg) > 0.002;
  });

  const sync = () => {
    state.stageProgress = Number(progSlider.value);
    targetProg = state.stageProgress / 100;
    updateUI();
    stage.requestDraw();
  };

  const handlers: Array<[HTMLButtonElement, () => void]> = modeBtns.map(btn => {
    const fn = () => {
      state.mode = btn.dataset.p2pMode as P2pMode;
      updateUI();
      stage.requestDraw();
    };
    btn.addEventListener('click', fn);
    return [btn, fn];
  });

  const reset = () => {
    state.mode = DEFAULT_P2P_STATE.mode;
    progSlider.value = String(DEFAULT_P2P_STATE.stageProgress);
    sync();
    stage.resetAngle();
  };

  progSlider.addEventListener('input', sync);
  resetBtn.addEventListener('click', reset);
  stage.renderNow();

  return {
    sceneId: 'p2p',
    reset,
    setState(patch) {
      if (typeof patch.mode === 'string') state.mode = patch.mode as P2pMode;
      if (typeof patch.stageProgress === 'number') progSlider.value = String(patch.stageProgress);
      sync();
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
      progSlider.removeEventListener('input', sync);
      resetBtn.removeEventListener('click', reset);
      for (const [b, fn] of handlers) b.removeEventListener('click', fn);
      for (const pl of plates) pl.dispose();
      stage.dispose();
    }
  };
}
