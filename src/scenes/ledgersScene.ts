import * as T from 'three';
import {
  DEFAULT_LEDGER_STATE,
  evaluateLedgerConversion,
  type ConversionLevel,
  type LedgerState
} from '../logic/enterpriseStructuresRules';
import type { SceneHandle, SceneMountOptions } from '../types/scene';
import {
  addArchBridge,
  addBox,
  addCylinder,
  addEngravedPlate,
  addGableRoof,
  addPlatform,
  addSphere,
  addTorus,
  type EngravedPlate
} from './runtime/primitives';
import { SceneStage } from './runtime/stage';

export function mountScene(options: SceneMountOptions): SceneHandle {
  const root = options.root;
  const holder = root.querySelector<HTMLElement>('#ldg-model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#ldg-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#ldg-fallback');
  const instructionEl = root.querySelector<HTMLElement>('#ldg-instruction');
  const resetBtn = root.querySelector<HTMLButtonElement>('#ldg-reset')!;
  const statusBox = root.querySelector<HTMLElement>('#ldg-status-box')!;

  const levelSelect = root.querySelector<HTMLSelectElement>('#ldg-level')!;
  const rcToggle = root.querySelector<HTMLInputElement>('#ldg-rc-toggle')!;
  const flowSlider = root.querySelector<HTMLInputElement>('#ldg-flow')!;
  const flowOut = root.querySelector<HTMLOutputElement>('#ldg-flow-val')!;
  const presetBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-ldg-preset]'));

  const state: LedgerState = {
    conversionLevel: (levelSelect.value as ConversionLevel) || DEFAULT_LEDGER_STATE.conversionLevel,
    reportingCurrency: rcToggle.checked,
    flowProgress: Number(flowSlider.value)
  };

  let animFlow = state.flowProgress / 100;
  let targetFlow = animFlow;

  const stage = new SceneStage({
    sceneId: 'ledgers',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: 0.34,
    cameraPosition: [4.4, 8.8, 14.0],
    lookAt: [0.1, 1.5, 0],
    desktopFrustum: 5.6,
    mobileFrustum: 8.1,
    onKeyboardStep: delta => {
      const next = Math.max(0, Math.min(100, Number(flowSlider.value) + delta * 15));
      flowSlider.value = String(next);
      flowSlider.dispatchEvent(new Event('input'));
    },
    onReset: () => reset()
  });

  const p = stage.palette;
  const plates: EngravedPlate[] = [];

  addPlatform(stage.world, 10.4, 4.9, p.neutral, p);

  // LEFT: Primary Ledger Tower resting on 4 sculpted 4C foundation columns
  const primaryGroup = new T.Group();
  primaryGroup.position.set(-3.1, 0.24, 0);
  stage.world.add(primaryGroup);
  addPlatform(primaryGroup, 3.0, 3.4, p.ledger, p);

  // The 4Cs pillars: COA (legal), Calendar (bu), Currency (gold), Method (ledger)
  const cMats = [p.legal, p.bu, p.gold, p.ledger];
  const cCoords: Array<[number, number]> = [
    [-0.82, -0.95],
    [0.82, -0.95],
    [-0.82, 0.65],
    [0.82, 0.65]
  ];
  for (let i = 0; i < 4; i++) {
    addCylinder(primaryGroup, 0.24, 0.28, 0.85, cCoords[i][0], 0.62, cCoords[i][1], cMats[i], 22);
  }
  // Upper ledger capstone + binder stack
  addBox(primaryGroup, 2.35, 0.16, 2.35, 0, 1.12, -0.15, p.ivory);
  for (let i = 0; i < 3; i++) {
    addBox(primaryGroup, 1.85, 0.22, 0.56, 0, 1.36, -0.78 + i * 0.64, i === 1 ? p.ledger : p.ledgerPale);
  }
  plates.push(addEngravedPlate(primaryGroup, 1.6, 0.48, 0, 0.44, 1.72, 'PRIMARY (4Cs)', 'INDIA INR', '#517ca4'));

  // CENTER: Sculpted Overhead Conversion Bridge with twin rails (Subledger + GL)
  addArchBridge(stage.world, 1.8, 1.25, 0.16, 0, 0.28, 0, p.frame);
  const glRail = addCylinder(stage.world, 0.05, 0.05, 4.6, 0, 1.62, -0.4, p.gold, 16);
  glRail.rotation.z = Math.PI / 2;
  const subRail = addCylinder(stage.world, 0.05, 0.05, 4.6, 0, 1.62, 0.4, p.bu, 16);
  subRail.rotation.z = Math.PI / 2;

  // Moving accounting packets along the bridge
  const glPacket = new T.Group();
  stage.world.add(glPacket);
  addBox(glPacket, 0.65, 0.24, 0.52, 0, 1.78, -0.4, p.ledger);
  addBox(glPacket, 0.55, 0.1, 0.42, 0, 1.94, -0.4, p.paper);

  const subPacket = new T.Group();
  stage.world.add(subPacket);
  addCylinder(subPacket, 0.22, 0.22, 0.34, 0, 1.82, 0.4, p.bu, 20);
  addSphere(subPacket, 0.12, 0, 2.06, 0.4, p.gold);

  // Manual Adjustment Drop Block (for Adjustment Only mode)
  const adjPacket = new T.Group();
  stage.world.add(adjPacket);
  addBox(adjPacket, 0.72, 0.32, 0.72, 2.8, 2.6, -0.45, p.gold);
  const adjRing = addTorus(adjPacket, 0.45, 0.05, 2.8, 2.95, -0.45, p.legal);
  adjRing.rotation.x = Math.PI / 2;

  // RIGHT: Secondary Ledger Pavilion (Group IFRS)
  const secGroup = new T.Group();
  secGroup.position.set(2.9, 0.24, -0.55);
  stage.world.add(secGroup);
  addPlatform(secGroup, 3.0, 2.25, p.legal, p);
  addBox(secGroup, 2.15, 0.9, 1.45, 0, 0.65, 0, p.legalPale);
  addGableRoof(secGroup, 2.3, 0.42, 1.56, 0, 1.12, 0, p.legal);
  const secPlate = addEngravedPlate(secGroup, 1.5, 0.46, 0, 0.42, 1.14, 'SECONDARY', 'JOURNAL', '#b8764f');
  plates.push(secPlate);

  // RIGHT-FRONT: USD Reporting Currency Vault
  const rcGroup = new T.Group();
  rcGroup.position.set(2.9, 0.24, 1.55);
  stage.world.add(rcGroup);
  addPlatform(rcGroup, 2.8, 1.15, p.bu, p);
  addCylinder(rcGroup, 0.32, 0.34, 0.52, -0.65, 0.45, 0, p.gold, 24);
  addBox(rcGroup, 1.15, 0.36, 0.72, 0.4, 0.38, 0, p.buPale);
  plates.push(addEngravedPlate(rcGroup, 1.45, 0.4, 0, 0.3, 0.6, 'REPORTING CCY', 'USD', '#5b9685'));

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];

  let ev = evaluateLedgerConversion(state);

  const updateUI = () => {
    ev = evaluateLedgerConversion(state);
    flowOut.textContent = `${state.flowProgress}%`;
    statusBox.innerHTML = `<strong>${ev.headline}</strong><p>${ev.explanation}</p>`;

    const shortLvl =
      state.conversionLevel === 'adjustment-only'
        ? 'ADJ ONLY'
        : state.conversionLevel.toUpperCase();
    secPlate.updateText('SECONDARY', shortLvl, '#b8764f');

    rcGroup.visible = state.reportingCurrency;
    subRail.material = ev.replicatesSubledger ? p.bu : p.neutral;
    glRail.material = ev.replicatesJournals || ev.replicatesBalances ? p.gold : p.neutral;

    if (labelEls.length >= 4) {
      labelEls[0].innerHTML = `Primary ledger (4Cs) <b>India Ledger · INR</b>`;
      labelEls[1].innerHTML = `Conversion bridge <b>${ev.levelLabel} · ${ev.resourceProfile} load</b>`;
      labelEls[2].innerHTML = `Secondary ledger <b>Group IFRS</b>`;
      labelEls[3].innerHTML = state.reportingCurrency
        ? `Reporting currency <b>USD presentation</b>`
        : `Reporting currency <b>Disabled</b>`;
    }

    const fb = root.querySelector<HTMLElement>('#ldg-fb-verdict');
    if (fb) fb.textContent = ev.headline;
  };

  updateUI();

  stage.setLabels(
    labelEls.map((el, i) => ({
      element: el,
      isVisible: () => (i === 3 ? state.reportingCurrency : true),
      getWorldPoint: () => {
        if (i === 0) return new T.Vector3(-3.1, 2.05, 0);
        if (i === 1) return new T.Vector3(0, 2.55, 0);
        if (i === 2) return new T.Vector3(2.9, 2.1, -0.55);
        return new T.Vector3(2.9, 1.05, 1.55);
      }
    }))
  );

  stage.onFrame(snap => {
    const rate = snap ? 1 : 0.14;
    animFlow += (targetFlow - animFlow) * rate;

    const travelX = -2.2 + animFlow * 4.4;
    glPacket.visible = ev.replicatesJournals || ev.replicatesBalances;
    glPacket.position.x = travelX;
    glPacket.scale.setScalar(ev.replicatesBalances && !ev.replicatesJournals ? 0.72 : 1.0);

    subPacket.visible = ev.replicatesSubledger;
    subPacket.position.x = travelX;

    adjPacket.visible = ev.manualAdjustmentsOnly;
    adjPacket.position.y = (1 - animFlow) * 0.95 - 0.55;

    return Math.abs(animFlow - targetFlow) > 0.002;
  });

  const sync = () => {
    state.conversionLevel = levelSelect.value as ConversionLevel;
    state.reportingCurrency = rcToggle.checked;
    state.flowProgress = Number(flowSlider.value);
    targetFlow = state.flowProgress / 100;
    updateUI();
    stage.requestDraw();
  };

  const presetHandlers: Array<[HTMLButtonElement, () => void]> = presetBtns.map(btn => {
    const fn = () => {
      const k = btn.dataset.ldgPreset ?? 'journal';
      levelSelect.value = k;
      flowSlider.value = '80';
      sync();
    };
    btn.addEventListener('click', fn);
    return [btn, fn];
  });

  const reset = () => {
    levelSelect.value = DEFAULT_LEDGER_STATE.conversionLevel;
    rcToggle.checked = DEFAULT_LEDGER_STATE.reportingCurrency;
    flowSlider.value = String(DEFAULT_LEDGER_STATE.flowProgress);
    sync();
    stage.resetAngle();
  };

  levelSelect.addEventListener('change', sync);
  rcToggle.addEventListener('change', sync);
  flowSlider.addEventListener('input', sync);
  resetBtn.addEventListener('click', reset);

  stage.renderNow();

  return {
    sceneId: 'ledgers',
    reset,
    setState(patch) {
      if (typeof patch.conversionLevel === 'string') levelSelect.value = patch.conversionLevel;
      if (typeof patch.reportingCurrency === 'boolean') rcToggle.checked = patch.reportingCurrency;
      if (typeof patch.flowProgress === 'number') flowSlider.value = String(patch.flowProgress);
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
      levelSelect.removeEventListener('change', sync);
      rcToggle.removeEventListener('change', sync);
      flowSlider.removeEventListener('input', sync);
      resetBtn.removeEventListener('click', reset);
      for (const [b, fn] of presetHandlers) b.removeEventListener('click', fn);
      for (const pl of plates) pl.dispose();
      stage.dispose();
    }
  };
}
