// Screen space of the orthographic camera, in CSS px.
import type { OrthographicCamera } from "three";

import { CH } from "./camera-path";
import type { State } from "./state";

export function createProjection(cam: OrthographicCamera) {
  const C = new Float64Array(CH),
    p = new Float64Array(3);
  const axes = { rx: 1, rz: 0, ux: 0, uy: 1, uz: 0, ppu: 1, ax: 0, ay: 0 };
  return {
    /** The shot being drawn. */
    C,
    axes,
    /** The point that px() and py() project. */
    p,
    set(x: number, y: number, z: number) {
      p[0] = x;
      p[1] = y;
      p[2] = z;
    },
    px: () =>
      axes.ax + ((p[0] - C[0]) * axes.rx + (p[2] - C[2]) * axes.rz) * axes.ppu,
    py: () =>
      axes.ay -
      ((p[0] - C[0]) * axes.ux +
        (p[1] - C[1]) * axes.uy +
        (p[2] - C[2]) * axes.uz) *
        axes.ppu,
    aim({ W, H }: State) {
      const V = Math.exp(C[3]),
        az = (C[4] * Math.PI) / 180,
        t = (C[5] * Math.PI) / 180,
        ca = Math.cos(az),
        sa = Math.sin(az),
        ct = Math.cos(t),
        st = Math.sin(t);
      const a = axes;
      a.ppu = H / V;
      a.ax = C[6] * W;
      a.ay = C[7] * H;
      a.rx = ca;
      a.rz = -sa;
      a.ux = -sa * st;
      a.uy = ct;
      a.uz = -ca * st;
      cam.left = -a.ax / a.ppu;
      cam.right = (W - a.ax) / a.ppu;
      cam.top = a.ay / a.ppu;
      cam.bottom = -(H - a.ay) / a.ppu;
      cam.position.set(
        C[0] + sa * ct * 420,
        C[1] + st * 420,
        C[2] + ca * ct * 420
      );
      cam.lookAt(C[0], C[1], C[2]);
      cam.updateProjectionMatrix();
    },
  };
}
export type Projection = ReturnType<typeof createProjection>;
