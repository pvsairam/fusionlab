import * as T from 'three';
import {
  DEFAULT_HCM_STATE,
  evaluateHcmEmployment,
  type EmploymentModelOption,
  type HcmEmploymentEvaluation,
  type HcmEmploymentState,
  type HcmScenarioId
} from '../logic/hcmEmploymentRules';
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
  addWedgeRoof,
  addWindows,
  positionRodBetween,
  type EngravedPlate
} from './runtime/primitives';
import { SceneStage } from './runtime/stage';

export function mountScene(options: SceneMountOptions): SceneHandle {
  const root = options.root;
  const holder = root.querySelector<HTMLElement>('#hcm-model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#hcm-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#hcm-fallback');
  const instructionEl = root.querySelector<HTMLElement>('#hcm-instruction');

  const modelSelect = root.querySelector<HTMLSelectElement>('#hcm-emp-model')!;
  const scenarioButtons = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-hcm-scenario]')
  );
  const explodeSlider = root.querySelector<HTMLInputElement>('#hcm-explode')!;
  const explodeOut = root.querySelector<HTMLOutputElement>('#hcm-explode-val')!;
  const resetBtn = root.querySelector<HTMLButtonElement>('#hcm-reset')!;
  const statusBox = root.querySelector<HTMLElement>('#hcm-status-box')!;
  const summaryTable = root.querySelector<HTMLElement>('#hcm-assignment-summary')!;
  const presetBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-hcm-preset]'));

  const activeScenarioBtn = scenarioButtons.find(b => b.getAttribute('aria-pressed') === 'true');
  const state: HcmEmploymentState = {
    model: (modelSelect.value as EmploymentModelOption) || DEFAULT_HCM_STATE.model,
    scenario: (activeScenarioBtn?.dataset.hcmScenario as HcmScenarioId) || DEFAULT_HCM_STATE.scenario,
    explode: Number(explodeSlider.value)
  };
  let evaluation: HcmEmploymentEvaluation = evaluateHcmEmployment(state);

  let animExplode = state.explode / 100;
  let targetExplode = animExplode;
  let animPrimaryX = -2.05;
  let targetPrimaryX = -2.05;
  let animSecScale = 0.001;
  let targetSecScale = 0.001;

  const stage = new SceneStage({
    sceneId: 'employment',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: -0.46,
    cameraPosition: [9.4, 9.2, 13.6],
    lookAt: [0, 2.35, 0],
    desktopFrustum: 6.4,
    mobileFrustum: 8.6,
    onKeyboardStep: delta => {
      const next = Math.max(0, Math.min(100, Number(explodeSlider.value) + delta * 10));
      explodeSlider.value = String(next);
      explodeSlider.dispatchEvent(new Event('input'));
    },
    onReset: () => reset()
  });

  const p = stage.palette;
  const plates: EngravedPlate[] = [];

  // Ground Campus: Operations BU Plant (Left) vs Corporate BU HQ (Right)
  const groundGroup = new T.Group();
  stage.world.add(groundGroup);
  addPlatform(groundGroup, 8.4, 4.6, p.neutral, p);

  // Left Campus: Operations BU (Bengaluru Plant - sawtooth roof + cylindrical silo + trees)
  const plantGroup = new T.Group();
  plantGroup.position.set(-2.05, 0.18, 0);
  groundGroup.add(plantGroup);
  addBox(plantGroup, 3.55, 0.14, 3.8, 0, 0.07, 0, p.buPale);
  addBox(plantGroup, 3.55, 0.06, 0.18, 0, 0.16, 1.82, p.bu);
  addBox(plantGroup, 2.3, 0.8, 1.65, -0.25, 0.54, -0.45, p.ivory);
  for (let i = 0; i < 3; i++) {
    addWedgeRoof(plantGroup, 0.72, 0.36, 1.65, -0.98 + i * 0.72, 0.94, -0.45, p.bu);
  }
  addWindows(plantGroup, -0.25, 0.54, -0.45, 2.0, 0.5, 1.65, 1, 4, p.glass);
  // Cylindrical storage silo + dome cap
  addCylinder(plantGroup, 0.32, 0.34, 1.05, 1.28, 0.66, -0.65, p.frame, 20);
  addSphere(plantGroup, 0.32, 1.28, 1.18, -0.65, p.neutral);
  addMiniatureTree(plantGroup, -1.35, 0.14, 1.2, p);
  addBox(plantGroup, 1.4, 0.12, 0.95, 0.55, 0.2, 0.98, p.ledgerPale);

  // Right Campus: Corporate BU (Bengaluru HQ - stepped glass atrium + dome + trees)
  const hqGroup = new T.Group();
  hqGroup.position.set(2.05, 0.18, 0);
  groundGroup.add(hqGroup);
  addBox(hqGroup, 3.55, 0.14, 3.8, 0, 0.07, 0, p.ledgerPale);
  addBox(hqGroup, 3.55, 0.06, 0.18, 0, 0.16, 1.82, p.ledger);
  addBox(hqGroup, 2.1, 1.22, 1.55, 0.1, 0.75, -0.35, p.ivory);
  addWindows(hqGroup, 0.1, 0.76, -0.35, 1.9, 0.98, 1.55, 2, 4, p.glass);
  addBox(hqGroup, 2.24, 0.09, 1.68, 0.1, 1.4, -0.35, p.ledger);
  addCylinder(hqGroup, 0.45, 0.52, 0.22, 0.1, 1.55, -0.35, p.glass, 24);
  addMiniatureTree(hqGroup, 1.35, 0.14, 1.15, p);

  // Tier 2 Layer: Assignments Group
  const tier2Group = new T.Group();
  stage.world.add(tier2Group);
  const asgRail = addCylinder(tier2Group, 0.032, 0.032, 4.9, 0, 0.1, 0, p.gold, 16);
  asgRail.rotation.z = Math.PI / 2;

  // Primary Assignment Workstation Pod (E1042-1)
  const primaryAsg = new T.Group();
  tier2Group.add(primaryAsg);
  addPlatform(primaryAsg, 2.6, 2.15, p.bu, p);
  addBox(primaryAsg, 1.85, 0.28, 1.35, 0, 0.31, 0, p.buPale);
  // Sculpted desk + monitor + chair + brass primary star seal
  addBox(primaryAsg, 0.56, 0.24, 0.06, -0.42, 0.62, -0.28, p.dark);
  addBox(primaryAsg, 0.48, 0.18, 0.07, -0.42, 0.62, -0.26, p.glass, false);
  addCylinder(primaryAsg, 0.18, 0.16, 0.18, 0.42, 0.54, 0.12, p.bu, 18);
  addCylinder(primaryAsg, 0.14, 0.14, 0.16, 0.96, 0.28, 0.72, p.gold, 20);
  plates.push(addEngravedPlate(primaryAsg, 1.15, 0.46, 0, 0.34, 1.09, 'PRIMARY', 'E1042-1', '#5b9685'));

  // Secondary Assignment Pod (E1042-2)
  const secondaryAsg = new T.Group();
  secondaryAsg.position.set(-2.05, 0, 0.9);
  tier2Group.add(secondaryAsg);
  addPlatform(secondaryAsg, 2.08, 1.6, p.ledger, p);
  addBox(secondaryAsg, 1.48, 0.24, 0.98, 0, 0.28, 0, p.ledgerPale);
  addBox(secondaryAsg, 0.5, 0.06, 0.36, 0, 0.44, 0, p.paper);
  plates.push(addEngravedPlate(secondaryAsg, 1.05, 0.42, 0, 0.3, 0.82, 'SECONDARY', 'E1042-2', '#517ca4'));

  // Sculpted Brass-Shackle Padlock when Single Assignment blocks secondary job
  const singleLockBlock = new T.Group();
  singleLockBlock.position.set(-2.05, 0.22, 0.9);
  tier2Group.add(singleLockBlock);
  addBox(singleLockBlock, 0.88, 0.6, 0.56, 0, 0.3, 0, p.hold);
  const shackle = new T.Mesh(new T.TorusGeometry(0.28, 0.075, 12, 24, Math.PI), p.gold);
  shackle.position.set(0, 0.6, 0);
  shackle.castShadow = true;
  singleLockBlock.add(shackle);

  // Tier 1 Layer: Classical Legal Employer Hall (Work Relationship)
  const tier1Group = new T.Group();
  stage.world.add(tier1Group);
  addPlatform(tier1Group, 5.5, 2.65, p.legal, p);
  addBox(tier1Group, 3.85, 0.44, 1.55, 0, 0.38, 0, p.legalPale);
  for (const cx of [-1.65, -0.55, 0.55, 1.65]) {
    addCylinder(tier1Group, 0.07, 0.08, 0.48, cx, 0.4, 0.82, p.ivory, 16);
  }
  addGableRoof(tier1Group, 4.0, 0.38, 1.72, 0, 0.6, 0, p.legal);
  addCylinder(tier1Group, 0.24, 0.24, 0.1, 1.52, 0.68, 0.42, p.gold, 24);
  plates.push(addEngravedPlate(tier1Group, 1.35, 0.46, 0, 0.42, 1.35, 'WORK REL', 'CEDAR LTD', '#b8764f'));

  // Crown Layer: Global Person Rotunda Pavilion
  const personGroup = new T.Group();
  stage.world.add(personGroup);
  addCylinder(personGroup, 1.5, 1.62, 0.22, 0, 0.11, 0, p.ivory, 36);
  const halo = addTorus(personGroup, 1.38, 0.055, 0, 0.26, 0, p.gold);
  halo.rotation.x = Math.PI / 2;
  addCylinder(personGroup, 0.2, 0.34, 0.64, 0, 0.62, 0, p.frame, 24);
  addSphere(personGroup, 0.24, 0, 1.15, 0, p.legalPale);

  // Brass linkage rods
  const personToWrL = addCylinder(stage.world, 0.03, 0.03, 1, 0, 0, 0, p.gold, 14);
  const personToWrR = addCylinder(stage.world, 0.03, 0.03, 1, 0, 0, 0, p.gold, 14);
  const wrToPrimary = addCylinder(stage.world, 0.03, 0.03, 1, 0, 0, 0, p.gold, 14);
  const primaryToDock = addCylinder(stage.world, 0.028, 0.028, 1, 0, 0, 0, p.bu, 14);
  const wrToSecondary = addCylinder(stage.world, 0.028, 0.028, 1, 0, 0, 0, p.ledger, 14);

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];

  const updateUI = () => {
    evaluation = evaluateHcmEmployment(state);
    explodeOut.textContent = `${state.explode}%`;

    for (const btn of scenarioButtons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.hcmScenario === state.scenario));
    }

    statusBox.classList.toggle('warning', evaluation.statusTone === 'blocked');
    statusBox.innerHTML = `<strong>${evaluation.headline}</strong><p>${evaluation.explanation}</p>`;

    summaryTable.innerHTML = evaluation.assignments
      .map(
        a => `
        <div class="asg-card">
          <div class="asg-head">
            <b>${a.assignmentNumber}</b>
            <span>${a.primary ? 'Primary assignment' : 'Secondary assignment'} · Effective ${a.effectiveDate}</span>
          </div>
          <div class="asg-grid">
            <span><small>Business unit</small><b>${a.businessUnit}</b></span>
            <span><small>Department</small><b>${a.department}</b></span>
            <span><small>Job &amp; grade</small><b>${a.job} (${a.grade})</b></span>
            <span><small>Position &amp; location</small><b>${a.position} · ${a.location}</b></span>
          </div>
        </div>`
      )
      .join('');

    targetPrimaryX = state.scenario === 'hire' ? -2.05 : 2.05;
    const hasSecondary = evaluation.assignments.length > 1;
    targetSecScale = hasSecondary ? 1 : 0.001;
    singleLockBlock.visible = state.scenario === 'secondary-assignment' && !evaluation.actionAllowed;

    const primary = evaluation.assignments[0];
    if (labelEls.length >= 4) {
      labelEls[0].innerHTML = `Person <b>${evaluation.personName} · #${evaluation.personNumber}</b>`;
      labelEls[1].innerHTML = `Work relationship <b>${evaluation.legalEmployer}</b>`;
      labelEls[2].innerHTML = `Primary ${primary.assignmentNumber} <b>${primary.job} · ${primary.department}</b>`;
      labelEls[3].innerHTML = hasSecondary
        ? `Secondary E1042-2 <b>Safety Coordinator</b>`
        : singleLockBlock.visible
          ? `Single Assignment <b>Secondary blocked</b>`
          : `Workforce dock <b>${primary.businessUnit}</b>`;
      labelEls[3].classList.toggle('label-hold', singleLockBlock.visible);
    }

    const fbAsg = root.querySelector<HTMLElement>('#hcm-fb-asg');
    const fbSec = root.querySelector<HTMLElement>('#hcm-fb-sec');
    if (fbAsg) {
      fbAsg.textContent = `${primary.assignmentNumber}: ${primary.job} · ${primary.department} (${primary.businessUnit})`;
    }
    if (fbSec) {
      fbSec.hidden = state.scenario !== 'secondary-assignment';
      fbSec.textContent = hasSecondary
        ? 'E1042-2 (Secondary): Safety Coordinator · Plant Safety (Operations BU)'
        : 'Blocked: Single Assignment model allows only one assignment per work relationship.';
      fbSec.classList.toggle('warning', !hasSecondary);
    }

    options.onStatusChange?.(evaluation.headline);
  };

  updateUI();

  stage.setLabels(
    labelEls.map((el, i) => ({
      element: el,
      getWorldPoint: () => {
        if (i === 0) return new T.Vector3(0, personGroup.position.y + 1.48, 0);
        if (i === 1) return new T.Vector3(0, tier1Group.position.y + 0.95, 0);
        if (i === 2) return new T.Vector3(primaryAsg.position.x, tier2Group.position.y + 0.9, 0);
        if (evaluation.assignments.length > 1 || singleLockBlock.visible) {
          return new T.Vector3(-2.05, tier2Group.position.y + 0.95, 0.9);
        }
        return new T.Vector3(primaryAsg.position.x, 1.45, 0.6);
      }
    }))
  );

  stage.onFrame(snap => {
    const rate = snap ? 1 : 0.13;
    animExplode += (targetExplode - animExplode) * rate;
    animPrimaryX += (targetPrimaryX - animPrimaryX) * rate;
    animSecScale += (targetSecScale - animSecScale) * rate;

    const gap = 1.15 + animExplode * 0.9;
    groundGroup.position.y = 0;
    tier2Group.position.y = 1.48 + gap * 0.72;
    tier1Group.position.y = tier2Group.position.y + 0.95 + gap * 0.72;
    personGroup.position.y = tier1Group.position.y + 1.05 + gap * 0.62;

    primaryAsg.position.x = animPrimaryX;
    secondaryAsg.visible = animSecScale > 0.03;
    secondaryAsg.scale.setScalar(Math.max(0.001, animSecScale));

    positionRodBetween(
      personToWrL,
      new T.Vector3(-0.78, tier1Group.position.y + 0.65, 0),
      new T.Vector3(-0.78, personGroup.position.y, 0)
    );
    positionRodBetween(
      personToWrR,
      new T.Vector3(0.78, tier1Group.position.y + 0.65, 0),
      new T.Vector3(0.78, personGroup.position.y, 0)
    );
    positionRodBetween(
      wrToPrimary,
      new T.Vector3(animPrimaryX * 0.55, tier1Group.position.y - 0.08, 0),
      new T.Vector3(animPrimaryX, tier2Group.position.y + 0.45, 0)
    );
    positionRodBetween(
      primaryToDock,
      new T.Vector3(animPrimaryX, tier2Group.position.y - 0.08, 0),
      new T.Vector3(animPrimaryX, 1.3, -0.35)
    );

    if (animSecScale > 0.08) {
      positionRodBetween(
        wrToSecondary,
        new T.Vector3(-1.35, tier1Group.position.y - 0.08, 0.55),
        new T.Vector3(-2.05, tier2Group.position.y + 0.35, 0.9)
      );
    } else {
      wrToSecondary.visible = false;
    }

    return (
      Math.abs(animExplode - targetExplode) > 0.002 ||
      Math.abs(animPrimaryX - targetPrimaryX) > 0.002 ||
      Math.abs(animSecScale - targetSecScale) > 0.002
    );
  });

  const onModelChange = () => {
    state.model = modelSelect.value as EmploymentModelOption;
    updateUI();
    stage.requestDraw();
  };

  const onExplodeInput = () => {
    state.explode = Number(explodeSlider.value);
    targetExplode = state.explode / 100;
    explodeOut.textContent = `${state.explode}%`;
    stage.requestDraw();
  };

  const scenarioHandlers: Array<[HTMLButtonElement, () => void]> = scenarioButtons.map(btn => {
    const handler = () => {
      state.scenario = btn.dataset.hcmScenario as HcmScenarioId;
      updateUI();
      stage.requestDraw();
    };
    btn.addEventListener('click', handler);
    return [btn, handler];
  });

  const applyPreset = (key: string) => {
    if (key === 'hire') {
      modelSelect.value = 'multiple';
      state.model = 'multiple';
      state.scenario = 'hire';
    } else if (key === 'promotion') {
      modelSelect.value = 'multiple';
      state.model = 'multiple';
      state.scenario = 'change-assignment';
    } else if (key === 'secondary-ok') {
      modelSelect.value = 'multiple';
      state.model = 'multiple';
      state.scenario = 'secondary-assignment';
    } else if (key === 'secondary-blocked') {
      modelSelect.value = 'single';
      state.model = 'single';
      state.scenario = 'secondary-assignment';
    }
    updateUI();
    stage.requestDraw();
  };

  const presetHandlers: Array<[HTMLButtonElement, () => void]> = presetBtns.map(btn => {
    const fn = () => applyPreset(btn.dataset.hcmPreset ?? '');
    btn.addEventListener('click', fn);
    return [btn, fn];
  });

  const reset = () => {
    modelSelect.value = DEFAULT_HCM_STATE.model;
    state.model = DEFAULT_HCM_STATE.model;
    state.scenario = DEFAULT_HCM_STATE.scenario;
    state.explode = DEFAULT_HCM_STATE.explode;
    explodeSlider.value = String(DEFAULT_HCM_STATE.explode);
    targetExplode = state.explode / 100;
    updateUI();
    stage.resetAngle();
    stage.requestDraw();
  };

  modelSelect.addEventListener('change', onModelChange);
  explodeSlider.addEventListener('input', onExplodeInput);
  resetBtn.addEventListener('click', reset);

  stage.renderNow();

  return {
    sceneId: 'employment',
    reset,
    setState(patch) {
      if (patch.model === 'single' || patch.model === 'multiple') {
        modelSelect.value = patch.model;
        state.model = patch.model;
      }
      if (
        patch.scenario === 'hire' ||
        patch.scenario === 'change-assignment' ||
        patch.scenario === 'secondary-assignment'
      ) {
        state.scenario = patch.scenario;
      }
      if (typeof patch.explode === 'number') {
        state.explode = patch.explode;
        explodeSlider.value = String(patch.explode);
        targetExplode = state.explode / 100;
      }
      updateUI();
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
      modelSelect.removeEventListener('change', onModelChange);
      explodeSlider.removeEventListener('input', onExplodeInput);
      resetBtn.removeEventListener('click', reset);
      for (const [btn, fn] of scenarioHandlers) btn.removeEventListener('click', fn);
      for (const [btn, fn] of presetHandlers) btn.removeEventListener('click', fn);
      for (const pl of plates) pl.dispose();
      stage.dispose();
    }
  };
}
