import * as T from 'three';
import type { SceneId } from '../../types/curriculum';
import type { SceneTelemetry } from '../../types/scene';
import { createPalette, type FusionPalette } from './palette';
import { disposeObjectTree } from './primitives';

export interface ProjectedLabel {
  element: HTMLElement;
  getWorldPoint: () => T.Vector3;
  isVisible?: () => boolean;
}

export interface StageOptions {
  sceneId: SceneId;
  holder: HTMLElement;
  labelsContainer: HTMLElement | null;
  fallbackEl: HTMLElement | null;
  instructionEl: HTMLElement | null;
  forceFallback?: boolean;
  defaultAngle?: number;
  defaultElevation?: number;
  cameraPosition?: [number, number, number];
  lookAt?: [number, number, number];
  desktopFrustum?: number;
  mobileFrustum?: number;
  onKeyboardStep?: (delta: number) => void;
  onReset?: () => void;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const MIN_ELEVATION = -1.35; // -77 deg underside view
const MAX_ELEVATION = 1.42; // +81 deg top-down view
const MIN_ZOOM = 0.72;
const MAX_ZOOM = 1.65;

export function isFallbackForced(explicit?: boolean): boolean {
  if (explicit) return true;
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('fallback') === '1';
  } catch {
    return false;
  }
}

interface LabelBox {
  el: HTMLElement;
  anchorX: number;
  anchorY: number;
  x: number; // center x
  y: number; // bottom y (matches transform: translate(-50%, -100%))
  w: number;
  h: number;
}

export function resolveLabelCollisions(
  boxes: LabelBox[],
  stageWidth: number,
  stageHeight: number
): void {
  const padX = 8;
  const padTop = 8;
  const padBottom = 30;
  const gap = 8;

  for (const b of boxes) {
    b.x = Math.max(b.w / 2 + padX, Math.min(stageWidth - b.w / 2 - padX, b.x));
    b.y = Math.max(b.h + padTop, Math.min(stageHeight - padBottom, b.y));
  }

  for (let pass = 0; pass < 18; pass++) {
    let moved = false;
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];

        const overlapX = (a.w + b.w) / 2 + gap - Math.abs(a.x - b.x);
        const aCenterY = a.y - a.h / 2;
        const bCenterY = b.y - b.h / 2;
        const overlapY = (a.h + b.h) / 2 + gap - Math.abs(aCenterY - bCenterY);

        if (overlapX > 0 && overlapY > 0) {
          moved = true;
          if (overlapY <= overlapX * 1.15) {
            const dir = aCenterY <= bCenterY ? -1 : 1;
            const shift = overlapY / 2 + 0.5;
            a.y += dir * shift;
            b.y -= dir * shift;
          } else {
            const dir = a.x <= b.x ? -1 : 1;
            const shift = overlapX / 2 + 0.5;
            a.x += dir * shift;
            b.x -= dir * shift;
          }

          a.x = Math.max(a.w / 2 + padX, Math.min(stageWidth - a.w / 2 - padX, a.x));
          a.y = Math.max(a.h + padTop, Math.min(stageHeight - padBottom, a.y));
          b.x = Math.max(b.w / 2 + padX, Math.min(stageWidth - b.w / 2 - padX, b.x));
          b.y = Math.max(b.h + padTop, Math.min(stageHeight - padBottom, b.y));
        }
      }
    }
    if (!moved) break;
  }
}

export class SceneStage {
  readonly sceneId: SceneId;
  readonly holder: HTMLElement;
  readonly scene: T.Scene;
  readonly world: T.Group;
  readonly camera: T.OrthographicCamera;
  readonly palette: FusionPalette;
  readonly reducedMotion: boolean;
  readonly rendererMode: 'webgl' | 'fallback';

  private renderer: T.WebGLRenderer | null = null;
  private labels: ProjectedLabel[] = [];
  private labelsContainer: HTMLElement | null;
  private leaderSvg: SVGSVGElement | null = null;
  private fallbackEl: HTMLElement | null;
  private instructionEl: HTMLElement | null;
  private labelsEnabled = true;

  private defaultAzimuth: number;
  private azimuth: number;
  private goalAzimuth: number;
  private defaultElevation: number;
  private elevation: number;
  private goalElevation: number;
  private cameraRadius: number;
  private lookAt: T.Vector3;
  private zoom = 1;
  private goalZoom = 1;
  private desktopFrustum: number;
  private mobileFrustum: number;

  private onFrameCb: ((reduced: boolean) => boolean) | null = null;
  private onKeyboardStep?: (delta: number) => void;
  private onResetCb?: () => void;
  private drag: { x: number; y: number; az: number; el: number } | null = null;
  private rafId = 0;
  private visible = true;
  private disposed = false;
  private lastFrameMs = 0;
  private resizeObserver: ResizeObserver | null = null;
  private intersectionObserver: IntersectionObserver | null = null;
  private cleanupListeners: Array<() => void> = [];
  private toolbarEl: HTMLElement | null = null;
  private expanded = false;
  private autoSpin = false;
  private lastSpinTs = 0;

  constructor(opts: StageOptions) {
    this.sceneId = opts.sceneId;
    this.holder = opts.holder;
    this.labelsContainer = opts.labelsContainer;
    this.fallbackEl = opts.fallbackEl;
    this.instructionEl = opts.instructionEl;
    this.lookAt = new T.Vector3(...(opts.lookAt ?? [0, 2.2, 0]));

    const camPos = new T.Vector3(...(opts.cameraPosition ?? [9, 8.9, 13]));
    const offset = camPos.clone().sub(this.lookAt);
    this.cameraRadius = Math.max(8, offset.length());

    const baseCamAz = Math.atan2(offset.x, offset.z);
    const defaultWorldRot = opts.defaultAngle ?? -0.53;
    // Equivalent spherical azimuth around lookAt so default framing matches original exactly
    this.defaultAzimuth = baseCamAz - defaultWorldRot;
    this.azimuth = this.defaultAzimuth;
    this.goalAzimuth = this.defaultAzimuth;

    const derivedElev = Math.asin(Math.max(-0.98, Math.min(0.98, offset.y / this.cameraRadius)));
    this.defaultElevation = opts.defaultElevation ?? derivedElev;
    this.elevation = this.defaultElevation;
    this.goalElevation = this.defaultElevation;

    this.desktopFrustum = opts.desktopFrustum ?? 6.0;
    this.mobileFrustum = opts.mobileFrustum ?? 8.4;
    this.onKeyboardStep = opts.onKeyboardStep;
    this.onResetCb = opts.onReset;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.scene = new T.Scene();
    this.world = new T.Group();
    this.scene.add(this.world);
    this.camera = new T.OrthographicCamera(-8, 8, 6, -6, 0.1, 120);
    this.palette = createPalette();

    this.setupLighting();

    if (isFallbackForced(opts.forceFallback)) {
      this.rendererMode = 'fallback';
      this.activateFallback();
      return;
    }

    try {
      const renderer = new T.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.setClearColor(0x000000, 0);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFSoftShadowMap;
      renderer.outputColorSpace = T.SRGBColorSpace;
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      this.renderer = renderer;
      this.rendererMode = 'webgl';
      renderer.domElement.style.touchAction = 'none';
      this.holder.prepend(renderer.domElement);
      this.holder.setAttribute('tabindex', '0');
      this.holder.setAttribute('role', 'application');
      this.holder.setAttribute('aria-roledescription', 'Interactive 3D model');

      if (this.fallbackEl) this.fallbackEl.hidden = true;
      if (this.labelsContainer) this.labelsContainer.hidden = false;
      if (this.instructionEl) {
        this.instructionEl.textContent = 'Drag to orbit 360° & tilt · Arrows rotate · R resets';
      }

      this.mountLeaderSvg();
      this.mountStageToolbar();
      this.bindInteractions(renderer.domElement);
      this.bindObservers();
      this.resize();
    } catch (error) {
      console.warn('3D unavailable; using static conceptual diagram.', error);
      this.rendererMode = 'fallback';
      this.activateFallback();
    }
  }

  private setupLighting(): void {
    this.scene.add(new T.HemisphereLight(0xf7f9ff, 0xa5ada0, 2.35));

    const key = new T.DirectionalLight(0xfff6e1, 3.6);
    key.position.set(-7, 12, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -10;
    key.shadow.camera.right = 10;
    key.shadow.camera.top = 10;
    key.shadow.camera.bottom = -10;
    key.shadow.normalBias = 0.035;
    this.scene.add(key);

    const fill = new T.DirectionalLight(0xe2f1fc, 1.25);
    fill.position.set(6, 6, -7);
    this.scene.add(fill);

    const underFill = new T.DirectionalLight(0xf2f4ef, 0.7);
    underFill.position.set(0, -10, 4);
    this.scene.add(underFill);
  }

  private mountLeaderSvg(): void {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'scene-leaders');
    svg.setAttribute('aria-hidden', 'true');
    this.holder.appendChild(svg);
    this.leaderSvg = svg;
  }

  private mountStageToolbar(): void {
    const wrap = this.holder.closest<HTMLElement>('.model-wrap');
    const toolbar = document.createElement('div');
    toolbar.className = 'scene-stage-tools';
    toolbar.setAttribute('role', 'toolbar');
    toolbar.setAttribute('aria-label', '3D view controls');
    toolbar.innerHTML = `
      <button type="button" class="stage-tool-btn" data-tool="spin" aria-pressed="false" title="Toggle 360° turntable spin">360°</button>
      <button type="button" class="stage-tool-btn" data-tool="labels" aria-pressed="true" title="Toggle labels (L)">Labels</button>
      <button type="button" class="stage-tool-btn" data-tool="zoom-out" aria-label="Zoom out" title="Zoom out (-)">−</button>
      <button type="button" class="stage-tool-btn" data-tool="zoom-in" aria-label="Zoom in" title="Zoom in (+)">+</button>
      <button type="button" class="stage-tool-btn" data-tool="expand" aria-pressed="false" title="Expand 3D view">Expand</button>
    `;
    this.holder.appendChild(toolbar);
    this.toolbarEl = toolbar;

    const onClick = (e: Event) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-tool]');
      if (!btn) return;
      const tool = btn.dataset.tool;
      if (tool === 'spin') {
        this.autoSpin = !this.autoSpin;
        this.lastSpinTs = performance.now();
        btn.setAttribute('aria-pressed', String(this.autoSpin));
        if (this.autoSpin) this.requestDraw();
      } else if (tool === 'labels') {
        this.labelsEnabled = !this.labelsEnabled;
        btn.setAttribute('aria-pressed', String(this.labelsEnabled));
        btn.textContent = this.labelsEnabled ? 'Labels' : 'Labels off';
        if (this.labelsContainer) this.labelsContainer.hidden = !this.labelsEnabled;
        if (this.leaderSvg) this.leaderSvg.style.display = this.labelsEnabled ? '' : 'none';
        this.requestDraw();
      } else if (tool === 'zoom-in') {
        this.goalZoom = Math.min(MAX_ZOOM, this.goalZoom + 0.16);
        this.requestDraw();
      } else if (tool === 'zoom-out') {
        this.goalZoom = Math.max(MIN_ZOOM, this.goalZoom - 0.16);
        this.requestDraw();
      } else if (tool === 'expand' && wrap) {
        this.expanded = !this.expanded;
        wrap.classList.toggle('expanded', this.expanded);
        document.body.classList.toggle('stage-expanded', this.expanded);
        btn.setAttribute('aria-pressed', String(this.expanded));
        btn.textContent = this.expanded ? 'Close view' : 'Expand';
        window.setTimeout(() => this.resize(), 40);
      }
    };

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && this.expanded && wrap) {
        this.expanded = false;
        wrap.classList.remove('expanded');
        document.body.classList.remove('stage-expanded');
        const expBtn = toolbar.querySelector<HTMLButtonElement>('[data-tool="expand"]');
        if (expBtn) {
          expBtn.setAttribute('aria-pressed', 'false');
          expBtn.textContent = 'Expand';
        }
        window.setTimeout(() => this.resize(), 40);
      }
    };

    toolbar.addEventListener('click', onClick);
    document.addEventListener('keydown', onEsc);
    this.cleanupListeners.push(() => {
      toolbar.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onEsc);
      if (this.expanded && wrap) {
        wrap.classList.remove('expanded');
        document.body.classList.remove('stage-expanded');
      }
      toolbar.remove();
    });
  }

  private activateFallback(): void {
    this.holder.querySelector('canvas')?.remove();
    if (this.labelsContainer) this.labelsContainer.hidden = true;
    if (this.fallbackEl) this.fallbackEl.hidden = false;
    if (this.instructionEl) {
      this.instructionEl.textContent = 'Static conceptual diagram active. Use the controls below.';
    }
  }

  private bindInteractions(canvas: HTMLCanvasElement): void {
    const onPointerDown = (e: PointerEvent) => {
      if (this.autoSpin) {
        this.autoSpin = false;
        const spinBtn = this.toolbarEl?.querySelector<HTMLButtonElement>('[data-tool="spin"]');
        spinBtn?.setAttribute('aria-pressed', 'false');
      }
      this.drag = {
        x: e.clientX,
        y: e.clientY,
        az: this.goalAzimuth,
        el: this.goalElevation
      };
      canvas.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!this.drag) return;
      const dx = e.clientX - this.drag.x;
      const dy = e.clientY - this.drag.y;
      // Full continuous 360-degree horizontal orbit + smooth underside-to-top tilt
      this.goalAzimuth = this.drag.az - dx * 0.0105;
      this.goalElevation = Math.max(
        MIN_ELEVATION,
        Math.min(MAX_ELEVATION, this.drag.el + dy * 0.0085)
      );
      this.requestDraw();
    };
    const endDrag = () => {
      this.drag = null;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.goalAzimuth += 0.22;
        this.requestDraw();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.goalAzimuth -= 0.22;
        this.requestDraw();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (e.shiftKey && this.onKeyboardStep) {
          this.onKeyboardStep(1);
        } else {
          this.goalElevation = Math.min(MAX_ELEVATION, this.goalElevation + 0.14);
          this.requestDraw();
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (e.shiftKey && this.onKeyboardStep) {
          this.onKeyboardStep(-1);
        } else {
          this.goalElevation = Math.max(MIN_ELEVATION, this.goalElevation - 0.14);
          this.requestDraw();
        }
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        this.goalZoom = Math.min(MAX_ZOOM, this.goalZoom + 0.15);
        this.requestDraw();
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        this.goalZoom = Math.max(MIN_ZOOM, this.goalZoom - 0.15);
        this.requestDraw();
      } else if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        this.toolbarEl?.querySelector<HTMLButtonElement>('[data-tool="labels"]')?.click();
      } else if (e.key === 'r' || e.key === 'R' || e.key === '0') {
        e.preventDefault();
        this.resetAngle();
        this.onResetCb?.();
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('lostpointercapture', endDrag);
    this.holder.addEventListener('keydown', onKeyDown);

    this.cleanupListeners.push(() => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', endDrag);
      canvas.removeEventListener('pointercancel', endDrag);
      canvas.removeEventListener('lostpointercapture', endDrag);
      this.holder.removeEventListener('keydown', onKeyDown);
    });
  }

  private bindObservers(): void {
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.holder);
    }
    if (typeof IntersectionObserver !== 'undefined') {
      this.intersectionObserver = new IntersectionObserver(entries => {
        const entry = entries[0];
        this.visible = entry ? entry.isIntersecting : true;
        if (this.visible) this.requestDraw();
      });
      this.intersectionObserver.observe(this.holder);
    }
  }

  setLabels(labels: ProjectedLabel[]): void {
    this.labels = labels;
  }

  onFrame(cb: (reducedMotion: boolean) => boolean): void {
    this.onFrameCb = cb;
  }

  private updateCameraPosition(): void {
    const cosEl = Math.cos(this.elevation);
    const x = this.lookAt.x + this.cameraRadius * cosEl * Math.sin(this.azimuth);
    const y = this.lookAt.y + this.cameraRadius * Math.sin(this.elevation);
    const z = this.lookAt.z + this.cameraRadius * cosEl * Math.cos(this.azimuth);
    this.camera.position.set(x, y, z);
    this.camera.lookAt(this.lookAt);
    this.camera.zoom = this.zoom;
    this.camera.updateProjectionMatrix();
  }

  resize(): void {
    if (!this.renderer || this.disposed) return;
    const w = Math.max(1, this.holder.clientWidth);
    const h = Math.max(1, this.holder.clientHeight);
    this.renderer.setSize(w, h, false);
    const aspect = w / h;
    const size = aspect < 1.0 ? this.mobileFrustum : this.desktopFrustum;
    this.camera.left = -size * aspect;
    this.camera.right = size * aspect;
    this.camera.top = size;
    this.camera.bottom = -size;
    this.updateCameraPosition();
    this.requestDraw();
  }

  resetAngle(): void {
    this.autoSpin = false;
    this.toolbarEl?.querySelector<HTMLButtonElement>('[data-tool="spin"]')?.setAttribute('aria-pressed', 'false');
    this.goalAzimuth = this.defaultAzimuth;
    this.goalElevation = this.defaultElevation;
    this.goalZoom = 1;
    this.requestDraw();
  }

  setAngleImmediate(angleOffset: number, elevation?: number, zoom?: number): void {
    this.azimuth = this.defaultAzimuth - angleOffset;
    this.goalAzimuth = this.azimuth;
    if (typeof elevation === 'number') {
      this.elevation = Math.max(MIN_ELEVATION, Math.min(MAX_ELEVATION, elevation));
      this.goalElevation = this.elevation;
    }
    if (typeof zoom === 'number') {
      this.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom));
      this.goalZoom = this.zoom;
    }
    this.updateCameraPosition();
    this.requestDraw();
  }

  requestDraw(): void {
    if (this.disposed || !this.renderer || !this.visible || this.rafId) return;
    this.rafId = window.requestAnimationFrame(() => this.renderFrame(false));
  }

  renderNow(): void {
    if (this.disposed || !this.renderer) return;
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.renderFrame(true);
  }

  private renderFrame(instant: boolean): void {
    this.rafId = 0;
    if (this.disposed || !this.renderer) return;

    const start = performance.now();
    const snap = instant || this.reducedMotion;
    if (this.autoSpin && !instant && !this.reducedMotion) {
      const dt = Math.min(0.05, Math.max(0.008, (start - this.lastSpinTs) / 1000));
      this.lastSpinTs = start;
      this.goalAzimuth -= dt * 0.55;
    }
    const rate = snap ? 1 : 0.17;
    this.azimuth += (this.goalAzimuth - this.azimuth) * rate;
    this.elevation += (this.goalElevation - this.elevation) * rate;
    this.zoom += (this.goalZoom - this.zoom) * rate;

    this.updateCameraPosition();

    const needsMoreFromScene = this.onFrameCb ? this.onFrameCb(snap) : false;

    this.world.updateMatrixWorld(true);
    this.renderer.render(this.scene, this.camera);
    this.updateLabels();
    this.lastFrameMs = Math.round((performance.now() - start) * 100) / 100;

    const cameraMoving =
      this.autoSpin ||
      Math.abs(this.azimuth - this.goalAzimuth) > 0.001 ||
      Math.abs(this.elevation - this.goalElevation) > 0.001 ||
      Math.abs(this.zoom - this.goalZoom) > 0.001;

    if (!instant && this.visible && (needsMoreFromScene || cameraMoving)) {
      this.requestDraw();
    }
  }

  private updateLabels(): void {
    if (!this.labelsContainer || !this.labelsEnabled) {
      if (this.leaderSvg) this.leaderSvg.innerHTML = '';
      return;
    }
    const w = this.holder.clientWidth;
    const h = this.holder.clientHeight;
    if (!w || !h) return;

    const boxes: LabelBox[] = [];

    for (const item of this.labels) {
      const shown = item.isVisible ? item.isVisible() : true;
      item.element.hidden = !shown;
      if (!shown) continue;

      const v = item.getWorldPoint().clone();
      this.world.localToWorld(v);
      v.project(this.camera);

      const anchorX = ((v.x + 1) * w) / 2;
      const anchorY = ((1 - v.y) * h) / 2;
      const elW = item.element.offsetWidth || 120;
      const elH = item.element.offsetHeight || 36;

      boxes.push({
        el: item.element,
        anchorX,
        anchorY,
        x: anchorX,
        y: anchorY - 14,
        w: elW,
        h: elH
      });
    }

    resolveLabelCollisions(boxes, w, h);

    const svgParts: string[] = [];
    for (const b of boxes) {
      b.el.style.left = `${b.x}px`;
      b.el.style.top = `${b.y}px`;

      const lineEndY = Math.min(b.y, Math.max(b.y - b.h, b.anchorY));
      const clampedAnchorX = Math.max(4, Math.min(w - 4, b.anchorX));
      const clampedAnchorY = Math.max(4, Math.min(h - 4, b.anchorY));
      svgParts.push(
        `<line x1="${clampedAnchorX.toFixed(1)}" y1="${clampedAnchorY.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${lineEndY.toFixed(1)}" />` +
          `<circle cx="${clampedAnchorX.toFixed(1)}" cy="${clampedAnchorY.toFixed(1)}" r="3.2" />`
      );
    }

    if (this.leaderSvg) {
      this.leaderSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      this.leaderSvg.innerHTML = svgParts.join('');
    }
  }

  getTelemetry(): SceneTelemetry {
    const info = this.renderer?.info;
    return {
      sceneId: this.sceneId,
      rendererMode: this.rendererMode,
      drawCalls: info?.render.calls ?? 0,
      triangles: info?.render.triangles ?? 0,
      geometries: info?.memory.geometries ?? 0,
      materials: 0,
      lastFrameMs: this.lastFrameMs,
      reducedMotion: this.reducedMotion
    };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();
    for (const fn of this.cleanupListeners) fn();
    this.cleanupListeners.length = 0;
    this.leaderSvg?.remove();
    this.leaderSvg = null;

    disposeObjectTree(this.scene);
    this.palette.dispose();
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.domElement.remove();
      this.renderer = null;
    }
  }
}
