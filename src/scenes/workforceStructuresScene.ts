import * as T from 'three';
import {
  DEFAULT_WORKFORCE_STATE,
  evaluateWorkforceStructures,
  type WorkerSampleId,
  type WorkforceMode,
  type WorkforceStructuresState
} from '../logic/batch3HcmRules';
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
  const holder = root.querySelector<HTMLElement>('#wf-model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#wf-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#wf-fallback');
  const instructionEl = root.querySelector<HTMLElement>('#wf-instruction');
  const resetBtn = root.querySelector<HTMLButtonElement>('#wf-reset')!;
  const statusBox = root.querySelector<HTMLElement>('#wf-status-box')!;

  const modeSelect = root.querySelector<HTMLSelectElement>('#wf-mode')!;
  const workerSelect = root.querySelector<HTMLSelectElement>('#wf-worker')!;
  const overrideCheck = root.querySelector<HTMLInputElement>('#wf-override')!;
  const presetBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-wf-preset]'));

  const state: WorkforceStructuresState = {
    mode: (modeSelect.value as WorkforceMode) || DEFAULT_WORKFORCE_STATE.mode,
    worker: (workerSelect.value as WorkerSampleId) || DEFAULT_WORKFORCE_STATE.worker,
    allowOverride: overrideCheck.checked
  };

  const stage = new SceneStage({
    sceneId: 'hcm-structures',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: 0.34,
    cameraPosition: [4.6, 9.0, 14.2],
    lookAt: [0, 1.4, 0],
    desktopFrustum: 5.7,
    mobileFrustum: 8.2,
    onReset: () => reset()
  });

  const p = stage.palette;
  const plates: EngravedPlate[] = [];

  addPlatform(stage.world, 10.2, 5.2, p.neutral, p);

  // FOUR WORKFORCE STRUCTURE PILLARS IN BACK ARC: Location, Department, Job, Grade
  const buildPillar = (x: number, z: number, sub: string, val: string, accent: T.Material, body: T.Material, hex: string) => {
    const g = new T.Group();
    g.position.set(x, 0.24, z);
    stage.world.add(g);
    addBox(g, 1.9, 0.2, 1.55, 0, 0.1, 0, accent);
    addCylinder(g, 0.48, 0.54, 0.85, 0, 0.62, 0, body, 22);
    addSphere(g, 0.18, 0, 1.2, 0, accent);
    const pl = addEngravedPlate(g, 1.35, 0.42, 0, 0.36, 0.8, sub, val, hex);
    plates.push(pl);
    return { g, plate: pl };
  };

  const locPillar = buildPillar(-3.6, -1.25, 'LOCATION', 'PLANT', p.frame, p.neutral, '#486b67');
  const deptPillar = buildPillar(-1.2, -1.5, 'DEPT', 'PROCURE', p.bu, p.buPale, '#5b9685');
  const jobPillar = buildPillar(1.2, -1.5, 'JOB', 'BUYER', p.ledger, p.ledgerPale, '#517ca4');
  const gradePillar = buildPillar(3.6, -1.25, 'GRADE', 'G5', p.legal, p.legalPale, '#b8764f');

  // CENTER: Position Synchronization Seat Pedestal (active in Position Sync, recedes in Job-Based!)
  const posHub = new T.Group();
  posHub.position.set(0, 0.24, 0.2);
  stage.world.add(posHub);
  addCylinder(posHub, 1.25, 1.38, 0.26, 0, 0.13, 0, p.gold, 30);
  const posCore = addCylinder(posHub, 0.92, 0.98, 0.68, 0, 0.6, 0, p.legalPale, 26);
  const syncHalo = addTorus(posHub, 1.08, 0.06, 0, 0.98, 0, p.gold);
  syncHalo.rotation.x = Math.PI / 2;
  const posPlate = addEngravedPlate(posHub, 1.45, 0.44, 0, 0.48, 1.28, 'POSITION', 'BUY-01', '#b8764f');
  plates.push(posPlate);

  // FRONT: Worker Assignment Dais
  const workerDais = new T.Group();
  workerDais.position.set(0, 0.24, 1.95);
  stage.world.add(workerDais);
  addCylinder(workerDais, 1.05, 1.15, 0.2, 0, 0.1, 0, p.bu, 28);
  addCylinder(workerDais, 0.18, 0.28, 0.56, 0, 0.48, 0, p.frame, 20);
  addSphere(workerDais, 0.2, 0, 0.94, 0, p.legalPale);
  const workerPlate = addEngravedPlate(workerDais, 1.45, 0.4, 0, 0.28, 1.12, 'WORKER', 'ANIKA', '#2e6154');
  plates.push(workerPlate);

  // Brass linkage rods
  const rods = [0, 1, 2, 3].map(() => addCylinder(stage.world, 0.04, 0.04, 1, 0, 0, 0, p.gold, 14));
  const posToWorker = addCylinder(stage.world, 0.055, 0.055, 1, 0, 0, 0, p.pass, 16);

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];

  const updateUI = () => {
    const ev = evaluateWorkforceStructures(state);
    overrideCheck.disabled = !ev.positionSynced;
    statusBox.innerHTML = `<strong>${ev.headline}</strong><p>${ev.explanation}</p>`;

    locPillar.plate.updateText('LOCATION', ev.location.includes('Plant') ? 'PLANT' : 'HQ', '#486b67');
    deptPillar.plate.updateText('DEPT', ev.department.slice(0, 8).toUpperCase(), '#5b9685');
    jobPillar.plate.updateText('JOB', ev.job.slice(0, 8).toUpperCase(), '#517ca4');
    gradePillar.plate.updateText('GRADE', ev.grade, '#b8764f');
    posPlate.updateText('POSITION', ev.position ?? 'NONE', ev.positionSynced ? '#b8764f' : '#8d9b94');
    workerPlate.updateText('WORKER', ev.workerName.split(' ')[0].toUpperCase(), '#2e6154');

    posHub.visible = ev.positionSynced;
    posCore.material = ev.positionSynced ? p.legalPale : p.neutral;
    posToWorker.visible = ev.positionSynced;

    const origins = [
      new T.Vector3(-3.6, 0.85, -1.25),
      new T.Vector3(-1.2, 0.85, -1.5),
      new T.Vector3(1.2, 0.85, -1.5),
      new T.Vector3(3.6, 0.85, -1.25)
    ];
    const target = ev.positionSynced
      ? new T.Vector3(0, 0.85, 0.2)
      : new T.Vector3(0, 0.72, 1.95);

    origins.forEach((orig, idx) => {
      positionRodBetween(rods[idx], orig, target);
      rods[idx].material = ev.positionSynced ? p.gold : p.bu;
    });
    if (ev.positionSynced) {
      positionRodBetween(posToWorker, new T.Vector3(0, 0.72, 0.9), new T.Vector3(0, 0.65, 1.65));
    }

    if (labelEls.length >= 4) {
      labelEls[0].innerHTML = `Structures <b>${ev.department} · ${ev.location}</b>`;
      labelEls[1].innerHTML = `Job &amp; grade <b>${ev.job} (${ev.grade})</b>`;
      labelEls[2].innerHTML = ev.positionSynced
        ? `Position sync <b>${ev.position} (inherits)</b>`
        : `Job-based mode <b>No position seat</b>`;
      labelEls[3].innerHTML = `Assignment <b>${ev.workerName}</b>`;
    }

    const fb = root.querySelector<HTMLElement>('#wf-fb-verdict');
    if (fb) fb.textContent = ev.headline;
  };

  updateUI();

  stage.setLabels(
    labelEls.map((el, i) => ({
      element: el,
      getWorldPoint: () => {
        if (i === 0) return new T.Vector3(-2.4, 1.6, -1.4);
        if (i === 1) return new T.Vector3(2.4, 1.6, -1.4);
        if (i === 2) return new T.Vector3(0, 1.45, 0.2);
        return new T.Vector3(0, 1.35, 1.95);
      }
    }))
  );

  const sync = () => {
    state.mode = modeSelect.value as WorkforceMode;
    state.worker = workerSelect.value as WorkerSampleId;
    state.allowOverride = overrideCheck.checked;
    updateUI();
    stage.requestDraw();
  };

  const presetHandlers: Array<[HTMLButtonElement, () => void]> = presetBtns.map(btn => {
    const fn = () => {
      const k = btn.dataset.wfPreset ?? '';
      if (k === 'pos-anika') {
        modeSelect.value = 'position-sync';
        workerSelect.value = 'anika';
        overrideCheck.checked = false;
      } else if (k === 'job-ravi') {
        modeSelect.value = 'job-based';
        workerSelect.value = 'ravi';
      } else if (k === 'pos-maya') {
        modeSelect.value = 'position-sync';
        workerSelect.value = 'maya';
        overrideCheck.checked = true;
      }
      sync();
    };
    btn.addEventListener('click', fn);
    return [btn, fn];
  });

  const reset = () => {
    modeSelect.value = DEFAULT_WORKFORCE_STATE.mode;
    workerSelect.value = DEFAULT_WORKFORCE_STATE.worker;
    overrideCheck.checked = DEFAULT_WORKFORCE_STATE.allowOverride;
    sync();
    stage.resetAngle();
  };

  modeSelect.addEventListener('change', sync);
  workerSelect.addEventListener('change', sync);
  overrideCheck.addEventListener('change', sync);
  resetBtn.addEventListener('click', reset);
  stage.renderNow();

  return {
    sceneId: 'hcm-structures',
    reset,
    setState(patch) {
      if (typeof patch.mode === 'string') modeSelect.value = patch.mode;
      if (typeof patch.worker === 'string') workerSelect.value = patch.worker;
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
      modeSelect.removeEventListener('change', sync);
      workerSelect.removeEventListener('change', sync);
      overrideCheck.removeEventListener('change', sync);
      resetBtn.removeEventListener('click', reset);
      for (const [b, fn] of presetHandlers) b.removeEventListener('click', fn);
      for (const pl of plates) pl.dispose();
      stage.dispose();
    }
  };
}
