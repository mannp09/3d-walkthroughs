// The rooms: 170 of them in one turning cube, each lit from inside, and the same cube again standing in one room of a far bigger one. Then the hall of doors, where every wall is somebody's floor.
import { T, sin, cos, PI, TAU, min, max, abs, hypot, mix, cl, ease, out as eo, pop, rng, many, B, C, S, rb, limb, floor, vc } from '../shared/kit.js';
import { join, mesh } from './fast.js';
import { bendy, bent, U } from './bend.js';
import { cusp, round, wall, trim, fill, dome, chhatri, person, SILK, SK } from './shapes.js';
const V = (x, y, z) => new T.Vector3(x, y, z);
// warm light painted inside a room: strongest near the lamp, none on the outside
export const litM = (key, half, lamp, uL = U.uLit) =>
  bendy(vc({ side: T.DoubleSide, roughness: 0.8 }), {
    key,
    uni: { uL2: uL },
    head: 'uniform float uL2;',
    frag: `float gW=0.;{vec3 b=vP-vec3(0.,${half.toFixed(2)},0.),a=abs(b);float m=${(half - 0.03).toFixed(2)};diffuseColor.rgb*=.86+.24*fb(vP*2.3);if(max(a.x,max(a.y,-b.z))>m){vec2 p=a.x>m?b.zy:a.y>m?b.xz:b.xy;vec3 c=rgb(.87,.75,.57)*(.84+.26*fb(vP*1.6+vR*9.));c*=1.-.3*ln(p.y/.4,.05);c*=1.-.2*ln(p.x/.8+floor(p.y/.4)*.5,.025);vec2 q=vec2(abs(abs(p.x)-.9),p.y+.75);float r=.42-.05*abs(sin(atan(q.y-1.,q.x)*4.)),w=q.y<0.?1.:q.y<1.?max(q.x-.42,-q.y):length(q-vec2(0.,1.))-r;c=mix(c,rgb(.96,.88,.72),1.-smoothstep(.10,.13,abs(w)));gW=1.-smoothstep(-.02,.02,w);c=mix(c,rgb(.35,.2,.1),gW);if(a.y>m){c=rgb(.78,.68,.52)*(.8+.3*fb(vP));gW=0.;}diffuseColor.rgb=c;}}`,
    glow: `{vec3 a=abs(vP-vec3(0.,${half.toFixed(2)},0.));totalEmissiveRadiance+=vec3(1.,.56,.2)*gW*uL2*(.5+.6*vR);vec3 dd=2.-a;float ao=smoothstep(0.,.55,dd.x)*smoothstep(0.,.55,dd.y)+smoothstep(0.,.55,dd.y)*smoothstep(0.,.55,vP.z+2.)*step(dd.x,.2)+smoothstep(0.,.55,dd.x)*smoothstep(0.,.55,vP.z+2.)*step(dd.y,.2);ao=mix(.45,1.,clamp(ao,0.,1.));float ins=ao*(1.-step(${(half - 0.04).toFixed(2)},max(a.x,a.y)));vec3 q=vec3(${lamp.map((x) => x.toFixed(2)).join()})-vP;float d=length(q);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.74,.44)*ins*uL2*(.16+2.6*(.35+.65*abs(dot(normalize(q),vN0)))/(1.+d*d*.42));}`,
  });
// put a seated or standing figure into a room, in its own colours
let FL = true;
export const lite = (x) => (FL = x);
const fig = (k, c, at, a, s = 1, skin = '#96613f') => {
  const f = person(k, FL);
  return [
    { g: f.cloth, c, at, r: [0, a, 0], s },
    { g: f.skin, c: skin, at, r: [0, a, 0], s },
    { g: f.dark, at, r: [0, a, 0], s, keep: 1 },
  ];
};
// join, but figures keep the colours they were made with
export function fuse(L) {
  const own = L.filter((l) => l.keep),
    j = join(L.filter((l) => !l.keep));
  if (!own.length) return j;
  const k = join(own.map((l) => ({ ...l, c: '#fff' }))),
    kc = k.attributes.color.array;
  let o = 0;
  for (const l of own) {
    const a = l.g.attributes.color.array;
    kc.set(a, o);
    o += a.length;
  }
  const g = new T.BufferGeometry(),
    n0 = j.attributes.position.count,
    ix = new Uint32Array(j.index.count + k.index.count);
  for (const n of ['position', 'normal', 'color']) {
    const a = j.attributes[n].array,
      b = k.attributes[n].array,
      c = new Float32Array(a.length + b.length);
    c.set(a);
    c.set(b, a.length);
    g.setAttribute(n, new T.BufferAttribute(c, 3));
  }
  ix.set(j.index.array);
  k.index.array.forEach((v, i) => (ix[j.index.count + i] = v + n0));
  g.setIndex(new T.BufferAttribute(ix, 1));
  return g;
}
export { fig };
const W = 4,
  TH = 0.14; // a room is 4 across, open to +z
const shell = (wall, fl, rug, extra, op) => [
  { g: B(W, TH, W), c: fl, at: [0, TH / 2, 0] },
  { g: B(W, TH, W), c: '#f4e8cf', at: [0, W - TH / 2, 0] },
  { g: B(TH, W, W), c: wall, at: [-W / 2 + TH / 2, W / 2, 0] },
  { g: B(TH, W, W), c: wall, at: [W / 2 - TH / 2, W / 2, 0] },
  { g: B(W, W, TH), c: wall, at: [0, W / 2, -W / 2 + TH / 2] },
  { g: B(2.6, 0.03, 2.2), c: rug, at: [0, TH + 0.015, 0.1] },
  { g: B(2.3, 0.035, 1.9), c: '#e9d2a2', at: [0, TH + 0.017, 0.1] },
  { g: B(2.1, 0.04, 1.7), c: rug, at: [0, TH + 0.02, 0.1] },
  // a gilded edge around the open side
  ...[
    [0, 0.09, W, 0.18],
    [0, W - 0.09, W, 0.18],
  ].map(([x, y, w, h]) => ({ g: B(w, h, 0.2), c: '#e2c48e', at: [x, y, W / 2 - 0.02] })),
  ...[-1, 1].map((s) => ({ g: B(0.18, W, 0.2), c: '#e2c48e', at: [s * (W / 2 - 0.09), W / 2, W / 2 - 0.02] })),
  ...(op ? [] : [{ g: wall0(), at: [0, 0.1, W / 2 - 0.06], c: '#efd9ae' }]),
  { g: B(W - 0.2, 0.08, 0.06), c: '#caa368', at: [0, 1.25, -W / 2 + 0.17] },
  ...extra,
];
const wall0 = () => {
  const P = cusp(3.5, 3.55, { n: 9, d: 0.09, rise: 1.5 }),
    s = new T.Shape();
  s.moveTo(-1.84, 0);
  s.lineTo(-1.84, 3.72);
  s.lineTo(1.84, 3.72);
  s.lineTo(1.84, 0);
  for (let i = P.length - 1; i >= 0; i--) s.lineTo(P[i].x, P[i].y);
  const g = new T.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false });
  return g;
};
const lamp = (x, y, z) => [
    { g: C(0.012, 0.012, W - y, 5), c: '#5a4326', at: [x, (W + y) / 2, z] },
    { g: S(0.15, 10), c: '#fff3d0', at: [x, y, z] },
    { g: C(0.05, 0.2, 0.12, 10), c: '#c99a3e', at: [x, y + 0.16, z] },
  ],
  pic = (x, y, w, h, c) => [
    { g: B(w + 0.14, h + 0.14, 0.05), c: '#c99a3e', at: [x, y, -1.84] },
    { g: B(w, h, 0.06), c, at: [x, y, -1.835] },
  ],
  door = (x, c = '#6b3f26') => [
    { g: fill(cusp(0.9, 2.2, { n: 7 })), c, at: [x, 0.14, -1.85] },
    { g: trim(cusp(0.9, 2.2, { n: 7 }), 0.12, 0.08), c: '#e2c48e', at: [x, 0.14, -1.84] },
  ],
  chair = (x, z, a, c = '#7a4a2a') => [
    { g: B(0.5, 0.07, 0.5), c, at: [x, 0.6, z] },
    { g: B(0.5, 0.6, 0.07), c, at: [x - 0.23 * sin(a), 0.95, z - 0.23 * cos(a)], r: [0, a, 0] },
    ...[
      [-0.2, -0.2],
      [0.2, -0.2],
      [-0.2, 0.2],
      [0.2, 0.2],
    ].map(([u, w]) => ({ g: B(0.06, 0.46, 0.06), c, at: [x + u, 0.37, z + w] })),
  ];
const KIND = [
  shell('#5f8f8a', '#b98a55', '#9c3a2e', [
    ...lamp(0, 2.9, 0.1),
    ...door(-1.1),
    ...pic(0.7, 2.3, 1.2, 0.8, '#d9b98a'),
    { g: C(0.62, 0.62, 0.07, 20), c: '#7a4a2a', at: [0.3, 0.86, 0.1] },
    { g: C(0.09, 0.2, 0.7, 8), c: '#7a4a2a', at: [0.3, 0.5, 0.1] },
    ...chair(-0.65, 0.1, -PI / 2),
    ...chair(1.25, 0.1, PI / 2),
    { g: S(0.1, 8), c: '#e8863a', at: [0.2, 0.98, 0.1] },
    { g: C(0.2, 0.12, 0.09, 10), c: '#f3ece0', at: [0.45, 0.94, 0.15] },
    ...fig('sit', '#d98a1f', [-0.62, 0.5, 0.1], 0, 0.95),
    ...fig('sit', '#7a2f62', [1.22, 0.5, 0.1], PI, 0.95),
  ]),
  shell('#a8483c', '#a87a4a', '#2f5d6b', [
    ...lamp(-0.9, 2.7, 0.5),
    { g: rb(2.1, 0.5, 1.3, 0.1), c: '#7a4a2a', at: [0.6, 0.14, -1] },
    { g: rb(2, 0.3, 1.24, 0.12), c: '#f3ead8', at: [0.6, 0.6, -1] },
    { g: rb(1.2, 0.12, 1.28, 0.08), c: '#e0b23c', at: [1, 0.86, -1] },
    { g: rb(0.4, 0.2, 0.9, 0.1), c: '#fff6e6', at: [-0.2, 0.88, -1] },
    ...[-0.4, 1.6].flatMap((x) => [-1.6, -0.42].map((z) => ({ g: C(0.04, 0.05, 2.5, 7), c: '#c99a3e', at: [x, 1.4, z] }))),
    { g: B(2.2, 0.08, 1.4), c: '#e0b23c', at: [0.6, 2.65, -1] },
    { g: B(2.2, 0.34, 0.04), c: '#efc46a', at: [0.6, 2.5, -0.32] },
    ...pic(-1.1, 2.1, 0.7, 0.9, '#dcc090'),
    ...fig('sari', '#2f7a55', [-1, 0.14, 0.5], 1.1),
  ]),
  shell('#e0b56a', '#8f6238', '#7a2f3c', [
    ...lamp(0.5, 3, 0.2),
    ...[0, 1, 2, 3, 4].map((i) => ({ g: B(1.7, 0.06, 0.4), c: '#5b3a22', at: [-0.8, 0.3 + i * 0.62, -1.62] })),
    { g: B(0.07, 2.8, 0.42), c: '#5b3a22', at: [-1.66, 1.5, -1.62] },
    { g: B(0.07, 2.8, 0.42), c: '#5b3a22', at: [0.05, 1.5, -1.62] },
    ...[...Array(40)].map((_, i) => ({
      g: B(0.13, 0.42 + 0.1 * sin(i * 7.3), 0.28),
      c: ['#7a2f3c', '#2f5d6b', '#c99a3e', '#efe3cc', '#4f7f66'][(i * 7) % 5],
      at: [-1.5 + (i % 10) * 0.155, 0.56 + floor(i / 10) * 0.62, -1.6],
    })),
    { g: rb(1.2, 0.08, 0.7, 0.05), c: '#6b3f26', at: [1, 0.86, -0.2] },
    { g: B(0.08, 0.75, 0.6), c: '#6b3f26', at: [0.5, 0.5, -0.2] },
    { g: B(0.08, 0.75, 0.6), c: '#6b3f26', at: [1.5, 0.5, -0.2] },
    { g: B(0.4, 0.03, 0.3), c: '#fff6e6', at: [0.95, 0.95, -0.2] },
    ...fig('stand', '#efe3cc', [0.1, 0.14, 0.4], -0.6),
  ]),
  shell('#4e6e94', '#c39a62', '#b5302c', [
    ...lamp(0, 3, -0.2),
    ...door(1.15, '#7a4a2a'),
    { g: rb(2, 0.36, 0.8, 0.12), c: '#b5302c', at: [-0.6, 0.14, -1.2] },
    { g: rb(2, 0.7, 0.22, 0.1), c: '#c9493c', at: [-0.6, 0.3, -1.62] },
    { g: rb(0.4, 0.24, 0.4, 0.1), c: '#e0b23c', at: [-1.3, 0.5, -1.15] },
    { g: rb(0.4, 0.24, 0.4, 0.1), c: '#2f7a55', at: [0.1, 0.5, -1.15] },
    ...pic(-0.6, 2.3, 1.4, 0.9, '#e6cfa0'),
    ...fig('sit', '#efe3cc', [-0.7, 0.36, -1.1], -PI / 2),
    { g: S(0.26, 12), c: '#a8622c', at: [-0.05, 0.4, 0.4] },
    { g: limb([-0.05, 0.5, 0.4], [1.2, 1.35, 0.4], 0.045, 0.035), c: '#7a4a2a' },
    ...fig('sit', '#1f6a78', [-0.4, 0.16, 0.45], 0),
  ]),
  // stairs that go round the four walls and never stop climbing
  shell('#d9c39c', '#e8dcc4', '#c39a62', [
    ...lamp(0, 2.6, 0),
    ...[...Array(32)].map((_, i) => {
      const s = floor(i / 8),
        k = i % 8,
        q = -1.5 + k * 0.375,
        h = 0.3 + i * 0.095,
        [x, z, w, d] = [
          [q, 1.5, 0.375, 0.7],
          [1.5, -q, 0.7, 0.375],
          [-q, -1.5, 0.375, 0.7],
          [-1.5, q, 0.7, 0.375],
        ][s];
      return { g: B(w, 0.14, d), c: i % 2 ? '#fff6e6' : '#dcb882', at: [x, h, z] };
    }),
    ...fig('walk', '#b5302c', [-0.6, 0.62, 1.5], 0, 0.8),
    ...fig('sari', '#e0b23c', [1.5, 1.38, 0.3], PI / 2, 0.8),
    ...fig('walk', '#34508e', [0.5, 2.05, -1.5], PI, 0.8),
  ]),
  shell(
    '#2f5d6b',
    '#7d5636',
    '#8a3a2e',
    [
      ...door(-1.2),
      ...door(1.2),
      { g: trim(cusp(1.2, 2.6, { n: 9 }), 0.16, 0.08), c: '#e2c48e', at: [0, 0.14, -1.84] },
      { g: fill(cusp(1.2, 2.6, { n: 9 })), c: '#f6c56a', at: [0, 0.14, -1.85] },
    ],
    1,
  ),
];
// the cube: 152 rooms on the outside, 18 within. Whole layers turn, one after another
const N = 6;
export function cube(low) {
  const g = new T.Group(),
    R = rng(61),
    cells = [],
    h = (N - 1) / 2;
  let inner = 0;
  for (let x = 0; x < N; x++)
    for (let y = 0; y < N; y++)
      for (let z = 0; z < N; z++) {
        const p = V(x - h, y - h, z - h),
          m = max(abs(p.x), abs(p.y), abs(p.z));
        if (m < 2.5 && inner++ >= 18) continue;
        const f = [];
        if (abs(p.z) === h) f.push(p.z > 0 ? 0 : 2);
        if (abs(p.x) === h) f.push(p.x > 0 ? 1 : 3);
        if (abs(p.y) === h) f.push(p.y > 0 ? 4 : 5);
        const face = f.length ? f[floor(R() * f.length)] : 0,
          q = new T.Quaternion();
        if (face < 4) q.setFromAxisAngle(V(0, 1, 0), (face * PI) / 2);
        else q.setFromAxisAngle(V(1, 0, 0), face === 4 ? -PI / 2 : PI / 2);
        if (face >= 4) q.multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), (floor(R() * 4) * PI) / 2));
        cells.push({ p, q, k: floor(R() * 5), r: R() });
      }
  // the big cube has an empty room at the front, where the small cube stands
  const HOME = cells.findIndex((c) => c.p.x === 0.5 && c.p.y === -0.5 && c.p.z === 2.5);
  cells[HOME].k = 5;
  cells[HOME].q.identity();
  cells[HOME].r = 1;
  const MV = [
      [V(0, 1, 0), 'y', 2.5, 1],
      [V(0, 1, 0), 'y', -1.5, -1],
      [V(0, 1, 0), 'y', 0.5, 1],
      [V(1, 0, 0), 'x', -2.5, 1],
      [V(1, 0, 0), 'x', 1.5, -1],
      [V(0, 0, 1), 'z', -1.5, 1],
      [V(0, 1, 0), 'y', 1.5, -1],
      [V(1, 0, 0), 'x', 2.5, 1],
    ],
    ST = [cells.map((c) => ({ p: c.p.clone(), q: c.q.clone() }))];
  for (const [ax, k, l, d] of MV) {
    const r = new T.Quaternion().setFromAxisAngle(ax, (d * PI) / 2);
    ST.push(
      ST.at(-1).map((c) =>
        abs(c.p[k] - l) < 0.1
          ? { p: c.p.clone().applyQuaternion(r).multiplyScalar(2).round().multiplyScalar(0.5), q: r.clone().multiply(c.q), on: 1 }
          : { p: c.p, q: c.q },
      ),
    );
  }
  const uL = { value: 1 },
    M = litM('room', 2, [0, 2.6, 0.1], uL),
    MS = KIND.map((K, k) => {
      const L = cells.map((c, i) => i).filter((i) => cells[i].k === k),
        q = new T.InstancedMesh(fuse(K), M, Math.max(1, L.length));
      q.L = L;
      q.castShadow = q.receiveShadow = true;
      g.add(q);
      return q;
    }),
    big = new T.Group();
  for (const q of MS) {
    const b = new T.InstancedMesh(q.geometry, M, q.count);
    b.L = q.L;
    b.castShadow = false;
    b.receiveShadow = true;
    big.add(b);
  }
  const O = new T.Object3D(),
    K = 9.4,
    gap = 1.04,
    Q = new T.Quaternion(),
    P = new T.Vector3(),
    up = V(0, -W / 2, 0);
  // s: 0 spread wide, 1 stacked. m: how many turns have been made, 2.5 is halfway through the third
  const set = (grp, s, m) => {
    const i0 = cl(floor(m), 0, MV.length - 1),
      f = ease(0, 1, m - i0),
      [ax, k, l, d] = MV[i0];
    Q.setFromAxisAngle(ax, ((d * PI) / 2) * f);
    for (const q of grp.children)
      q.L.forEach((i, j) => {
        const c = ST[i0][i],
          on = abs(c.p[k] - l) < 0.1,
          e = ease(cells[i].r * 0.45, 0.55 + cells[i].r * 0.45, s);
        P.copy(c.p).multiplyScalar(W * gap * mix(1.24 + cells[i].r * 0.2, 1, e));
        O.quaternion.copy(c.q);
        if (on && m > i0) {
          P.applyQuaternion(Q);
          O.quaternion.premultiply(Q);
        }
        O.position.copy(up).applyQuaternion(O.quaternion).add(P);
        O.scale.setScalar(1);
        O.updateMatrix();
        q.setMatrixAt(j, O.matrix);
        q.instanceMatrix.needsUpdate = true;
      });
  };
  g.home = cells[HOME].p.clone().multiplyScalar(W * gap * K);
  big.scale.setScalar(K);
  big.position.copy(g.home).negate();
  const out = new T.Group();
  out.add(g, big);
  out.big = big;
  out.small = g;
  out.L = uL;
  out.set = (s, m) => {
    set(g, s, m);
    set(big, 1, m);
  };
  // until the camera backs out of it, the only big room anyone can see is the one we are standing in
  const one = new T.InstancedMesh(MS[5].geometry, M, 1);
  {
    const j = MS[5].L.indexOf(HOME);
    out.far = (v) => {
      for (const b of big.children) b.visible = b === one ? !v : v;
      if (!v) {
        big.children[5].getMatrixAt(j, O.matrix);
        one.setMatrixAt(0, O.matrix);
        one.instanceMatrix.needsUpdate = true;
      }
    };
  }
  one.receiveShadow = true;
  one.L = [];
  big.add(one);
  bent(out);
  return out;
}
// the corridor of doors: room after room, an arch in every wall, floor and ceiling, each one opening on its own ground and its own sky
export function doors(low) {
  const g = new T.Group(),
    D = 7,
    n = 14,
    R = rng(88),
    P = cusp(4.3, 5.9, { n: 11, d: 0.12, rise: 2.7 }),
    pan = join(
      [
        { g: wall(P, D, D, 0.4), c: '#fff' },
        { g: trim(P, 0.3, 0.16, 20), at: [0, 0, 0.24], c: '#e2b765' },
        { g: trim(P, 0.3, 0.16, 20), at: [0, 0, -0.24], c: '#e2b765' },
        { g: B(D, 0.24, 0.6), at: [0, D - 0.4, 0], c: '#e6c58e' },
        { g: B(D, 0.5, 0.56), at: [0, 0.25, 0], c: '#d9b98a' },
      ]
        .filter((x, i) => i < 4)
        .concat([-1, 1].map((s) => ({ g: B(1.3, 0.5, 0.56), at: [s * 2.85, 0.25, 0], c: '#d9b98a' }))),
    );
  const M = bendy(vc({ side: T.DoubleSide, roughness: 0.75 }), {
    key: 'doorway',
    frag: `{vec3 c=diffuseColor.rgb;float cid=floor(vP.y/.35);c*=.80+.34*fb(vP*1.4+vR*7.);if(abs(vN0.z)>.5&&abs(vP.z)<.22){c*=1.+.16*(h31(vec3(cid,floor(vP.x/.8+cid*.5),2.))-.5);c*=1.-.3*ln(vP.y/.35,.04);c*=1.-.2*ln(vP.x/.8+cid*.5,.02);
  vec2 q=vec2(abs(vP.x)-2.98,mod(vP.y,1.)-.5);float r=length(q),a=atan(q.y,q.x);float fl=r-.17-.05*cos(a*8.);if(vP.y>.6&&vP.y<6.4)c=mix(c,mix(rgb(.30,.50,.52),rgb(.95,.84,.58),step(r,.08)),(1.-smoothstep(-.01,.01,fl))*.7);}
  float e=min(min(3.5-abs(vP.x),vP.y),7.-vP.y);c*=mix(.36,1.,smoothstep(-.1,1.5,e));diffuseColor.rgb=c;}`,
    glow: '{vec3 q=vP-vec3(0.,3.5,3.);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.80,.56)*(.07+1.15/(1.+dot(q,q)*.2));}',
  });
  const L = [],
    vis = [[], [], [], []],
    ppl = [[], []],
    lam = [],
    O = new T.Object3D(),
    mat = (p, q, s = 1) => {
      O.position.copy(p);
      O.quaternion.copy(q);
      O.scale.setScalar(s);
      O.updateMatrix();
      return O.matrix.clone();
    },
    ax = V(0, 0, 1),
    TINT = ['#f0e3ca', '#e6c3b0', '#cbdad3', '#efdcb4', '#e8d2c8', '#dadfc4'];
  for (let i = 0; i < n; i++) {
    const z = -i * D,
      c = TINT[i % 6],
      roll = floor(R() * 4);
    // the wall ahead, turned so its door stands on whichever side is down in there
    {
      const q = new T.Quaternion().setFromAxisAngle(ax, (roll * PI) / 2),
        p = V(0, -D / 2, 0).applyQuaternion(q);
      p.z = z - D / 2;
      L.push({ m: mat(p, q), c });
    }
    for (let s = 0; s < 4; s++) {
      const side = new T.Quaternion().setFromAxisAngle(ax, (s * PI) / 2),
        face = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -PI / 2),
        spin = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), (floor(R() * 4) * PI) / 2);
      if (i === 8 && s === 1) spin.setFromAxisAngle(V(0, 1, 0), -PI / 2);
      // panel lies on this side of the corridor: its own up points along the wall
      const q = side.clone().multiply(spin).multiply(face),
        mid = V(0, -D / 2, 0).applyQuaternion(side);
      mid.z = z;
      const p = V(0, -D / 2, 0)
        .applyQuaternion(q)
        .add(mid);
      L.push({ m: mat(p, q), c });
      const k = i === 8 && s === 1 ? 3 : (i + s * 3 + floor(R() * 2)) % 4;
      vis[k].push(mat(p, q));
      if ((i + s) % 3 === 0 && i !== 8) {
        const w = side.clone().multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), R() * 6.28)),
          pp = V((R() < 0.5 ? -1 : 1) * 2.85, -D / 2 + 0.22, (R() - 0.5) * 2).applyQuaternion(side);
        pp.z += z;
        ppl[(i + s) % 2].push({ m: mat(pp, w, 1.05), c: SILK[floor(R() * 10)], k: SK[floor(R() * 5)] });
      }
    }
    {
      const q = new T.Quaternion().setFromAxisAngle(ax, (((i * 3) % 4) * PI) / 2 + PI / 4),
        p = V(0, (D / 2) * 1.28, 0).applyQuaternion(q);
      p.z = z + D * 0.18;
      lam.push(mat(p, q));
    }
  }
  const inst = (geo, m, A, cast = true) => {
    const I = new T.InstancedMesh(geo, m, A.length);
    A.forEach((a, i) => {
      I.setMatrixAt(i, a.m || a);
      if (a.c) I.setColorAt(i, new T.Color(a.c));
    });
    I.castShadow = cast;
    I.receiveShadow = true;
    g.add(I);
    return I;
  };
  inst(pan, M, L).renderOrder = -1;
  // what is behind the doors: a day garden, a night with a moon, a hall of lamps, a desert evening
  const sk = (top, bot, ex = '') =>
      bendy(new T.MeshBasicMaterial({ color: '#fff', side: T.DoubleSide }), {
        frag: `{float y=clamp(vP.y/7.,0.,1.);vec3 c=mix(${bot},${top},pow(y,.7));${ex}diffuseColor.rgb=c;}`,
      }),
    dom = (() => {
      const q = new T.SphereGeometry(9, 20, 12, 0, PI, 0, PI / 2);
      q.rotateY(PI);
      q.scale(0.385, 0.78, 1.2);
      return q;
    })(),
    gr = (c) => ({
      g: (() => {
        const q = new T.CircleGeometry(9, 20, PI, PI);
        q.rotateX(PI / 2);
        q.scale(0.385, 1, 1.2);
        return q;
      })(),
      c,
      at: [0, 0.02, 0],
    });
  const SKY = [
    sk('rgb(.30,.58,.86)', 'rgb(.93,.92,.84)', 'c=mix(c,vec3(1.),smoothstep(.5,.75,fb(vP*.5))*.7);'),
    sk(
      'rgb(.05,.08,.24)',
      'rgb(.24,.27,.50)',
      '{vec3 q=normalize(vP+vec3(0.,1.,0.))*26.,i=floor(q);c+=step(.94,h31(i))*smoothstep(.22,.05,length(fract(q)-.5))*.9;}c=mix(c,rgb(1.,.96,.84),1.-smoothstep(1.,1.08,length(vP-vec3(1.2,5.,-9.6))));',
    ),
    sk('rgb(.98,.70,.34)', 'rgb(1.,.90,.66)'),
    sk('rgb(.48,.34,.52)', 'rgb(1.,.62,.36)', 'c=mix(c,rgb(1.,.93,.70),1.-smoothstep(.9,1.,length(vP-vec3(-1.4,2.4,-10.4))));'),
  ];
  const cyp = (x, z, h, c) => ({ g: S(1, 9), at: [x, h * 0.5, z], s: [h * 0.17, h * 0.5, h * 0.17], c }),
    SC = [
      [
        gr('#7f9f4c'),
        cyp(-2.1, -3.2, 5.6, '#4f7a3a'),
        cyp(2.1, -3.6, 6, '#4a7036'),
        { g: C(0.9, 1.1, 0.5, 12), at: [0, 0.25, -4.4], c: '#f3ece0' },
        { g: C(0.12, 0.16, 1.8, 8), at: [0, 1.1, -4.4], c: '#f3ece0' },
        { g: C(0.8, 0.2, 0.3, 12), at: [0, 1.9, -4.4], c: '#f3ece0' },
        { g: S(1, 10), at: [-1, 0.5, -3.6], s: [0.8, 0.6, 0.8], c: '#c2495a' },
        { g: S(1, 10), at: [1.2, 0.4, -3], s: [0.7, 0.5, 0.7], c: '#e0a23a' },
        { g: B(1.6, 0.05, 9), c: '#e6cfa6', at: [0, 0.05, -4.5] },
      ],
      [gr('#39476a'), { g: chhatri(8, true), at: [0, 0, -4.4], s: 3, c: '#cdbfd0' }, cyp(-2.4, -5, 4.2, '#24324a'), cyp(2.4, -4.4, 4.6, '#24324a')],
      [
        gr('#d99a5a'),
        ...[-2.4, -0.9, 0.9, 2.4].map((x) => ({ g: C(0.22, 0.26, 5, 10), at: [x, 2.5, -4], c: '#fff2d8' })),
        ...[-1.6, 0, 1.6].map((x) => ({ g: S(0.3, 10), at: [x, 4, -4], c: '#fff8e0' })),
        { g: B(5.6, 0.5, 0.6), at: [0, 5.1, -4], c: '#f3d9a6' },
        { g: chhatri(8, true), at: [0, 5.3, -4], s: 1.4, c: '#e8c48c' },
      ],
      [
        gr('#d9a266'),
        { g: S(1, 14), at: [-1.6, 0, -6], s: [1.8, 1.2, 2], c: '#e0a868' },
        { g: S(1, 14), at: [1.7, 0, -7], s: [1.6, 1.6, 2], c: '#cf935a' },
        { g: chhatri(8, true), at: [0.3, 0.6, -4.6], s: 2.8, c: '#c98f62' },
      ],
    ],
    VM = bendy(vc({ side: T.DoubleSide }), { key: 'vista', glow: 'totalEmissiveRadiance+=diffuseColor.rgb*.5;' });
  vis.forEach((A, k) => {
    if (!A.length) return;
    inst(dom, SKY[k], A, false);
    inst(join(SC[k]), VM, A, false);
  });
  ppl.forEach((A, k) => {
    const f = person(k ? 'sari' : 'stand');
    inst(f.cloth, VM, A, false);
    inst(
      f.skin,
      VM,
      A.map((a) => ({ m: a.m, c: a.k })),
      false,
    );
    inst(
      f.dark,
      VM,
      A.map((a) => a.m),
      false,
    );
  });
  inst(
    join([
      { g: C(0.02, 0.02, 1.4, 6), at: [0, -0.7, 0], c: '#8a6428' },
      { g: C(0.1, 0.42, 0.5, 10), at: [0, -1.5, 0], c: '#d9a441' },
      { g: S(0.3, 12), at: [0, -1.85, 0], c: '#fff6dc' },
    ]),
    bendy(vc(), { key: 'lampm', glow: 'totalEmissiveRadiance+=diffuseColor.rgb*(vP.y<-1.6?1.6:.35);' }),
    lam,
    false,
  );
  g.D = D;
  g.n = n;
  bent(g);
  return g;
}
