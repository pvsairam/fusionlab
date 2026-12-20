import * as T from 'three';
import {
  DEFAULT_LE_PSU_STATE,
  evaluateLegalEmployerPsu,
  type LegalEmployerScenario,
  type LegalEmployerState
} from '../logic/batch3HcmRules';
import type { SceneHandle, SceneMountOptions } from '../types/scene';
import {
  addBox,
  addCylinder,
  addEngravedPlate,
  addGableRoof,
  addPlatform,
  addSphere,
  positionRodBetween,
  type EngravedPlate
} from './runtime/primitives';
import { SceneStage } from './runtime/stage';

export function mountScene(options: SceneMountOptions): SceneHandle {
  const root = options.root;
  const holder = root.querySelector<HTMLElement>('#psu-model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#psu-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#psu-fallback');
  const instructionEl = root.querySelector<HTMLElement>('#psu-instruction');
  const resetBtn = root.querySelector<HTMLButtonElement>('#psu-reset')!;
  const statusBox = root.querySelector<HTMLElement>('#psu-status-box')!;
  const scenarioBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-psu-scenario]'));

  const activeBtn = scenarioBtns.find(b => b.getAttribute('aria-pressed') === 'true');
  const state: LegalEmployerState = {
    scenario:
      (activeBtn?.dataset.psuScenario as LegalEmployerScenario) || DEFAULT_LE_PSU_STATE.scenario
  };

  const stage = new SceneStage({
    sceneId: 'legal-employer',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: 0.3,
    cameraPosition: [4.6, 9.0, 14.2],
    lookAt: [0, 1.9, 0],
    desktopFrustum: 5.9,
    mobileFrustum: 8.4,
    onReset: () => reset()
  });

  const p = stage.palette;
  const plates: EngravedPlate[] = [];

  addPlatform(stage.world, 9.6, 4.8, p.neutral, p);

  // TOP TIER: Payroll Statutory Unit (PSU) Arch Hall(s)
  const psu1 = new T.Group();
  psu1.position.set(0, 3.1, 0);
  stage.world.add(psu1);
  addPlatform(psu1, 4.0, 2.2, p.ledger, p);
  addBox(psu1, 2.8, 0.65, 1.35, 0, 0.52, 0, p.ledgerPale);
  addGableRoof(psu1, 2.95, 0.42, 1.45, 0, 0.85, 0, p.ledger);
  plates.push(addEngravedPlate(psu1, 1.5, 0.44, 0, 0.42, 1.12, 'STATUTORY', 'INDIA PSU', '#517ca4'));

  // Second PSU (only visible in invalid-two-psus error demo)
  const psu2 = new T.Group();
  psu2.position.set(2.55, 3.1, 0);
  stage.world.add(psu2);
  addPlatform(psu2, 3.1, 2.0, p.hold, p);
  addBox(psu2, 2.1, 0.6, 1.2, 0, 0.5, 0, p.holdPale);
  addGableRoof(psu2, 2.25, 0.36, 1.3, 0, 0.82, 0, p.hold);
  plates.push(addEngravedPlate(psu2, 1.35, 0.42, 0, 0.4, 1.02, 'CONFLICT', 'PSU #2', '#b85233'));

  // MIDDLE TIER: Legal Employers
  const le1 = new T.Group();
  le1.position.set(-2.0, 1.62, 0);
  stage.world.add(le1);
  addPlatform(le1, 3.1, 2.0, p.legal, p);
  addBox(le1, 2.2, 0.48, 1.2, 0, 0.42, 0, p.legalPale);
  addCylinder(le1, 0.22, 0.22, 0.1, 0.8, 0.72, 0.3, p.gold, 20);
  plates.push(addEngravedPlate(le1, 1.45, 0.42, 0, 0.38, 1.02, 'LEGAL EMP', 'CEDAR IN', '#b8764f'));

  const le2 = new T.Group();
  le2.position.set(2.0, 1.62, 0);
  stage.world.add(le2);
  addPlatform(le2, 3.1, 2.0, p.legal, p);
  addBox(le2, 2.2, 0.48, 1.2, 0, 0.42, 0, p.legalPale);
  plates.push(addEngravedPlate(le2, 1.45, 0.42, 0, 0.38, 1.02, 'LEGAL EMP', 'EXPORTS', '#b8764f'));

  // BOTTOM TIER: Tax Reporting Units (TRUs)
  const tru1 = new T.Group();
  tru1.position.set(-2.0, 0.24, 0);
  stage.world.add(tru1);
  addPlatform(tru1, 2.6, 1.9, p.bu, p);
  addCylinder(tru1, 0.62, 0.68, 0.65, 0, 0.52, 0, p.buPale, 24);
  addSphere(tru1, 0.56, 0, 0.85, 0, p.bu);
  plates.push(addEngravedPlate(tru1, 1.35, 0.4, 0, 0.34, 0.96, 'TAX UNIT', 'BLR TRU', '#5b9685'));

  const tru2 = new T.Group();
  tru2.position.set(2.0, 0.24, 0);
  stage.world.add(tru2);
  addPlatform(tru2, 2.6, 1.9, p.bu, p);
  addCylinder(tru2, 0.62, 0.68, 0.65, 0, 0.52, 0, p.buPale, 24);
  addSphere(tru2, 0.56, 0, 0.85, 0, p.bu);
  plates.push(addEngravedPlate(tru2, 1.35, 0.4, 0, 0.34, 0.96, 'TAX UNIT', 'MUM TRU', '#5b9685'));

  // Linkage rods
  const rodPsu1Le1 = addCylinder(stage.world, 0.04, 0.04, 1, 0, 0, 0, p.gold, 14);
  const rodPsu1Le2 = addCylinder(stage.world, 0.04, 0.04, 1, 0, 0, 0, p.gold, 14);
  const rodPsu2Conflict = addCylinder(stage.world, 0.05, 0.05, 1, 0, 0, 0, p.hold, 14);
  const rodLeTru1 = addCylinder(stage.world, 0.036, 0.036, 1, 0, 0, 0, p.bu, 14);
  const rodLeTru2 = addCylinder(stage.world, 0.036, 0.036, 1, 0, 0, 0, p.bu, 14);

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];

  const updateUI = () => {
    const ev = evaluateLegalEmployerPsu(state);
    for (const btn of scenarioBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.psuScenario === state.scenario));
    }
    statusBox.classList.toggle('warning', !ev.valid);
    statusBox.innerHTML = `<strong>${ev.headline}</strong><p>${ev.explanation}</p>`;

    psu1.position.x = ev.psuCount === 2 ? -2.2 : 0;
    psu2.visible = ev.psuCount === 2;

    le1.position.x = ev.leCount === 1 ? 0 : -2.0;
    le2.visible = ev.leCount === 2;

    tru1.position.x = ev.truCount === 1 ? 0 : -2.0;
    tru2.visible = ev.truCount === 2;

    positionRodBetween(
      rodPsu1Le1,
      new T.Vector3(psu1.position.x, 3.05, 0),
      new T.Vector3(le1.position.x, 2.25, 0)
    );
    if (le2.visible) {
      positionRodBetween(rodPsu1Le2, new T.Vector3(0.6, 3.05, 0), new T.Vector3(2.0, 2.25, 0));
    } else {
      rodPsu1Le2.visible = false;
    }

    if (!ev.valid) {
      positionRodBetween(rodPsu2Conflict, new T.Vector3(2.55, 3.05, 0), new T.Vector3(0.3, 2.25, 0));
    } else {
      rodPsu2Conflict.visible = false;
    }

    positionRodBetween(
      rodLeTru1,
      new T.Vector3(le1.position.x, 1.55, 0),
      new T.Vector3(tru1.position.x, 1.15, 0)
    );
    if (tru2.visible) {
      positionRodBetween(
        rodLeTru2,
        new T.Vector3(le2.visible ? 2.0 : 0.4, 1.55, 0),
        new T.Vector3(2.0, 1.15, 0)
      );
    } else {
      rodLeTru2.visible = false;
    }

    if (labelEls.length >= 4) {
      labelEls[0].innerHTML = ev.valid
        ? `Payroll Statutory Unit <b>Cedar India PSU</b>`
        : `Rule violation <b>1 LE cannot join 2 PSUs</b>`;
      labelEls[0].classList.toggle('label-hold', !ev.valid);
      labelEls[1].innerHTML = `Legal Employer <b>${ev.leCount === 2 ? 'Cedar India + Exports' : 'Cedar India LE'}</b>`;
      labelEls[2].innerHTML = `Tax Reporting Units <b>${ev.truCount === 2 ? 'Bengaluru + Mumbai TRU' : 'Bengaluru TRU'}</b>`;
      labelEls[3].innerHTML = `Balance boundary <b>Aggregates at PSU</b>`;
    }

    const fb = root.querySelector<HTMLElement>('#psu-fb-verdict');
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
        if (i === 0) return new T.Vector3(psu1.position.x, 4.45, 0);
        if (i === 1) return new T.Vector3(le1.position.x, 2.35, 0);
        if (i === 2) return new T.Vector3(tru1.position.x, 1.35, 0);
        return new T.Vector3(2.4, 2.55, 0);
      }
    }))
  );

  const handlers: Array<[HTMLButtonElement, () => void]> = scenarioBtns.map(btn => {
    const fn = () => {
      state.scenario = btn.dataset.psuScenario as LegalEmployerScenario;
      updateUI();
      stage.requestDraw();
    };
    btn.addEventListener('click', fn);
    return [btn, fn];
  });

  const reset = () => {
    state.scenario = DEFAULT_LE_PSU_STATE.scenario;
    updateUI();
    stage.resetAngle();
    stage.requestDraw();
  };
  resetBtn.addEventListener('click', reset);
  stage.renderNow();

  return {
    sceneId: 'legal-employer',
    reset,
    setState(patch) {
      if (typeof patch.scenario === 'string') {
        state.scenario = patch.scenario as LegalEmployerScenario;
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
