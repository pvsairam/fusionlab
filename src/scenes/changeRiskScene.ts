import * as T from 'three';
import {
  DEFAULT_CHANGE_RISK_STATE,
  evaluateChangeRisk,
  type ChangeRiskState,
  type ChangeScope
} from '../logic/batch2Rules';
import type { SceneHandle, SceneMountOptions } from '../types/scene';
import {
  addBox,
  addCylinder,
  addEngravedPlate,
  addPlatform,
  addSphere,
  addTorus,
  positionRodBetween,
  type EngravedPlate
} from './runtime/primitives';
import { SceneStage } from './runtime/stage';

export function mountScene(options: SceneMountOptions): SceneHandle {
  const root = options.root;
  const holder = root.querySelector<HTMLElement>('#cr-model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#cr-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#cr-fallback');
  const instructionEl = root.querySelector<HTMLElement>('#cr-instruction');
  const resetBtn = root.querySelector<HTMLButtonElement>('#cr-reset')!;
  const statusBox = root.querySelector<HTMLElement>('#cr-status-box')!;
  const scopeSelect = root.querySelector<HTMLSelectElement>('#cr-scope')!;
  const testedCheck = root.querySelector<HTMLInputElement>('#cr-tested')!;
  const presetBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-cr-preset]'));

  const state: ChangeRiskState = {
    scope: (scopeSelect.value as ChangeScope) || DEFAULT_CHANGE_RISK_STATE.scope,
    nonprodTested: testedCheck.checked
  };

  const stage = new SceneStage({
    sceneId: 'change-risk',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: 0.35,
    cameraPosition: [4.6, 9.2, 14.2],
    lookAt: [0, 1.35, 0],
    desktopFrustum: 5.7,
    mobileFrustum: 8.2,
    onReset: () => reset()
  });

  const p = stage.palette;
  const plates: EngravedPlate[] = [];

  addPlatform(stage.world, 9.8, 5.4, p.neutral, p);

  // CENTER: Configuration Setup Change Core
  const coreGroup = new T.Group();
  coreGroup.position.set(0, 0.24, 0);
  stage.world.add(coreGroup);
  addCylinder(coreGroup, 1.15, 1.25, 0.28, 0, 0.14, 0, p.frame, 32);
  const coreBody = addCylinder(coreGroup, 0.78, 0.85, 1.1, 0, 0.82, 0, p.gold, 28);
  const coreOrb = addSphere(coreGroup, 0.32, 0, 1.65, 0, p.pass);
  const coreRing = addTorus(coreGroup, 1.05, 0.055, 0, 1.0, 0, p.gold);
  coreRing.rotation.x = Math.PI / 2;
  plates.push(addEngravedPlate(coreGroup, 1.45, 0.42, 0, 0.34, 1.28, 'SETUP CHANGE', 'FSM CORE', '#486b67'));

  // FOUR DEPENDENCY SATELLITES: Transactions (-3.3, -1.2), Security (+3.3, -1.2), Reports (-3.3, +1.3), Integrations (+3.3, +1.3)
  const satDefs = [
    { name: 'Transactions', code: 'TXNS', x: -3.3, z: -1.15 },
    { name: 'Security', code: 'ROLES', x: 3.3, z: -1.15 },
    { name: 'Reports', code: 'OTBI', x: -3.3, z: 1.25 },
    { name: 'Integrations', code: 'REST/ESS', x: 3.3, z: 1.25 }
  ];

  const satellites = satDefs.map(def => {
    const g = new T.Group();
    g.position.set(def.x, 0.24, def.z);
    stage.world.add(g);
    addBox(g, 1.85, 0.2, 1.55, 0, 0.1, 0, p.ivory);
    const tower = addCylinder(g, 0.46, 0.52, 0.82, 0, 0.62, 0, p.buPale, 22);
    const beacon = addSphere(g, 0.16, 0, 1.18, 0, p.pass);
    plates.push(addEngravedPlate(g, 1.15, 0.38, 0, 0.34, 0.8, 'DEPENDENCY', def.code, '#517ca4'));

    const conduit = addCylinder(stage.world, 0.045, 0.045, 1, 0, 0, 0, p.gold, 14);
    positionRodBetween(
      conduit,
      new T.Vector3(0, 0.9, 0),
      new T.Vector3(def.x * 0.8, 0.72, def.z * 0.8)
    );
    return { ...def, g, tower, beacon, conduit };
  });

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];

  const updateUI = () => {
    const ev = evaluateChangeRisk(state);
    statusBox.classList.toggle('warning', !ev.readyForProd);
    statusBox.innerHTML = `<strong>${ev.headline}</strong><p>${ev.explanation}</p>`;

    coreOrb.material = ev.readyForProd ? p.pass : p.hold;
    coreBody.material = ev.riskLevel === 'High' ? p.holdPale : ev.riskLevel === 'Medium' ? p.legalPale : p.passPale;

    for (const sat of satellites) {
      const impacted = ev.affectedNodes.includes(sat.name);
      sat.tower.material = !impacted ? p.neutral : ev.readyForProd ? p.legalPale : p.holdPale;
      sat.beacon.material = !impacted ? p.neutral : ev.readyForProd ? p.gold : p.hold;
      sat.conduit.material = !impacted ? p.neutral : ev.readyForProd ? p.gold : p.hold;
    }

    if (labelEls.length >= 4) {
      labelEls[0].innerHTML = `Change gate <b>${ev.readyForProd ? 'Ready (Tested)' : 'Blocked (' + ev.riskLevel + ' risk)'}</b>`;
      labelEls[0].classList.toggle('label-hold', !ev.readyForProd);
      labelEls[1].innerHTML = `Transactions <b>${ev.affectedNodes.includes('Transactions') ? 'Impacted' : 'Low impact'}</b>`;
      labelEls[2].innerHTML = `Reports &amp; OTBI <b>${ev.affectedNodes.includes('Reports') ? 'Regression needed' : 'Unchanged'}</b>`;
      labelEls[3].innerHTML = `Security &amp; Int <b>${ev.affectedNodes.includes('Integrations') ? 'High blast radius' : 'Isolated'}</b>`;
      labelEls[3].classList.toggle('label-hold', ev.affectedNodes.includes('Integrations'));
    }

    const fb = root.querySelector<HTMLElement>('#cr-fb-verdict');
    if (fb) {
      fb.textContent = ev.headline;
      fb.classList.toggle('warning', !ev.readyForProd);
    }
  };

  updateUI();

  stage.setLabels(
    labelEls.map((el, i) => ({
      element: el,
      getWorldPoint: () => {
        if (i === 0) return new T.Vector3(0, 2.25, 0);
        if (i === 1) return new T.Vector3(-3.3, 1.65, -1.15);
        if (i === 2) return new T.Vector3(-3.3, 1.65, 1.25);
        return new T.Vector3(3.3, 1.65, 0.1);
      }
    }))
  );

  const sync = () => {
    state.scope = scopeSelect.value as ChangeScope;
    state.nonprodTested = testedCheck.checked;
    updateUI();
    stage.requestDraw();
  };

  const presetHandlers: Array<[HTMLButtonElement, () => void]> = presetBtns.map(btn => {
    const fn = () => {
      const k = btn.dataset.crPreset ?? '';
      if (k === 'low') {
        scopeSelect.value = 'low-lookup';
        testedCheck.checked = true;
      } else if (k === 'medium') {
        scopeSelect.value = 'medium-tolerance';
        testedCheck.checked = true;
      } else if (k === 'untested') {
        scopeSelect.value = 'medium-tolerance';
        testedCheck.checked = false;
      } else if (k === 'high') {
        scopeSelect.value = 'high-coa-ledger';
        testedCheck.checked = true;
      }
      sync();
    };
    btn.addEventListener('click', fn);
    return [btn, fn];
  });

  const reset = () => {
    scopeSelect.value = DEFAULT_CHANGE_RISK_STATE.scope;
    testedCheck.checked = DEFAULT_CHANGE_RISK_STATE.nonprodTested;
    sync();
    stage.resetAngle();
  };

  scopeSelect.addEventListener('change', sync);
  testedCheck.addEventListener('change', sync);
  resetBtn.addEventListener('click', reset);
  stage.renderNow();

  return {
    sceneId: 'change-risk',
    reset,
    setState(patch) {
      if (typeof patch.scope === 'string') scopeSelect.value = patch.scope;
      if (typeof patch.nonprodTested === 'boolean') testedCheck.checked = patch.nonprodTested;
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
      scopeSelect.removeEventListener('change', sync);
      testedCheck.removeEventListener('change', sync);
      resetBtn.removeEventListener('click', reset);
      for (const [b, fn] of presetHandlers) b.removeEventListener('click', fn);
      for (const pl of plates) pl.dispose();
      stage.dispose();
    }
  };
}
