// Four draw calls for the sheet, one for the moving lines.
import {
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  type Scene,
  type ShaderMaterial,
} from "three";

import type { SheetItem } from "../model";

import { CRANES, makeLife } from "./life";
import { makePens, makeUniforms } from "./pens";
import { bakeSite } from "./site";

const LIVE = ["iA", "iB", "iK", "iP"] as const;

export function createSheet(scene: Scene, items: SheetItem[], lite: boolean) {
  const u = makeUniforms(),
    pens = makePens(u);
  const geometries: BufferGeometry[] = [];
  // A crane stands only where the record says the building is not finished.
  const cranes = CRANES.filter(crane => !items[crane.slot].completed);
  const life = makeLife(items, cranes);
  const { S, L, H } = bakeSite(items, lite);
  const f = (a: ArrayLike<number>, n: number) =>
    new BufferAttribute(new Float32Array(a), n);
  const base = {
    position: f(S.pos, 3),
    normal: f(S.nor, 3),
    aOut: f(S.out, 3),
    aUvb: f(S.uvb, 3),
    aTag: f(S.tag, 3),
    aCell: f(S.cell, 3),
  };
  const add = (geo: BufferGeometry, pen: ShaderMaterial, order: number) => {
    const m = new Mesh(geo, pen);
    m.frustumCulled = false;
    m.matrixAutoUpdate = false;
    m.renderOrder = order;
    scene.add(m);
    geometries.push(geo);
  };
  const solid = (index: number[]) => {
    const g = new BufferGeometry();
    for (const [name, attribute] of Object.entries(base))
      g.setAttribute(name, attribute);
    g.setIndex(new BufferAttribute(new Uint32Array(index), 1));
    return g;
  };
  add(solid(S.fill), pens.fill, 0);
  add(solid(S.edge), pens.outline, 1);
  const shadow = new BufferGeometry();
  shadow.setAttribute("position", f(H.pos, 3));
  shadow.setAttribute("aFar", f(H.far, 3));
  shadow.setIndex(H.idx);
  add(shadow, pens.shadow, 2);
  const q = new InstancedBufferGeometry(),
    i = (a: number[], n: number) =>
      new InstancedBufferAttribute(new Float32Array(a), n);
  const quad = f([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3);
  q.setAttribute("position", quad);
  q.setIndex([0, 1, 2, 0, 2, 3]);
  q.setAttribute("iA", i(L.a, 3));
  q.setAttribute("iB", i(L.b, 3));
  q.setAttribute("iK", i(L.k, 4));
  q.setAttribute("iP", i(L.p, 4));
  q.setAttribute("iC", i(L.c, 3));
  q.instanceCount = L.n;
  add(q, pens.stroke, 3);
  const moving = new InstancedBufferGeometry();
  moving.setAttribute("position", quad);
  moving.setIndex(q.index);
  const live = (name: string, data: Float32Array, size: number) => {
    const t = new InstancedBufferAttribute(data, size);
    t.setUsage(DynamicDrawUsage);
    moving.setAttribute(name, t);
  };
  live("iA", life.a, 3);
  live("iB", life.b, 3);
  live("iK", life.k, 4);
  live("iP", life.p, 4);
  live("iC", life.c, 3);
  moving.instanceCount = 0;
  add(moving, pens.stroke, 4);
  return {
    u,
    life,
    cranes,
    /** Sends the rewritten moving lines to the GPU. */
    upload() {
      moving.instanceCount = life.count();
      for (const name of LIVE) moving.attributes[name].needsUpdate = true;
    },
    dispose() {
      geometries.forEach(g => g.dispose());
      Object.values(pens).forEach(m => m.dispose());
    },
  };
}
export type Sheet = ReturnType<typeof createSheet>;
