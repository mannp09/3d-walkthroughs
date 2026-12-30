// The fourth side: three big terraces of rooms, pillars and balconies that step down to the water, and the low arcade that runs round the top.
import { T, sin, cos, PI, min, max, abs, floor, cl, mix, ease, out, pop, join, limb, C, rng } from '../shared/kit.js';
import { H, W0, stone } from './skin.js';
// a scalloped arch opening w wide and h tall, standing on x 0, y 0
const arch = (w, h, x = 0, y = 0, cusp = 0.085) => {
  const a = w / 2,
    sp = h - a * 1.12,
    j = a * (1 - cusp),
    P = [
      [x + j, y],
      [x + j, y + sp],
    ];
  for (let i = 1; i < 35; i++) {
    const q = (i / 35) * PI,
      k = 1 - cusp * (1 - abs(sin(q * 5)) ** 0.7);
    const px = cos(q) * a * k,
      py = sin(q) ** 0.86 * a * 1.12 * (1 + 0.1 * (1 - abs(cos(q)))) * k;
    P.push([x + px, y + sp + py * 0.98]);
  }
  P.push([x - j, y + sp], [x - j, y]);
  return P;
};
const V = (p) => p.map((q) => new T.Vector2(...q)),
  bx = (x0, x1, y0, y1, z0, z1, c = '#fff') => ({ g: new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], c });
// a wall with arches cut through it; its front face is at z
const wall = (x0, x1, y0, y1, z, th, A, c = '#fff') => {
  const s = new T.Shape(
    V([
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ]),
  );
  for (const [x, w, h, b = 0] of A) s.holes.push(new T.Path(V(arch(w, h, x, y0 + b + 0.001)).reverse()));
  return { g: new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: false, curveSegments: 1 }), at: [0, 0, z - th], c };
};
// a raised frame round an arch
const frame = (x, y, z, w, h, c = '#f3dfbf') => {
  const s = new T.Shape(
    V([
      [x - w / 2 - 0.16, y],
      [x + w / 2 + 0.16, y],
      [x + w / 2 + 0.16, y + h + 0.26],
      [x - w / 2 - 0.16, y + h + 0.26],
    ]),
  );
  s.holes.push(new T.Path(V(arch(w + 0.05, h + 0.03, x, y + 0.002)).reverse()));
  return { g: new T.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: false }), at: [0, 0, z], c };
};
// sloping stone eaves on little brackets
const eave = (x0, x1, y, z, d = 0.85, c = '#e6cba0') => {
  const L = [
    { g: new T.BoxGeometry(x1 - x0, 0.075, d * 1.12), at: [(x0 + x1) / 2, y - 0.17, z + d * 0.5], r: [0.36, 0, 0], c },
    bx(x0, x1, y - 0.03, y + 0.1, z - 0.02, z + 0.16, '#f3dfbf'),
  ];
  const n = max(2, Math.round((x1 - x0) / 0.85));
  for (let i = 0; i <= n; i++) {
    const x = mix(x0 + 0.12, x1 - 0.12, i / n);
    L.push({ g: new T.BoxGeometry(0.11, 0.3, 0.42), at: [x, y - 0.36, z + 0.17], r: [0.5, 0, 0], c: '#d9bb8c' });
  }
  return L;
};
// a band of small carved squares
const band = (x0, x1, y, z, c = '#f0d9b4') => {
  const L = [bx(x0, x1, y - 0.17, y - 0.12, z, z + 0.1, c), bx(x0, x1, y + 0.12, y + 0.17, z, z + 0.1, c)],
    n = Math.round((x1 - x0) / 0.42);
  for (let i = 0; i < n; i++) L.push({ g: new T.BoxGeometry(0.2, 0.2, 0.05), at: [mix(x0, x1, (i + 0.5) / n), y, z + 0.02], r: [0, 0, PI / 4], c });
  return L;
};
const pil = (h) =>
  join([
    { g: new T.BoxGeometry(0.5, 0.2, 0.5), at: [0, 0.1, 0] },
    { g: new T.BoxGeometry(0.42, 0.16, 0.42), at: [0, 0.28, 0], c: '#f1dcb8' },
    { g: C(0.155, 0.175, h - 0.95, 8), at: [0, 0.36 + (h - 0.95) / 2, 0] },
    { g: C(0.215, 0.215, 0.08, 8), at: [0, 0.36 + (h - 0.95) * 0.5, 0], c: '#f1dcb8' },
    { g: C(0.23, 0.16, 0.16, 8), at: [0, h - 0.51, 0], c: '#f1dcb8' },
    { g: new T.BoxGeometry(0.46, 0.12, 0.46), at: [0, h - 0.37, 0] },
    { g: new T.BoxGeometry(0.92, 0.15, 0.32), at: [0, h - 0.235, 0], c: '#f1dcb8' },
    { g: new T.BoxGeometry(0.32, 0.15, 0.92), at: [0, h - 0.235, 0], c: '#f1dcb8' },
    { g: new T.BoxGeometry(1.2, 0.16, 0.36), at: [0, h - 0.08, 0] },
  ]);
// a balcony that hangs out from the wall behind it, floor at y 0
const balcony = (w = 2.7, d = 1.55, h = 2.75) => {
  const L = [],
    X = w / 2;
  for (let i = 0; i < 5; i++)
    L.push(bx(-X + 0.28 * i + 0.05, X - 0.28 * i - 0.05, -0.24 - (i + 1) * 0.22, -0.24 - i * 0.22, 0, d - 0.3 * i, i % 2 ? '#f0d9b4' : '#e2c596'));
  L.push(bx(-X - 0.08, X + 0.08, -0.24, 0, 0, d + 0.08, '#f3dfbf'));
  for (const [a, b, c, e] of [
    [-X, X, d - 0.1, d],
    [-X, -X + 0.1, 0, d],
    [X - 0.1, X, 0, d],
  ])
    L.push(bx(a, b, 0.02, 0.66, c, e, '#ecd2a6'));
  L.push(bx(-X - 0.03, X + 0.03, 0.64, 0.74, d - 0.14, d + 0.04, '#f7e6c8'));
  for (let i = 0; i < 6; i++)
    L.push({ g: new T.BoxGeometry(0.21, 0.21, 0.05), at: [mix(-X + 0.25, X - 0.25, i / 5), 0.34, d + 0.005], r: [0, 0, PI / 4], c: '#d2ab75' });
  for (const x of [-X + 0.09, -X / 3, X / 3, X - 0.09])
    L.push({ g: C(0.065, 0.075, 1.45, 8), at: [x, 1.36, d - 0.09], c: '#f3dfbf' }, { g: new T.BoxGeometry(0.2, 0.1, 0.2), at: [x, 2.06, d - 0.09] });
  for (const x of [-X + 0.09, X - 0.09]) L.push({ g: C(0.065, 0.075, 1.45, 8), at: [x, 1.36, 0.1] });
  const aw = (w - 0.2) / 3 - 0.1;
  L.push(wall(-X, X, 1.95, h, d - 0.03, 0.13, []));
  const s = wall(
    -X,
    X,
    0.74,
    h - 0.02,
    d - 0.02,
    0.12,
    [-1, 0, 1].map((i) => [(i * (w - 0.18)) / 3, aw, 1.45]),
  );
  L.push(s);
  for (const q of [-1, 1])
    L.push({ g: wall(-d / 2, d / 2, 0.74, h - 0.02, 0, 0.12, [[0, d - 0.42, 1.45]]).g, at: [q > 0 ? X - 0.12 : -X, 0, d / 2], r: [0, PI / 2, 0] });
  L.push(
    ...eave(-X - 0.34, X + 0.34, h + 0.02, d - 0.06, 0.62),
    bx(-X - 0.1, X + 0.1, h, h + 0.22, -0.02, d + 0.02, '#f0d9b4'),
    bx(-X + 0.12, X - 0.12, h + 0.22, h + 0.42, -0.02, d - 0.22),
    bx(-X + 0.45, X - 0.45, h + 0.42, h + 0.6, -0.02, d - 0.55, '#f0d9b4'),
  );
  for (const q of [-1, 1]) L.push({ g: new T.BoxGeometry(d + 0.5, 0.07, 0.6), at: [q * (X + 0.22), h - 0.13, d / 2 + 0.1], r: [0, PI / 2, 0] });
  L.push(bx(-X + 0.1, X - 0.1, 0.0, h, -0.3, -0.25, '#4a3524'));
  return join(L);
};
const SH = (o) => {
  const m = new T.Mesh(o.isBufferGeometry ? o : join(o), null);
  m.castShadow = m.receiveShadow = true;
  return m;
};
export const T1 = -15.4,
  T2 = -10.2,
  T3 = -5.9,
  Y1 = -8.8,
  Y2 = -19.8,
  Y3 = -26.4;
export function fourth(low) {
  const g = new T.Group(),
    mat = stone('#d0a873', { vertexColors: true }, { key: 'v' }),
    PC = [];
  const add = (L, t, kind, o = {}) => {
    const m = SH(L);
    m.material = mat;
    m.q = { t, kind, ...o };
    g.add(m);
    PC.push(m);
    return m;
  };
  const DK = '#6a4f38',
    MD = '#a98459';
  // the three great terraces, hollow, with floors, side walls and backs
  add(
    [
      bx(-5.6, 5.6, -28.7, Y3, T3 - 6.6, T3, MD),
      bx(-3.6, 3.6, -28.7, Y3 - 0.32, T3, T3 + 0.62),
      bx(-3.6, 3.6, -28.7, Y3 - 0.64, T3 + 0.62, T3 + 1.2),
      bx(-5.6, 5.6, Y3, Y2 - 0.02, T3 - 6.7, T3 - 6.5, DK),
      bx(-5.6, -5.2, Y3, Y2 - 0.3, T3 - 6.6, T3),
      bx(5.2, 5.6, Y3, Y2 - 0.3, T3 - 6.6, T3),
      bx(-8.9, 8.9, Y2 - 0.34, Y2, T3 - 6.8, T3 + 0.24, '#f0d9b4'),
      bx(-8.9, 8.9, Y2 - 0.55, Y2 - 0.34, T3 - 6.8, T3 + 0.02, '#d9b98a'),
    ],
    [0, 0.75],
    'up',
    { y: -28.7 },
  );
  add(
    [
      bx(-8, 8, Y2, Y2 + 2.0, T2 - 5.9, T2),
      bx(-8, 8, Y2 + 2, Y1 - 0.2, T2 - 6, T2 - 5.8, DK),
      bx(-8, -7.5, Y2 + 2, Y1 - 0.3, T2 - 6, T2),
      bx(7.5, 8, Y2 + 2, Y1 - 0.3, T2 - 6, T2),
      bx(-8, 8, -13.38, -13.1, T2 - 6, T2 + 0.12, '#e6cba0'),
      bx(-10.6, 10.6, Y1 - 0.34, Y1, T1 - 1, T2 + 0.3, '#f0d9b4'),
      bx(-10.6, 10.6, Y1 - 0.55, Y1 - 0.34, T1 - 1, T2 + 0.08, '#d9b98a'),
      ...band(-7.4, 7.4, Y2 + 1.0, T2),
    ],
    [0.35, 1.15],
    'up',
    { y: Y2 },
  );
  add(
    [
      bx(-10, 10, Y1, -0.02, T1 - 5.2, T1 - 5, DK),
      bx(-10, 10, Y1 - 0.3, Y1 + 0.02, T1 - 5, T1 - 0.5, MD),
      bx(-8.9, 8.9, Y2 - 0.3, Y2 - 0.01, T2 - 6, T3 - 6.5, MD),
      bx(-10, -9.5, Y1, -0.3, T1 - 5, T1),
      bx(9.5, 10, Y1, -0.3, T1 - 5, T1),
      bx(-10, 10, -4.55, -4.25, T1 - 5, T1 + 0.1, '#e6cba0'),
      bx(-10.4, 10.4, -0.26, 0.17, T1 - 5.4, T1 + 0.22, '#f0d9b4'),
    ],
    [0.7, 1.5],
    'up',
    { y: Y1 },
  );
  // top storey walls, two rows of arches with the balconies between them
  const two = [-8.4, -6.7, -1.75, 0, 1.75, 6.7, 8.4];
  add(
    [
      wall(
        -10,
        10,
        Y1,
        -4.55,
        T1,
        0.5,
        two.map((x) => [x, 1.18, 3.0]),
      ),
      ...two.map((x) => frame(x, Y1, T1, 1.18, 3.0)),
      ...eave(-10.1, 10.1, -4.42, T1),
    ],
    [1.0, 1.7],
    'back',
  );
  add(
    [
      wall(
        -10,
        10,
        -4.25,
        -0.26,
        T1,
        0.5,
        two.map((x) => [x, 1.14, 2.5, 0.35]),
      ),
      ...two.map((x) => frame(x, -3.9, T1, 1.14, 2.5)),
      ...band(-9.8, 9.8, -0.62, T1),
      ...eave(-10.4, 10.4, -0.02, T1 + 0.1, 0.95),
    ],
    [1.25, 1.95],
    'back',
  );
  // pillars, one shape many times
  const PL = [],
    pg = pil(3.62),
    pp = (x, y, z, h = 3.62) => PL.push({ x, y, z, k: h / 3.62 });
  for (const x of [-4.9, -2.95, -1.0, 1.0, 2.95, 4.9]) for (const z of [T3 - 0.35, T3 - 3.2]) pp(x, Y3, z);
  for (const x of [-6.9, -4.6, -2.3, 2.3, 4.6, 6.9]) pp(x, -13.1, T2 - 2.6, 3.95);
  for (const x of [-3.3, -1.15, 1.15, 3.3]) for (const z of [T2 - 0.4, T2 - 3.4]) pp(x, Y1, z, 3.3);
  for (const x of [-6.2, -3.7, -1.25, 1.25, 3.7, 6.2]) pp(x, 0.14, T1 - 0.3, 3.35);
  const PI_ = new T.InstancedMesh(pg, mat, PL.length);
  PI_.castShadow = PI_.receiveShadow = true;
  PI_.frustumCulled = false;
  g.add(PI_);
  // four balconies
  const BG = balcony(),
    BL = [
      [-4.25, -7.9],
      [4.25, -7.9],
      [-4.25, -3.62],
      [4.25, -3.62],
    ],
    BI = new T.InstancedMesh(BG, mat, 4);
  BI.castShadow = BI.receiveShadow = true;
  BI.frustumCulled = false;
  g.add(BI);
  // rooms, stacked from the water up
  const lo = [-3.92, -1.97, 0, 1.97, 3.92];
  add(
    [
      wall(-5.6, 5.6, Y3 + 2.3, Y2 - 0.55, T3, 0.4, []),
      ...lo.map((x) => ({ g: wall(-0.98, 0.98, 0, 2.4, 0, 0.34, [[0, 1.52, 1.95]]).g, at: [x, Y3 + 2.0, T3 - 0.36] })),
      ...band(-5.4, 5.4, Y2 - 1.15, T3),
      ...eave(-5.8, 5.8, Y3 + 4.15, T3),
    ],
    [2.55, 3.0],
    'back',
  );
  const mid = [-6.3, -4.2, -2.1, 0, 2.1, 4.2, 6.3];
  add(
    [
      wall(
        -8,
        8,
        Y2 + 2,
        -13.38,
        T2,
        0.45,
        mid.map((x) => [x, 1.36, 3.0, 0.1]),
      ),
      ...mid.map((x) => frame(x, Y2 + 2.1, T2, 1.36, 3.0)),
      ...eave(-8.2, 8.2, -13.2, T2, 0.8),
    ],
    [2.75, 3.2],
    'back',
  );
  add(
    [
      wall(
        -8,
        8,
        -13.1,
        Y1 - 0.55,
        T2,
        0.45,
        mid.map((x) => [x, 1.3, 2.6, 0.35]),
      ),
      ...mid.map((x) => frame(x, -12.75, T2, 1.3, 2.6)),
    ],
    [2.95, 3.4],
    'back',
  );
  // the open pavilion on the great terrace, where someone could sit in the breeze
  add(
    [
      bx(-3.9, 3.9, Y1 + 3.3, Y1 + 3.62, T2 - 3.9, T2 + 0.1, '#f0d9b4'),
      bx(-3.5, 3.5, Y1 + 3.62, Y1 + 3.86, T2 - 3.5, T2 - 0.3),
      bx(-2.6, 2.6, Y1 + 3.86, Y1 + 4.1, T2 - 2.9, T2 - 0.9, '#f0d9b4'),
      ...eave(-4.1, 4.1, Y1 + 3.42, T2 + 0.05, 0.9),
      { g: new T.BoxGeometry(4.6, 0.07, 0.95), at: [4.3, Y1 + 3.22, T2 - 1.9], r: [0, PI / 2, 0], c: '#e6cba0' },
      { g: new T.BoxGeometry(4.6, 0.07, 0.95), at: [-4.3, Y1 + 3.22, T2 - 1.9], r: [0, PI / 2, 0], c: '#e6cba0' },
      bx(-1.5, 1.5, Y1, Y1 + 0.34, T2 - 2.5, T2 - 1.1, '#d9b98a'),
    ],
    [3.1, 3.6],
    'down',
  );
  // the storey above the ground
  add(
    [
      bx(-7.2, 7.2, 3.4, 3.75, T1 - 4.8, T1 + 0.1, '#f0d9b4'),
      bx(-7, 7, 0.14, 3.4, T1 - 4.8, T1 - 4.6, DK),
      bx(-7.2, -6.8, 0.14, 3.4, T1 - 4.8, T1 - 0.1),
      bx(6.8, 7.2, 0.14, 3.4, T1 - 4.8, T1 - 0.1),
      ...[-4.95, -2.47, 0, 2.47, 4.95].map((x) => ({ g: wall(-1.25, 1.25, 0, 1.9, 0, 0.3, [[0, 1.9, 1.45]]).g, at: [x, 1.55, T1 - 0.12] })),
      ...eave(-7.5, 7.5, 3.5, T1 + 0.05, 1.0),
      bx(-3, 3, 3.75, 4.4, T1 - 3.6, T1 - 0.7),
      bx(-3.2, 3.2, 4.4, 4.62, T1 - 3.8, T1 - 0.5, '#f0d9b4'),
      ...eave(-3.3, 3.3, 4.42, T1 - 0.55, 0.6),
    ],
    [3.4, 3.95],
    'down',
  );
  // bright cloth on the seat and over the balconies
  const cl_ = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide }),
    CLO = [
      { g: new T.BoxGeometry(2.7, 0.14, 1.2), at: [0, Y1 + 0.41, T2 - 1.8], c: '#a8232c' },
      { g: new T.CapsuleGeometry(0.17, 0.95, 4, 10), at: [0, Y1 + 0.62, T2 - 2.28], r: [0, 0, PI / 2], c: '#e0a12e' },
      { g: new T.CapsuleGeometry(0.14, 0.4, 4, 10), at: [-1.1, Y1 + 0.6, T2 - 1.9], r: [PI / 2, 0, 0], c: '#d9507a' },
      { g: new T.CapsuleGeometry(0.14, 0.4, 4, 10), at: [1.1, Y1 + 0.6, T2 - 1.9], r: [PI / 2, 0, 0], c: '#2f7d8c' },
    ];
  for (const [x, y] of BL)
    CLO.push(
      { g: new T.BoxGeometry(1.5, 0.62, 0.03), at: [x, y + 0.33, T1 + 1.6], c: y < -5 ? '#b3283a' : '#d98a24' },
      { g: new T.BoxGeometry(1.5, 0.07, 0.04), at: [x, y + 0.1, T1 + 1.61], c: '#f3d27a' },
    );
  const CM = new T.Mesh(join(CLO), cl_);
  CM.castShadow = CM.receiveShadow = true;
  g.add(CM);
  // lamplight in the rooms at dusk
  const GW = new T.MeshBasicMaterial({ color: '#f39a3e', transparent: true, opacity: 0, fog: false }),
    gl = [];
  for (const [x, y0, y1, z] of [
    [9.4, Y1 + 0.1, -4.7, T1 - 4.7],
    [9.4, -4.1, -0.4, T1 - 4.7],
    [7.4, Y2 + 2.1, -13.5, T2 - 5.6],
    [7.4, -13, Y1 - 0.5, T2 - 5.6],
    [5.1, Y3 + 0.05, Y3 + 4, T3 - 6.3],
    [6.7, 0.3, 3.3, T1 - 4.4],
  ])
    gl.push({ g: new T.PlaneGeometry(x * 2, y1 - y0), at: [0, (y0 + y1) / 2, z] });
  const GP = new T.Mesh(join(gl), GW);
  GP.renderOrder = 1;
  g.add(GP);
  g.glow = (k) => {
    GP.visible = k > 0.01;
    GW.opacity = k * 0.62;
  };
  const M = new T.Matrix4(),
    Q = new T.Quaternion(),
    p = new T.Vector3(),
    s = new T.Vector3();
  let last = -9;
  // o: when it begins (g), when pillars (p), balconies (b) and rooms (r) are said
  g.set = (t, o) => {
    const on = t > o.g - 0.01;
    g.visible = on;
    t = min(t, o.e + 1.5);
    if (!on || t === last) return;
    last = t;
    const base = (x) => o.g + (x / 1.95) * (o.p - o.g + 0.1),
      room = (x) => o.r + ((x - 2.55) / 1.4) * (o.e - o.r);
    for (const m of PC) {
      const {
          kind,
          t: [a, b],
          y,
        } = m.q,
        f = a > 2 ? room : base,
        k = ease(f(a), f(b) + 0.12, t);
      m.visible = k > 0.002;
      m.position.set(0, 0, 0);
      m.scale.set(1, 1, 1);
      if (kind === 'up') {
        m.scale.y = k;
        m.position.y = y * (1 - k);
      } else if (kind === 'back') m.position.z = -3.4 * (1 - out(f(a), f(b) + 0.12, t));
      else {
        const q = 1 - out(f(a), f(b) + 0.12, t);
        m.position.y = 7 * q;
        m.scale.setScalar(max(0.01, 1 - q * 0.0));
      }
    }
    PL.forEach((l, i) => {
      const k = pop(o.p + (i % 6) * 0.05 + (l.y + 27) * 0.012, t, 0.5);
      PI_.setMatrixAt(i, M.compose(p.set(l.x, l.y, l.z), Q.identity(), s.set(max(1e-4, min(1, k * 1.5)), max(1e-4, k * l.k), max(1e-4, min(1, k * 1.5)))));
    });
    PI_.instanceMatrix.needsUpdate = true;
    BL.forEach(([x, y], i) => {
      const k = out(o.b + i * 0.09, o.b + 0.55 + i * 0.09, t);
      BI.setMatrixAt(i, M.compose(p.set(x, y, T1 - 2.2 * (1 - k)), Q.identity(), s.setScalar(k > 0 ? 1 : 1e-4)));
    });
    BI.instanceMatrix.needsUpdate = true;
    CM.visible = t > o.e;
  };
  return g;
}
// the arcade round the top: one bay, many times
export function arcade() {
  const g = new T.Group(),
    R = W0 + 3.15,
    bw = (R * 2) / 20,
    D_ = 2.7,
    h = 3.25,
    mat = stone('#d3ae7e', { vertexColors: true }, { key: 'v' });
  const L = [
    wall(-bw / 2, bw / 2, 0, h, 0, 0.36, [[0, bw - 0.46, 2.5]]),
    bx(-bw / 2, bw / 2, h, h + 0.2, -D_, 0.1, '#f0d9b4'),
    bx(-bw / 2, bw / 2, h + 0.2, h + 0.62, -0.24, -0.04),
    bx(-bw / 2, bw / 2, 0, h, -D_, -D_ + 0.25, '#c9a271'),
    { g: new T.BoxGeometry(bw, 0.07, 0.8), at: [0, h - 0.16, 0.34], r: [0.36, 0, 0], c: '#e6cba0' },
    { g: new T.BoxGeometry(0.56, 0.3, 0.56), at: [-bw / 2, 0.15, -0.18], c: '#f1dcb8' },
    { g: new T.BoxGeometry(0.56, 0.14, 0.56), at: [-bw / 2, 1.42, -0.18], c: '#f1dcb8' },
    bx(-bw / 2, bw / 2, -0.02, 0.06, -D_, 0.3, '#e6cba0'),
    { g: new T.BoxGeometry(0.2, 0.2, 0.05), at: [0, h + 0.41, -0.03], r: [0, 0, PI / 4], c: '#f3dfbf' },
    { g: new T.BoxGeometry(0.5, 2.9, 0.3), at: [bw / 2, 1.45, -D_ - 0.1], c: '#d9b98a' },
  ];
  const A = [];
  [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ].forEach(([nx, nz], sd) => {
    for (let i = 0; i < 20; i++) {
      if (sd === 2 && i > 7 && i < 12) continue;
      if (sd === 0 && i > 5 && i < 14) continue;
      const u = -R + bw * (i + 0.5);
      const x = nx ? nx * R : u,
        z = nx ? u : nz * R,
        a = Math.atan2(-nx, -nz);
      const w = Math.atan2(x, z);
      A.push({ x, z, a, w: abs(w) / PI });
    }
  });
  const I = new T.InstancedMesh(join(L), mat, A.length);
  I.castShadow = I.receiveShadow = true;
  I.frustumCulled = false;
  const cn = [];
  for (const x of [-1, 1])
    for (const z of [-1, 1])
      cn.push(
        bx(x * (R + D_ / 2) - D_ / 2 - 0.02, x * (R + D_ / 2) + D_ / 2 + 0.02, 0, h + 0.62, z * (R + D_ / 2) - D_ / 2 - 0.02, z * (R + D_ / 2) + D_ / 2 + 0.02),
        bx(
          x * (R + D_ / 2) - D_ / 2 - 0.16,
          x * (R + D_ / 2) + D_ / 2 + 0.16,
          h + 0.02,
          h + 0.2,
          z * (R + D_ / 2) - D_ / 2 - 0.16,
          z * (R + D_ / 2) + D_ / 2 + 0.16,
          '#f0d9b4',
        ),
      );
  // two gate posts where the way in is
  for (const x of [-4.4, 4.4])
    cn.push(
      bx(x - 0.55, x + 0.55, 0, h + 1.2, R - 0.1, R + D_ + 0.1),
      bx(x - 0.72, x + 0.72, h + 1.2, h + 1.42, R - 0.25, R + D_ + 0.25, '#f0d9b4'),
      bx(x - 0.4, x + 0.4, h + 1.42, h + 1.8, R + 0.4, R + D_ - 0.4),
      bx(x - 0.62, x + 0.62, 0, 0.4, R - 0.2, R + D_ + 0.2, '#e6cba0'),
    );
  const K = new T.Mesh(join(cn), mat);
  K.castShadow = K.receiveShadow = true;
  g.add(I, K);
  const M = new T.Matrix4(),
    Q = new T.Quaternion(),
    U_ = new T.Vector3(0, 1, 0),
    p = new T.Vector3(),
    s = new T.Vector3();
  let last = -9;
  // it completes from the fourth side, round both ways, to the gate in the south
  g.set = (t, a, b) => {
    g.visible = t > a;
    t = min(t, b + 1);
    if (!g.visible || t === last) return;
    last = t;
    A.forEach((l, i) => {
      const k = pop(mix(a, b - 0.4, 1 - l.w), t, 0.5);
      I.setMatrixAt(i, M.compose(p.set(l.x, 0.13, l.z), Q.setFromAxisAngle(U_, l.a), s.set(1, max(1e-4, k), 1)));
    });
    I.instanceMatrix.needsUpdate = true;
    K.scale.y = max(1e-3, pop(b - 0.5, t, 0.5));
    K.visible = t > b - 0.5;
  };
  return g;
}
