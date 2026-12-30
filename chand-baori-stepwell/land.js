// The dry land: cracked ground, the piece that sinks to show what is under it, thorn trees, a mud village, low hills, camels, birds, and the monsoon.
import { T, sin, cos, PI, TAU, D, min, max, abs, hypot, floor, cl, mix, ease, join, limb, mesh, vc, rb, C, S, rng } from '../shared/kit.js';
const twig = (a, b, r, r2 = r) => {
  const A = new T.Vector3(...a),
    d = new T.Vector3(...b).sub(A),
    g = new T.CylinderGeometry(r2, r, d.length() * 1.06, 5, 1, true);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()));
  g.translate(...A.addScaledVector(d, 0.5).toArray());
  return g;
};
import { U, NOISE, earth, soil, mud, stone, CX, CZ, W0 } from './skin.js';
const vert = (x0, y0, x1, y1) => new T.PlaneGeometry(x1 - x0, y1 - y0).translate((x0 + x1) / 2, (y0 + y1) / 2, 0);
// leaves as small diamonds scattered in clumps, lit as if the whole crown were round
function leaves(n, clumps, size, seed, [cx, cy, cz], tint = ['#6f7f3c', '#8a9448', '#56682f']) {
  const R = rng(seed),
    p = [],
    nn = [],
    c = [],
    K = new T.Color(),
    v = new T.Vector3(),
    e = new T.Euler(),
    o = new T.Vector3();
  for (let i = 0; i < n; i++) {
    const q = clumps[i % clumps.length],
      a = R() * TAU,
      b = Math.acos(2 * R() - 1),
      r = R() ** 0.45;
    o.set(q[0] + q[3] * r * sin(b) * cos(a), q[1] + q[4] * r * cos(b), q[2] + q[3] * r * sin(b) * sin(a));
    e.set(R() * 6, R() * 6, R() * 6);
    const s = size * (0.7 + R() * 0.7);
    const N = new T.Vector3(
      (o.x - cx) * 0.6 + (o.x - q[0]) / q[3],
      (o.y - cy) * 0.7 + (o.y - q[1]) / q[4] + 0.35,
      (o.z - cz) * 0.6 + (o.z - q[2]) / q[3],
    ).normalize();
    K.set(tint[floor(R() * tint.length)]).multiplyScalar(0.62 + 0.5 * cl(((o.y - q[1]) / q[4]) * 0.5 + 0.5) + R() * 0.12);
    const P = [
      [0, -1],
      [0.42, 0],
      [0, 1],
      [-0.42, 0],
    ].map(([x, y]) =>
      v
        .set(x * s, y * s, 0)
        .applyEuler(e)
        .add(o)
        .toArray(),
    );
    for (const k of [0, 1, 2, 0, 2, 3]) {
      p.push(...P[k]);
      nn.push(N.x, N.y, N.z);
      c.push(K.r, K.g, K.b);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  return g;
}
const LEAF = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: T.DoubleSide });
LEAF.onBeforeCompile = (s) => {
  s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
};
// a thorn tree: thin twisted trunk, flat wide crown
function thorn(seed, n) {
  const R = rng(seed),
    W = [],
    K = [],
    top = 1.5 + R() * 0.5;
  W.push({ g: twig([0, -0.1, 0], [0.12, top * 0.6, 0.05], 0.17, 0.12) }, { g: twig([0.12, top * 0.6, 0.05], [0.02, top, -0.04], 0.125, 0.1) });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + R() * 0.6,
      r = 1.1 + R() * 1.0,
      y = top + 1.2 + R() * 0.7,
      m = [cos(a) * r * 0.45, top + 0.55 + R() * 0.2, sin(a) * r * 0.45],
      e = [cos(a) * r, y, sin(a) * r];
    W.push({ g: twig([0.02, top, -0.04], m, 0.075, 0.05) }, { g: twig(m, e, 0.05, 0.02) });
    K.push([e[0], y + 0.05, e[2], 0.95 + R() * 0.35, 0.34 + R() * 0.12]);
    if (i % 2) K.push([m[0], y + 0.25, m[2], 0.8, 0.36]);
  }
  return [join(W.map((w) => ({ ...w, c: '#6b5038' }))), leaves(n, K, 0.16, seed + 5, [0, top + 0.6, 0])];
}
// the big neem by the gate
function neem(n) {
  const R = rng(41),
    W = [],
    K = [];
  W.push({ g: limb([0, -0.3, 0], [0.25, 1.7, 0.1], 0.5, 0.36) }, { g: limb([0.25, 1.7, 0.1], [0.1, 3.0, 0], 0.37, 0.3) });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + R() * 0.5;
    W.push({ g: limb([cos(a) * 0.75, -0.15, sin(a) * 0.75], [0.1, 0.8, 0], 0.12, 0.22) });
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU * 2.0 + R() * 0.5,
      r = 2.2 + R() * 1.9,
      y = 4.6 + R() * 2.9,
      m = [cos(a) * r * 0.4, 3.8 + R() * 0.8, sin(a) * r * 0.4],
      e = [cos(a) * r, y, sin(a) * r];
    W.push({ g: limb([0.1, 2.9, 0], m, 0.2, 0.13) }, { g: limb(m, e, 0.13, 0.04) });
    K.push([e[0], y + 0.3, e[2], 1.5 + R() * 0.6, 1.0 + R() * 0.4]);
    for (let j = 0; j < 2; j++) {
      const b = a + (j - 0.5) * 1.5;
      K.push([cos(b) * r * 0.72, y + 0.7 + R() * 1.0, sin(b) * r * 0.72, 1.3 + R() * 0.5, 0.95]);
    }
  }
  K.push([0, 7.6, 0, 2.0, 1.1], [0.4, 6.6, 0.4, 1.8, 1.0]);
  return [join(W.map((w) => ({ ...w, c: '#6e533c' }))), leaves(n, K, 0.17, 77, [0, 5.6, 0], ['#5f7a35', '#77903f', '#4b642b', '#8c9c4a'])];
}
const MX = new T.Matrix4(),
  Q = new T.Quaternion(),
  E = new T.Euler(),
  PV = new T.Vector3(),
  SV = new T.Vector3(),
  UP = new T.Vector3(0, 1, 0);
const inst = (g, m, n, cast = true) => {
  const I = new T.InstancedMesh(g, m, n);
  I.frustumCulled = false;
  I.castShadow = cast;
  I.receiveShadow = true;
  return I;
};
export function land(low) {
  const g = new T.Group(),
    R = rng(23),
    free = (x, z) =>
      hypot(x, z) > 33 &&
      !(abs(x) < CX + 2 && z > -6 && z < CZ + 3) &&
      !(abs(x) < 9 && z > 0 && z < 110) &&
      !(abs(x) < 17 && z < 0 && z > -150) &&
      !(abs(x) < 6);
  const flat = new T.PlaneGeometry(6000, 6000).rotateX(-PI / 2),
    top = new T.Mesh(flat, earth(false));
  top.receiveShadow = true;
  g.add(top);
  // the slab and the faces it leaves behind
  const SL = new T.Group(),
    st = new T.Mesh(new T.PlaneGeometry(CX * 2, CZ).rotateX(-PI / 2).translate(0, 0, CZ / 2), earth(true));
  st.receiveShadow = true;
  SL.add(st);
  g.add(SL);
  const so = soil(),
    face = new T.Mesh(vert(-CX, -26, CX, 0), so),
    sideL = new T.Mesh(new T.PlaneGeometry(CZ, 26).rotateY(PI / 2).translate(-CX, -13, CZ / 2), so),
    sideR = new T.Mesh(new T.PlaneGeometry(CZ, 26).rotateY(-PI / 2).translate(CX, -13, CZ / 2), so);
  face.receiveShadow = true;
  g.add(face, sideL, sideR);
  // the water in the round well where it is cut open
  const WF = new T.Mesh(
    vert(-1, -1, 1, 0),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { t: U.t, h: { value: 1 } },
      vertexShader: 'varying vec2 u;varying vec3 w;void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader:
        'varying vec2 u;varying vec3 w;uniform float t,h;' +
        NOISE.split('vec3 zb')[0] +
        'void main(){float d=(1.-u.y)*h;float r=zn(w.xy*vec2(1.6,.9)+vec2(t*.3,-t*.2))*zn(w.xy*3.1-t*.4);vec3 c=mix(vec3(.16,.50,.52),vec3(.03,.17,.22),clamp(d/7.,0.,1.))+r*.16;c=mix(c,vec3(.75,.95,.95),smoothstep(.09,.02,d));gl_FragColor=vec4(c,.86);\n#include <colorspace_fragment>\n}',
    }),
  );
  WF.position.z = 0.02;
  WF.renderOrder = 3;
  g.add(WF);
  // trees
  const TR = [thorn(3, low ? 260 : 420), thorn(8, low ? 260 : 420), thorn(14, low ? 260 : 420)],
    bark = vc(),
    at = [[], [], []];
  let n = 0,
    tries = 0;
  while (n < (low ? 60 : 105) && tries++ < 4000) {
    const a = R() * TAU,
      r = 36 + R() ** 1.6 * 330,
      x = cos(a) * r,
      z = sin(a) * r;
    if (!free(x, z)) continue;
    at[n % 3].push([x, z, R() * TAU, 0.95 + R() * 0.75]);
    n++;
  }
  for (const q of [
    [-14.5, -24, 1, 1.35],
    [15.5, -27, 2, 1.2],
    [-23, -34, 4, 1.5],
    [27, -19, 3, 1.25],
    [-29, -14, 0.4, 1.2],
  ])
    at[0].push(q);
  const TI = [];
  TR.forEach(([w, l], i) => {
    for (const [geo, m] of [
      [w, bark],
      [l, LEAF],
    ]) {
      const I = inst(geo, m, at[i].length);
      at[i].forEach(([x, z, a, s], j) => I.setMatrixAt(j, MX.compose(PV.set(x, 0, z), Q.setFromAxisAngle(UP, a), SV.set(s, s * 0.98, s))));
      g.add(I);
      if (i === 0) TI.push(I);
    }
  });
  const NE = new T.Group(),
    [nw, nl] = neem(low ? 1500 : 3000);
  for (const [q, m] of [
    [nw, bark],
    [nl, LEAF],
  ]) {
    const M = new T.Mesh(q, m);
    M.castShadow = M.receiveShadow = true;
    NE.add(M);
  }
  NE.position.set(-8.6, 0, 29.8);
  NE.scale.setScalar(1.15);
  g.add(NE);
  const NB = NE.clone();
  NB.position.set(30.5, 0, -9);
  NB.rotation.y = 2;
  NB.scale.setScalar(1.0);
  g.add(NB);
  // dry tufts of grass and small stones
  const tuft = () => {
      const p = [],
        nn = [],
        c = [],
        q = rng(6);
      for (let i = 0; i < 11; i++) {
        const a = q() * TAU,
          r = q() * 0.1,
          l = 0.2 + q() * 0.26,
          b = 0.12 + q() * 0.22,
          x = cos(a) * r,
          z = sin(a) * r,
          dx = cos(a),
          dz = sin(a);
        p.push(x - dz * 0.014, 0, z + dx * 0.014, x + dz * 0.014, 0, z - dx * 0.014, x + dx * b, l, z + dz * b);
        for (let k = 0; k < 3; k++) {
          nn.push(dx * 0.3, 0.95, dz * 0.3);
          const s = k === 2 ? 1 : 0.6;
          c.push(0.78 * s, 0.62 * s, 0.32 * s);
        }
      }
      const G = new T.BufferGeometry();
      G.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      G.setAttribute('normal', new T.Float32BufferAttribute(nn, 3));
      G.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      return G;
    },
    TG = tuft(),
    TM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide }),
    scat = (cnt, ok, f) => {
      const L = [];
      let k = 0;
      while (L.length < cnt && k++ < cnt * 30) {
        const a = R() * TAU,
          r = f(R()),
          x = cos(a) * r,
          z = sin(a) * r;
        if (ok(x, z)) L.push([x, z, R() * TAU, 0.8 + R() * 1.2]);
      }
      const I = inst(TG, TM, L.length, false);
      L.forEach(([x, z, a, s], j) => I.setMatrixAt(j, MX.compose(PV.set(x, 0, z), Q.setFromAxisAngle(UP, a), SV.set(s, s * 0.9, s))));
      I.L = L;
      return I;
    };
  const far = scat(
      low ? 700 : 1500,
      (x, z) => hypot(x, z) > 30 && !(abs(x) < CX && z > 0 && z < CZ),
      (r) => 28 + r ** 1.5 * 170,
    ),
    inF = scat(
      170,
      (x, z) => z > 0.7 && z < CZ && hypot(x, z) > 5.5,
      (r) => 4 + r * 26,
    ),
    inB = scat(
      170,
      (x, z) => z < -0.7 && hypot(x, z) > 5.5 && abs(x) < 30,
      (r) => 4 + r * 26,
    );
  g.add(far, inB);
  SL.add(inF);
  const PB = new T.IcosahedronGeometry(0.12, 0).scale(1.3, 0.6, 1),
    pebM = new T.MeshStandardMaterial({ color: '#a98962', roughness: 0.95, flatShading: true }),
    peb = inst(PB, pebM, 220, false);
  for (let j = 0; j < 220; j++) {
    const a = R() * TAU,
      r = 24 + R() * 40,
      x = cos(a) * r,
      z = sin(a) * r,
      s = 0.5 + R() * 1.4;
    peb.setMatrixAt(j, MX.compose(PV.set(x, 0.02, abs(x) < CX && z > 0 && z < CZ ? CZ + 3 + R() * 9 : z), Q.setFromAxisAngle(UP, a * 5), SV.setScalar(s)));
  }
  g.add(peb);
  // the village: flat roofed mud houses round yards, round huts with thatch, a few pots and beds outside
  {
    const L = [],
      house = (x, z, a, w, d, h, c) => {
        const o = (q, X, y, Z, col, s) =>
          L.push({ g: q, at: [x + cos(a) * X + sin(a) * Z, y, z - sin(a) * X + cos(a) * Z], r: [0, a, 0], c: col, s: s || [1, 1, 1] });
        o(rb(w, h, d, 0.25, 0.1), 0, 0, 0, c);
        o(rb(w + 0.25, 0.28, d + 0.25, 0.25, 0.07), 0, h - 0.05, 0, '#d8b585');
        o(rb(w - 0.5, 0.1, d - 0.5, 0.1, 0.02), 0, h + 0.1, 0, '#a98058');
        o(rb(1.0, 2.0, 0.12, 0.05, 0.02), -w * 0.18, 0, d / 2 + 0.0, '#3a271a');
        o(rb(1.3, 0.16, 0.22, 0.05, 0.03), -w * 0.18, 2.0, d / 2 + 0.02, '#8a6440');
        o(rb(0.55, 0.5, 0.1, 0.05, 0.02), w * 0.25, 1.35, d / 2 + 0.02, '#3a271a');
        for (let i = 0; i < 4; i++)
          o(new T.CylinderGeometry(0.06, 0.06, 0.7, 6).rotateX(PI / 2), mix(-w * 0.4, w * 0.4, i / 3), h - 0.35, d / 2 + 0.15, '#6d4c30');
        o(rb(w + 0.6, 0.35, 0.9, 0.12, 0.06), 0, 0, d / 2 + 0.45, '#c79a68');
        if (w > 5) {
          o(rb(w * 0.42, 1.9, d * 0.7, 0.2, 0.09), w * 0.22, h + 0.05, -0.2, c);
          o(rb(w * 0.42 + 0.2, 0.2, d * 0.7 + 0.2, 0.2, 0.06), w * 0.22, h + 1.9, -0.2, '#d8b585');
          o(rb(0.5, 0.6, 0.1, 0.05, 0.02), w * 0.22, h + 0.9, d * 0.35 - 0.2 + 0.0, '#3a271a');
        }
      },
      hut = (x, z, r) => {
        L.push(
          { g: C(r, r * 1.04, 1.7, 18), at: [x, 0.85, z], c: '#cfa272' },
          { g: new T.ConeGeometry(r * 1.45, r * 1.15, 20), at: [x, 1.6 + r * 0.55, z], c: '#a88954' },
          { g: new T.ConeGeometry(r * 1.5, r * 0.5, 20), at: [x, 1.62 + r * 0.2, z], c: '#94753f' },
          { g: new T.ConeGeometry(0.22, 0.6, 8), at: [x, 1.75 + r * 1.12, z], c: '#8a6c3c' },
          { g: rb(0.8, 1.45, 0.2, 0.05, 0.02), at: [x, 0, z + r * 0.98], c: '#3a271a' },
        );
      },
      yard = (x, z, w, d, a) => {
        for (const [X, Z, l, q] of [
          [0, -d / 2, w, 0],
          [-w / 2, 0, d, PI / 2],
          [w / 2, 0, d, PI / 2],
          [-w * 0.3, d / 2, w * 0.4, 0],
          [w * 0.32, d / 2, w * 0.36, 0],
        ])
          L.push({ g: rb(l, 1.15, 0.32, 0.1, 0.08), at: [x + cos(a) * X + sin(a) * Z, 0, z - sin(a) * X + cos(a) * Z], r: [0, a + q, 0], c: '#c4966a' });
      };
    const V = [
      [-46, -58, 0.35, 7.5, 5, 3.1, '#cda176'],
      [-35, -68, -0.1, 6, 4.6, 2.9, '#d9b48a'],
      [-58, -70, 0.6, 8, 5.4, 3.3, '#c4956a'],
      [-26, -82, 0.15, 7, 5, 3.1, '#d3a87c'],
      [-70, -54, 0.8, 6, 4.6, 2.8, '#d9b48a'],
      [24, -74, -0.2, 7.5, 5.2, 3.2, '#cfa47a'],
      [38, -62, -0.45, 6.4, 4.8, 2.9, '#dab78e'],
      [52, -78, -0.3, 8.4, 5.6, 3.4, '#c6986d'],
      [64, -58, -0.7, 6.4, 4.8, 3, '#d2a77d'],
      [32, -92, 0.1, 7, 5, 3, '#d9b48a'],
      [-44, -94, 0.2, 8, 5, 3.2, '#cba075'],
      [78, -84, -0.4, 7, 5, 3.1, '#d3a87c'],
      [-84, -82, 0.5, 7, 5, 3, '#cda176'],
    ];
    V.forEach((v) => house(...v));
    [
      [-40, -49, 2.1],
      [-31, -56, 1.8],
      [31, -52, 2.0],
      [45, -50, 1.9],
      [-64, -46, 2.0],
      [58, -68, 2.1],
      [20, -62, 1.8],
      [-21, -66, 1.9],
      [-78, -66, 2.1],
      [72, -70, 2.0],
    ].forEach((h) => hut(...h));
    yard(-46, -51, 15, 11, 0.35);
    yard(38, -55, 14, 10, -0.45);
    yard(-60, -61, 14, 10, 0.6);
    for (const [x, z] of [
      [-41, -45],
      [-40.3, -44.6],
      [29, -48],
      [34, -47.4],
    ])
      L.push({ g: S(0.3, 10), at: [x, 0.26, z], c: '#a85a34' });
    for (const [x, z, a] of [
      [-36, -47, 0.5],
      [41, -46, -0.4],
    ]) {
      L.push({ g: rb(2.0, 0.08, 0.95, 0.04, 0.02), at: [x, 0.46, z], r: [0, a, 0], c: '#e2cfa6' });
      for (const [X, Z] of [
        [-0.9, -0.4],
        [0.9, -0.4],
        [-0.9, 0.4],
        [0.9, 0.4],
      ])
        L.push({ g: C(0.04, 0.04, 0.5, 6), at: [x + cos(a) * X + sin(a) * Z, 0.25, z - sin(a) * X + cos(a) * Z], c: '#6d4c30' });
    }
    // straw stacks
    for (const [x, z] of [
      [-52, -44],
      [50, -44],
      [17, -52],
    ])
      L.push({ g: C(1.0, 1.5, 2.0, 14), at: [x, 1, z], c: '#cfa95c' }, { g: new T.ConeGeometry(1.25, 1.2, 14), at: [x, 2.5, z], c: '#d9b468' });
    const M = new T.Mesh(join(L), mud());
    M.castShadow = M.receiveShadow = true;
    g.add(M);
  }
  // two camels and their loads, walking past
  const camel = () => {
      const c = '#c79a64',
        L = [
          { g: S(0.62, 16), at: [0, 1.72, 0], s: [1.45, 0.88, 0.72], c },
          { g: S(0.42, 14), at: [-0.05, 2.22, 0], s: [1.0, 1.0, 0.62], c: '#b98a55' },
          { g: limb([0.72, 1.75, 0], [1.22, 1.72, 0], 0.24, 0.17), c },
          { g: limb([1.22, 1.72, 0], [1.52, 2.55, 0], 0.16, 0.1), c },
          { g: limb([1.5, 2.55, 0], [1.95, 2.5, 0], 0.13, 0.08), c },
          { g: S(0.05, 6), at: [1.5, 2.72, 0.09], c },
          { g: S(0.05, 6), at: [1.5, 2.72, -0.09], c },
          { g: limb([-0.9, 1.8, 0], [-1.05, 1.15, 0], 0.03, 0.05), c },
          { g: rb(1.0, 0.1, 1.0, 0.1, 0.04), at: [-0.02, 2.02, 0], c: '#a8322c' },
          { g: rb(0.62, 0.55, 0.26, 0.08, 0.06), at: [0, 1.45, 0.6], c: '#d3903a' },
          { g: rb(0.62, 0.55, 0.26, 0.08, 0.06), at: [0, 1.45, -0.6], c: '#d3903a' },
        ];
      return L;
    },
    legs = [
      [0.55, 0.28, 1],
      [0.55, -0.28, -1],
      [-0.6, 0.28, -1],
      [-0.6, -0.28, 1],
    ].map(([x, z, s]) => ({ x, z, s })),
    LG = join([
      { g: limb([0, 0, 0], [0.04, -0.72, 0], 0.12, 0.07), c: '#c0915b' },
      { g: limb([0.04, -0.72, 0], [0, -1.38, 0], 0.065, 0.05), c: '#c0915b' },
      { g: S(0.09, 8), at: [0.03, -1.4, 0], s: [1.3, 0.5, 1], c: '#8a6440' },
    ]);
  const cm = vc(),
    CB = inst(join(camel()), cm, 3),
    CL = inst(LG, cm, 12);
  g.add(CB, CL);
  const camels = (t, on) => {
    CB.visible = CL.visible = on;
    if (!on) return;
    for (let i = 0; i < 3; i++) {
      const x = -15 + t * 1.05 - i * 4.2,
        z = -27 - i * 0.5,
        ph = t * 2.6 - i * 1.3,
        y = 0.04 * sin(ph * 2);
      CB.setMatrixAt(i, MX.compose(PV.set(x, y, z), Q.setFromEuler(E.set(0, 0, 0.018 * sin(ph * 2))), SV.setScalar(1)));
      legs.forEach((l, j) =>
        CL.setMatrixAt(
          i * 4 + j,
          MX.compose(
            PV.set(x + l.x, 1.44 + y, z + l.z),
            Q.setFromEuler(E.set(0, 0, 0.3 * sin(ph + (l.s > 0 ? 0 : PI) + (l.x > 0 ? 0 : 0.5)))),
            SV.setScalar(1),
          ),
        ),
      );
    }
    CB.instanceMatrix.needsUpdate = CL.instanceMatrix.needsUpdate = true;
  };
  // low hills far away
  {
    const p = [],
      c = [],
      ix = [],
      K = new T.Color(),
      n = 220;
    for (const [r, h, col, s] of [
      [1050, 95, '#a99c93', 1],
      [720, 48, '#a28d78', 4],
    ]) {
      const o = p.length / 3;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * TAU,
          y =
            h *
            max(0.04, 0.42 + 0.36 * sin(a * 3 + s) + 0.26 * sin(a * 7.3 + s * 2) + 0.12 * sin(a * 17 + s) + 0.07 * sin(a * 41 + s * 3) + 0.04 * sin(a * 83));
        for (const [q, Y] of [
          [r - 90, -3],
          [r, y],
          [r + 120, -3],
        ]) {
          p.push(cos(a) * q, Y, sin(a) * q);
          K.set(col);
          c.push(K.r, K.g, K.b);
        }
        if (i < n)
          for (const j of [0, 1]) {
            const k = o + i * 3 + j;
            ix.push(k, k + 1, k + 3, k + 1, k + 4, k + 3);
          }
      }
    }
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    G.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    G.setIndex(ix);
    G.computeVertexNormals();
    const M = new T.Mesh(G, vc({ side: T.DoubleSide }));
    g.add(M);
  }
  // birds
  const bg = (() => {
      const G = new T.BufferGeometry();
      G.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          [
            0.22, 0, 0, -0.1, 0, 0.07, -0.1, 0, -0.07, 0.08, 0, 0.03, -0.1, 0, 0.05, -0.08, 0, 0.52, 0.08, 0, -0.03, -0.08, 0, -0.52, -0.1, 0, -0.05, -0.08, 0,
            0.04, -0.28, 0, 0.08, -0.28, 0, -0.08,
          ],
          3,
        ),
      );
      G.computeVertexNormals();
      return G;
    })(),
    bm = new T.MeshStandardMaterial({ color: '#4a4a4e', roughness: 0.8, side: T.DoubleSide });
  bm.onBeforeCompile = (s) => {
    s.uniforms.uT = U.t;
    s.vertexShader =
      'uniform float uT;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y+=abs(position.z)*1.1*sin(uT*13.+float(gl_InstanceID)*1.7);');
  };
  const BD = inst(bg, bm, 34, false);
  g.add(BD);
  const birds = (t, cx, cy, cz, r, s = 1) => {
    for (let i = 0; i < 34; i++) {
      const a = t * 0.42 + i * 0.21 + sin(i * 9) * 0.5,
        q = r * (0.75 + 0.5 * (((i * 37) % 17) / 17)),
        y = cy + 2.6 * sin(i * 4.7) + 0.6 * sin(t * 0.9 + i);
      BD.setMatrixAt(
        i,
        MX.compose(PV.set(cx + cos(a) * q, y, cz + sin(a) * q), Q.setFromEuler(E.set(0.25 * sin(t + i), -a - PI / 2, 0)), SV.setScalar(s * 1.25)),
      );
    }
    BD.instanceMatrix.needsUpdate = true;
  };
  // the storm: a lid of dark cloud, a far curtain of rain, and drops near the camera
  const DM = new T.ShaderMaterial({
      side: T.BackSide,
      transparent: true,
      depthWrite: false,
      fog: false,
      uniforms: { k: { value: 0 }, t: U.t },
      vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform float k,t;${NOISE.split('vec3 zb')[0]}void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec2 p=v.xz/(y+.16);float f=zf(p*.9+vec2(t*.06,t*.10)),g=zf(p*2.3-t*.05);float fr=smoothstep(-.35,.35,k*2.9-1.35-(v.z*.9+.2)*1.+(f-.5)*1.1);vec3 c=mix(vec3(.11,.13,.17),vec3(.42,.46,.51),f*.75+g*.25);c=mix(vec3(.47,.50,.52),c,smoothstep(0.,.22,y));gl_FragColor=vec4(c,fr*min(1.,k*3.)*.97);\n#include <colorspace_fragment>\n}`,
    }),
    DO = new T.Mesh(new T.SphereGeometry(3000, 32, 16), DM);
  DO.frustumCulled = false;
  DO.renderOrder = -2;
  g.add(DO);
  const RC = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      fog: false,
      uniforms: { t: U.t, k: { value: 0 } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 u;uniform float t,k;${NOISE.split('vec3 zb')[0]}void main(){float x=u.x*260.;float a=zn(vec2(x,u.y*5.+t*5.))*.5+zn(vec2(x*2.7,u.y*9.+t*8.))*.3+zf(vec2(u.x*9.+t*.12,u.y*1.3+t*.4))*.65;a*=smoothstep(0.,.14,u.x)*smoothstep(1.,.86,u.x)*smoothstep(1.,.62,u.y);gl_FragColor=vec4(vec3(.33,.37,.42)+a*.22,clamp(a*1.0,0.,1.)*k);\n#include <colorspace_fragment>\n}`,
    }),
    CU = [0, 1].map((i) => {
      const m = new T.Mesh(new T.PlaneGeometry(520, 110).translate(0, 54, 0), RC);
      m.renderOrder = 4 + i;
      m.frustumCulled = false;
      g.add(m);
      return m;
    });
  const RN = low ? 1500 : 3200,
    rg = new T.InstancedBufferGeometry();
  rg.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
  {
    const a = new Float32Array(RN * 4),
      q = rng(5);
    for (let i = 0; i < a.length; i++) a[i] = q();
    rg.setAttribute('q', new T.InstancedBufferAttribute(a, 4));
  }
  rg.instanceCount = RN;
  const RM = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      side: T.DoubleSide,
      uniforms: { t: U.t, k: { value: 0 } },
      vertexShader: `attribute vec4 q;uniform float t,k;varying float a;varying float v;void main(){vec3 B=vec3(34.,20.,34.);vec3 vel=vec3(-1.6,-17.-5.*q.w,2.2);vec3 w=fract(q.xyz+(vel*t-cameraPosition)/B)*B-B*.5+cameraPosition;vec3 d=normalize(vel),s=normalize(cross(d,w-cameraPosition));float L=.55+.5*q.w;vec3 P=w+s*position.x*(.010+.0009*length(w-cameraPosition))-d*L*(position.y-.5);v=position.y;a=step(q.w,k)*smoothstep(.4,2.5,length(w-cameraPosition))*(P.z<0.05&&P.y<0.?0.:1.);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
      fragmentShader: 'varying float a,v;uniform float k;void main(){gl_FragColor=vec4(.86,.91,.95,a*.50*sin(v*3.1416));\n#include <colorspace_fragment>\n}',
    }),
    RA = new T.Mesh(rg, RM);
  RA.frustumCulled = false;
  RA.renderOrder = 7;
  g.add(RA);
  // o: slab metres sunk, dug, water y, storm 0-1, curtain 0-1 travel, rain 0-1, fin the finished place, gone: half width of the square hole
  g.set = (t, o) => {
    const cut = o.slab > 0.001;
    SL.visible = face.visible = sideL.visible = sideR.visible = cut;
    SL.position.y = -o.slab;
    WF.visible = cut && o.yw > -o.dug && o.dug > 0.1;
    if (WF.visible) {
      const h = o.dug + o.yw;
      WF.position.y = o.yw;
      WF.scale.set(2.2, h, 1);
      WF.material.uniforms.h.value = h;
    }
    const k = cl(1 - (o.gone - 3) / 16);
    inB.visible = k > 0.02 && !o.fin;
    if (inB.visible && inB.k !== k) {
      inB.k = k;
      inB.L.forEach(([x, z, a, s], j) => {
        const e = max(1e-4, ease(o.gone + 2.5, o.gone + 4, max(abs(x), abs(z))) * s);
        inB.setMatrixAt(j, MX.compose(PV.set(x, 0, z), Q.setFromAxisAngle(UP, a), SV.setScalar(o.gone < 0.1 ? s : e)));
      });
      inB.instanceMatrix.needsUpdate = true;
    }
    TI.forEach((I) => (I.visible = true));
    NE.visible = o.fin || o.neem;
    NB.visible = true;
    camels(t, t > 3 && t < 13 && !o.fin);
    DO.visible = o.storm > 0.01;
    DM.uniforms.k.value = o.storm;
    CU.forEach((m, i) => {
      m.visible = o.curt > 0.01 && o.curt < 1;
      m.position.set(0, 0, mix(-330 - i * 80, 20 - i * 46, o.curt));
    });
    RC.uniforms.k.value = ease(0, 0.18, o.curt) * (1 - ease(0.86, 1, o.curt)) * 0.95;
    RA.visible = o.rain > 0.01;
    RM.uniforms.k.value = o.rain;
    BD.visible = o.birds > 0;
    if (BD.visible) birds(t, ...o.bird);
  };
  g.dome = DO;
  return g;
}
// dust that jumps where a ring lands, and motes that hang in the light
export function dust(rings, low) {
  const g = new T.Group(),
    mk = (n, fill, vs, fs, o) => {
      const G = new T.BufferGeometry(),
        p = new Float32Array(n * 3),
        q = new Float32Array(n * 4);
      fill(p, q);
      G.setAttribute('position', new T.BufferAttribute(p, 3));
      G.setAttribute('q', new T.BufferAttribute(q, 4));
      const m = new T.Points(
        G,
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          fog: false,
          uniforms: { t: U.t, k: { value: 1 }, px: { value: 900 } },
          vertexShader: 'attribute vec4 q;uniform float t,k,px;varying float a;varying vec2 r;' + vs,
          fragmentShader: 'varying float a;varying vec2 r;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);' + fs + '\n#include <colorspace_fragment>\n}',
          ...o,
        }),
      );
      m.frustumCulled = false;
      m.renderOrder = 6;
      g.add(m);
      return m;
    },
    R = rng(9);
  const per = low ? 60 : 110,
    A = mk(
      per * rings.length,
      (p, q) => {
        let i = 0;
        for (const r of rings)
          for (let j = 0; j < per; j++) {
            const u = R() * 2 - 1,
              s = floor(R() * 4),
              w = r.w,
              b = w - 0.2;
            const v = [
              [u * w, b],
              [u * w, -b],
              [b, u * w],
              [-b, u * w],
            ][s];
            p.set([v[0], r.y, v[1]], i * 3);
            q.set([r.t, R(), R(), R()], i * 4);
            i++;
          }
      },
      `void main(){float d=t-q.x,l=1.1+q.y*.9,e=clamp(d/l,0.,1.);vec3 P=position;P.xz*=1.-.10*sqrt(e)*q.z;P.y+=(.25+1.7*q.w)*sqrt(e);a=d>0.&&d<l?(1.-e)*(1.-e)*.34*min(1.,d*14.):0.;vec4 m=viewMatrix*vec4(P,1.);gl_PointSize=a>0.?min(120.,px*(.45+1.5*e)/-m.z):0.;gl_Position=projectionMatrix*m;}`,
      'gl_FragColor=vec4(.90,.74,.52,a*smoothstep(.5,.05,d));',
    );
  const B = mk(
    low ? 120 : 260,
    (p, q) => {
      for (let i = 0; i < p.length / 3; i++) {
        p.set([(R() * 2 - 1) * 7, -27 + R() * 20, (R() * 2 - 1) * 7 - 1], i * 3);
        q.set([R(), R(), R(), R()], i * 4);
      }
    },
    `void main(){vec3 P=position+vec3(sin(t*.31+q.x*40.),sin(t*.23+q.y*40.)*.7,cos(t*.27+q.z*40.))*.6;vec4 m=viewMatrix*vec4(P,1.);a=k*(.25+.75*q.w)*(.6+.4*sin(t*1.3+q.x*30.));gl_PointSize=clamp(px*.030/-m.z,1.5,9.);gl_Position=projectionMatrix*m;}`,
    'gl_FragColor=vec4(1.,.93,.74,a*smoothstep(.5,.1,d)*.75);',
    { blending: T.AdditiveBlending },
  );
  g.ring = A;
  g.mote = B;
  return g;
}
// slanting light that falls into the deep part
export function beams(SUN) {
  const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      fog: false,
      blending: T.AdditiveBlending,
      uniforms: { k: { value: 0 }, t: U.t },
      vertexShader:
        'varying vec2 u;varying float s;void main(){u=uv;vec4 w=modelViewMatrix*vec4(position,1.);s=smoothstep(.12,.6,abs(dot(normalize(w.xyz),normalize(normalMatrix*normal))))*smoothstep(1.5,6.,-w.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 u;varying float s;uniform float k,t;${NOISE.split('vec3 zb')[0]}void main(){float e=sin(u.x*3.1416);float a=s*e*e*smoothstep(0.,.35,u.y)*smoothstep(1.,.75,u.y)*(.55+.45*zn(vec2(u.x*5.+t*.1,t*.07)));gl_FragColor=vec4(vec3(.92,.95,.80)*a*k,1.);\n#include <colorspace_fragment>\n}`,
    }),
    g = new T.Group(),
    q = new T.Quaternion().setFromUnitVectors(UP, SUN);
  for (const [x, z, w] of [
    [-2.6, -1.4, 2.4],
    [0.4, -2.6, 1.7],
    [2.6, 0.2, 2.0],
    [4.2, -2.2, 1.3],
  ])
    for (const r of [0, PI / 2]) {
      const M = new T.Mesh(new T.PlaneGeometry(w, 34).translate(0, 14, 0), m);
      M.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(UP, r + 0.4));
      M.position.set(x, -26.7, z);
      M.renderOrder = 6;
      M.frustumCulled = false;
      g.add(M);
    }
  g.k = m.uniforms.k;
  return g;
}
