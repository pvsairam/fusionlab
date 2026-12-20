import * as T from 'three';
import {
  DEFAULT_RECON_STATE,
  evaluateBankRecon,
  type ReconMatchType,
  type ReconState
} from '../logic/batch2Rules';
import type { SceneHandle, SceneMountOptions } from '../types/scene';
import {
  addArchBridge,
  addBox,
  addCylinder,
  addEngravedPlate,
  addPlatform,
  addSphere,
  positionRodBetween,
  type EngravedPlate
} from './runtime/primitives';
import { SceneStage } from './runtime/stage';

export function mountScene(options: SceneMountOptions): SceneHandle {
  const root = options.root;
  const holder = root.querySelector<HTMLElement>('#rec-model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#rec-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#rec-fallback');
  const instructionEl = root.querySelector<HTMLElement>('#rec-instruction');
  const resetBtn = root.querySelector<HTMLButtonElement>('#rec-reset')!;
  const statusBox = root.querySelector<HTMLElement>('#rec-status-box')!;
  const matchBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-rec-type]'));

  const activeBtn = matchBtns.find(b => b.getAttribute('aria-pressed') === 'true');
  const state: ReconState = {
    matchType: (activeBtn?.dataset.recType as ReconMatchType) || DEFAULT_RECON_STATE.matchType
  };

  const stage = new SceneStage({
    sceneId: 'reconciliation',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: 0.34,
    cameraPosition: [4.5, 8.8, 14.2],
    lookAt: [0, 1.35, 0],
    desktopFrustum: 5.6,
    mobileFrustum: 8.1,
    onReset: () => reset()
  });

  const p = stage.palette;
  const plates: EngravedPlate[] = [];

  addPlatform(stage.world, 10.2, 5.0, p.neutral, p);

  // LEFT: External Bank Statement Columns (3 slots)
  addBox(stage.world, 2.5, 0.2, 3.8, -3.2, 0.28, 0, p.ledger);
  const bankNodes: T.Mesh[] = [];
  const rowZ = [-1.1, 0, 1.1];
  for (let i = 0; i < 3; i++) {
    bankNodes.push(addCylinder(stage.world, 0.44, 0.46, 0.72, -3.2, 0.74, rowZ[i], p.ledgerPale, 22));
  }
  plates.push(addEngravedPlate(stage.world, 1.5, 0.44, -3.2, 0.42, 2.02, 'EXTERNAL', 'BANK STMT', '#517ca4'));

  // CENTER: Autoreconciliation Matching Bridge & Status Orb
  addArchBridge(stage.world, 2.5, 1.35, 0.16, 0, 0.28, 0, p.frame);
  const matchOrb = addSphere(stage.world, 0.22, 0, 2.8, 0, p.pass);

  // RIGHT: Internal Fusion System Transactions (AP/AR - 3 slots)
  addBox(stage.world, 2.5, 0.2, 3.8, 3.2, 0.28, 0, p.bu);
  const sysNodes: T.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    sysNodes.push(addCylinder(stage.world, 0.44, 0.46, 0.72, 3.2, 0.74, rowZ[i], p.buPale, 22));
  }
  plates.push(addEngravedPlate(stage.world, 1.5, 0.44, 3.2, 0.42, 2.02, 'INTERNAL', 'AP / AR', '#5b9685'));

  // Matching brass connector rods (Bank -> Center Hub -> System)
  const leftRods = rowZ.map(() => addCylinder(stage.world, 0.04, 0.04, 1, 0, 0, 0, p.gold, 14));
  const rightRods = rowZ.map(() => addCylinder(stage.world, 0.04, 0.04, 1, 0, 0, 0, p.gold, 14));

  // Exception tray in front-center for unmatched bank fees
  const excTray = new T.Group();
  excTray.position.set(0, 0.24, 1.65);
  stage.world.add(excTray);
  addBox(excTray, 1.75, 0.18, 1.05, 0, 0.1, 0, p.hold);
  addCylinder(excTray, 0.34, 0.34, 0.38, 0, 0.38, 0, p.holdPale, 20);

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];

  const updateUI = () => {
    const ev = evaluateBankRecon(state);
    for (const btn of matchBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.recType === state.matchType));
    }
    statusBox.classList.toggle('warning', !ev.reconciled);
    statusBox.innerHTML = `<strong>${ev.headline}</strong><p>${ev.explanation}</p>`;

    matchOrb.material = ev.reconciled ? p.pass : p.hold;
    excTray.visible = !ev.reconciled;

    const activeBank =
      state.matchType === 'many-to-one' ? [true, true, true] : [false, true, false];
    const activeSys =
      state.matchType === 'one-to-many'
        ? [true, true, true]
        : state.matchType === 'unmatched-fee'
          ? [false, false, false]
          : [false, true, false];

    for (let i = 0; i < 3; i++) {
      bankNodes[i].visible = activeBank[i];
      bankNodes[i].material = ev.reconciled ? p.ledgerPale : p.holdPale;
      sysNodes[i].visible = activeSys[i];

      if (activeBank[i]) {
        positionRodBetween(
          leftRods[i],
          new T.Vector3(-2.7, 0.85, rowZ[i]),
          ev.reconciled ? new T.Vector3(0, 1.25, 0) : new T.Vector3(0, 0.55, 1.65)
        );
        leftRods[i].material = ev.reconciled ? p.gold : p.hold;
      } else {
        leftRods[i].visible = false;
      }

      if (activeSys[i]) {
        positionRodBetween(
          rightRods[i],
          new T.Vector3(0, 1.25, 0),
          new T.Vector3(2.7, 0.85, rowZ[i])
        );
      } else {
        rightRods[i].visible = false;
      }
    }

    if (labelEls.length >= 4) {
      labelEls[0].innerHTML = `Bank statement <b>${ev.bankLines} ${ev.bankLines === 1 ? 'line' : 'lines'}</b>`;
      labelEls[1].innerHTML = `Matching rule <b>${state.matchType}</b>`;
      labelEls[1].classList.toggle('label-hold', !ev.reconciled);
      labelEls[2].innerHTML = `Fusion AP / AR <b>${ev.systemTxns} ${ev.systemTxns === 1 ? 'txn' : 'txns'}</b>`;
      labelEls[3].innerHTML = ev.reconciled
        ? `Cash status <b>Reconciled</b>`
        : `Exception tray <b>Unmatched bank fee</b>`;
      labelEls[3].classList.toggle('label-hold', !ev.reconciled);
    }

    const fb = root.querySelector<HTMLElement>('#rec-fb-verdict');
    if (fb) {
      fb.textContent = ev.headline;
      fb.classList.toggle('warning', !ev.reconciled);
    }
  };

  updateUI();

  stage.setLabels(
    labelEls.map((el, i) => ({
      element: el,
      getWorldPoint: () => {
        if (i === 0) return new T.Vector3(-3.2, 1.4, 0);
        if (i === 1) return new T.Vector3(0, 2.95, 0);
        if (i === 2) return new T.Vector3(3.2, 1.4, 0);
        return new T.Vector3(0, 1.0, 1.65);
      }
    }))
  );

  const handlers: Array<[HTMLButtonElement, () => void]> = matchBtns.map(btn => {
    const fn = () => {
      state.matchType = btn.dataset.recType as ReconMatchType;
      updateUI();
      stage.requestDraw();
    };
    btn.addEventListener('click', fn);
    return [btn, fn];
  });

  const reset = () => {
    state.matchType = DEFAULT_RECON_STATE.matchType;
    updateUI();
    stage.resetAngle();
    stage.requestDraw();
  };
  resetBtn.addEventListener('click', reset);
  stage.renderNow();

  return {
    sceneId: 'reconciliation',
    reset,
    setState(patch) {
      if (typeof patch.matchType === 'string') {
        state.matchType = patch.matchType as ReconMatchType;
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
