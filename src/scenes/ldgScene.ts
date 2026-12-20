import * as T from 'three';
import {
  DEFAULT_LDG_STATE,
  evaluateLdgScope,
  type LdgScenario,
  type LdgState
} from '../logic/batch3HcmRules';
import type { SceneHandle, SceneMountOptions } from '../types/scene';
import {
  addBox,
  addCylinder,
  addEngravedPlate,
  addPlatform,
  addSphere,
  addTorus,
  type EngravedPlate
} from './runtime/primitives';
import { SceneStage } from './runtime/stage';

export function mountScene(options: SceneMountOptions): SceneHandle {
  const root = options.root;
  const holder = root.querySelector<HTMLElement>('#ldg-hcm-model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#ldg-hcm-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#ldg-hcm-fallback');
  const instructionEl = root.querySelector<HTMLElement>('#ldg-hcm-instruction');
  const resetBtn = root.querySelector<HTMLButtonElement>('#ldg-hcm-reset')!;
  const statusBox = root.querySelector<HTMLElement>('#ldg-hcm-status-box')!;
  const scenarioBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-ldg-hcm-scenario]'));

  const activeBtn = scenarioBtns.find(b => b.getAttribute('aria-pressed') === 'true');
  const state: LdgState = {
    scenario: (activeBtn?.dataset.ldgHcmScenario as LdgScenario) || DEFAULT_LDG_STATE.scenario
  };

  const stage = new SceneStage({
    sceneId: 'ldg',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: 0.32,
    cameraPosition: [4.6, 9.0, 14.2],
    lookAt: [0, 1.4, 0],
    desktopFrustum: 5.7,
    mobileFrustum: 8.2,
    onReset: () => reset()
  });

  const p = stage.palette;
  const plates: EngravedPlate[] = [];

  addPlatform(stage.world, 10.2, 5.0, p.neutral, p);

  // Center Legislative Partition Wall (Brass & Slate Divider)
  const divider = addBox(stage.world, 0.16, 1.65, 4.2, 0, 1.05, 0, p.gold);

  // LEFT: India LDG Dome & 3 Scoped Payroll Objects (Elements, Definitions, Costing)
  const inGroup = new T.Group();
  inGroup.position.set(-2.55, 0.24, 0);
  stage.world.add(inGroup);
  addPlatform(inGroup, 4.1, 3.8, p.legal, p);
  const inDome = addSphere(inGroup, 1.15, 0, 1.05, -0.55, p.legalPale);
  const inRing = addTorus(inGroup, 1.24, 0.06, 0, 1.05, -0.55, p.gold);
  inRing.rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) {
    addCylinder(inGroup, 0.34, 0.36, 0.52, -1.15 + i * 1.15, 0.46, 1.05, p.legal, 20);
  }
  plates.push(addEngravedPlate(inGroup, 1.65, 0.44, 0, 0.4, 1.92, 'INDIA LDG', 'INR · PF/TDS', '#b8764f'));

  // RIGHT: UK LDG Dome & 3 Scoped Payroll Objects
  const ukGroup = new T.Group();
  ukGroup.position.set(2.55, 0.24, 0);
  stage.world.add(ukGroup);
  addPlatform(ukGroup, 4.1, 3.8, p.ledger, p);
  const ukDome = addSphere(ukGroup, 1.15, 0, 1.05, -0.55, p.ledgerPale);
  const ukRing = addTorus(ukGroup, 1.24, 0.06, 0, 1.05, -0.55, p.gold);
  ukRing.rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) {
    addCylinder(ukGroup, 0.34, 0.36, 0.52, -1.15 + i * 1.15, 0.46, 1.05, p.ledger, 20);
  }
  plates.push(addEngravedPlate(ukGroup, 1.65, 0.44, 0, 0.4, 1.92, 'UK LDG', 'GBP · PAYE', '#517ca4'));

  // Conflict barrier beacon on top of center wall when cross-country assignment attempted
  const conflictOrb = addSphere(stage.world, 0.28, 0, 2.25, 0, p.hold);
  conflictOrb.visible = false;

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];

  const updateUI = () => {
    const ev = evaluateLdgScope(state);
    for (const btn of scenarioBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.ldgHcmScenario === state.scenario));
    }
    statusBox.classList.toggle('warning', !ev.valid);
    statusBox.innerHTML = `<strong>${ev.headline}</strong><p>${ev.explanation}</p>`;

    inDome.material = state.scenario === 'uk-ldg' ? p.neutral : p.legalPale;
    ukDome.material = state.scenario === 'india-ldg' ? p.neutral : p.ledgerPale;
    divider.material = ev.valid ? p.gold : p.hold;
    conflictOrb.visible = !ev.valid;

    if (labelEls.length >= 4) {
      labelEls[0].innerHTML = `India LDG (INR) <b>PF · TDS · IN Costing</b>`;
      labelEls[1].innerHTML = `UK LDG (GBP) <b>PAYE · NI · UK Costing</b>`;
      labelEls[2].innerHTML = ev.valid
        ? `Strict partition <b>Country boundary</b>`
        : `Blocked! <b>Cannot cross LDGs</b>`;
      labelEls[2].classList.toggle('label-hold', !ev.valid);
      labelEls[3].innerHTML = `Active context <b>${ev.activeCountry} (${ev.currency})</b>`;
    }

    const fb = root.querySelector<HTMLElement>('#ldg-hcm-fb-verdict');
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
        if (i === 0) return new T.Vector3(-2.55, 2.35, -0.55);
        if (i === 1) return new T.Vector3(2.55, 2.35, -0.55);
        if (i === 2) return new T.Vector3(0, 2.35, 0);
        return new T.Vector3(state.scenario === 'uk-ldg' ? 2.55 : -2.55, 1.15, 1.35);
      }
    }))
  );

  const handlers: Array<[HTMLButtonElement, () => void]> = scenarioBtns.map(btn => {
    const fn = () => {
      state.scenario = btn.dataset.ldgHcmScenario as LdgScenario;
      updateUI();
      stage.requestDraw();
    };
    btn.addEventListener('click', fn);
    return [btn, fn];
  });

  const reset = () => {
    state.scenario = DEFAULT_LDG_STATE.scenario;
    updateUI();
    stage.resetAngle();
    stage.requestDraw();
  };
  resetBtn.addEventListener('click', reset);
  stage.renderNow();

  return {
    sceneId: 'ldg',
    reset,
    setState(patch) {
      if (typeof patch.scenario === 'string') {
        state.scenario = patch.scenario as LdgScenario;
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
