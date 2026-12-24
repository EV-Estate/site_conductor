import {
  BackSide,
  DoubleSide,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  type ShaderMaterialParameters,
} from "three";

import {
  fillFrag,
  outlineFrag,
  shadowFrag,
  shadowVert,
  solidVert,
  strokeFrag,
  strokeVert,
} from "./shaders";

// EV uikit values. They go to the framebuffer as sRGB bytes, so the canvas matches the CSS paper exactly.
export const PAPER = 0xe6e1d3;
const raw = (hex: number) =>
  new Vector3(
    ((hex >> 16) & 255) / 255,
    ((hex >> 8) & 255) / 255,
    (hex & 255) / 255
  );

export const makeUniforms = () => ({
  uPaper: { value: raw(PAPER) },
  uLit: { value: raw(0xf6f3eb) },
  uInk: { value: raw(0x0d0d0f) },
  uAccent: { value: raw(0x138377) },
  uRes: { value: new Vector2(1, 1) },
  uDpr: { value: 1 },
  uPpu: { value: 10 },
  uT: { value: Array.from({ length: 9 }, () => new Vector4(0, 0.02, 1, 0)) }, // build, stagger, ink, bold
  uOpen: { value: new Vector4() }, // gap, split, pick, wash (each 0 to 1)
  uTime: { value: 0 },
  uLife: { value: 0 },
  uPlot: { value: 0 },
  uTone: { value: 0 },
  uRuler: { value: new Vector3() },
  uRight: { value: new Vector3(1, 0, 0) },
  uBox: {
    value: Array.from(
      { length: 3 },
      () => new Vector4(-9999, -9999, -9998, -9998)
    ),
  }, // text plates, device px from the bottom left
});

export type Uniforms = ReturnType<typeof makeUniforms>;

export function makePens(uniforms: Uniforms) {
  const pen = (
    vertexShader: string,
    fragmentShader: string,
    extra?: ShaderMaterialParameters
  ) => new ShaderMaterial({ uniforms, vertexShader, fragmentShader, ...extra });
  return {
    fill: pen(solidVert(false), fillFrag),
    outline: pen(solidVert(true), outlineFrag, { side: BackSide }),
    shadow: pen(shadowVert, shadowFrag, {
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
    }),
    stroke: pen(strokeVert, strokeFrag, {
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
    }),
  };
}
