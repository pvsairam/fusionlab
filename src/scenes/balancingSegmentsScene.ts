import * as T from 'three';
import {
  DEFAULT_BALANCING_STATE,
  evaluateBalancingScenario,
  type BalancingScenario,
  type BalancingState
} from '../logic/enterpriseStructuresRules';
import type { SceneHandle, SceneMountOptions } from '../types/scene';
import {
  addCylinder,
  addEngravedPlate,
  addPlatform,
  addSphere,
  type EngravedPlate
} from './runtime/primitives';
import { SceneStage } from './runtime/stage';

export function mountScene(options: SceneMountOptions): SceneHandle {
  const root = options.root;
  const holder = root.querySelector<HTMLElement>('#ic-model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#ic-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#ic-fallback');
  const instructionEl = root.querySelector<HTMLElement>('#ic-instruction');
  const resetBtn = root.querySelector<HTMLButtonElement>('#ic-reset')!;
  const statusBox = root.querySelector<HTMLElement>('#ic-status-box')!;
  const scenarioBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-ic-scenario]'));

  const activeBtn = scenarioBtns.find(b => b.getAttribute('aria-pressed') === 'true');
  const state: BalancingState = {
    scenario:
      (activeBtn?.dataset.icScenario as BalancingScenario) || DEFAULT_BALANCING_STATE.scenario
  };

  const stage = new SceneStage({
    sceneId: 'intercompany',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: 0.3,
    cameraPosition: [4.4, 8.8, 14.0],
    lookAt: [0.15, 1.5, 0],
    desktopFrustum: 5.6,
    mobileFrustum: 8.2,
    onReset: () => reset()
  });

  const p = stage.palette;
  const plates: EngravedPlate[] = [];

  addPlatform(stage.world, 10.4, 4.8, p.neutral, p);

  // Build two sculptural brass balance scales side by side: BSV 01 (Cedar India) & BSV 02 (Cedar Exports)
  const buildScale = (x: number, code: string, accent: T.Material, accentHex: string) => {
    const base = new T.Group();
    base.position.set(x, 0.24, -0.1);
    stage.world.add(base);

    addPlatform(base, 3.0, 2.8, accent, p);
    // Central tapered brass fulcrum column
    addCylinder(base, 0.14, 0.28, 1.65, 0, 0.98, 0, p.frame, 24);
    addSphere(base, 0.18, 0, 1.88, 0, p.gold);

    const beamPivot = new T.Group();
    beamPivot.position.set(0, 1.88, 0);
    base.add(beamPivot);
    const beam = addCylinder(beamPivot, 0.055, 0.055, 2.35, 0, 0, 0, p.gold, 16);
    beam.rotation.z = Math.PI / 2;

    // Left Pan (Debit)
    const leftPan = new T.Group();
    leftPan.position.set(-1.05, -0.6, 0);
    beamPivot.add(leftPan);
    addCylinder(leftPan, 0.025, 0.025, 0.58, 0, 0.29, 0, p.gold, 10);
    addCylinder(leftPan, 0.45, 0.34, 0.08, 0, 0, 0, p.ivory, 24);
    const drWeight = addCylinder(leftPan, 0.28, 0.3, 0.38, 0, 0.23, 0, p.ledger, 22);
    const drIcWeight = addCylinder(leftPan, 0.28, 0.3, 0.38, 0, 0.23, 0, p.gold, 22);

    // Right Pan (Credit)
    const rightPan = new T.Group();
    rightPan.position.set(1.05, -0.6, 0);
    beamPivot.add(rightPan);
    addCylinder(rightPan, 0.025, 0.025, 0.58, 0, 0.29, 0, p.gold, 10);
    addCylinder(rightPan, 0.45, 0.34, 0.08, 0, 0, 0, p.ivory, 24);
    const crWeight = addCylinder(rightPan, 0.28, 0.3, 0.38, 0, 0.23, 0, p.bu, 22);
    const crIcWeight = addCylinder(rightPan, 0.28, 0.3, 0.38, 0, 0.23, 0, p.gold, 22);

    plates.push(addEngravedPlate(base, 1.35, 0.46, 0, 0.4, 1.43, 'LEGAL ENTITY', 'BSV ' + code, accentHex));
    return { base, beamPivot, drWeight, drIcWeight, crWeight, crIcWeight };
  };

  const scale01 = buildScale(-3.15, '01', p.legal, '#b8764f');
  const scale02 = buildScale(0.3, '02', p.bu, '#5b9685');

  // RIGHT: Ledger-Only BSV 99 Vault (Exclusive Pool after Legal Entity BSVs)
  const bsv99Group = new T.Group();
  bsv99Group.position.set(3.55, 0.24, -0.1);
  stage.world.add(bsv99Group);
  addPlatform(bsv99Group, 2.35, 2.6, p.ledger, p);
  const bsv99Vault = addCylinder(bsv99Group, 0.72, 0.78, 1.05, 0, 0.72, 0, p.ledgerPale, 26);
  addCylinder(bsv99Group, 0.78, 0.78, 0.14, 0, 1.3, 0, p.ledger, 26);
  const bsv99Beacon = addSphere(bsv99Group, 0.18, 0, 1.56, 0, p.gold);
  plates.push(addEngravedPlate(bsv99Group, 1.3, 0.46, 0, 0.4, 1.33, 'LEDGER ONLY', 'BSV 99', '#517ca4'));

  // Overhead Intercompany Auto-Balancing Bridge linking Scale 01 <-> Scale 02
  const icBridge = addCylinder(stage.world, 0.05, 0.05, 3.45, -1.42, 2.42, -0.1, p.gold, 16);
  icBridge.rotation.z = Math.PI / 2;
  const icJewel = addSphere(stage.world, 0.18, -1.42, 2.42, -0.1, p.pass);

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];

  let animTilt01 = 0;
  let targetTilt01 = 0;
  let animTilt02 = 0;
  let targetTilt02 = 0;

  const updateUI = () => {
    const ev = evaluateBalancingScenario(state);
    for (const btn of scenarioBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.icScenario === state.scenario));
    }

    statusBox.classList.toggle('warning', !ev.balanced);
    statusBox.innerHTML = `<strong>${ev.headline}</strong><p>${ev.explanation}</p>`;

    // Configure weights & beam tilt targets
    scale01.drWeight.visible = ev.bsv01Debit > 0;
    scale01.crWeight.visible = ev.bsv01Credit > 0 && !ev.intercompanyGenerated;
    scale01.crIcWeight.visible = ev.intercompanyGenerated;
    scale01.drIcWeight.visible = false;

    scale02.drWeight.visible = false;
    scale02.drIcWeight.visible = ev.intercompanyGenerated;
    scale02.crWeight.visible = ev.bsv02Credit > 0;
    scale02.crIcWeight.visible = false;

    targetTilt01 = ev.bsv01Debit > ev.bsv01Credit ? 0.28 : 0;
    targetTilt02 = ev.bsv02Credit > ev.bsv02Debit ? -0.28 : 0;

    icBridge.visible = ev.intercompanyGenerated || !ev.balanced;
    icBridge.material = ev.balanced ? p.gold : p.hold;
    icJewel.visible = icBridge.visible;
    icJewel.material = ev.balanced ? p.pass : p.hold;

    bsv99Vault.material = ev.bsv99Active ? p.ledger : p.ledgerPale;
    bsv99Beacon.material = ev.bsv99Active ? p.pass : p.neutral;

    if (labelEls.length >= 4) {
      labelEls[0].innerHTML = `BSV 01 · Cedar India <b>Dr ${ev.bsv01Debit.toLocaleString()} / Cr ${ev.bsv01Credit.toLocaleString()}</b>`;
      labelEls[0].classList.toggle('label-hold', !ev.balanced);
      labelEls[1].innerHTML = `BSV 02 · Cedar Exports <b>Dr ${ev.bsv02Debit.toLocaleString()} / Cr ${ev.bsv02Credit.toLocaleString()}</b>`;
      labelEls[1].classList.toggle('label-hold', !ev.balanced);
      labelEls[2].innerHTML = ev.intercompanyGenerated
        ? `IC balancing API <b>Auto Due To / Due From</b>`
        : !ev.balanced
          ? `Balancing error <b>Out of balance!</b>`
          : `Intercompany rules <b>Not needed</b>`;
      labelEls[2].classList.toggle('label-hold', !ev.balanced);
      labelEls[3].innerHTML = `BSV 99 · Ledger pool <b>${ev.bsv99Active ? 'Active adjustment' : 'Unassigned to LE'}</b>`;
    }

    const fb = root.querySelector<HTMLElement>('#ic-fb-verdict');
    if (fb) {
      fb.textContent = ev.headline;
      fb.classList.toggle('warning', !ev.balanced);
    }
  };

  updateUI();

  stage.setLabels(
    labelEls.map((el, i) => ({
      element: el,
      getWorldPoint: () => {
        if (i === 0) return new T.Vector3(-3.15, 2.35, -0.1);
        if (i === 1) return new T.Vector3(0.3, 2.35, -0.1);
        if (i === 2) return new T.Vector3(-1.42, 2.85, -0.1);
        return new T.Vector3(3.55, 2.05, -0.1);
      }
    }))
  );

  stage.onFrame(snap => {
    const rate = snap ? 1 : 0.14;
    animTilt01 += (targetTilt01 - animTilt01) * rate;
    animTilt02 += (targetTilt02 - animTilt02) * rate;
    scale01.beamPivot.rotation.z = animTilt01;
    scale02.beamPivot.rotation.z = animTilt02;
    return (
      Math.abs(animTilt01 - targetTilt01) > 0.002 ||
      Math.abs(animTilt02 - targetTilt02) > 0.002
    );
  });

  const handlers: Array<[HTMLButtonElement, () => void]> = scenarioBtns.map(btn => {
    const fn = () => {
      state.scenario = btn.dataset.icScenario as BalancingScenario;
      updateUI();
      stage.requestDraw();
    };
    btn.addEventListener('click', fn);
    return [btn, fn];
  });

  const reset = () => {
    state.scenario = DEFAULT_BALANCING_STATE.scenario;
    updateUI();
    stage.resetAngle();
    stage.requestDraw();
  };
  resetBtn.addEventListener('click', reset);

  stage.renderNow();

  return {
    sceneId: 'intercompany',
    reset,
    setState(patch) {
      if (typeof patch.scenario === 'string') {
        state.scenario = patch.scenario as BalancingScenario;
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
