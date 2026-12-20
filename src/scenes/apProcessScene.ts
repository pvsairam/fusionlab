import * as T from 'three';
import {
  DEFAULT_AP_STATE,
  evaluateApProcess,
  type ApProcessState,
  type ApScenario
} from '../logic/batch2Rules';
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
  const holder = root.querySelector<HTMLElement>('#ap-model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#ap-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#ap-fallback');
  const instructionEl = root.querySelector<HTMLElement>('#ap-instruction');
  const resetBtn = root.querySelector<HTMLButtonElement>('#ap-reset')!;
  const statusBox = root.querySelector<HTMLElement>('#ap-status-box')!;
  const stageSlider = root.querySelector<HTMLInputElement>('#ap-progress')!;
  const stageOut = root.querySelector<HTMLOutputElement>('#ap-progress-val')!;
  const scenarioBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-ap-scenario]'));

  const activeBtn = scenarioBtns.find(b => b.getAttribute('aria-pressed') === 'true');
  const state: ApProcessState = {
    scenario: (activeBtn?.dataset.apScenario as ApScenario) || DEFAULT_AP_STATE.scenario,
    stageProgress: Number(stageSlider.value)
  };

  let animProg = state.stageProgress / 100;
  let targetProg = animProg;
  let wheelAngle = 0;

  const stage = new SceneStage({
    sceneId: 'ap-process',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: 0.34,
    cameraPosition: [4.5, 8.8, 14.0],
    lookAt: [0.1, 1.35, 0],
    desktopFrustum: 5.5,
    mobileFrustum: 8.1,
    onKeyboardStep: delta => {
      const next = Math.max(0, Math.min(100, Number(stageSlider.value) + delta * 15));
      stageSlider.value = String(next);
      stageSlider.dispatchEvent(new Event('input'));
    },
    onReset: () => reset()
  });

  const p = stage.palette;
  const plates: EngravedPlate[] = [];

  addPlatform(stage.world, 10.6, 4.6, p.neutral, p);

  // Twin brass conveyor rails running across 4 stations
  for (const z of [-0.52, 0.52]) {
    addCylinder(stage.world, 0.045, 0.045, 9.0, 0, 0.32, z, p.gold, 16).rotation.z = Math.PI / 2;
  }

  // Station 1: Supplier Invoice Desk (-3.7)
  addPlatform(stage.world, 1.9, 2.2, p.legal, p);
  const s1 = stage.world.children.slice(-6);
  s1.forEach(c => { c.position.x -= 3.7; c.position.y += 0.2; });
  addBox(stage.world, 1.15, 0.5, 1.2, -3.7, 0.62, -0.1, p.legalPale);
  plates.push(addEngravedPlate(stage.world, 1.2, 0.42, -3.7, 0.45, 1.38, 'STAGE 1', 'INVOICE', '#b8764f'));

  // Station 2: Validation & Hold Arch (-1.25)
  addArchBridge(stage.world, 1.9, 1.35, 0.16, -1.25, 0.28, 0, p.frame);
  const valBeacon = addSphere(stage.world, 0.16, -1.25, 2.6, 0, p.pass);
  const valArm = addCylinder(stage.world, 0.06, 0.06, 1.7, -1.25, 1.05, 0, p.gold, 14);
  valArm.rotation.x = Math.PI / 2;
  plates.push(addEngravedPlate(stage.world, 1.2, 0.42, -1.25, 0.45, 1.38, 'STAGE 2', 'VALIDATE', '#486b67'));

  // Station 3: Create Accounting / GL Folio Stack (+1.25)
  addBox(stage.world, 1.65, 0.2, 1.95, 1.25, 0.32, -0.15, p.ledger);
  const glStack = addBox(stage.world, 1.25, 0.72, 1.35, 1.25, 0.78, -0.15, p.ledgerPale);
  addCylinder(stage.world, 0.06, 0.06, 1.35, 0.6, 0.8, -0.15, p.gold, 14).rotation.x = Math.PI / 2;
  plates.push(addEngravedPlate(stage.world, 1.2, 0.42, 1.25, 0.45, 1.38, 'STAGE 3', 'ACCOUNT', '#517ca4'));

  // Station 4: Payment Vault & PPR Disbursement (+3.75)
  addBox(stage.world, 1.75, 0.2, 2.05, 3.75, 0.32, 0, p.bu);
  addBox(stage.world, 1.25, 0.92, 1.45, 3.85, 0.88, 0, p.buPale);
  addCylinder(stage.world, 0.7, 0.7, 1.25, 3.85, 1.35, 0, p.pass, 24).rotation.z = Math.PI / 2;
  const vaultWheel = addVaultWheel(stage.world, 0.3, 3.18, 0.95, 0, p.gold);
  plates.push(addEngravedPlate(stage.world, 1.2, 0.42, 3.75, 0.45, 1.38, 'STAGE 4', 'PPR PAY', '#2e6154'));

  // Moving Wheeled Invoice Packet
  const packet = new T.Group();
  stage.world.add(packet);
  addBox(packet, 0.82, 0.14, 1.05, 0, 0.48, 0, p.legal);
  addBox(packet, 0.68, 0.28, 0.85, 0, 0.68, 0, p.paper);

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];

  let ev = evaluateApProcess(state);

  const updateUI = () => {
    ev = evaluateApProcess(state);
    stageOut.textContent = `${state.stageProgress}%`;
    for (const btn of scenarioBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.apScenario === state.scenario));
    }
    statusBox.classList.toggle('warning', !ev.validated || !ev.accounted);
    statusBox.innerHTML = `<strong>${ev.headline}</strong><p>${ev.explanation}</p>`;

    valBeacon.material = ev.validated ? p.pass : p.hold;
    valArm.visible = !ev.validated;
    valArm.material = p.hold;
    glStack.material = ev.accounted ? p.ledgerPale : p.neutral;

    if (labelEls.length >= 4) {
      labelEls[0].innerHTML = `1. Capture <b>Supplier invoice</b>`;
      labelEls[1].innerHTML = `2. Validation <b>${ev.validated ? 'Validated' : 'Hold applied'}</b>`;
      labelEls[1].classList.toggle('label-hold', !ev.validated);
      labelEls[2].innerHTML = `3. Accounting <b>${ev.accounted ? 'Final to GL' : 'Draft / Pending'}</b>`;
      labelEls[3].innerHTML = `4. Payment PPR <b>${ev.paymentEligible ? 'Eligible' : 'Blocked by hold'}</b>`;
      labelEls[3].classList.toggle('label-hold', !ev.paymentEligible);
    }

    const fb = root.querySelector<HTMLElement>('#ap-fb-verdict');
    if (fb) {
      fb.textContent = ev.headline;
      fb.classList.toggle('warning', !ev.validated);
    }
  };

  updateUI();

  stage.setLabels(
    labelEls.map((el, i) => ({
      element: el,
      getWorldPoint: () => {
        if (i === 0) return new T.Vector3(-3.7, 1.3, 0);
        if (i === 1) return new T.Vector3(-1.25, 2.7, 0);
        if (i === 2) return new T.Vector3(1.25, 1.45, -0.15);
        return new T.Vector3(3.85, 2.2, 0);
      }
    }))
  );

  stage.onFrame(snap => {
    const rate = snap ? 1 : 0.14;
    animProg += (targetProg - animProg) * rate;
    const maxProg = ev.blockedAtStage === 2 ? 0.25 : ev.blockedAtStage === 3 ? 0.65 : 1.0;
    const eff = Math.min(animProg, maxProg);
    packet.position.x = -3.6 + eff * 6.45;

    const targetWheel = ev.paymentEligible && eff > 0.75 ? Math.PI * 0.75 : 0;
    wheelAngle += (targetWheel - wheelAngle) * rate;
    vaultWheel.rotation.x = wheelAngle;

    return Math.abs(animProg - targetProg) > 0.002 || Math.abs(wheelAngle - targetWheel) > 0.002;
  });

  const sync = () => {
    state.stageProgress = Number(stageSlider.value);
    targetProg = state.stageProgress / 100;
    updateUI();
    stage.requestDraw();
  };

  const handlers: Array<[HTMLButtonElement, () => void]> = scenarioBtns.map(btn => {
    const fn = () => {
      state.scenario = btn.dataset.apScenario as ApScenario;
      updateUI();
      stage.requestDraw();
    };
    btn.addEventListener('click', fn);
    return [btn, fn];
  });

  const reset = () => {
    state.scenario = DEFAULT_AP_STATE.scenario;
    stageSlider.value = String(DEFAULT_AP_STATE.stageProgress);
    sync();
    stage.resetAngle();
  };

  stageSlider.addEventListener('input', sync);
  resetBtn.addEventListener('click', reset);
  stage.renderNow();

  return {
    sceneId: 'ap-process',
    reset,
    setState(patch) {
      if (typeof patch.scenario === 'string') state.scenario = patch.scenario as ApScenario;
      if (typeof patch.stageProgress === 'number') stageSlider.value = String(patch.stageProgress);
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
      stageSlider.removeEventListener('input', sync);
      resetBtn.removeEventListener('click', reset);
      for (const [b, fn] of handlers) b.removeEventListener('click', fn);
      for (const pl of plates) pl.dispose();
      stage.dispose();
    }
  };
}
