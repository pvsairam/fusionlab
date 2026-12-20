import * as T from 'three';
import type { FusionPalette } from './palette';

export function addBox(
  parent: T.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  material: T.Material,
  castShadow = true
): T.Mesh {
  const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addCylinder(
  parent: T.Object3D,
  rTop: number,
  rBottom: number,
  height: number,
  x: number,
  y: number,
  z: number,
  material: T.Material,
  radialSegments = 28
): T.Mesh {
  const mesh = new T.Mesh(new T.CylinderGeometry(rTop, rBottom, height, radialSegments), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addTorus(
  parent: T.Object3D,
  radius: number,
  tube: number,
  x: number,
  y: number,
  z: number,
  material: T.Material
): T.Mesh {
  const mesh = new T.Mesh(new T.TorusGeometry(radius, tube, 14, 32), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addSphere(
  parent: T.Object3D,
  radius: number,
  x: number,
  y: number,
  z: number,
  material: T.Material
): T.Mesh {
  const mesh = new T.Mesh(new T.SphereGeometry(radius, 24, 18), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addWedgeRoof(
  parent: T.Object3D,
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  z: number,
  material: T.Material
): T.Mesh {
  const shape = new T.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(-width / 2 + width * 0.25, height);
  shape.closePath();

  const geo = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  const mesh = new T.Mesh(geo, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addGableRoof(
  parent: T.Object3D,
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  z: number,
  material: T.Material
): T.Mesh {
  const shape = new T.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, height);
  shape.closePath();

  const geo = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  const mesh = new T.Mesh(geo, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addArchBridge(
  parent: T.Object3D,
  span: number,
  height: number,
  thickness: number,
  x: number,
  y: number,
  z: number,
  material: T.Material
): T.Group {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);

  addCylinder(g, thickness * 0.55, thickness * 0.65, height, 0, height / 2, -span / 2, material, 20);
  addCylinder(g, thickness * 0.55, thickness * 0.65, height, 0, height / 2, span / 2, material, 20);
  const arch = new T.Mesh(
    new T.TorusGeometry(span / 2, thickness * 0.48, 12, 28, Math.PI),
    material
  );
  arch.position.set(0, height, 0);
  arch.rotation.y = Math.PI / 2;
  arch.castShadow = true;
  arch.receiveShadow = true;
  g.add(arch);
  return g;
}

export function addVaultWheel(
  parent: T.Object3D,
  radius: number,
  x: number,
  y: number,
  z: number,
  material: T.Material
): T.Group {
  const wheel = new T.Group();
  wheel.position.set(x, y, z);
  parent.add(wheel);

  const rim = new T.Mesh(new T.TorusGeometry(radius, radius * 0.14, 12, 28), material);
  rim.rotation.y = Math.PI / 2;
  rim.castShadow = true;
  wheel.add(rim);

  addCylinder(wheel, radius * 0.22, radius * 0.22, radius * 0.35, 0, 0, 0, material, 16).rotation.z =
    Math.PI / 2;

  for (let i = 0; i < 4; i++) {
    const spoke = addCylinder(
      wheel,
      radius * 0.08,
      radius * 0.08,
      radius * 1.85,
      0,
      0,
      0,
      material,
      10
    );
    spoke.rotation.x = (i * Math.PI) / 4;
  }
  return wheel;
}

export function addPlatform(
  parent: T.Object3D,
  w: number,
  d: number,
  accent: T.Material,
  palette: FusionPalette
): void {
  addBox(parent, w, 0.18, d, 0, 0, 0, accent);
  addBox(parent, w - 0.06, 0.08, d - 0.06, 0, 0.125, 0, palette.ivory);
  for (const x of [-w / 2 + 0.14, w / 2 - 0.14]) {
    for (const z of [-d / 2 + 0.14, d / 2 - 0.14]) {
      addCylinder(parent, 0.047, 0.047, 0.035, x, 0.183, z, palette.gold, 20);
    }
  }
}

export function addWindows(
  parent: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  rows: number,
  cols: number,
  glass: T.Material
): void {
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const xx = x - w / 2 + ((j + 0.5) * w) / cols;
      const yy = y - h / 2 + ((i + 0.55) * h) / rows;
      addBox(
        parent,
        (w / cols) * 0.52,
        (h / rows) * 0.55,
        0.025,
        xx,
        yy,
        z + d / 2 + 0.012,
        glass,
        false
      );
    }
  }
}

export interface EngravedPlate {
  mesh: T.Mesh;
  updateText: (subtitle: string, mainText: string, accentHex?: string) => void;
  dispose: () => void;
}

export function addEngravedPlate(
  parent: T.Object3D,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  initialSubtitle: string,
  initialMain: string,
  accentHex: string
): EngravedPlate {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;

  const material = new T.MeshStandardMaterial({
    map: texture,
    roughness: 0.55,
    metalness: 0.05
  });
  const mesh = new T.Mesh(new T.BoxGeometry(w, h, 0.04), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  parent.add(mesh);

  const draw = (subtitle: string, mainText: string, accent = accentHex) => {
    if (!ctx) return;
    ctx.fillStyle = '#f8f7ed';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, canvas.width, 14);
    ctx.strokeStyle = '#cfd8d1';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

    ctx.fillStyle = '#5a6b65';
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(subtitle.toUpperCase(), canvas.width / 2, 42);

    ctx.fillStyle = '#172628';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.fillText(mainText, canvas.width / 2, 88);

    texture.needsUpdate = true;
  };

  draw(initialSubtitle, initialMain, accentHex);

  return {
    mesh,
    updateText: draw,
    dispose() {
      texture.dispose();
      material.dispose();
    }
  };
}

const UP = new T.Vector3(0, 1, 0);

export function positionRodBetween(mesh: T.Mesh, a: T.Vector3, b: T.Vector3): void {
  const dir = b.clone().sub(a);
  const len = dir.length();
  if (len < 0.0001) {
    mesh.visible = false;
    return;
  }
  mesh.visible = true;
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
  mesh.scale.set(1, len, 1);
}

export function addMiniatureTree(
  parent: T.Object3D,
  x: number,
  y: number,
  z: number,
  palette: FusionPalette
): void {
  addCylinder(parent, 0.17, 0.2, 0.16, x, y + 0.08, z, palette.legalPale, 20);
  addCylinder(parent, 0.028, 0.035, 0.32, x, y + 0.28, z, palette.frame, 14);
  const canopy = new T.Mesh(new T.IcosahedronGeometry(0.18, 1), palette.bu);
  canopy.position.set(x, y + 0.51, z);
  canopy.castShadow = true;
  parent.add(canopy);
}

export function disposeObjectTree(root: T.Object3D): void {
  root.traverse(obj => {
    const mesh = obj as T.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
  });
}
