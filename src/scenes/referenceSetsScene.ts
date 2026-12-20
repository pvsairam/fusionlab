import * as T from 'three';
import {
  DEFAULT_REF_SET_STATE,
  evaluateReferenceSetVisibility,
  type CustomTermPlacement,
  type RefBuContext,
  type ReferenceSetState,
  type RefObjectKind
} from '../logic/enterpriseStructuresRules';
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
  const holder = root.querySelector<HTMLElement>('#rds-model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#rds-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#rds-fallback');
  const instructionEl = root.querySelector<HTMLElement>('#rds-instruction');
  const resetBtn = root.querySelector<HTMLButtonElement>('#rds-reset')!;
  const statusBox = root.querySelector<HTMLElement>('#rds-status-box')!;
  const lovList = root.querySelector<HTMLElement>('#rds-lov-preview')!;

  const buSelect = root.querySelector<HTMLSelectElement>('#rds-bu')!;
  const objSelect = root.querySelector<HTMLSelectElement>('#rds-obj')!;
  const placementSelect = root.querySelector<HTMLSelectElement>('#rds-placement')!;
  const presetBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-rds-preset]'));

  const state: ReferenceSetState = {
    activeBu: (buSelect.value as RefBuContext) || DEFAULT_REF_SET_STATE.activeBu,
    objectKind: (objSelect.value as RefObjectKind) || DEFAULT_REF_SET_STATE.objectKind,
    plantTermPlacement:
      (placementSelect.value as CustomTermPlacement) || DEFAULT_REF_SET_STATE.plantTermPlacement
  };

  const stage = new SceneStage({
    sceneId: 'reference-sets',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: 0.32,
    cameraPosition: [4.6, 9.0, 14.2],
    lookAt: [0, 1.35, 0],
    desktopFrustum: 5.7,
    mobileFrustum: 8.2,
    onReset: () => reset()
  });

  const p = stage.palette;
  const plates: EngravedPlate[] = [];

  addPlatform(stage.world, 10.2, 5.2, p.neutral, p);

  // BACK-CENTER: Global COMMON Set Rotunda Library (visible to ALL BUs)
  const commonVault = new T.Group();
  commonVault.position.set(0, 0.24, -1.25);
  stage.world.add(commonVault);
  addCylinder(commonVault, 1.35, 1.45, 0.25, 0, 0.12, 0, p.ledger, 32);
  addCylinder(commonVault, 1.15, 1.18, 0.9, 0, 0.68, 0, p.ledgerPale, 28);
  addSphere(commonVault, 1.12, 0, 1.18, 0, p.ledger);
  const commonRing = addTorus(commonVault, 1.28, 0.06, 0, 1.12, 0, p.gold);
  commonRing.rotation.x = Math.PI / 2;
  plates.push(addEngravedPlate(commonVault, 1.45, 0.44, 0, 0.52, 1.25, 'GLOBAL SET', 'COMMON', '#517ca4'));

  // LEFT-BACK: OPS_SET Vault
  const opsVault = new T.Group();
  opsVault.position.set(-3.35, 0.24, -1.1);
  stage.world.add(opsVault);
  addPlatform(opsVault, 2.3, 1.9, p.bu, p);
  const opsBody = addBox(opsVault, 1.7, 0.85, 1.25, 0, 0.62, 0, p.buPale);
  addCylinder(opsVault, 0.65, 0.68, 0.14, 0, 1.14, 0, p.bu, 24);
  plates.push(addEngravedPlate(opsVault, 1.25, 0.44, 0, 0.46, 0.98, 'CUSTOM SET', 'OPS_SET', '#5b9685'));

  // RIGHT-BACK: CORP_SET Vault
  const corpVault = new T.Group();
  corpVault.position.set(3.35, 0.24, -1.1);
  stage.world.add(corpVault);
  addPlatform(corpVault, 2.3, 1.9, p.legal, p);
  const corpBody = addBox(corpVault, 1.7, 0.85, 1.25, 0, 0.62, 0, p.legalPale);
  addCylinder(corpVault, 0.65, 0.68, 0.14, 0, 1.14, 0, p.legal, 24);
  plates.push(addEngravedPlate(corpVault, 1.25, 0.44, 0, 0.46, 0.98, 'CUSTOM SET', 'CORP_SET', '#b8764f'));

  // Movable Plant Record Token (moves between OPS_SET and COMMON!)
  const plantToken = new T.Group();
  stage.world.add(plantToken);
  addCylinder(plantToken, 0.26, 0.26, 0.22, 0, 1.75, -1.1, p.gold, 22);
  addSphere(plantToken, 0.14, 0, 1.96, -1.1, p.pass);

  // FRONT: Active Transaction Desk (switches between Operations BU and Corporate BU)
  const deskGroup = new T.Group();
  deskGroup.position.set(-2.1, 0.24, 1.55);
  stage.world.add(deskGroup);
  addPlatform(deskGroup, 3.1, 1.45, p.frame, p);
  addBox(deskGroup, 2.2, 0.42, 0.88, 0, 0.42, 0, p.ivory);
  addBox(deskGroup, 0.72, 0.45, 0.08, 0, 0.86, -0.18, p.dark);
  addBox(deskGroup, 0.64, 0.36, 0.09, 0, 0.86, -0.16, p.glass, false);
  const deskPlate = addEngravedPlate(deskGroup, 1.55, 0.42, 0, 0.34, 0.75, 'ACTIVE DESK', 'OPS BU', '#486b67');
  plates.push(deskPlate);

  // Brass conduits feeding into the active transaction desk
  const commonPipe = addCylinder(stage.world, 0.055, 0.055, 1, 0, 0, 0, p.gold, 16);
  const customPipe = addCylinder(stage.world, 0.055, 0.055, 1, 0, 0, 0, p.bu, 16);

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];

  let animDeskX = -2.1;
  let targetDeskX = -2.1;
  let animTokenX = -3.35;
  let targetTokenX = -3.35;

  const updateUI = () => {
    const ev = evaluateReferenceSetVisibility(state);
    statusBox.innerHTML = `<strong>${ev.headline}</strong><p>${ev.explanation}</p>`;

    lovList.innerHTML = `
      <div class="asg-card">
        <div class="asg-head">
          <b>Dropdown visible in ${ev.activeBuName}</b>
          <span>Set filter: COMMON + ${ev.activeSetCode}</span>
        </div>
        <div class="asg-grid">
          ${ev.visibleRecords
            .map(r => `<span><small>${r.setCode}</small><b>${r.name}</b></span>`)
            .join('')}
        </div>
      </div>`;

    const isOps = state.activeBu === 'ops-bu';
    targetDeskX = isOps ? -2.1 : 2.1;
    targetTokenX = state.plantTermPlacement === 'common-set' ? 0 : -3.35;

    deskPlate.updateText('ACTIVE DESK', isOps ? 'OPS BU' : 'CORP BU', isOps ? '#5b9685' : '#b8764f');
    opsBody.material = isOps ? p.buPale : p.neutral;
    corpBody.material = !isOps ? p.legalPale : p.neutral;
    customPipe.material = isOps ? p.bu : p.legal;

    if (labelEls.length >= 4) {
      labelEls[0].innerHTML = `Global set <b>COMMON (shared by all)</b>`;
      labelEls[1].innerHTML = `Ops set <b>OPS_SET ${isOps ? '(active)' : '(isolated)'}</b>`;
      labelEls[2].innerHTML = `Corp set <b>CORP_SET ${!isOps ? '(active)' : '(isolated)'}</b>`;
      labelEls[3].innerHTML = `Transaction LOV <b>${ev.activeBuName} (${ev.visibleRecords.length} items)</b>`;
    }

    const fb = root.querySelector<HTMLElement>('#rds-fb-verdict');
    if (fb) fb.textContent = ev.headline;
  };

  updateUI();

  stage.setLabels(
    labelEls.map((el, i) => ({
      element: el,
      getWorldPoint: () => {
        if (i === 0) return new T.Vector3(0, 2.3, -1.25);
        if (i === 1) return new T.Vector3(-3.35, 1.8, -1.1);
        if (i === 2) return new T.Vector3(3.35, 1.8, -1.1);
        return new T.Vector3(deskGroup.position.x, 1.55, 1.55);
      }
    }))
  );

  stage.onFrame(snap => {
    const rate = snap ? 1 : 0.14;
    animDeskX += (targetDeskX - animDeskX) * rate;
    animTokenX += (targetTokenX - animTokenX) * rate;

    deskGroup.position.x = animDeskX;
    plantToken.position.x = animTokenX;

    const isOps = state.activeBu === 'ops-bu';
    positionRodBetween(
      commonPipe,
      new T.Vector3(0, 0.72, -0.05),
      new T.Vector3(animDeskX * 0.75, 0.65, 0.95)
    );
    positionRodBetween(
      customPipe,
      new T.Vector3(isOps ? -3.35 : 3.35, 0.72, -0.15),
      new T.Vector3(animDeskX, 0.65, 0.95)
    );

    return (
      Math.abs(animDeskX - targetDeskX) > 0.002 || Math.abs(animTokenX - targetTokenX) > 0.002
    );
  });

  const sync = () => {
    state.activeBu = buSelect.value as RefBuContext;
    state.objectKind = objSelect.value as RefObjectKind;
    state.plantTermPlacement = placementSelect.value as CustomTermPlacement;
    updateUI();
    stage.requestDraw();
  };

  const presetHandlers: Array<[HTMLButtonElement, () => void]> = presetBtns.map(btn => {
    const fn = () => {
      const k = btn.dataset.rdsPreset ?? '';
      if (k === 'ops-isolated') {
        buSelect.value = 'ops-bu';
        objSelect.value = 'payment-terms';
        placementSelect.value = 'ops-set';
      } else if (k === 'corp-isolated') {
        buSelect.value = 'corp-bu';
        objSelect.value = 'payment-terms';
        placementSelect.value = 'ops-set';
      } else if (k === 'promote-common') {
        buSelect.value = 'corp-bu';
        objSelect.value = 'payment-terms';
        placementSelect.value = 'common-set';
      }
      sync();
    };
    btn.addEventListener('click', fn);
    return [btn, fn];
  });

  const reset = () => {
    buSelect.value = DEFAULT_REF_SET_STATE.activeBu;
    objSelect.value = DEFAULT_REF_SET_STATE.objectKind;
    placementSelect.value = DEFAULT_REF_SET_STATE.plantTermPlacement;
    sync();
    stage.resetAngle();
  };

  buSelect.addEventListener('change', sync);
  objSelect.addEventListener('change', sync);
  placementSelect.addEventListener('change', sync);
  resetBtn.addEventListener('click', reset);

  stage.renderNow();

  return {
    sceneId: 'reference-sets',
    reset,
    setState(patch) {
      if (typeof patch.activeBu === 'string') buSelect.value = patch.activeBu;
      if (typeof patch.plantTermPlacement === 'string') {
        placementSelect.value = patch.plantTermPlacement;
      }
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
      buSelect.removeEventListener('change', sync);
      objSelect.removeEventListener('change', sync);
      placementSelect.removeEventListener('change', sync);
      resetBtn.removeEventListener('click', reset);
      for (const [b, fn] of presetHandlers) b.removeEventListener('click', fn);
      for (const pl of plates) pl.dispose();
      stage.dispose();
    }
  };
}
