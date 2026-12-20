import * as T from 'three';
import {
  DEFAULT_LEGAL_ENTITY_STATE,
  evaluateLegalEntityDesign,
  type LegalEntityScenario,
  type LegalEntityState
} from '../logic/enterpriseStructuresRules';
import type { SceneHandle, SceneMountOptions } from '../types/scene';
import {
  addBox,
  addCylinder,
  addEngravedPlate,
  addGableRoof,
  addMiniatureTree,
  addPlatform,
  addSphere,
  addTorus,
  positionRodBetween,
  type EngravedPlate
} from './runtime/primitives';
import { SceneStage } from './runtime/stage';

export function mountScene(options: SceneMountOptions): SceneHandle {
  const root = options.root;
  const holder = root.querySelector<HTMLElement>('#le-model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#le-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#le-fallback');
  const instructionEl = root.querySelector<HTMLElement>('#le-instruction');
  const resetBtn = root.querySelector<HTMLButtonElement>('#le-reset')!;
  const statusBox = root.querySelector<HTMLElement>('#le-status-box')!;
  const scenarioBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-le-scenario]'));

  const activeBtn = scenarioBtns.find(b => b.getAttribute('aria-pressed') === 'true');
  const state: LegalEntityState = {
    scenario: (activeBtn?.dataset.leScenario as LegalEntityScenario) || DEFAULT_LEGAL_ENTITY_STATE.scenario
  };

  const stage = new SceneStage({
    sceneId: 'legal-entities',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: 0.3,
    cameraPosition: [4.6, 8.8, 14.2],
    lookAt: [0, 1.35, 0],
    desktopFrustum: 5.7,
    mobileFrustum: 8.2,
    onReset: () => reset()
  });

  const p = stage.palette;
  const plates: EngravedPlate[] = [];

  // Base platform
  addPlatform(stage.world, 10.2, 5.2, p.neutral, p);

  // Helper: classical legal courthouse building with columns, gable roof, and brass charter seal
  const buildLegalHall = (
    x: number,
    z: number,
    code: string,
    accent: T.Material,
    bodyMat: T.Material,
    accentHex: string
  ) => {
    const g = new T.Group();
    g.position.set(x, 0.24, z);
    stage.world.add(g);

    addPlatform(g, 2.55, 2.2, accent, p);
    addBox(g, 2.0, 0.95, 1.5, 0, 0.65, 0, bodyMat);
    for (const cx of [-0.75, -0.25, 0.25, 0.75]) {
      addCylinder(g, 0.068, 0.08, 0.95, cx, 0.65, 0.78, p.ivory, 16);
    }
    addGableRoof(g, 2.18, 0.48, 1.66, 0, 1.12, 0, accent);
    // Brass statutory charter seal on roof peak
    const seal = addCylinder(g, 0.22, 0.22, 0.08, 0, 1.72, 0, p.gold, 24);
    seal.rotation.x = Math.PI / 2;
    // HCM Legal Employer + PSU gold halo ring (shown in HCM mode)
    const hcmHalo = addTorus(g, 0.42, 0.055, 0, 1.78, 0, p.bu);
    hcmHalo.rotation.x = Math.PI / 2;
    hcmHalo.visible = false;

    plates.push(addEngravedPlate(g, 1.15, 0.48, 0, 0.42, 1.13, 'BSV ' + code, code === '03' ? 'UK GBP' : 'IN INR', accentHex));
    return { group: g, hcmHalo };
  };

  const le01 = buildLegalHall(-3.2, -1.0, '01', p.legal, p.legalPale, '#b8764f');
  const le02 = buildLegalHall(0.0, -1.0, '02', p.legal, p.legalPale, '#b8764f');
  const le03 = buildLegalHall(3.2, -1.0, '03', p.frame, p.buPale, '#486b67');

  addMiniatureTree(stage.world, -4.55, 0.2, -1.6, p);
  addMiniatureTree(stage.world, 4.55, 0.2, -1.6, p);

  // Foreground Statutory Ledgers: India Primary Ledger (Left-Center) & UK Primary Ledger (Right)
  const indiaLedger = new T.Group();
  indiaLedger.position.set(-1.6, 0.24, 1.55);
  stage.world.add(indiaLedger);
  addPlatform(indiaLedger, 4.9, 1.55, p.ledger, p);
  for (let i = 0; i < 3; i++) {
    addBox(indiaLedger, 1.25, 0.28, 1.05, -1.45 + i * 1.45, 0.34, 0, i === 1 ? p.ledger : p.ledgerPale);
  }
  plates.push(addEngravedPlate(indiaLedger, 1.45, 0.44, 0, 0.32, 0.8, 'LEDGER', 'INDIA INR', '#517ca4'));

  const ukLedger = new T.Group();
  ukLedger.position.set(3.2, 0.24, 1.55);
  stage.world.add(ukLedger);
  addPlatform(ukLedger, 2.55, 1.55, p.bu, p);
  addBox(ukLedger, 1.65, 0.3, 1.05, 0, 0.35, 0, p.buPale);
  addBox(ukLedger, 1.72, 0.06, 1.1, 0, 0.53, 0, p.bu);
  plates.push(addEngravedPlate(ukLedger, 1.35, 0.44, 0, 0.32, 0.8, 'LEDGER', 'UK GBP', '#5b9685'));

  // Brass jurisdiction bridges connecting legal entities to ledgers
  const bridge01 = addCylinder(stage.world, 0.045, 0.045, 1, 0, 0, 0, p.gold, 16);
  const bridge02 = addCylinder(stage.world, 0.045, 0.045, 1, 0, 0, 0, p.gold, 16);
  const bridge03 = addCylinder(stage.world, 0.045, 0.045, 1, 0, 0, 0, p.gold, 16);
  const conflictBeacon = addSphere(stage.world, 0.24, 1.5, 1.65, 0.4, p.hold);
  conflictBeacon.visible = false;

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];

  let animUkTargetX = 3.2;
  let currentUkTargetX = 3.2;

  const updateUI = () => {
    const ev = evaluateLegalEntityDesign(state);
    for (const btn of scenarioBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.leScenario === state.scenario));
    }
    statusBox.classList.toggle('warning', !ev.valid);
    statusBox.innerHTML = `<strong>${ev.headline}</strong><p>${ev.explanation}</p>`;

    le01.hcmHalo.visible = ev.showHcmBadges;
    le02.hcmHalo.visible = ev.showHcmBadges;
    le03.hcmHalo.visible = ev.showHcmBadges;

    conflictBeacon.visible = !ev.valid;
    bridge03.material = ev.valid ? p.gold : p.hold;
    animUkTargetX = ev.valid ? 3.2 : 0.35;
    ukLedger.visible = ev.valid;

    if (labelEls.length >= 4) {
      labelEls[0].innerHTML = ev.showHcmBadges
        ? `LE + Legal Employer & PSU <b>Cedar India (01)</b>`
        : `Legal entity <b>Cedar India Ltd (01)</b>`;
      labelEls[1].innerHTML = ev.showHcmBadges
        ? `LE + Legal Employer <b>Cedar Exports (02)</b>`
        : `Legal entity <b>Cedar Exports Ltd (02)</b>`;
      labelEls[2].innerHTML = !ev.valid
        ? `Statutory conflict <b>Cedar UK (GBP -> INR!)</b>`
        : `Legal entity <b>Cedar UK Ltd (03)</b>`;
      labelEls[2].classList.toggle('label-hold', !ev.valid);
      labelEls[3].innerHTML = `Primary ledgers <b>India INR · UK GBP</b>`;
    }

    const fb = root.querySelector<HTMLElement>('#le-fb-verdict');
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
        if (i === 0) return new T.Vector3(-3.2, 2.25, -1.0);
        if (i === 1) return new T.Vector3(0.0, 2.25, -1.0);
        if (i === 2) return new T.Vector3(3.2, 2.25, -1.0);
        return new T.Vector3(-1.6, 1.0, 1.55);
      }
    }))
  );

  stage.onFrame(snap => {
    const rate = snap ? 1 : 0.14;
    currentUkTargetX += (animUkTargetX - currentUkTargetX) * rate;

    positionRodBetween(bridge01, new T.Vector3(-3.2, 0.72, 0.1), new T.Vector3(-2.6, 0.56, 0.85));
    positionRodBetween(bridge02, new T.Vector3(0.0, 0.72, 0.1), new T.Vector3(-0.6, 0.56, 0.85));
    positionRodBetween(
      bridge03,
      new T.Vector3(3.2, 0.72, 0.1),
      new T.Vector3(currentUkTargetX, 0.56, 0.95)
    );

    return Math.abs(currentUkTargetX - animUkTargetX) > 0.002;
  });

  const handlers: Array<[HTMLButtonElement, () => void]> = scenarioBtns.map(btn => {
    const fn = () => {
      state.scenario = btn.dataset.leScenario as LegalEntityScenario;
      updateUI();
      stage.requestDraw();
    };
    btn.addEventListener('click', fn);
    return [btn, fn];
  });

  const reset = () => {
    state.scenario = DEFAULT_LEGAL_ENTITY_STATE.scenario;
    updateUI();
    stage.resetAngle();
    stage.requestDraw();
  };
  resetBtn.addEventListener('click', reset);

  stage.renderNow();

  return {
    sceneId: 'legal-entities',
    reset,
    setState(patch) {
      if (typeof patch.scenario === 'string') {
        state.scenario = patch.scenario as LegalEntityScenario;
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
