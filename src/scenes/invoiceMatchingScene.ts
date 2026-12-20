import * as T from 'three';
import {
  DEFAULT_INVOICE_MATCHING_STATE,
  evaluateInvoiceMatching,
  type InvoiceMatchingEvaluation,
  type InvoiceMatchingState,
  type MatchLevel
} from '../logic/invoiceMatchingRules';
import type { SceneHandle, SceneMountOptions } from '../types/scene';
import {
  addArchBridge,
  addBox,
  addCylinder,
  addEngravedPlate,
  addPlatform,
  addSphere,
  addVaultWheel,
  type EngravedPlate
} from './runtime/primitives';
import { SceneStage } from './runtime/stage';

const MAX_UNITS = 125;
const MAX_COLUMN_HEIGHT = 3.2;

function unitsToHeight(units: number): number {
  return Math.max(0.1, (Math.min(MAX_UNITS, Math.max(0, units)) / MAX_UNITS) * MAX_COLUMN_HEIGHT);
}

export function mountScene(options: SceneMountOptions): SceneHandle {
  const root = options.root;
  const holder = root.querySelector<HTMLElement>('#inv-model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#inv-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#inv-fallback');
  const instructionEl = root.querySelector<HTMLElement>('#inv-instruction');

  const matchLevelSelect = root.querySelector<HTMLSelectElement>('#inv-match-level')!;
  const receiptSlider = root.querySelector<HTMLInputElement>('#inv-receipt')!;
  const receiptOut = root.querySelector<HTMLOutputElement>('#inv-receipt-val')!;
  const invoiceSlider = root.querySelector<HTMLInputElement>('#inv-qty')!;
  const invoiceOut = root.querySelector<HTMLOutputElement>('#inv-qty-val')!;
  const tolSlider = root.querySelector<HTMLInputElement>('#inv-tol')!;
  const tolOut = root.querySelector<HTMLOutputElement>('#inv-tol-val')!;
  const blankTolCheck = root.querySelector<HTMLInputElement>('#inv-blank-tol')!;
  const resetBtn = root.querySelector<HTMLButtonElement>('#inv-reset')!;
  const statusBox = root.querySelector<HTMLElement>('#inv-status-box')!;
  const presetBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-inv-preset]'));

  const state: InvoiceMatchingState = {
    matchLevel: (matchLevelSelect.value as MatchLevel) || DEFAULT_INVOICE_MATCHING_STATE.matchLevel,
    poQty: DEFAULT_INVOICE_MATCHING_STATE.poQty,
    receiptQty: Number(receiptSlider.value),
    invoiceQty: Number(invoiceSlider.value),
    orderedTolerancePct: blankTolCheck.checked ? null : Number(tolSlider.value),
    receivedTolerancePct: blankTolCheck.checked ? null : Number(tolSlider.value)
  };
  let evalResult: InvoiceMatchingEvaluation = evaluateInvoiceMatching(state);

  let animReceiptH = unitsToHeight(state.receiptQty);
  let animInvoiceH = unitsToHeight(state.invoiceQty);
  let animVoucherX = 1.78;
  let targetVoucherX = 1.78;
  let animGateAngle = 0;
  let targetGateAngle = 0;
  let wheelSpin = 0;

  const stage = new SceneStage({
    sceneId: 'invoice-tolerance',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: 0.36,
    cameraPosition: [4.2, 8.8, 14.0],
    lookAt: [0.15, 1.45, 0],
    desktopFrustum: 5.3,
    mobileFrustum: 7.8,
    onKeyboardStep: delta => {
      const next = Math.max(80, Math.min(125, Number(invoiceSlider.value) + delta * 2));
      invoiceSlider.value = String(next);
      invoiceSlider.dispatchEvent(new Event('input'));
    },
    onReset: () => reset()
  });

  const p = stage.palette;
  const plates: EngravedPlate[] = [];

  // Architectural warehouse & payment plinth
  addPlatform(stage.world, 10.2, 4.7, p.neutral, p);

  // Left Bay: Calibrated Loading-Dock Quantity Scales
  addBox(stage.world, 5.2, 0.12, 3.4, -2.0, 0.24, 0, p.ivory);

  // Circular scale plinths under each document stack
  addCylinder(stage.world, 0.72, 0.78, 0.14, -3.75, 0.36, 0, p.ledger, 28);
  const receiptPad = addCylinder(stage.world, 0.72, 0.78, 0.14, -2.0, 0.36, 0, p.bu, 28);
  addCylinder(stage.world, 0.72, 0.78, 0.14, -0.25, 0.36, 0, p.legal, 28);

  // Engraved quantity plaques facing front on the dock curb
  const poPlate = addEngravedPlate(stage.world, 1.1, 0.48, -3.75, 0.5, 1.4, 'PO ORDER', '100', '#517ca4');
  const recPlate = addEngravedPlate(stage.world, 1.1, 0.48, -2.0, 0.5, 1.4, 'RECEIPT', String(state.receiptQty), '#5b9685');
  const invPlate = addEngravedPlate(stage.world, 1.1, 0.48, -0.25, 0.5, 1.4, 'INVOICE', String(state.invoiceQty), '#b8764f');
  plates.push(poPlate, recPlate, invPlate);

  // Column 1: PO Ordered (banded cylindrical shipping canisters stacked in 5 tiers)
  const poHeight = unitsToHeight(state.poQty);
  for (let i = 0; i < 5; i++) {
    const segH = poHeight / 5 - 0.03;
    const cy = 0.44 + i * (poHeight / 5) + segH / 2;
    addCylinder(stage.world, 0.5, 0.52, segH, -3.75, cy, 0, i % 2 === 0 ? p.ledgerPale : p.ledger, 24);
    addCylinder(stage.world, 0.53, 0.53, 0.03, -3.75, cy + segH / 2, 0, p.gold, 24);
  }

  // Column 2: Goods Receipt (cylindrical warehouse cargo stack with ribbed cap)
  const receiptCol = addCylinder(stage.world, 0.5, 0.52, 1, -2.0, 0.9, 0, p.buPale, 24);
  const receiptCap = addCylinder(stage.world, 0.55, 0.55, 0.1, -2.0, 1.4, 0, p.bu, 24);

  // Column 3: Supplier Invoice (cylindrical folio stack + bright rust overflow breach cap)
  const invSafeCol = addCylinder(stage.world, 0.5, 0.52, 1, -0.25, 0.9, 0, p.legalPale, 24);
  const invBreachCol = addCylinder(stage.world, 0.54, 0.54, 1, -0.25, 2.2, 0, p.hold, 24);

  // Precision Brass Vernier Caliper Frame
  addCylinder(stage.world, 0.04, 0.04, 3.7, -4.45, 2.15, -0.82, p.frame, 16);
  addCylinder(stage.world, 0.04, 0.04, 3.7, 0.5, 2.15, -0.82, p.frame, 16);
  addSphere(stage.world, 0.075, -4.45, 4.02, -0.82, p.gold);
  addSphere(stage.world, 0.075, 0.5, 4.02, -0.82, p.gold);

  // Ordered ceiling gauge bar & translucent tolerance zone
  const orderedBar = addCylinder(stage.world, 0.042, 0.042, 4.95, -1.98, 2.8, -0.78, p.gold, 14);
  orderedBar.rotation.z = Math.PI / 2;
  const orderedBand = addBox(stage.world, 4.85, 0.2, 1.3, -1.98, 2.7, 0, p.translucentBand, false);

  // Received ceiling gauge bar (3-way only)
  const receivedBar = addCylinder(stage.world, 0.038, 0.038, 2.85, -1.12, 2.6, 0.78, p.bu, 14);
  receivedBar.rotation.z = Math.PI / 2;

  // Right Bay: Validation Rail Track, Arched Hold Gate & Rotating-Wheel Payment Vault
  addBox(stage.world, 3.9, 0.12, 2.4, 2.85, 0.24, 0, p.ivory);
  for (const z of [-0.46, 0.46]) {
    const track = addCylinder(stage.world, 0.04, 0.04, 3.3, 2.7, 0.35, z, p.gold, 14);
    track.rotation.z = Math.PI / 2;
  }

  // Wheeled miniature invoice voucher trolley
  const voucherGroup = new T.Group();
  stage.world.add(voucherGroup);
  addBox(voucherGroup, 0.84, 0.12, 1.12, 0, 0.48, 0, p.legal);
  for (const wx of [-0.26, 0.26]) {
    for (const wz of [-0.46, 0.46]) {
      const wheel = addCylinder(voucherGroup, 0.1, 0.1, 0.08, wx, 0.4, wz, p.dark, 16);
      wheel.rotation.x = Math.PI / 2;
    }
  }
  addBox(voucherGroup, 0.68, 0.28, 0.92, 0, 0.68, 0, p.paper);
  addBox(voucherGroup, 0.48, 0.025, 0.08, 0, 0.84, -0.16, p.dark, false);
  addBox(voucherGroup, 0.48, 0.025, 0.08, 0, 0.84, 0.12, p.dark, false);

  // Sculpted Arched Hold Gate
  addArchBridge(stage.world, 1.65, 1.25, 0.15, 2.58, 0.28, 0, p.frame);
  const gateBeacon = addSphere(stage.world, 0.15, 2.58, 2.38, 0, p.hold);

  const gatePivot = new T.Group();
  gatePivot.position.set(2.58, 1.05, 0.78);
  stage.world.add(gatePivot);
  const gateArm = addCylinder(gatePivot, 0.065, 0.065, 1.56, 0, 0, -0.75, p.hold, 14);
  gateArm.rotation.x = Math.PI / 2;

  // Sculpted Rounded Payment Vault with Rotating Brass Wheel
  const vaultPad = addBox(stage.world, 1.35, 0.14, 1.85, 4.0, 0.34, 0, p.passPale);
  addBox(stage.world, 1.05, 0.92, 1.4, 4.05, 0.84, 0, p.buPale);
  const vaultDome = addCylinder(stage.world, 0.68, 0.68, 1.05, 4.05, 1.3, 0, p.pass, 24);
  vaultDome.rotation.z = Math.PI / 2;
  const vaultWheel = addVaultWheel(stage.world, 0.28, 3.48, 0.92, 0, p.gold);

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];

  const updateUI = () => {
    evalResult = evaluateInvoiceMatching(state);

    receiptOut.textContent = `${state.receiptQty} units`;
    invoiceOut.textContent = `${state.invoiceQty} units`;
    tolOut.textContent =
      state.orderedTolerancePct === null ? 'Blank (no limit)' : `${state.orderedTolerancePct}%`;
    tolSlider.disabled = blankTolCheck.checked;
    receiptSlider.disabled = state.matchLevel === '2-way';

    statusBox.classList.toggle('warning', evalResult.hasHold);
    statusBox.innerHTML = `<strong>${evalResult.headline}</strong><p>${evalResult.explanation}</p>`;

    const is3Way = state.matchLevel === '3-way';
    recPlate.updateText('RECEIPT', is3Way ? String(state.receiptQty) : '2-WAY', is3Way ? '#5b9685' : '#8d9b94');
    invPlate.updateText('INVOICE', String(state.invoiceQty), evalResult.hasHold ? '#b85233' : '#b8764f');

    receiptPad.material = is3Way ? p.bu : p.neutral;
    receiptCol.material = is3Way ? p.buPale : p.neutral;
    receiptCap.material = is3Way ? p.bu : p.neutral;

    orderedBar.visible = state.orderedTolerancePct !== null;
    orderedBand.visible = state.orderedTolerancePct !== null;
    orderedBand.material = evalResult.orderedHold ? p.translucentHold : p.translucentBand;
    orderedBar.material = evalResult.orderedHold ? p.hold : p.gold;

    receivedBar.visible = is3Way && state.receivedTolerancePct !== null;
    receivedBar.material = evalResult.receivedHold ? p.hold : p.bu;

    gateBeacon.material = evalResult.hasHold ? p.hold : p.pass;
    gateArm.material = evalResult.hasHold ? p.hold : p.gold;
    vaultPad.material = evalResult.hasHold ? p.holdPale : p.passPale;

    targetGateAngle = evalResult.hasHold ? 0 : 1.08;
    targetVoucherX = evalResult.hasHold ? 1.75 : 3.08;

    if (labelEls.length >= 4) {
      labelEls[0].innerHTML = `PO ordered <b>${state.poQty} units</b>`;
      labelEls[1].innerHTML = is3Way
        ? `Goods receipt <b>${state.receiptQty} units</b>`
        : `Goods receipt <b>Skipped (2-way)</b>`;
      labelEls[2].innerHTML = `Supplier invoice <b>${state.invoiceQty} units</b>`;
      labelEls[3].innerHTML = evalResult.hasHold
        ? `Matching hold <b>${evalResult.holdCodes.join(' · ')}</b>`
        : `Payment vault <b>Ready to pay</b>`;
      labelEls[3].classList.toggle('label-hold', evalResult.hasHold);
    }

    const poBar = root.querySelector<HTMLElement>('#inv-fb-po');
    const recBar = root.querySelector<HTMLElement>('#inv-fb-rec');
    const qtyBar = root.querySelector<HTMLElement>('#inv-fb-qty');
    const recVal = root.querySelector<HTMLElement>('#inv-fb-rec-v');
    const qtyVal = root.querySelector<HTMLElement>('#inv-fb-qty-v');
    const verdict = root.querySelector<HTMLElement>('#inv-fb-verdict');
    if (poBar) poBar.style.width = `${(state.poQty / MAX_UNITS) * 100}%`;
    if (recBar) {
      recBar.style.width = `${(state.receiptQty / MAX_UNITS) * 100}%`;
      recBar.style.opacity = is3Way ? '1' : '0.35';
    }
    if (qtyBar) {
      qtyBar.style.width = `${(state.invoiceQty / MAX_UNITS) * 100}%`;
      qtyBar.style.background = evalResult.hasHold ? '#b85233' : '#2e6154';
    }
    if (recVal) recVal.textContent = is3Way ? String(state.receiptQty) : 'N/A';
    if (qtyVal) qtyVal.textContent = String(state.invoiceQty);
    if (verdict) {
      verdict.textContent = evalResult.headline;
      verdict.classList.toggle('warning', evalResult.hasHold);
    }

    options.onStatusChange?.(evalResult.headline);
  };

  updateUI();

  stage.setLabels(
    labelEls.map((el, i) => ({
      element: el,
      getWorldPoint: () => {
        if (i === 0) return new T.Vector3(-3.75, 0.6 + poHeight, 0);
        if (i === 1) return new T.Vector3(-2.0, 0.65 + animReceiptH, 0);
        if (i === 2) return new T.Vector3(-0.25, 0.65 + animInvoiceH, 0);
        return new T.Vector3(3.15, 2.45, 0);
      }
    }))
  );

  stage.onFrame(snap => {
    const rate = snap ? 1 : 0.14;
    const goalRecH = state.matchLevel === '3-way' ? unitsToHeight(state.receiptQty) : 0.22;
    const goalInvH = unitsToHeight(state.invoiceQty);
    const goalWheel = evalResult.hasHold ? 0 : Math.PI * 0.75;

    animReceiptH += (goalRecH - animReceiptH) * rate;
    animInvoiceH += (goalInvH - animInvoiceH) * rate;
    animVoucherX += (targetVoucherX - animVoucherX) * rate;
    animGateAngle += (targetGateAngle - animGateAngle) * rate;
    wheelSpin += (goalWheel - wheelSpin) * rate;

    receiptCol.scale.y = animReceiptH;
    receiptCol.position.y = 0.44 + animReceiptH / 2;
    receiptCap.position.y = 0.44 + animReceiptH + 0.05;

    const ceilings: number[] = [];
    if (evalResult.orderedLimitQty !== null) ceilings.push(evalResult.orderedLimitQty);
    if (evalResult.receivedLimitQty !== null) ceilings.push(evalResult.receivedLimitQty);
    const activeCeilingUnits = ceilings.length ? Math.min(...ceilings) : MAX_UNITS;
    const safeUnits = Math.min(state.invoiceQty, activeCeilingUnits);
    const safeH = unitsToHeight(safeUnits);
    const breachH = Math.max(0, animInvoiceH - safeH);

    invSafeCol.scale.y = Math.min(animInvoiceH, safeH);
    invSafeCol.position.y = 0.44 + invSafeCol.scale.y / 2;

    if (evalResult.hasHold && breachH > 0.03) {
      invBreachCol.visible = true;
      invBreachCol.scale.y = breachH;
      invBreachCol.position.y = 0.44 + safeH + breachH / 2;
    } else {
      invBreachCol.visible = false;
    }

    if (evalResult.orderedLimitQty !== null) {
      const ordCeilH = unitsToHeight(evalResult.orderedLimitQty);
      orderedBar.position.y = 0.44 + ordCeilH;
      const bandH = Math.max(0.04, ordCeilH - poHeight);
      orderedBand.scale.y = bandH / 0.2;
      orderedBand.position.y = 0.44 + poHeight + bandH / 2;
    }

    if (evalResult.receivedLimitQty !== null) {
      const recCeilH = unitsToHeight(evalResult.receivedLimitQty);
      receivedBar.position.y = 0.44 + recCeilH;
    }

    voucherGroup.position.x = animVoucherX;
    gatePivot.rotation.x = animGateAngle;
    vaultWheel.rotation.x = wheelSpin;

    return (
      Math.abs(animReceiptH - goalRecH) > 0.002 ||
      Math.abs(animInvoiceH - goalInvH) > 0.002 ||
      Math.abs(animVoucherX - targetVoucherX) > 0.002 ||
      Math.abs(animGateAngle - targetGateAngle) > 0.002 ||
      Math.abs(wheelSpin - goalWheel) > 0.002
    );
  });

  const syncFromControls = () => {
    state.matchLevel = matchLevelSelect.value as MatchLevel;
    state.receiptQty = Number(receiptSlider.value);
    state.invoiceQty = Number(invoiceSlider.value);
    const tolVal = blankTolCheck.checked ? null : Number(tolSlider.value);
    state.orderedTolerancePct = tolVal;
    state.receivedTolerancePct = tolVal;
    updateUI();
    stage.requestDraw();
  };

  const applyPreset = (key: string) => {
    if (key === '3way-hold') {
      matchLevelSelect.value = '3-way';
      receiptSlider.value = '96';
      invoiceSlider.value = '106';
      tolSlider.value = '5';
      blankTolCheck.checked = false;
    } else if (key === '3way-pass') {
      matchLevelSelect.value = '3-way';
      receiptSlider.value = '100';
      invoiceSlider.value = '103';
      tolSlider.value = '5';
      blankTolCheck.checked = false;
    } else if (key === 'strict-zero') {
      matchLevelSelect.value = '3-way';
      receiptSlider.value = '100';
      invoiceSlider.value = '101';
      tolSlider.value = '0';
      blankTolCheck.checked = false;
    } else if (key === 'blank-trap') {
      matchLevelSelect.value = '3-way';
      receiptSlider.value = '90';
      invoiceSlider.value = '122';
      blankTolCheck.checked = true;
    } else if (key === '2way-service') {
      matchLevelSelect.value = '2-way';
      receiptSlider.value = '0';
      invoiceSlider.value = '100';
      tolSlider.value = '0';
      blankTolCheck.checked = false;
    }
    syncFromControls();
  };

  const presetHandlers: Array<[HTMLButtonElement, () => void]> = presetBtns.map(btn => {
    const fn = () => applyPreset(btn.dataset.invPreset ?? '');
    btn.addEventListener('click', fn);
    return [btn, fn];
  });

  const reset = () => {
    matchLevelSelect.value = DEFAULT_INVOICE_MATCHING_STATE.matchLevel;
    receiptSlider.value = String(DEFAULT_INVOICE_MATCHING_STATE.receiptQty);
    invoiceSlider.value = String(DEFAULT_INVOICE_MATCHING_STATE.invoiceQty);
    tolSlider.value = String(DEFAULT_INVOICE_MATCHING_STATE.orderedTolerancePct ?? 5);
    blankTolCheck.checked = false;
    syncFromControls();
    stage.resetAngle();
  };

  matchLevelSelect.addEventListener('change', syncFromControls);
  receiptSlider.addEventListener('input', syncFromControls);
  invoiceSlider.addEventListener('input', syncFromControls);
  tolSlider.addEventListener('input', syncFromControls);
  blankTolCheck.addEventListener('change', syncFromControls);
  resetBtn.addEventListener('click', reset);

  stage.renderNow();

  return {
    sceneId: 'invoice-tolerance',
    reset,
    setState(patch) {
      if (patch.matchLevel === '2-way' || patch.matchLevel === '3-way') {
        matchLevelSelect.value = patch.matchLevel;
      }
      if (typeof patch.receiptQty === 'number') receiptSlider.value = String(patch.receiptQty);
      if (typeof patch.invoiceQty === 'number') invoiceSlider.value = String(patch.invoiceQty);
      if (patch.orderedTolerancePct === null) {
        blankTolCheck.checked = true;
      } else if (typeof patch.orderedTolerancePct === 'number') {
        blankTolCheck.checked = false;
        tolSlider.value = String(patch.orderedTolerancePct);
      }
      syncFromControls();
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
      matchLevelSelect.removeEventListener('change', syncFromControls);
      receiptSlider.removeEventListener('input', syncFromControls);
      invoiceSlider.removeEventListener('input', syncFromControls);
      tolSlider.removeEventListener('input', syncFromControls);
      blankTolCheck.removeEventListener('change', syncFromControls);
      resetBtn.removeEventListener('click', reset);
      for (const [btn, fn] of presetHandlers) btn.removeEventListener('click', fn);
      for (const pl of plates) pl.dispose();
      stage.dispose();
    }
  };
}
