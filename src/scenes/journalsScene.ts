import * as T from 'three';
import {
  DEFAULT_JOURNAL_STATE,
  evaluateJournalPosting,
  type JournalState,
  type PeriodStatus
} from '../logic/batch2Rules';
import type { SceneHandle, SceneMountOptions } from '../types/scene';
import {
  addArchBridge,
  addBox,
  addCylinder,
  addEngravedPlate,
  addPlatform,
  addSphere,
  type EngravedPlate
} from './runtime/primitives';
import { SceneStage } from './runtime/stage';

export function mountScene(options: SceneMountOptions): SceneHandle {
  const root = options.root;
  const holder = root.querySelector<HTMLElement>('#jrn-model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#jrn-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#jrn-fallback');
  const instructionEl = root.querySelector<HTMLElement>('#jrn-instruction');
  const resetBtn = root.querySelector<HTMLButtonElement>('#jrn-reset')!;
  const statusBox = root.querySelector<HTMLElement>('#jrn-status-box')!;

  const periodSelect = root.querySelector<HTMLSelectElement>('#jrn-period')!;
  const creditSlider = root.querySelector<HTMLInputElement>('#jrn-credit')!;
  const creditOut = root.querySelector<HTMLOutputElement>('#jrn-credit-val')!;
  const approvalCheck = root.querySelector<HTMLInputElement>('#jrn-approval')!;
  const suspenseCheck = root.querySelector<HTMLInputElement>('#jrn-suspense')!;
  const presetBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-jrn-preset]'));

  const state: JournalState = {
    debit: DEFAULT_JOURNAL_STATE.debit,
    credit: Number(creditSlider.value),
    periodStatus: (periodSelect.value as PeriodStatus) || DEFAULT_JOURNAL_STATE.periodStatus,
    approvalGranted: approvalCheck.checked,
    suspenseEnabled: suspenseCheck.checked
  };

  const stage = new SceneStage({
    sceneId: 'journals',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: 0.34,
    cameraPosition: [4.5, 8.8, 14.0],
    lookAt: [0.1, 1.45, 0],
    desktopFrustum: 5.5,
    mobileFrustum: 8.1,
    onReset: () => reset()
  });

  const p = stage.palette;
  const plates: EngravedPlate[] = [];

  addPlatform(stage.world, 10.4, 4.8, p.neutral, p);

  // LEFT: Sculpted Double-Entry Journal Balance Scale (Debit 10k vs Credit)
  const scaleGroup = new T.Group();
  scaleGroup.position.set(-3.1, 0.24, 0);
  stage.world.add(scaleGroup);
  addPlatform(scaleGroup, 3.0, 3.0, p.ledger, p);
  addCylinder(scaleGroup, 0.14, 0.28, 1.65, 0, 0.98, 0, p.frame, 24);
  addSphere(scaleGroup, 0.18, 0, 1.88, 0, p.gold);

  const beamPivot = new T.Group();
  beamPivot.position.set(0, 1.88, 0);
  scaleGroup.add(beamPivot);
  addCylinder(beamPivot, 0.055, 0.055, 2.25, 0, 0, 0, p.gold, 16).rotation.z = Math.PI / 2;

  const drPan = new T.Group();
  drPan.position.set(-0.98, -0.58, 0);
  beamPivot.add(drPan);
  addCylinder(drPan, 0.025, 0.025, 0.56, 0, 0.28, 0, p.gold, 10);
  addCylinder(drPan, 0.44, 0.34, 0.08, 0, 0, 0, p.ivory, 22);
  addCylinder(drPan, 0.28, 0.3, 0.55, 0, 0.31, 0, p.ledger, 22);

  const crPan = new T.Group();
  crPan.position.set(0.98, -0.58, 0);
  beamPivot.add(crPan);
  addCylinder(crPan, 0.025, 0.025, 0.56, 0, 0.28, 0, p.gold, 10);
  addCylinder(crPan, 0.44, 0.34, 0.08, 0, 0, 0, p.ivory, 22);
  const crWeight = addCylinder(crPan, 0.28, 0.3, 0.55, 0, 0.31, 0, p.bu, 22);
  const suspenseCap = addCylinder(crPan, 0.29, 0.29, 0.24, 0, 0.65, 0, p.gold, 22);
  suspenseCap.visible = false;

  plates.push(addEngravedPlate(scaleGroup, 1.45, 0.44, 0, 0.38, 1.52, 'JOURNAL', 'DR vs CR', '#517ca4'));

  // CENTER: Period Status & BPM Approval Twin Arches
  addArchBridge(stage.world, 1.7, 1.35, 0.16, -0.35, 0.28, 0, p.frame);
  const periodBeacon = addSphere(stage.world, 0.16, -0.35, 2.52, 0, p.pass);

  addArchBridge(stage.world, 1.7, 1.35, 0.16, 1.15, 0.28, 0, p.legal);
  const approvalBeacon = addSphere(stage.world, 0.16, 1.15, 2.52, 0, p.pass);

  // Brass track from journal scale through both gates into Trial Balance
  for (const z of [-0.42, 0.42]) {
    addCylinder(stage.world, 0.04, 0.04, 5.4, 0.7, 0.34, z, p.gold, 14).rotation.z = Math.PI / 2;
  }

  // Moving Journal Batch Folio
  const batchGroup = new T.Group();
  stage.world.add(batchGroup);
  addBox(batchGroup, 0.78, 0.22, 0.95, 0, 0.5, 0, p.paper);
  addBox(batchGroup, 0.82, 0.06, 0.98, 0, 0.38, 0, p.ledger);

  // RIGHT: General Ledger Trial Balance Drum Cylinder
  const tbGroup = new T.Group();
  tbGroup.position.set(3.45, 0.24, 0);
  stage.world.add(tbGroup);
  addPlatform(tbGroup, 2.6, 3.0, p.bu, p);
  const tbDrum = addCylinder(tbGroup, 0.78, 0.82, 1.25, 0, 0.82, 0, p.buPale, 28);
  const tbCap = addCylinder(tbGroup, 0.84, 0.84, 0.14, 0, 1.5, 0, p.bu, 28);
  const tbPlate = addEngravedPlate(tbGroup, 1.5, 0.44, 0, 0.38, 1.52, 'TRIAL BAL', 'POSTED', '#5b9685');
  plates.push(tbPlate);

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];

  let animTilt = 0;
  let targetTilt = 0;
  let animBatchX = 2.1;
  let targetBatchX = 2.1;

  const updateUI = () => {
    const ev = evaluateJournalPosting(state);
    creditOut.textContent = `₹${state.credit.toLocaleString()}`;
    statusBox.classList.toggle('warning', ev.statusTone === 'blocked');
    statusBox.innerHTML = `<strong>${ev.headline}</strong><p>${ev.explanation}</p>`;

    const ratio = Math.max(0.4, state.credit / state.debit);
    crWeight.scale.y = ratio;
    crWeight.position.y = 0.04 + (0.55 * ratio) / 2;
    suspenseCap.visible = ev.suspenseAmount > 0;
    suspenseCap.position.y = 0.04 + 0.55 * ratio + 0.14;

    targetTilt = ev.balanced || ev.suspenseAmount > 0 ? 0 : state.debit > state.credit ? 0.24 : -0.24;
    periodBeacon.material =
      state.periodStatus === 'open' ? p.pass : state.periodStatus === 'future-enterable' ? p.gold : p.hold;
    approvalBeacon.material = state.approvalGranted ? p.pass : p.hold;

    if (!ev.canSave) targetBatchX = -1.25;
    else if (state.periodStatus === 'future-enterable') targetBatchX = -0.75;
    else if (!state.approvalGranted) targetBatchX = 0.55;
    else if (!ev.canPost) targetBatchX = -1.1;
    else targetBatchX = 2.15;

    tbDrum.material = ev.canPost ? p.buPale : p.neutral;
    tbCap.material = ev.canPost ? p.pass : p.neutral;
    tbPlate.updateText('TRIAL BAL', ev.canPost ? 'POSTED' : 'HELD', ev.canPost ? '#2e6154' : '#b85233');

    if (labelEls.length >= 4) {
      labelEls[0].innerHTML = `Journal lines <b>Dr 10,000 / Cr ${state.credit.toLocaleString()}</b>`;
      labelEls[1].innerHTML = `Period gate <b>${state.periodStatus}</b>`;
      labelEls[1].classList.toggle('label-hold', state.periodStatus !== 'open');
      labelEls[2].innerHTML = `BPM approval <b>${state.approvalGranted ? 'Approved' : 'Pending'}</b>`;
      labelEls[2].classList.toggle('label-hold', !state.approvalGranted);
      labelEls[3].innerHTML = `Trial balance <b>${ev.canPost ? 'Updated' : 'Not posted'}</b>`;
      labelEls[3].classList.toggle('label-hold', !ev.canPost);
    }

    const fb = root.querySelector<HTMLElement>('#jrn-fb-verdict');
    if (fb) {
      fb.textContent = ev.headline;
      fb.classList.toggle('warning', ev.statusTone === 'blocked');
    }
  };

  updateUI();

  stage.setLabels(
    labelEls.map((el, i) => ({
      element: el,
      getWorldPoint: () => {
        if (i === 0) return new T.Vector3(-3.1, 2.35, 0);
        if (i === 1) return new T.Vector3(-0.35, 2.65, 0);
        if (i === 2) return new T.Vector3(1.15, 2.65, 0);
        return new T.Vector3(3.45, 2.0, 0);
      }
    }))
  );

  stage.onFrame(snap => {
    const rate = snap ? 1 : 0.14;
    animTilt += (targetTilt - animTilt) * rate;
    animBatchX += (targetBatchX - animBatchX) * rate;
    beamPivot.rotation.z = animTilt;
    batchGroup.position.x = animBatchX;
    return Math.abs(animTilt - targetTilt) > 0.002 || Math.abs(animBatchX - targetBatchX) > 0.002;
  });

  const sync = () => {
    state.credit = Number(creditSlider.value);
    state.periodStatus = periodSelect.value as PeriodStatus;
    state.approvalGranted = approvalCheck.checked;
    state.suspenseEnabled = suspenseCheck.checked;
    updateUI();
    stage.requestDraw();
  };

  const presetHandlers: Array<[HTMLButtonElement, () => void]> = presetBtns.map(btn => {
    const fn = () => {
      const k = btn.dataset.jrnPreset ?? '';
      if (k === 'clean') {
        creditSlider.value = '10000';
        periodSelect.value = 'open';
        approvalCheck.checked = true;
        suspenseCheck.checked = false;
      } else if (k === 'future') {
        creditSlider.value = '10000';
        periodSelect.value = 'future-enterable';
        approvalCheck.checked = true;
        suspenseCheck.checked = false;
      } else if (k === 'unbalanced') {
        creditSlider.value = '8000';
        periodSelect.value = 'open';
        approvalCheck.checked = true;
        suspenseCheck.checked = false;
      } else if (k === 'suspense') {
        creditSlider.value = '8000';
        periodSelect.value = 'open';
        approvalCheck.checked = true;
        suspenseCheck.checked = true;
      }
      sync();
    };
    btn.addEventListener('click', fn);
    return [btn, fn];
  });

  const reset = () => {
    creditSlider.value = String(DEFAULT_JOURNAL_STATE.credit);
    periodSelect.value = DEFAULT_JOURNAL_STATE.periodStatus;
    approvalCheck.checked = DEFAULT_JOURNAL_STATE.approvalGranted;
    suspenseCheck.checked = DEFAULT_JOURNAL_STATE.suspenseEnabled;
    sync();
    stage.resetAngle();
  };

  creditSlider.addEventListener('input', sync);
  periodSelect.addEventListener('change', sync);
  approvalCheck.addEventListener('change', sync);
  suspenseCheck.addEventListener('change', sync);
  resetBtn.addEventListener('click', reset);
  stage.renderNow();

  return {
    sceneId: 'journals',
    reset,
    setState(patch) {
      if (typeof patch.credit === 'number') creditSlider.value = String(patch.credit);
      if (typeof patch.periodStatus === 'string') periodSelect.value = patch.periodStatus;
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
      creditSlider.removeEventListener('input', sync);
      periodSelect.removeEventListener('change', sync);
      approvalCheck.removeEventListener('change', sync);
      suspenseCheck.removeEventListener('change', sync);
      resetBtn.removeEventListener('click', reset);
      for (const [b, fn] of presetHandlers) b.removeEventListener('click', fn);
      for (const pl of plates) pl.dispose();
      stage.dispose();
    }
  };
}
