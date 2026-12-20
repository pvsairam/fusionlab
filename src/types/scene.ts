import type { SceneId } from './curriculum';

export interface SceneTelemetry {
  sceneId: SceneId;
  rendererMode: 'webgl' | 'fallback';
  drawCalls: number;
  triangles: number;
  geometries: number;
  materials: number;
  lastFrameMs: number;
  reducedMotion: boolean;
}

export interface SceneHandle {
  sceneId: SceneId;
  reset: () => void;
  setState?: (patch: Record<string, unknown>) => void;
  getTelemetry: () => SceneTelemetry;
  dispose: () => void;
}

export interface SceneMountOptions {
  root: HTMLElement;
  forceFallback?: boolean;
  onStatusChange?: (message: string) => void;
}

export type SceneMountFn = (options: SceneMountOptions) => SceneHandle;

declare global {
  interface Window {
    __fusionlabScene?: SceneHandle | null;
    resetModel?: () => void;
  }
}
