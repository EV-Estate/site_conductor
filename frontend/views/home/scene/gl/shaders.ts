import { GAP, GAP_LEVEL, SUN } from "./site";

const common = `
  uniform vec4 uT[9]; uniform vec4 uOpen; uniform vec2 uRes; uniform float uDpr, uPpu, uPlot, uTone;
  uniform vec3 uPaper, uLit, uInk, uAccent;`;

// The hills roll: a slow wave runs along the contours, and each level follows the one below a little later.
// The offset between neighbour levels stays under a fifth of their spacing, so the lines cannot cross.
const swell = `
  vec3 swell(vec3 p, float time){ return vec3(0., 1., .5) * smoothstep(.5, 7., p.y) * (.6 * sin(time * .393 - p.x * .13 + p.z * .05 + p.y * .28) + .22 * sin(time * .33 + p.x * .21 + p.y * .2)); }`;

const place = `
  uniform vec3 uRuler, uRight;
  varying float vFade;
  // Moves a baked point to where the floor is now. Returns false when the piece is not on the sheet.
  bool place(inout vec3 p, float slot, float level, float kind, vec3 cell, float tip){
    int i = int(slot + .5); vec4 T = uT[i];
    vFade = T.z;
    if (i == 8) { p = uRuler + uRight * p.x + vec3(0., p.y, 0.); return T.x > level; }
    float t = clamp((T.x - level) / max(T.y, .001), 0., 1.), e = 1. - pow(1. - t, 3.);
    p.y += (1. - e) * 2.6;
    // A new floor starts in pencil. At zero ink its paper-coloured roof would hide the floor under it.
    vFade *= mix(.42, 1., smoothstep(0., .3, t));
    bool open = uOpen.x > .0005;
    if (i == 0) {
      p.y += ${GAP}. * uOpen.x * (level > ${GAP_LEVEL}.5 ? 1. : 0.);
      if (kind > .5 && kind < 1.5) {
        p.xz += cell.xy * uOpen.y * .36 + normalize(cell.xy + .001) * cell.z * uOpen.z * 1.7;
        p.y += (uOpen.x * .5 + cell.z * uOpen.z * 1.1) ;
        if (!open) return false;
      } else if (kind > 1.5) { p.y += tip * ${GAP}. * uOpen.x; if (!open) return false; }
      else if (open && abs(level - ${GAP_LEVEL}.) < .25) return false;
    }
    return t > 0.;
  }`;

const plate = `
  uniform vec4 uBox[3];
  // Leaves the sheet blank under text, with a soft edge like an unfinished drawing.
  float blank(){
    float k = 1.;
    for (int i = 0; i < 3; i++) {
      vec2 c = (uBox[i].xy + uBox[i].zw) * .5, h = (uBox[i].zw - uBox[i].xy) * .5, d = abs(gl_FragCoord.xy - c) - h;
      k *= smoothstep(4., 74., (length(max(d, 0.)) + min(max(d.x, d.y), 0.)) / uDpr);
    }
    return k;
  }`;

const hatchFn = `
  float slope(float h){ return max(length(vec2(dFdx(h), dFdy(h))), 1e-5); }
  // Line width and feather come from the screen derivative; when lines get closer than about 3 px they become an even tone.
  float rule(float h, float px){ float w = slope(h), d = abs(fract(h - .5) - .5) / w; float l = 1. - smoothstep(px * .5 - .5, px * .5 + .6, d); return mix(l, px * w, smoothstep(.22, .42, w)); }
  // Two octaves hold the spacing between 6 and 12 px on screen at any zoom and angle.
  float hatch(float h){ float lod = -log2(slope(h) * uDpr * 6.), b = exp2(floor(lod)); return max(rule(h * b, uDpr * .8), rule(h * b * 2., uDpr * .8) * smoothstep(.45, 1., fract(lod))); }`;

export const solidVert = (outline: boolean) => `
  attribute vec3 aOut, aUvb, aTag, aCell;
  uniform float uTime, uLife; ${common} ${place} ${swell}
  varying vec3 vN, vW, vUvb; varying float vAcc, vAt, vKind;
  void main(){
    vec3 p = position;
    if (aTag.z > 2.5) p += swell(p, uTime) * uLife;
    bool on = place(p, aTag.x, aTag.y, aTag.z, aCell, 0.);
    vN = normal; vW = p; vUvb = aUvb; vKind = aTag.z; vAcc = aCell.z * uOpen.w;
    vAt = aTag.x > 6.5 ? .45 : .28 + aTag.x * .035 + max(aTag.y, 0.) * .0085;
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
    ${
      outline
        ? `
      vec2 d = (projectionMatrix * viewMatrix * vec4(aOut, 0.)).xy * uRes;
      float px = (aTag.x > 6.5 ? 1. : 1.35 + uT[int(aTag.x + .5)].w * .95) * uDpr;
      gl_Position.xy += normalize(d + 1e-6) * px * 2. / uRes;
      // Pushed back, so the outline shows only at real depth steps and not at each floor joint.
      gl_Position.z += .006;`
        : ""
    }
    if (!on) gl_Position = vec4(3., 3., 3., 1.);
  }`;

export const fillFrag = `
  ${common} ${plate} ${hatchFn}
  varying float vFade; varying vec3 vN, vW, vUvb; varying float vAcc, vAt, vKind;
  void main(){
    float show = blank() * vFade, tone = uTone * show;
    if (vKind > 2.5) { gl_FragColor = vec4(uPaper, 1.); return; }
    vec3 n = normalize(vN);
    float sun = dot(n, normalize(vec3(${SUN.join(",")})));
    vec3 c = mix(uPaper, uLit, (n.y > .5 ? 1. : clamp(sun * 1.25, 0., 1.)) * tone);
    float a = 0.;
    if (vUvb.z > 0.) {
      vec2 q = vec2(mod(vUvb.x, vUvb.z) - vUvb.z * .5, fract(vUvb.y) - .5), b = abs(q) - vec2(vUvb.z * .3, .26);
      float sd = max(b.x, b.y), w = max(fwidth(vUvb.x) + fwidth(vUvb.y), 1e-4) * .75;
      float near = smoothstep(7., 15., uPpu / uDpr * vUvb.z);
      float glass = 1. - smoothstep(-w * .6, w * .6, sd), frame = 1. - smoothstep(.1 * uDpr, .1 * uDpr + .9, abs(sd) / w);
      a = max(glass * .13, frame * .5 * near);
      a = mix(a, .085, smoothstep(.32, .6, fwidth(vUvb.x) / vUvb.z + fwidth(vUvb.y)));
    }
    if (sun < .02) a = max(a, hatch((vW.y + vW.x + vW.z) * .8) * .46);
    c = mix(c, mix(uPaper, uInk, .94), a * tone);
    if (vAcc > 0.) c = mix(c, mix(uAccent, vec3(1.), n.y > .5 ? .12 : 0.) * (n.y > .5 ? 1. : sun < .02 ? .74 : .9), vAcc * show);
    gl_FragColor = vec4(c, 1.);
  }`;

export const outlineFrag = `
  ${common} ${plate}
  varying float vFade, vAt;
  void main(){ if (vAt > uPlot) discard; gl_FragColor = vec4(mix(uPaper, uInk, vFade * blank() * .96), 1.); }`;

export const strokeVert = `
  attribute vec3 iA, iB, iC; attribute vec4 iK, iP; uniform float uTime, uLife;
  ${common} ${place} ${swell}
  varying float vSide, vHalf, vInk, vAccent, vDash;
  void main(){
    float k = clamp((uPlot - iP.x) / iP.y, 0., 1.);
    vec3 a = iA, b = mix(iA, iB, k);
    if (iK.x > 6.5 && iK.x < 7.5) {
      if (iC.z > 1.5) { a.z += sin(uTime * .42 + a.x * .11 + a.z * .35) * .42 * uLife; b.z += sin(uTime * .42 + b.x * .11 + b.z * .35) * .42 * uLife; }
      else if (iC.z > .5) { a += swell(a, uTime) * uLife; b += swell(b, uTime) * uLife; }
    }
    bool on = place(a, iK.x, iK.y, iP.w, iC, 0.);
    place(b, iK.x, iK.y, iP.w, iC, k);
    vec4 pa = projectionMatrix * viewMatrix * vec4(a, 1.), pb = projectionMatrix * viewMatrix * vec4(b, 1.);
    vec2 dir = (pb.xy - pa.xy) * uRes * .5; float len = length(dir); dir = len > 1e-4 ? dir / len : vec2(1., 0.);
    float bold = iK.x < 6.5 ? uT[int(iK.x + .5)].w * .3 : 0.;
    vHalf = max(iK.z + bold, .5) * uDpr * .5;
    vSide = position.y * (vHalf + 1.);
    vec4 q = position.x < .5 ? pa : pb;
    q.xy += (vec2(-dir.y, dir.x) * vSide + dir * (position.x - .5) * vHalf) * 2. / uRes;
    // Lifted off its own surface by a third of a storey, so faces never eat half of the stroke.
    q.z -= iK.x > 7.5 ? .5 : .0007;
    vInk = iK.w * vFade; vAccent = iP.z; vDash = iP.w > 1.5 ? position.x * len / uDpr : -1.;
    gl_Position = on && k > 0. ? q : vec4(3., 3., 3., 1.);
  }`;
export const strokeFrag = `
  ${common} ${plate}
  varying float vSide, vHalf, vInk, vAccent, vDash;
  void main(){
    if (vDash >= 0. && fract(vDash / 9.) > .58) discard;
    float a = (1. - smoothstep(vHalf - .5, vHalf + .5, abs(vSide))) * vInk * blank();
    if (a < .004) discard;
    gl_FragColor = vec4(vAccent < -.5 ? mix(uPaper, uLit, .6) : mix(uInk, uAccent, vAccent), a);
  }`;

export const shadowVert = `
  attribute vec3 aFar; ${common}
  varying vec3 vW; varying float vFade;
  void main(){
    vec4 T = uT[int(aFar.y + .5)]; vFade = T.z;
    vec3 p = position; p.xz += aFar.x * clamp(T.x - T.y * .7, 0., aFar.z) * vec2(-.62, -.36);
    vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
  }`;
export const shadowFrag = `
  ${common} ${plate} ${hatchFn}
  varying vec3 vW; varying float vFade;
  void main(){ float a = hatch(vW.z * 1.3 + vW.x * .22) * .42 * vFade * uTone * blank(); if (a < .004) discard; gl_FragColor = vec4(uInk, a); }`;
