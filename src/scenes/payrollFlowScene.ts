import * as T from 'three';
import {
  DEFAULT_PAYROLL_FLOW_STATE,
  evaluatePayrollFlow,
  type PayrollFlowScenario,
  type PayrollFlowState
} from '../logic/batch3HcmRules';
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

export function mountScene(options: SceneMountOptions): SceneHandle {
  const root = options.root;
  const holder = root.querySelector<HTMLElement>('#pf-model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#pf-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#pf-fallback');
  const instructionEl = root.querySelector<HTMLElement>('#pf-instruction');
  const resetBtn = root.querySelector<HTMLButtonElement>('#pf-reset')!;
  const statusBox = root.querySelector<HTMLElement>('#pf-status-box')!;
  const progSlider = root.querySelector<HTMLInputElement>('#pf-progress')!;
  const progOut = root.querySelector<HTMLOutputElement>('#pf-progress-val')!;
  const scenarioBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-pf-scenario]'));

  const activeBtn = scenarioBtns.find(b => b.getAttribute('aria-pressed') === 'true');
  const state: PayrollFlowState = {
    scenario:
      (activeBtn?.dataset.pfScenario as PayrollFlowScenario) || DEFAULT_PAYROLL_FLOW_STATE.scenario,
    stageProgress: Number(progSlider.value)
  };

  let animProg = state.stageProgress / 100;
  let targetProg = animProg;
  let wheelSpin = 0;

  const stage = new SceneStage({
    sceneId: 'payroll-flow',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: 0.34,
    cameraPosition: [4.4, 9.0, 14.4],
    lookAt: [0, 1.4, 0],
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

  for (const z of [-0.42, 0.42]) {
    addCylinder(stage.world, 0.04, 0.04, 9.4, 0, 0.3, z, p.gold, 14).rotation.z = Math.PI / 2;
  }

  // 1. Payroll Inputs (-4.1)
  addBox(stage.world, 1.4, 0.2, 1.75, -4.1, 0.3, -0.45, p.neutral);
  addBox(stage.world, 1.0, 0.56, 1.0, -4.1, 0.68, -0.45, p.ivory);
  plates.push(addEngravedPlate(stage.world, 1.08, 0.4, -4.1, 0.42, 1.25, 'STEP 1', 'INPUTS', '#607078'));

  // 2. Calculate Payroll Engine Turbine (-2.0)
  addBox(stage.world, 1.5, 0.2, 1.85, -2.0, 0.3, -0.45, p.ledger);
  const calcDrum = addCylinder(stage.world, 0.58, 0.62, 0.85, -2.0, 0.82, -0.45, p.ledgerPale, 24);
  const calcOrb = addSphere(stage.world, 0.16, -2.0, 1.42, -0.45, p.pass);
  plates.push(addEngravedPlate(stage.world, 1.08, 0.4, -2.0, 0.42, 1.25, 'STEP 2', 'CALC', '#517ca4'));

  // 3. Gross-to-Net Review Arch (0.0)
  addArchBridge(stage.world, 1.7, 1.25, 0.14, 0, 0.28, -0.45, p.frame);
  const gtnOrb = addSphere(stage.world, 0.16, 0, 2.42, -0.45, p.pass);
  plates.push(addEngravedPlate(stage.world, 1.08, 0.4, 0, 0.42, 1.25, 'STEP 3', 'AUDIT', '#486b67'));

  // 4. Calculate Prepayments Lock Vault (+2.05)
  addBox(stage.world, 1.55, 0.2, 1.85, 2.05, 0.3, -0.45, p.legal);
  const prepayBody = addBox(stage.world, 1.15, 0.82, 1.15, 2.05, 0.82, -0.45, p.legalPale);
  // Sculpted brass lock shackle showing Prepayments locks Calculate Payroll results
  const lockGroup = new T.Group();
  lockGroup.position.set(2.05, 1.38, -0.45);
  stage.world.add(lockGroup);
  addBox(lockGroup, 0.52, 0.34, 0.34, 0, 0.16, 0, p.hold);
  const shackle = new T.Mesh(new T.TorusGeometry(0.17, 0.045, 10, 20, Math.PI), p.gold);
  shackle.position.set(0, 0.34, 0);
  lockGroup.add(shackle);
  plates.push(addEngravedPlate(stage.world, 1.08, 0.4, 2.05, 0.42, 1.25, 'STEP 4', 'PREPAY', '#b8764f'));

  // 5. EFT Payments & GL Costing Vault (+4.1)
  addBox(stage.world, 1.55, 0.2, 1.85, 4.1, 0.3, -0.45, p.pass);
  addBox(stage.world, 1.1, 0.78, 1.2, 4.18, 0.78, -0.45, p.buPale);
  addCylinder(stage.world, 0.58, 0.58, 1.1, 4.18, 1.18, -0.45, p.pass, 24).rotation.z = Math.PI / 2;
  const eftWheel = addVaultWheel(stage.world, 0.24, 3.6, 0.85, -0.45, p.gold);
  plates.push(addEngravedPlate(stage.world, 1.08, 0.4, 4.1, 0.42, 1.25, 'STEP 5', 'EFT/GL', '#2e6154'));

  // Moving payroll batch cart
  const batchCart = new T.Group();
  stage.world.add(batchCart);
  addBox(batchCart, 0.68, 0.14, 0.78, 0, 0.46, 0.55, p.gold);
  addBox(batchCart, 0.54, 0.26, 0.62, 0, 0.66, 0.55, p.paper);

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];

  let ev = evaluatePayrollFlow(state);

  const updateUI = () => {
    ev = evaluatePayrollFlow(state);
    progOut.textContent = `${state.stageProgress}%`;
    for (const btn of scenarioBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.pfScenario === state.scenario));
    }
    statusBox.classList.toggle('warning', ev.hasError);
    statusBox.innerHTML = `<strong>${ev.headline}</strong><p>${ev.explanation}</p>`;

    calcOrb.material = state.scenario === 'calc-error-retry' ? p.hold : p.pass;
    calcDrum.material = state.scenario === 'calc-error-retry' ? p.holdPale : p.ledgerPale;
    gtnOrb.material = ev.hasError ? p.hold : p.pass;
    prepayBody.material = ev.payrollLockedByPrepayments ? p.legalPale : p.neutral;
    lockGroup.visible = ev.payrollLockedByPrepayments;

    if (labelEls.length >= 4) {
      labelEls[0].innerHTML = `Calculate Payroll <b>${state.scenario === 'calc-error-retry' ? 'Error (Retryable)' : 'Gross-to-Net'}</b>`;
      labelEls[0].classList.toggle('label-hold', state.scenario === 'calc-error-retry');
      labelEls[1].innerHTML = `Checklist audit <b>Gross-to-Net report</b>`;
      labelEls[2].innerHTML = ev.payrollLockedByPrepayments
        ? `Prepayments lock <b>${state.scenario === 'rollback-blocked' ? 'Roll back Prepay first!' : 'Results locked'}</b>`
        : `Prepayments <b>Not run yet</b>`;
      labelEls[2].classList.toggle('label-hold', state.scenario === 'rollback-blocked');
      labelEls[3].innerHTML = `EFT &amp; Costing <b>${ev.hasError ? 'Waiting' : 'Bank &amp; GL'}</b>`;
    }

    const fb = root.querySelector<HTMLElement>('#pf-fb-verdict');
    if (fb) {
      fb.textContent = ev.headline;
      fb.classList.toggle('warning', ev.hasError);
    }
  };

  updateUI();

  stage.setLabels(
    labelEls.map((el, i) => ({
      element: el,
      getWorldPoint: () => {
        if (i === 0) return new T.Vector3(-2.0, 1.65, -0.45);
        if (i === 1) return new T.Vector3(0, 2.55, -0.45);
        if (i === 2) return new T.Vector3(2.05, 1.95, -0.45);
        return new T.Vector3(4.18, 1.85, -0.45);
      }
    }))
  );

  stage.onFrame(snap => {
    const rate = snap ? 1 : 0.14;
    animProg += (targetProg - animProg) * rate;
    const maxP =
      state.scenario === 'calc-error-retry'
        ? 0.28
        : state.scenario === 'rollback-blocked'
          ? 0.74
          : 1.0;
    const eff = Math.min(animProg, maxP);
    batchCart.position.x = -4.1 + eff * 8.2;

    const targetWheel = !ev.hasError && eff > 0.8 ? Math.PI * 0.75 : 0;
    wheelSpin += (targetWheel - wheelSpin) * rate;
    eftWheel.rotation.x = wheelSpin;
    return Math.abs(animProg - targetProg) > 0.002 || Math.abs(wheelSpin - targetWheel) > 0.002;
  });

  const sync = () => {
    state.stageProgress = Number(progSlider.value);
    targetProg = state.stageProgress / 100;
    updateUI();
    stage.requestDraw();
  };

  const handlers: Array<[HTMLButtonElement, () => void]> = scenarioBtns.map(btn => {
    const fn = () => {
      state.scenario = btn.dataset.pfScenario as PayrollFlowScenario;
      updateUI();
      stage.requestDraw();
    };
    btn.addEventListener('click', fn);
    return [btn, fn];
  });

  const reset = () => {
    state.scenario = DEFAULT_PAYROLL_FLOW_STATE.scenario;
    progSlider.value = String(DEFAULT_PAYROLL_FLOW_STATE.stageProgress);
    sync();
    stage.resetAngle();
  };

  progSlider.addEventListener('input', sync);
  resetBtn.addEventListener('click', reset);
  stage.renderNow();

  return {
    sceneId: 'payroll-flow',
    reset,
    setState(patch) {
      if (typeof patch.scenario === 'string') state.scenario = patch.scenario as PayrollFlowScenario;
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
