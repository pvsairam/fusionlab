import * as T from 'three';
import {
  DEFAULT_COA_STATE,
  evaluateCoaCombination,
  type CoaEvaluation,
  type CoaState
} from '../logic/coaRules';
import type { SceneHandle, SceneMountOptions } from '../types/scene';
import {
  addArchBridge,
  addBox,
  addCylinder,
  addEngravedPlate,
  addGableRoof,
  addPlatform,
  addSphere,
  addTorus,
  addWedgeRoof,
  type EngravedPlate
} from './runtime/primitives';
import { SceneStage } from './runtime/stage';

export function mountScene(options: SceneMountOptions): SceneHandle {
  const root = options.root;
  const holder = root.querySelector<HTMLElement>('#coa-model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#coa-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#coa-fallback');
  const instructionEl = root.querySelector<HTMLElement>('#coa-instruction');

  const companySelect = root.querySelector<HTMLSelectElement>('#coa-company')!;
  const costCenterSelect = root.querySelector<HTMLSelectElement>('#coa-cc')!;
  const accountSelect = root.querySelector<HTMLSelectElement>('#coa-account')!;
  const dynamicToggle = root.querySelector<HTMLInputElement>('#coa-dynamic')!;
  const assemblySlider = root.querySelector<HTMLInputElement>('#coa-assembly')!;
  const assemblyOut = root.querySelector<HTMLOutputElement>('#coa-assembly-value')!;
  const resetBtn = root.querySelector<HTMLButtonElement>('#coa-reset')!;
  const statusBox = root.querySelector<HTMLElement>('#coa-status-box')!;
  const codeDisplay = root.querySelector<HTMLElement>('#coa-code-display')!;
  const presetBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-coa-preset]'));

  const state: CoaState = {
    company: companySelect.value || DEFAULT_COA_STATE.company,
    costCenter: costCenterSelect.value || DEFAULT_COA_STATE.costCenter,
    account: accountSelect.value || DEFAULT_COA_STATE.account,
    dynamicInsertion: dynamicToggle.checked,
    assembly: Number(assemblySlider.value)
  };
  let currentAssembly = state.assembly / 100;
  let targetAssembly = currentAssembly;
  let gateAngle = 1.05;
  let targetGateAngle = 1.05;

  const stage = new SceneStage({
    sceneId: 'chart-accounts',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: 0.34,
    cameraPosition: [4.2, 8.8, 13.8],
    lookAt: [0.15, 0.95, 0],
    desktopFrustum: 5.2,
    mobileFrustum: 7.6,
    onKeyboardStep: delta => {
      const next = Math.max(0, Math.min(100, Number(assemblySlider.value) + delta * 15));
      assemblySlider.value = String(next);
      assemblySlider.dispatchEvent(new Event('input'));
    },
    onReset: () => reset()
  });

  const p = stage.palette;
  const plates: EngravedPlate[] = [];

  // Spacious drafting table plinth
  addPlatform(stage.world, 10.2, 4.6, p.neutral, p);

  // Precision milled rail track with cylindrical brass rails and end stops
  addBox(stage.world, 9.0, 0.12, 2.35, -0.1, 0.24, 0, p.ivory);
  for (const z of [-0.78, 0.78]) {
    const rail = addCylinder(stage.world, 0.05, 0.05, 8.4, -0.35, 0.35, z, p.gold, 18);
    rail.rotation.z = Math.PI / 2;
    addSphere(stage.world, 0.085, -4.55, 0.35, z, p.gold);
    addSphere(stage.world, 0.085, 3.85, 0.35, z, p.gold);
  }

  // Right-side Ledger Folio Dock
  const dockPlate = addBox(stage.world, 1.7, 0.12, 2.5, 3.65, 0.26, 0, p.passPale);
  addBox(stage.world, 1.5, 0.05, 2.2, 3.65, 0.34, 0, p.ivory);
  for (let i = 0; i < 3; i++) {
    addBox(
      stage.world,
      0.95,
      0.09,
      1.55,
      3.78,
      0.43 + i * 0.11,
      0,
      i === 2 ? p.ledger : p.ledgerPale
    );
  }
  addCylinder(stage.world, 0.06, 0.06, 1.5, 3.28, 0.56, 0, p.gold, 16).rotation.x = Math.PI / 2;

  // Carriage 1: Company (Classical Legal Portico + Suspended Brass Balance Scale)
  const companyGroup = new T.Group();
  stage.world.add(companyGroup);
  addBox(companyGroup, 1.62, 0.2, 1.9, 0, 0.44, 0, p.legal);
  addBox(companyGroup, 1.46, 0.72, 1.66, 0, 0.9, 0, p.legalPale);
  // Classical corner columns
  for (const cx of [-0.62, 0.62]) {
    for (const cz of [-0.72, 0.72]) {
      addCylinder(companyGroup, 0.075, 0.09, 0.76, cx, 0.92, cz, p.ivory, 16);
    }
  }
  addGableRoof(companyGroup, 1.58, 0.36, 1.76, 0, 1.28, 0, p.legal);
  // Brass balancing scale rising above the portico
  addCylinder(companyGroup, 0.04, 0.055, 0.54, 0, 1.82, 0, p.gold, 16);
  addCylinder(companyGroup, 0.032, 0.032, 1.0, 0, 2.08, 0, p.gold, 14).rotation.z = Math.PI / 2;
  addCylinder(companyGroup, 0.22, 0.14, 0.06, -0.45, 1.9, 0, p.ivory, 20);
  addCylinder(companyGroup, 0.22, 0.14, 0.06, 0.45, 1.9, 0, p.ivory, 20);
  const compPlate = addEngravedPlate(
    companyGroup,
    1.08,
    0.54,
    0,
    0.88,
    0.85,
    'COMPANY',
    state.company,
    '#b8764f'
  );
  plates.push(compPlate);

  // Carriage 2: Cost Center (Architectural roof changes per value: Factory / IT / Compass)
  const ccGroup = new T.Group();
  stage.world.add(ccGroup);
  addBox(ccGroup, 1.62, 0.2, 1.9, 0, 0.44, 0, p.bu);
  addBox(ccGroup, 1.46, 0.68, 1.66, 0, 0.88, 0, p.buPale);
  addBox(ccGroup, 1.56, 0.09, 1.76, 0, 1.25, 0, p.bu);

  // Sawtooth factory + flue motif (210 Manufacturing)
  const ccFactoryMotif = new T.Group();
  for (let i = 0; i < 3; i++) {
    addWedgeRoof(ccFactoryMotif, 0.44, 0.4, 1.28, -0.44 + i * 0.44, 1.3, 0, p.frame);
  }
  addCylinder(ccFactoryMotif, 0.1, 0.14, 0.62, 0.52, 1.6, -0.45, p.dark, 18);
  ccGroup.add(ccFactoryMotif);

  // Arched IT server hall + dome (320 Corporate IT)
  const ccItMotif = new T.Group();
  for (let i = 0; i < 2; i++) {
    addArchBridge(ccItMotif, 0.92, 0.34, 0.12, -0.3 + i * 0.6, 1.28, 0, p.dark);
  }
  addSphere(ccItMotif, 0.24, 0, 1.54, 0, p.glass);
  ccGroup.add(ccItMotif);

  // Unassigned neutral compass medallion (000)
  const ccBlankMotif = new T.Group();
  const ring = addTorus(ccBlankMotif, 0.44, 0.065, 0, 1.38, 0, p.gold);
  ring.rotation.x = Math.PI / 2;
  addCylinder(ccBlankMotif, 0.12, 0.12, 0.14, 0, 1.38, 0, p.neutral, 20);
  ccGroup.add(ccBlankMotif);

  const ccPlate = addEngravedPlate(
    ccGroup,
    1.08,
    0.54,
    0,
    0.88,
    0.85,
    'COST CTR',
    state.costCenter,
    '#5b9685'
  );
  plates.push(ccPlate);

  // Carriage 3: Natural Account (Open Sculpted Ledger Cradle + Engraved Account Code)
  const acctGroup = new T.Group();
  stage.world.add(acctGroup);
  addBox(acctGroup, 1.62, 0.2, 1.9, 0, 0.44, 0, p.ledger);
  addBox(acctGroup, 1.46, 0.7, 1.66, 0, 0.89, 0, p.ledgerPale);
  addBox(acctGroup, 1.56, 0.09, 1.76, 0, 1.28, 0, p.ledger);

  // Balance sheet motif: twin balanced marble/ledger pillars + gold lintel
  const bsMotif = new T.Group();
  addCylinder(bsMotif, 0.16, 0.18, 0.52, -0.34, 1.58, 0, p.ledger, 20);
  addCylinder(bsMotif, 0.16, 0.18, 0.52, 0.34, 1.58, 0, p.ivory, 20);
  addBox(bsMotif, 1.05, 0.09, 0.46, 0, 1.88, 0, p.gold);
  acctGroup.add(bsMotif);

  // Income statement motif: curved open ledger folio + stepped bar chart silhouette
  const plMotif = new T.Group();
  addCylinder(plMotif, 0.06, 0.06, 1.2, 0, 1.36, 0, p.gold, 16).rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) {
    addCylinder(
      plMotif,
      0.16,
      0.16,
      0.24 + i * 0.18,
      -0.38 + i * 0.38,
      1.42 + i * 0.09,
      -0.25,
      i === 2 ? p.ledger : p.glass,
      18
    );
  }
  acctGroup.add(plMotif);

  const acctPlate = addEngravedPlate(
    acctGroup,
    1.08,
    0.54,
    0,
    0.88,
    0.85,
    'ACCOUNT',
    state.account,
    '#517ca4'
  );
  plates.push(acctPlate);

  // Brass delimiter discs ('.') rising between segments as they dock
  const delim1 = addCylinder(stage.world, 0.12, 0.12, 0.24, 0, 0.4, 0, p.gold, 22);
  const delim2 = addCylinder(stage.world, 0.12, 0.12, 0.24, 0, 0.4, 0, p.gold, 22);

  // Sculpted Arched Cross-Validation Rule (CVR) Gate
  addArchBridge(stage.world, 2.25, 1.48, 0.18, 2.52, 0.28, 0, p.frame);
  const gateBeacon = addSphere(stage.world, 0.17, 2.52, 2.9, 0, p.pass);

  const gatePivot = new T.Group();
  gatePivot.position.set(2.52, 1.25, 1.06);
  stage.world.add(gatePivot);
  const gateArm = addCylinder(gatePivot, 0.075, 0.075, 2.15, 0, 0, -1.04, p.gold, 16);
  gateArm.rotation.x = Math.PI / 2;

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];

  const updateFallbackAndUI = (ev: CoaEvaluation) => {
    assemblyOut.textContent = `${state.assembly}%`;
    codeDisplay.textContent = ev.combination;
    codeDisplay.classList.toggle('blocked', ev.statusTone === 'blocked');

    statusBox.classList.toggle('warning', ev.statusTone === 'blocked');
    statusBox.innerHTML = `<strong>${ev.statusHeadline}</strong><p>${ev.statusDetail}</p>`;

    // Update engraved 3D plaques directly on the geometry
    compPlate.updateText('COMPANY', ev.companyOption.code, '#b8764f');
    ccPlate.updateText('COST CTR', ev.costCenterOption.code, '#5b9685');
    acctPlate.updateText('ACCOUNT', ev.accountOption.code, '#517ca4');

    // Shorter, cleaner floating labels
    if (labelEls.length >= 4) {
      labelEls[0].innerHTML = `Balancing <b>${ev.companyOption.code} · ${ev.companyOption.name}</b>`;
      labelEls[1].innerHTML = `Cost center <b>${ev.costCenterOption.code} · ${ev.costCenterOption.name}</b>`;
      labelEls[2].innerHTML = `Natural acct <b>${ev.accountOption.code} · ${ev.accountOption.name}</b>`;
      labelEls[3].innerHTML = `CVR gate <b>${ev.canCreateOrUse ? 'Valid · ' + ev.combination : 'Blocked'}</b>`;
      labelEls[3].classList.toggle('label-hold', !ev.canCreateOrUse);
    }

    const fbSegs = root.querySelectorAll<HTMLElement>('[data-coa-fb]');
    if (fbSegs.length >= 4) {
      fbSegs[0].textContent = `${ev.companyOption.code} · ${ev.companyOption.name}`;
      fbSegs[1].textContent = `${ev.costCenterOption.code} · ${ev.costCenterOption.name}`;
      fbSegs[2].textContent = `${ev.accountOption.code} · ${ev.accountOption.name}`;
      fbSegs[3].textContent = ev.canCreateOrUse
        ? `${ev.combination} (${ev.statement})`
        : `Blocked: ${ev.cvrRuleName ?? 'Dynamic Insertion off'}`;
      fbSegs[3].classList.toggle('blocked', !ev.canCreateOrUse);
    }

    ccBlankMotif.visible = state.costCenter === '000';
    ccFactoryMotif.visible = state.costCenter === '210';
    ccItMotif.visible = state.costCenter === '320';

    const isBS = ev.statement === 'Balance Sheet';
    bsMotif.visible = isBS;
    plMotif.visible = !isBS;

    gateBeacon.material = ev.canCreateOrUse ? p.pass : p.hold;
    gateArm.material = ev.canCreateOrUse ? p.gold : p.hold;
    dockPlate.material = ev.canCreateOrUse ? p.passPale : p.holdPale;
    targetGateAngle = ev.canCreateOrUse ? 1.05 : 0;

    options.onStatusChange?.(ev.statusHeadline);
  };

  let evaluation = evaluateCoaCombination(state);
  updateFallbackAndUI(evaluation);

  stage.setLabels(
    labelEls.map((el, i) => ({
      element: el,
      getWorldPoint: () => {
        if (i === 0) return new T.Vector3(companyGroup.position.x, 2.25, 0);
        if (i === 1) return new T.Vector3(ccGroup.position.x, 2.0, 0);
        if (i === 2) return new T.Vector3(acctGroup.position.x, 2.05, 0);
        return new T.Vector3(2.85, 2.95, 0);
      }
    }))
  );

  stage.onFrame(snap => {
    const rate = snap ? 1 : 0.14;
    currentAssembly += (targetAssembly - currentAssembly) * rate;
    gateAngle += (targetGateAngle - gateAngle) * rate;

    const effective = evaluation.canCreateOrUse
      ? currentAssembly
      : Math.min(currentAssembly, 0.56);

    const spread = 1 - effective;
    const baseShift = effective * 0.8;
    const x1 = -2.95 - spread * 0.85 + baseShift;
    const x2 = -0.92 - spread * 0.12 + baseShift;
    const x3 = 1.1 + spread * 0.5 + baseShift - spread * 0.35;

    companyGroup.position.x = x1;
    ccGroup.position.x = x2;
    acctGroup.position.x = x3;

    const pinY = 0.36 + effective * 0.58;
    delim1.position.set((x1 + x2) / 2, pinY, 0.88);
    delim2.position.set((x2 + x3) / 2, pinY, 0.88);

    gatePivot.rotation.x = gateAngle;

    return (
      Math.abs(currentAssembly - targetAssembly) > 0.001 ||
      Math.abs(gateAngle - targetGateAngle) > 0.001
    );
  });

  const syncFromControls = () => {
    state.company = companySelect.value;
    state.costCenter = costCenterSelect.value;
    state.account = accountSelect.value;
    state.dynamicInsertion = dynamicToggle.checked;
    state.assembly = Number(assemblySlider.value);
    targetAssembly = state.assembly / 100;
    evaluation = evaluateCoaCombination(state);
    updateFallbackAndUI(evaluation);
    stage.requestDraw();
  };

  const applyPreset = (key: string) => {
    if (key === 'valid-expense') {
      companySelect.value = '01';
      costCenterSelect.value = '210';
      accountSelect.value = '6100';
      dynamicToggle.checked = true;
      assemblySlider.value = '85';
    } else if (key === 'cvr-expense-000') {
      companySelect.value = '01';
      costCenterSelect.value = '000';
      accountSelect.value = '6100';
      dynamicToggle.checked = true;
      assemblySlider.value = '85';
    } else if (key === 'cvr-cash-210') {
      companySelect.value = '01';
      costCenterSelect.value = '210';
      accountSelect.value = '1110';
      dynamicToggle.checked = true;
      assemblySlider.value = '85';
    } else if (key === 'dynamic-off') {
      companySelect.value = '02';
      costCenterSelect.value = '320';
      accountSelect.value = '6100';
      dynamicToggle.checked = false;
      assemblySlider.value = '85';
    }
    syncFromControls();
  };

  const presetHandlers: Array<[HTMLButtonElement, () => void]> = presetBtns.map(btn => {
    const fn = () => applyPreset(btn.dataset.coaPreset ?? '');
    btn.addEventListener('click', fn);
    return [btn, fn];
  });

  const reset = () => {
    companySelect.value = DEFAULT_COA_STATE.company;
    costCenterSelect.value = DEFAULT_COA_STATE.costCenter;
    accountSelect.value = DEFAULT_COA_STATE.account;
    dynamicToggle.checked = DEFAULT_COA_STATE.dynamicInsertion;
    assemblySlider.value = String(DEFAULT_COA_STATE.assembly);
    syncFromControls();
    stage.resetAngle();
  };

  companySelect.addEventListener('change', syncFromControls);
  costCenterSelect.addEventListener('change', syncFromControls);
  accountSelect.addEventListener('change', syncFromControls);
  dynamicToggle.addEventListener('change', syncFromControls);
  assemblySlider.addEventListener('input', syncFromControls);
  resetBtn.addEventListener('click', reset);

  stage.renderNow();

  return {
    sceneId: 'chart-accounts',
    reset,
    setState(patch) {
      if (typeof patch.company === 'string') companySelect.value = patch.company;
      if (typeof patch.costCenter === 'string') costCenterSelect.value = patch.costCenter;
      if (typeof patch.account === 'string') accountSelect.value = patch.account;
      if (typeof patch.dynamicInsertion === 'boolean') {
        dynamicToggle.checked = patch.dynamicInsertion;
      }
      if (typeof patch.assembly === 'number') {
        assemblySlider.value = String(patch.assembly);
      }
      syncFromControls();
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
      companySelect.removeEventListener('change', syncFromControls);
      costCenterSelect.removeEventListener('change', syncFromControls);
      accountSelect.removeEventListener('change', syncFromControls);
      dynamicToggle.removeEventListener('change', syncFromControls);
      assemblySlider.removeEventListener('input', syncFromControls);
      resetBtn.removeEventListener('click', reset);
      for (const [btn, fn] of presetHandlers) btn.removeEventListener('click', fn);
      for (const pl of plates) pl.dispose();
      stage.dispose();
    }
  };
}
