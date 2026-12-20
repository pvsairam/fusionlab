import * as T from 'three';

export interface FusionPalette {
  legal: T.MeshStandardMaterial;
  legalPale: T.MeshStandardMaterial;
  bu: T.MeshStandardMaterial;
  buPale: T.MeshStandardMaterial;
  ledger: T.MeshStandardMaterial;
  ledgerPale: T.MeshStandardMaterial;
  ivory: T.MeshStandardMaterial;
  glass: T.MeshStandardMaterial;
  frame: T.MeshStandardMaterial;
  dark: T.MeshStandardMaterial;
  paper: T.MeshStandardMaterial;
  gold: T.MeshStandardMaterial;
  neutral: T.MeshStandardMaterial;
  pass: T.MeshStandardMaterial;
  passPale: T.MeshStandardMaterial;
  hold: T.MeshStandardMaterial;
  holdPale: T.MeshStandardMaterial;
  translucentBand: T.MeshStandardMaterial;
  translucentHold: T.MeshStandardMaterial;
  dispose: () => void;
}

export function createPalette(): FusionPalette {
  const created: T.Material[] = [];
  const mat = (
    color: number,
    roughness = 0.65,
    metalness = 0,
    extra: Partial<T.MeshStandardMaterialParameters> = {}
  ): T.MeshStandardMaterial => {
    const m = new T.MeshStandardMaterial({ color, roughness, metalness, ...extra });
    created.push(m);
    return m;
  };

  return {
    legal: mat(0xb8764f),
    legalPale: mat(0xe6d1b8),
    bu: mat(0x5b9685),
    buPale: mat(0xc6ddce),
    ledger: mat(0x517ca4),
    ledgerPale: mat(0xc1d3e5),
    ivory: mat(0xf8f7ed),
    glass: mat(0x759caa, 0.22, 0.15),
    frame: mat(0x486b67),
    dark: mat(0x304947),
    paper: mat(0xf5f1dd),
    gold: mat(0xc2a35e, 0.35, 0.5),
    neutral: mat(0xdce3d8),
    pass: mat(0x2e6154, 0.55, 0.05),
    passPale: mat(0xb8d9ca, 0.65, 0),
    hold: mat(0xb85233, 0.55, 0.05),
    holdPale: mat(0xebd0c3, 0.65, 0),
    translucentBand: mat(0x5b9685, 0.4, 0.05, { transparent: true, opacity: 0.22, depthWrite: false }),
    translucentHold: mat(0xb85233, 0.4, 0.05, { transparent: true, opacity: 0.24, depthWrite: false }),
    dispose() {
      for (const m of created) {
        m.dispose();
      }
      created.length = 0;
    }
  };
}
