import * as T from 'three';
import {
  DEFAULT_BU_STATE,
  evaluateBusinessUnitDesign,
  type BusinessUnitState,
  type BuServiceMode
} from '../logic/enterpriseStructuresRules';
import type { SceneHandle, SceneMountOptions } from '../types/scene';
import {
  addArchBridge,
  addBox,
  addCylinder,
  addEngravedPlate,
  addPlatform,
  addSphere,
  addWedgeRoof,
  addWindows,
  positionRodBetween,
  type EngravedPlate
} from './runtime/primitives';
import { SceneStage } from './runtime/stage';

export function mountScene(options: SceneMountOptions): SceneHandle {
  const root = options.root;
  const holder = root.querySelector<HTMLElement>('#bu-model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#bu-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#bu-fallback');
  const instructionEl = root.querySelector<HTMLElement>('#bu-instruction');
  const resetBtn = root.querySelector<HTMLButtonElement>('#bu-reset')!;
  const statusBox = root.querySelector<HTMLElement>('#bu-status-box')!;

  const chkInv = root.querySelector<HTMLInputElement>('#bu-fn-inv')!;
  const chkPay = root.querySelector<HTMLInputElement>('#bu-fn-pay')!;
  const chkProc = root.querySelector<HTMLInputElement>('#bu-fn-proc')!;
  const chkBill = root.querySelector<HTMLInputElement>('#bu-fn-bill')!;
  const modeSelect = root.querySelector<HTMLSelectElement>('#bu-service-mode')!;
  const presetBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-bu-preset]'));

  const state: BusinessUnitState = {
    apInvoicing: chkInv.checked,
    apPayment: chkPay.checked,
    procurement: chkProc.checked,
    billing: chkBill.checked,
    serviceMode: (modeSelect.value as BuServiceMode) || DEFAULT_BU_STATE.serviceMode
  };

  const stage = new SceneStage({
    sceneId: 'business-units',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: 0.34,
    cameraPosition: [4.6, 8.8, 14.0],
    lookAt: [0, 1.35, 0],
    desktopFrustum: 5.5,
    mobileFrustum: 8.0,
    onReset: () => reset()
  });

  const p = stage.palette;
  const plates: EngravedPlate[] = [];

  addPlatform(stage.world, 10.2, 5.0, p.neutral, p);

  // Left Wing: Operations BU (Sawtooth plant office)
  const opsBu = new T.Group();
  opsBu.position.set(-3.1, 0.24, -0.35);
  stage.world.add(opsBu);
  addPlatform(opsBu, 3.0, 3.0, p.bu, p);
  addBox(opsBu, 2.2, 0.95, 1.5, 0, 0.65, -0.25, p.buPale);
  for (let i = 0; i < 3; i++) {
    addWedgeRoof(opsBu, 0.68, 0.34, 1.5, -0.7 + i * 0.7, 1.13, -0.25, p.bu);
  }
  addWindows(opsBu, 0, 0.65, -0.25, 1.9, 0.5, 1.5, 1, 4, p.glass);
  plates.push(addEngravedPlate(opsBu, 1.45, 0.44, 0, 0.4, 1.52, 'BUSINESS UNIT', 'OPERATIONS', '#5b9685'));

  // Right Wing: Corporate BU (Glass executive tower & treasury desk)
  const corpBu = new T.Group();
  corpBu.position.set(3.1, 0.24, -0.35);
  stage.world.add(corpBu);
  addPlatform(corpBu, 3.0, 3.0, p.frame, p);
  addBox(corpBu, 2.1, 1.25, 1.5, 0, 0.8, -0.25, p.ivory);
  addWindows(corpBu, 0, 0.8, -0.25, 1.85, 0.9, 1.5, 2, 4, p.glass);
  addBox(corpBu, 2.24, 0.09, 1.62, 0, 1.46, -0.25, p.frame);
  plates.push(addEngravedPlate(corpBu, 1.45, 0.44, 0, 0.4, 1.52, 'BUSINESS UNIT', 'CORPORATE', '#486b67'));

  // Center Hub: 4 Sculpted Business Function Valves (AP Inv, AP Pay, Procurement, Billing)
  const fnValves: T.Mesh[] = [];
  const fnPillars: T.Mesh[] = [];
  const fnZ = [-1.15, -0.38, 0.38, 1.15];
  for (let i = 0; i < 4; i++) {
    const pillar = addCylinder(stage.world, 0.22, 0.24, 0.75, 0, 0.62, fnZ[i], p.buPale, 20);
    const bulb = addSphere(stage.world, 0.16, 0, 1.12, fnZ[i], p.pass);
    fnPillars.push(pillar);
    fnValves.push(bulb);
  }

  // Shared Services Arch Bridge spanning Operations BU -> Corporate BU
  const sharedBridge = addArchBridge(stage.world, 1.0, 1.4, 0.14, 0, 0.28, -0.35, p.gold);
  sharedBridge.rotation.y = Math.PI / 2;
  const sharedBeam = addCylinder(stage.world, 0.055, 0.055, 4.6, 0, 1.78, -0.35, p.gold, 16);
  sharedBeam.rotation.z = Math.PI / 2;
  const sharedToken = addSphere(stage.world, 0.19, -1.6, 1.98, -0.35, p.legal);

  // Bottom Foreground: Shared India Primary Ledger & Default Legal Entity Bar
  const ledgerDock = new T.Group();
  ledgerDock.position.set(0, 0.24, 1.75);
  stage.world.add(ledgerDock);
  addPlatform(ledgerDock, 5.4, 1.15, p.ledger, p);
  addBox(ledgerDock, 4.4, 0.24, 0.75, 0, 0.32, 0, p.ledgerPale);
  plates.push(addEngravedPlate(ledgerDock, 1.85, 0.42, 0, 0.3, 0.6, 'FINANCIAL CONTEXT', 'INDIA LEDGER', '#517ca4'));

  const ledgerLinkL = addCylinder(stage.world, 0.04, 0.04, 1, 0, 0, 0, p.gold, 14);
  const ledgerLinkR = addCylinder(stage.world, 0.04, 0.04, 1, 0, 0, 0, p.gold, 14);
  positionRodBetween(ledgerLinkL, new T.Vector3(-2.3, 0.65, 1.1), new T.Vector3(-1.4, 0.5, 1.35));
  positionRodBetween(ledgerLinkR, new T.Vector3(2.3, 0.65, 1.1), new T.Vector3(1.4, 0.5, 1.35));

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];

  let animTokenX = -1.6;
  let targetTokenX = 1.6;

  const updateUI = () => {
    const ev = evaluateBusinessUnitDesign(state);
    statusBox.classList.toggle('warning', !ev.valid);
    statusBox.innerHTML = `<strong>${ev.headline}</strong><p>${ev.explanation}</p>`;

    const flags = [state.apInvoicing, state.apPayment, state.procurement, state.billing];
    flags.forEach((on, idx) => {
      fnPillars[idx].material = !ev.valid ? p.holdPale : on ? p.bu : p.neutral;
      fnValves[idx].material = !ev.valid ? p.hold : on ? p.pass : p.neutral;
    });

    sharedBridge.visible = ev.sharedPaymentActive;
    sharedBeam.visible = ev.sharedPaymentActive;
    sharedToken.visible = ev.sharedPaymentActive;
    targetTokenX = ev.sharedPaymentActive ? 1.7 : -1.6;

    ledgerLinkL.material = ev.valid ? p.gold : p.hold;
    ledgerDock.visible = state.serviceMode !== 'missing-ledger';

    if (labelEls.length >= 4) {
      labelEls[0].innerHTML = `Operations BU <b>${ev.activeFunctions.length} functions active</b>`;
      labelEls[1].innerHTML = ev.sharedPaymentActive
        ? `Service provider <b>Corporate pays for Ops</b>`
        : `Corporate BU <b>Independent access</b>`;
      labelEls[2].innerHTML = `Business functions <b>${ev.activeFunctions.length ? ev.activeFunctions.slice(0, 2).join(' · ') : 'None enabled'}</b>`;
      labelEls[3].innerHTML =
        state.serviceMode === 'missing-ledger'
          ? `Missing ledger <b>Blocked! Assign ledger</b>`
          : `Primary ledger <b>India Ledger · Cedar Ltd</b>`;
      labelEls[3].classList.toggle('label-hold', state.serviceMode === 'missing-ledger');
    }

    const fb = root.querySelector<HTMLElement>('#bu-fb-verdict');
    if (fb) {
      fb.textContent = ev.headline;
      fb.classList.toggle('warning', !ev.valid);
    }
  };

  updateUI();

  stage.setLabels(
    labelEls.map((el, i) => ({
      element: el,
      getWorldPoint: () => {
        if (i === 0) return new T.Vector3(-3.1, 2.0, -0.35);
        if (i === 1) return new T.Vector3(3.1, 2.15, -0.35);
        if (i === 2) return new T.Vector3(0, 1.35, -0.4);
        return new T.Vector3(0, 0.9, 1.75);
      }
    }))
  );

  stage.onFrame(snap => {
    const rate = snap ? 1 : 0.1;
    animTokenX += (targetTokenX - animTokenX) * rate;
    sharedToken.position.x = animTokenX;
    return Math.abs(animTokenX - targetTokenX) > 0.002;
  });

  const sync = () => {
    state.apInvoicing = chkInv.checked;
    state.apPayment = chkPay.checked;
    state.procurement = chkProc.checked;
    state.billing = chkBill.checked;
    state.serviceMode = modeSelect.value as BuServiceMode;
    updateUI();
    stage.requestDraw();
  };

  const applyPreset = (key: string) => {
    if (key === 'self-service') {
      chkInv.checked = true;
      chkPay.checked = true;
      chkProc.checked = true;
      chkBill.checked = false;
      modeSelect.value = 'self-service';
    } else if (key === 'shared-payments') {
      chkInv.checked = true;
      chkPay.checked = false;
      chkProc.checked = true;
      chkBill.checked = false;
      modeSelect.value = 'shared-payments';
    } else if (key === 'missing-ledger') {
      chkInv.checked = true;
      chkPay.checked = false;
      chkProc.checked = false;
      chkBill.checked = false;
      modeSelect.value = 'missing-ledger';
    }
    sync();
  };

  const presetHandlers: Array<[HTMLButtonElement, () => void]> = presetBtns.map(btn => {
    const fn = () => applyPreset(btn.dataset.buPreset ?? '');
    btn.addEventListener('click', fn);
    return [btn, fn];
  });

  const reset = () => {
    chkInv.checked = DEFAULT_BU_STATE.apInvoicing;
    chkPay.checked = DEFAULT_BU_STATE.apPayment;
    chkProc.checked = DEFAULT_BU_STATE.procurement;
    chkBill.checked = DEFAULT_BU_STATE.billing;
    modeSelect.value = DEFAULT_BU_STATE.serviceMode;
    sync();
    stage.resetAngle();
  };

  for (const el of [chkInv, chkPay, chkProc, chkBill, modeSelect]) {
    el.addEventListener('change', sync);
  }
  resetBtn.addEventListener('click', reset);

  stage.renderNow();

  return {
    sceneId: 'business-units',
    reset,
    setState(patch) {
      if (typeof patch.serviceMode === 'string') modeSelect.value = patch.serviceMode;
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
      for (const el of [chkInv, chkPay, chkProc, chkBill, modeSelect]) {
        el.removeEventListener('change', sync);
      }
      resetBtn.removeEventListener('click', reset);
      for (const [b, fn] of presetHandlers) b.removeEventListener('click', fn);
      for (const pl of plates) pl.dispose();
      stage.dispose();
    }
  };
}
