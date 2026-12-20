import * as T from 'three';
import type { SceneHandle, SceneMountOptions } from '../types/scene';
import {
  addBox,
  addCylinder,
  addMiniatureTree,
  addPlatform,
  addWindows,
  positionRodBetween
} from './runtime/primitives';
import { SceneStage } from './runtime/stage';

export function mountScene(options: SceneMountOptions): SceneHandle {
  const root = options.root;
  const holder = root.querySelector<HTMLElement>('#model')!;
  const labelsContainer = root.querySelector<HTMLElement>('#scene-labels');
  const fallbackEl = root.querySelector<HTMLElement>('#fallback');
  const instructionEl = root.querySelector<HTMLElement>('#scene-instruction');
  const slider = root.querySelector<HTMLInputElement>('#explode')!;
  const output = root.querySelector<HTMLOutputElement>('#explode-value')!;
  const resetBtn = root.querySelector<HTMLButtonElement>('#reset-view')!;

  let explosion = Number(slider.value) / 100;
  let target = explosion;

  const syncSliderUI = () => {
    output.textContent = `${slider.value}%`;
    if (fallbackEl) {
      fallbackEl.style.setProperty('--gap', `${4 + Number(slider.value) * 0.17}px`);
    }
  };
  syncSliderUI();

  const stage = new SceneStage({
    sceneId: 'enterprise-model',
    holder,
    labelsContainer,
    fallbackEl,
    instructionEl,
    forceFallback: options.forceFallback,
    defaultAngle: -0.53,
    cameraPosition: [9, 8.9, 13],
    lookAt: [0, 2.2, 0],
    desktopFrustum: 6.0,
    mobileFrustum: 8.4,
    onKeyboardStep: delta => {
      const next = Math.max(0, Math.min(100, Number(slider.value) + delta * 10));
      slider.value = String(next);
      slider.dispatchEvent(new Event('input'));
    },
    onReset: () => {
      slider.value = '65';
      slider.dispatchEvent(new Event('input'));
    }
  });

  const p = stage.palette;
  const top = new T.Group();
  const mid = new T.Group();
  const bottom = new T.Group();
  stage.world.add(top, mid, bottom);

  // Top layer: Legal entity miniature headquarters (preserved from approved dist/scene.js)
  addPlatform(top, 7.0, 4.5, p.legal, p);
  addBox(top, 2.85, 0.15, 2.15, 0, 0.22, 0, p.legalPale);
  addBox(top, 2.45, 1.55, 1.65, 0, 1.03, 0, p.legalPale);
  addWindows(top, 0, 1.03, 0, 2.4, 1.55, 1.65, 3, 5, p.glass);
  // Back (-z) and left/right (-x/+x) facades so full 360-degree orbit shows detailed architecture on every side
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 5; j++) {
      const xx = -1.2 + ((j + 0.5) * 2.4) / 5;
      const yy = 1.03 - 1.55 / 2 + ((i + 0.55) * 1.55) / 3;
      addBox(top, 0.25, 0.28, 0.025, xx, yy, -1.65 / 2 - 0.012, p.glass, false);
    }
    for (let j = 0; j < 3; j++) {
      addBox(top, 0.026, 0.22, 0.29, 1.24, 0.57 + i * 0.45, -0.55 + j * 0.54, p.glass, false);
      addBox(top, 0.026, 0.22, 0.29, -1.24, 0.57 + i * 0.45, -0.55 + j * 0.54, p.glass, false);
    }
  }
  addBox(top, 2.61, 0.1, 1.81, 0, 1.85, 0, p.legal);
  addBox(top, 1.02, 0.28, 0.72, 0.42, 2.04, -0.22, p.ivory);
  addBox(top, 0.58, 0.51, 0.045, 0, 0.48, 0.86, p.dark);
  addBox(top, 0.9, 0.09, 0.55, 0, 0.25, 1.11, p.neutral);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      addMiniatureTree(top, side * (1.95 + j * 0.43), 0.17, 1.2, p);
    }
  }

  // Middle layer: Two business unit offices
  const buildOffice = (x: number) => {
    const g = new T.Group();
    g.position.x = x;
    mid.add(g);
    addPlatform(g, 3.28, 3.85, p.bu, p);
    addBox(g, 2.98, 0.06, 3.52, 0, 0.2, 0, p.buPale);
    addBox(g, 2.9, 0.76, 0.07, 0, 0.61, -1.53, p.frame);
    addBox(g, 0.07, 0.6, 2.95, -1.43, 0.53, 0, p.frame);

    for (let i = 0; i < 3; i++) {
      const xx = -0.9 + i * 0.9;
      addBox(g, 0.7, 0.07, 0.58, xx, 0.64, -0.68, p.ivory);
      for (const a of [-1, 1]) {
        addBox(g, 0.045, 0.42, 0.045, xx + a * 0.27, 0.39, -0.68, p.dark);
      }
      addBox(g, 0.32, 0.24, 0.04, xx, 0.82, -0.83, p.dark);
      addBox(g, 0.26, 0.18, 0.05, xx, 0.82, -0.805, p.glass);
      addBox(g, 0.27, 0.06, 0.28, xx, 0.44, -0.04, p.bu);
      addCylinder(g, 0.12, 0.13, 0.25, xx, 0.31, -0.04, p.frame, 18);
    }

    addBox(g, 1.6, 0.055, 0.75, 0.2, 0.66, 0.82, p.ivory);
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) {
        addCylinder(g, 0.12, 0.14, 0.29, 0.2 + a * 0.52, 0.38, 0.82 + b * 0.55, p.frame, 18);
      }
    }
    for (let j = 0; j < 2; j++) {
      addBox(g, 0.25, 0.035, 0.32, -0.1 + j * 0.5, 0.7, 0.82, p.paper);
    }
  };

  buildOffice(-1.8);
  buildOffice(1.8);

  // Bottom layer: Primary ledger binders
  addPlatform(bottom, 7.0, 4.5, p.ledger, p);
  for (let i = 0; i < 4; i++) {
    const z = -1.4 + i * 0.92;
    addBox(bottom, 4.7, 0.21, 0.73, 0, 0.34, z, p.ledgerPale);
    addBox(bottom, 4.78, 0.05, 0.8, 0, 0.47, z, p.ledger);
    addBox(bottom, 4.55, 0.08, 0.68, 0, 0.23, z, p.ivory);
    for (let j = 0; j < 6; j++) {
      addBox(bottom, 0.36, 0.018, 0.05, -1.82 + j * 0.72, 0.508, z + 0.08, p.ivory);
    }
    addBox(bottom, 0.08, 0.16, 0.49, -2.36, 0.35, z, p.gold);
  }

  // Structural corner pins connecting layers
  const connections: T.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    connections.push(addCylinder(stage.world, 0.024, 0.024, 1, 0, 0, 0, p.gold, 16));
  }

  const labelEls = labelsContainer
    ? Array.from(labelsContainer.querySelectorAll<HTMLElement>('.label'))
    : [];
  const anchors = [
    new T.Vector3(0, 2.36, 0),
    new T.Vector3(-1.8, 1.02, 0),
    new T.Vector3(1.8, 1.02, 0),
    new T.Vector3(0, 0.66, 0)
  ];

  stage.setLabels(
    labelEls.map((el, i) => ({
      element: el,
      getWorldPoint: () => {
        const pt = anchors[i].clone();
        pt.y += i === 0 ? top.position.y : i === 3 ? bottom.position.y : mid.position.y;
        return pt;
      }
    }))
  );

  stage.onFrame(snap => {
    explosion += (target - explosion) * (snap ? 1 : 0.115);
    const gap = 1.55 + explosion * 1.42;
    bottom.position.y = 0;
    mid.position.y = gap;
    top.position.y = 2 * gap;

    positionRodBetween(
      connections[0],
      new T.Vector3(-3.2, mid.position.y + 0.2, -1.65),
      new T.Vector3(-3.2, top.position.y - 0.08, -1.65)
    );
    positionRodBetween(
      connections[1],
      new T.Vector3(3.2, mid.position.y + 0.2, -1.65),
      new T.Vector3(3.2, top.position.y - 0.08, -1.65)
    );
    positionRodBetween(
      connections[2],
      new T.Vector3(-3.2, 0.12, 1.6),
      new T.Vector3(-3.2, mid.position.y - 0.08, 1.6)
    );
    positionRodBetween(
      connections[3],
      new T.Vector3(3.2, 0.12, 1.6),
      new T.Vector3(3.2, mid.position.y - 0.08, 1.6)
    );

    return Math.abs(explosion - target) > 0.001;
  });

  const onSliderInput = () => {
    target = Number(slider.value) / 100;
    syncSliderUI();
    stage.requestDraw();
  };

  const reset = () => {
    slider.value = '65';
    target = 0.65;
    syncSliderUI();
    stage.resetAngle();
    stage.requestDraw();
  };

  slider.addEventListener('input', onSliderInput);
  resetBtn.addEventListener('click', reset);
  window.resetModel = () => stage.resetAngle();
  stage.renderNow();

  return {
    sceneId: 'enterprise-model',
    reset,
    setState(patch) {
      if (typeof patch.explode === 'number') {
        slider.value = String(Math.max(0, Math.min(100, patch.explode)));
        target = Number(slider.value) / 100;
        explosion = target;
        syncSliderUI();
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
      slider.removeEventListener('input', onSliderInput);
      resetBtn.removeEventListener('click', reset);
      if (window.resetModel) window.resetModel = undefined;
      stage.dispose();
    }
  };
}
