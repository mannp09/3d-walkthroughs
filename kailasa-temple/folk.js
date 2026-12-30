// The people: stone carvers and carriers in plain cotton, and today's visitors. Each kind is one modelled body, copied, whose arms and legs swing in the shader.
import { T, min, max, mix } from '../shared/kit.js';
import { clay } from './carve.js';
import { U } from './rock.js';
const SK = '#8a5a3c',
  CO = '#ffffff',
  TU = '#ffffff',
  WOOD = '#8b6237',
  IRON = '#5b5d61',
  HAIR = '#2a201c',
  ROCK = '#8a857c',
  two = (f) => [...f(1), ...f(-1)];
const head = (x, y, t = TU) => [
  { a: [x - 0.01, y - 0.14, 0], b: [x + 0.01, y, 0], r: 0.055, col: SK, k: 0.03 },
  { c: [x + 0.03, y + 0.1, 0], s: [0.1, 0.125, 0.088], col: SK, k: 0.02 },
  { c: [x + 0.125, y + 0.09, 0], s: [0.025, 0.03, 0.02], col: SK, k: 0.02 },
  ...(t === HAIR
    ? [
        { c: [x - 0.015, y + 0.13, 0], s: [0.115, 0.125, 0.105], col: HAIR, k: 0.01 },
        { c: [x - 0.11, y + 0.05, 0], s: [0.05, 0.06, 0.05], col: HAIR, k: 0.02 },
      ]
    : [
        { c: [x - 0.005, y + 0.2, 0], s: [0.135, 0.075, 0.125], col: t, k: 0.01 },
        { c: [x - 0.03, y + 0.24, 0.01], s: [0.09, 0.06, 0.09], col: t, k: 0.03 },
      ]),
];
const leg = (hx, hy, kx, ky, fx, fy, z, j = 0) => [
  { a: [hx, hy, z], b: [kx, ky, z], r: 0.095, r2: 0.07, col: CO, j, k: 0.04 },
  { a: [kx, ky - 0.02, z], b: [fx, fy + 0.06, z], r: 0.052, r2: 0.036, col: SK, j, k: 0.02 },
  { a: [fx - 0.03, fy + 0.03, z], b: [fx + 0.13, fy + 0.025, z], r: 0.036, r2: 0.026, col: SK, j, k: 0.02 },
];
const body = (hx, hy, sx, sy) => [
  { a: [hx, hy, 0], b: [mix(hx, sx, 0.45), mix(hy, sy, 0.45), 0], r: 0.135, r2: 0.115, col: CO, k: 0.05 },
  { a: [mix(hx, sx, 0.45), mix(hy, sy, 0.45), 0], b: [sx, sy - 0.06, 0], r: 0.115, r2: 0.13, col: SK, k: 0.05 },
  { a: [sx, sy - 0.02, -0.14], b: [sx, sy - 0.02, 0.14], r: 0.07, col: SK, k: 0.06 },
];
const arm = (a, e, h, j = 0, c = SK) => [
  { a, b: e, r: 0.05, r2: 0.04, col: c, j, k: 0.02 },
  { a: e, b: h, r: 0.038, r2: 0.03, col: SK, j, k: 0.02 },
  { c: h, s: [0.045, 0.04, 0.035], col: SK, j, k: 0.02 },
];
// each kind: the parts, and the points its legs and arms turn round
const KIND = {
  dig: {
    hip: [0, 0.86],
    sh: [0.17, 1.3],
    L: () => [
      ...body(-0.02, 0.88, 0.17, 1.33),
      ...head(0.24, 1.5),
      ...leg(0, 0.86, 0.14, 0.46, 0.1, 0, 0.15),
      ...leg(0, 0.86, -0.14, 0.46, -0.26, 0, -0.14),
      ...arm([0.17, 1.3, 0.19], [0.4, 1.36, 0.14], [0.62, 1.42, 0.03], 3),
      ...arm([0.17, 1.3, -0.19], [0.36, 1.42, -0.12], [0.5, 1.5, -0.01], 3),
      { a: [0.4, 1.56, 0], b: [1.02, 1.26, 0], r: 0.02, col: WOOD, j: 3, hard: 1 },
      { a: [0.98, 1.5, 0], b: [1.03, 1.28, 0], r: 0.018, r2: 0.035, col: IRON, j: 3, hard: 1 },
      { a: [1.03, 1.28, 0], b: [0.9, 0.98, 0], r: 0.035, r2: 0.012, col: IRON, j: 3, hard: 1 },
    ],
  },
  chip: {
    hip: [0, 0.4],
    sh: [0.2, 0.86],
    L: () => [
      ...body(-0.1, 0.42, 0.17, 0.9),
      ...head(0.26, 1.06),
      { a: [-0.08, 0.38, 0.12], b: [0.3, 0.34, 0.2], r: 0.1, r2: 0.075, col: CO, k: 0.04 },
      { a: [0.3, 0.32, 0.2], b: [0.24, 0.04, 0.2], r: 0.055, r2: 0.04, col: SK },
      { a: [0.22, 0.03, 0.2], b: [0.38, 0.03, 0.2], r: 0.036, col: SK },
      { a: [-0.08, 0.36, -0.12], b: [0.22, 0.08, -0.2], r: 0.1, r2: 0.075, col: CO, k: 0.04 },
      { a: [0.22, 0.06, -0.2], b: [-0.2, 0.05, -0.18], r: 0.05, r2: 0.036, col: SK },
      ...arm([0.18, 0.86, 0.18], [0.36, 0.68, 0.24], [0.56, 0.62, 0.06]),
      { a: [0.5, 0.74, 0.04], b: [0.66, 0.46, 0], r: 0.017, col: IRON, hard: 1 },
      ...arm([0.18, 0.86, -0.18], [0.28, 0.98, -0.3], [0.44, 1.12, -0.12], 3),
      { a: [0.42, 1.06, -0.12], b: [0.48, 1.3, -0.08], r: 0.018, col: WOOD, j: 3, hard: 1 },
      { a: [0.4, 1.31, -0.1], b: [0.57, 1.27, -0.04], r: 0.05, col: WOOD, j: 3, hard: 1 },
    ],
  },
  carve: {
    hip: [0, 0.86],
    sh: [0.04, 1.34],
    L: () => [
      ...body(-0.04, 0.88, 0.05, 1.36),
      ...head(0.12, 1.52),
      ...leg(0, 0.86, 0.12, 0.46, 0.12, 0, 0.12),
      ...leg(0, 0.86, -0.1, 0.46, -0.2, 0, -0.13),
      ...arm([0.05, 1.34, 0.18], [0.26, 1.2, 0.2], [0.44, 1.38, -0.03]),
      { a: [0.31, 1.52, -0.07], b: [0.66, 1.27, -0.03], r: 0.017, col: IRON, hard: 1 },
      ...arm([0.05, 1.34, -0.18], [0.1, 1.42, -0.36], [0.28, 1.56, -0.16], 3),
      { a: [0.25, 1.47, -0.17], b: [0.31, 1.76, -0.12], r: 0.017, col: WOOD, j: 3, hard: 1 },
      { a: [0.22, 1.77, -0.13], b: [0.42, 1.72, -0.09], r: 0.052, col: WOOD, j: 3, hard: 1 },
    ],
  },
  hike: {
    hip: [0, 0.86],
    sh: [0, 1.34],
    L: () => [
      ...body(-0.02, 0.88, 0.05, 1.36),
      ...head(0.08, 1.52),
      ...leg(0, 0.86, 0.05, 0.46, 0, 0, 0.09, 1),
      ...leg(0, 0.86, 0.05, 0.46, 0, 0, -0.09, 2),
      ...arm([0.05, 1.34, 0.19], [0.2, 1.12, 0.24], [0.32, 1.3, 0.17]),
      ...arm([0.05, 1.34, -0.19], [-0.02, 1.1, -0.27], [0.1, 0.9, -0.24]),
      { a: [0.4, 1.24, 0.17], b: [-0.42, 1.56, 0.16], r: 0.02, col: WOOD, hard: 1 },
      { a: [-0.38, 1.8, 0.16], b: [-0.42, 1.56, 0.16], r: 0.012, r2: 0.035, col: IRON, hard: 1 },
      { a: [-0.42, 1.56, 0.16], b: [-0.6, 1.36, 0.16], r: 0.035, r2: 0.012, col: IRON, hard: 1 },
    ],
  },
  carry: {
    hip: [0, 0.86],
    sh: [0, 1.34],
    L: () => [
      ...body(0, 0.88, 0.03, 1.36),
      ...head(0.05, 1.52),
      ...leg(0, 0.86, 0.05, 0.46, 0, 0, 0.09, 1),
      ...leg(0, 0.86, 0.05, 0.46, 0, 0, -0.09, 2),
      ...arm([0.03, 1.34, 0.19], [0.1, 1.55, 0.32], [0.08, 1.8, 0.2]),
      ...arm([0.03, 1.34, -0.19], [0.1, 1.55, -0.32], [0.08, 1.8, -0.2]),
      { c: [0.05, 1.87, 0], s: [0.27, 0.12, 0.27], col: '#a8844c', k: 0.01 },
      { c: [0.05, 1.95, 0.02], s: [0.22, 0.12, 0.21], col: ROCK, k: 0.01 },
      { c: [0.14, 2.02, -0.07], s: [0.1, 0.08, 0.09], col: ROCK, k: 0.01 },
    ],
  },
  look: {
    hip: [0, 0.86],
    sh: [0, 1.34],
    L: () => [
      ...body(0, 0.88, 0.01, 1.36),
      ...head(0.04, 1.52),
      ...leg(0, 0.86, 0.03, 0.46, 0, 0, 0.1),
      ...leg(0, 0.86, 0.02, 0.46, -0.03, 0, -0.1),
      ...arm([0.02, 1.34, 0.19], [0.26, 1.3, 0.24], [0.52, 1.4, 0.22]),
      ...arm([0.02, 1.34, -0.19], [-0.06, 1.1, -0.3], [0.08, 0.96, -0.2]),
    ],
  },
  sari: {
    hip: [0, 0.84],
    sh: [0, 1.3],
    L: () => [
      { a: [0, 0.12, 0], b: [0, 0.8, 0], r: 0.19, r2: 0.14, col: CO, k: 0.05 },
      { a: [0.03, 0.08, 0.07], b: [0.12, 0.06, 0.07], r: 0.04, col: SK },
      { a: [0.03, 0.08, -0.07], b: [0.12, 0.06, -0.07], r: 0.04, col: SK },
      { a: [0, 0.8, 0], b: [0, 1.24, 0], r: 0.13, r2: 0.125, col: CO, k: 0.05 },
      { a: [0, 1.28, -0.13], b: [0, 1.28, 0.13], r: 0.06, col: CO, k: 0.05 },
      { a: [-0.1, 1.28, 0.12], b: [-0.16, 0.5, 0.14], r: 0.09, r2: 0.05, col: CO, k: 0.05 },
      ...head(0.02, 1.46, HAIR),
      ...arm([0, 1.27, 0.18], [0.02, 1.04, 0.23], [0.14, 0.88, 0.18]),
      ...arm([0, 1.27, -0.18], [-0.02, 1.04, -0.23], [0.06, 0.84, -0.22]),
    ],
  },
  shirt: {
    hip: [0, 0.86],
    sh: [0, 1.34],
    L: () => [
      { a: [0, 0.9, 0], b: [0, 1.3, 0], r: 0.14, r2: 0.145, col: CO, k: 0.05 },
      { a: [0, 1.34, -0.14], b: [0, 1.34, 0.14], r: 0.07, col: CO, k: 0.05 },
      ...head(0.02, 1.52, HAIR),
      ...two((s) => [
        { a: [0, 0.86, s * 0.085], b: [0.02, 0.46, s * 0.09], r: 0.09, r2: 0.07, col: '#3b4252', j: s > 0 ? 1 : 2 },
        { a: [0.02, 0.46, s * 0.09], b: [0, 0.08, s * 0.09], r: 0.066, r2: 0.05, col: '#3b4252', j: s > 0 ? 1 : 2 },
        { a: [-0.02, 0.045, s * 0.09], b: [0.14, 0.035, s * 0.09], r: 0.045, col: '#2a2522', j: s > 0 ? 1 : 2 },
      ]),
      ...arm([0, 1.34, 0.2], [-0.02, 1.1, 0.26], [0.08, 0.88, 0.24], 0, CO),
      ...arm([0, 1.34, -0.2], [-0.02, 1.1, -0.26], [0.08, 0.88, -0.24], 0, CO),
    ],
  },
};
// arms and legs turn in the shader. swing: x where in the beat, y how far the legs go, z how hard the arm strikes
const JO = `uniform vec2 uH,uQ;attribute float aJ;attribute vec3 aS;uniform float uT;
float beat(float p){float f=fract(p);return f<.62?mix(0.,1.,smoothstep(0.,.62,f)):mix(1.,0.,pow((f-.62)/.16,2.))*step(f,.78);}
void turn(inout vec3 p,inout vec3 n){float a=0.;vec2 o=uQ;if(aJ>2.5)a=beat(aS.x)*aS.z;else if(aJ>.5){o=uH;a=sin(aS.x*6.283)*aS.y*(aJ>1.5?-1.:1.);}if(a!=0.){float c=cos(a),s=sin(a);p.xy=o+mat2(c,s,-s,c)*(p.xy-o);n.xy=mat2(c,s,-s,c)*n.xy;}}
`;
const inj = (m, k, key) => {
  m.customProgramCacheKey = () => 'folk' + key;
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = U.t;
    s.uniforms.uH = { value: new T.Vector2(...k.hip) };
    s.uniforms.uQ = { value: new T.Vector2(...k.sh) };
    s.vertexShader =
      JO +
      s.vertexShader
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 pp=position;turn(pp,objectNormal);')
        .replace('#include <begin_vertex>', 'vec3 transformed=position,n0=vec3(0.);turn(transformed,n0);')
        .replace(
          '#include <color_vertex>',
          '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nfloat wh=step(.97,min(color.r,min(color.g,color.b)));vColor.rgb=mix(color.rgb*(.75+.5*fract(instanceColor.g*7.+instanceColor.b*3.)),instanceColor.rgb,wh);\n#endif',
        );
  };
  return m;
};
export const COT = ['#e9e0cc', '#d9c7a0', '#c98f4e', '#b9603a', '#e6d8b8', '#a9853f', '#cfc3ae'],
  BRIGHT = ['#d9447c', '#e0742f', '#7a3fa0', '#2f8f8a', '#c93a3a', '#e3a92e', '#3b6fb5', '#e8e2d6'];
const O = new T.Object3D(),
  cc = new T.Color(),
  geos = {};
// n people of one kind, a fine copy for those near the eye and a simple one for the rest. at(how far, whose colour, x,y,z, turn, beat, legs, arm, size) places one
function one(kind, n, cols, q) {
  const k = KIND[kind],
    g = geos[kind + q] || (geos[kind + q] = clay(k.L(), q, 0.03));
  const G = g.clone(),
    m = new T.InstancedMesh(G, inj(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), k, ''), n),
    S = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3);
  G.setAttribute('aS', S);
  S.setUsage(T.DynamicDrawUsage);
  m.customDepthMaterial = inj(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), k, 'd');
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  const pal = cols.map((c) => new T.Color(c));
  for (let i = 0; i < n; i++) m.setColorAt(i, pal[0]);
  m.instanceColor.setUsage(T.DynamicDrawUsage);
  m.dye = (i, id) => m.setColorAt(i, pal[(id * 5) % pal.length]);
  m.put = (i, x, y, z, a, b = 0, legs = 0, arm = 0, s = 1) => {
    O.position.set(x, y, z);
    O.rotation.set(0, a, 0);
    O.scale.setScalar(max(1e-4, s));
    O.updateMatrix();
    m.setMatrixAt(i, O.matrix);
    S.setXYZ(i, b, legs, arm);
  };
  m.cap = n;
  m.done = () => {
    m.count = m.n;
    m.visible = m.n > 0;
    m.instanceMatrix.needsUpdate = true;
    S.needsUpdate = m.instanceColor.needsUpdate = true;
  };
  m.n = 0;
  return m;
}
export function people(kind, n, low, cols = COT, h) {
  const g = new T.Group(),
    N = min(n, low ? 6 : 9),
    a = one(kind, N, cols, h || (low ? 0.06 : 0.05)),
    b = h ? null : one(kind, n, cols, low ? 0.09 : 0.07);
  g.add(a);
  if (b) g.add(b);
  g.start = () => {
    a.n = 0;
    if (b) b.n = 0;
  };
  g.at = (d, id, ...v) => {
    const m = b && (d > 14 || a.n >= N) ? b : a;
    if (m.n < m.cap) {
      m.dye(m.n, id);
      m.put(m.n++, ...v);
    }
  };
  g.done = () => {
    a.done();
    b?.done();
  };
  return g;
}
