// Home: the kitchen, the hand at the switch, the inside of the wall, the house, and the street with its poles, cars and a dog walker. In metres, the house floor is at 0 and the lawn at LAWN.
import {
  T,
  sin,
  cos,
  PI,
  D,
  max,
  min,
  abs,
  floor,
  hypot,
  atan2,
  cl,
  mix,
  ease,
  rng,
  join,
  B,
  C,
  S,
  many,
  rb,
  limb,
  mesh,
  solo,
  crowd,
  forest,
  paint,
} from '../shared/kit.js';
import { mat, HOLE, U, glows, pools, wires, span } from './look.js';
export const LAWN = -0.3,
  SW = [4, 1.2, -0.4],
  PZ = 13,
  ROAD = 21,
  POLES = [-105, -65, -25, 15, 55, 95, 135, 175, 215],
  TOPY = 10.45,
  LOWY = 7.7;
export const HOLE2 = { value: new T.Vector4(0, 0, 0, 0) };
const m0 = (L, o, c = true, r = true) => {
  const m = new T.Mesh(L.isBufferGeometry ? L : join(L), o);
  m.castShadow = c;
  m.receiveShadow = r;
  return m;
};
// a flat wall made of boards, with openings. ax: the way it runs, at: where it stands, holes: [from,to,low,high]
const boards = (ax, at, th, a0, a1, y0, y1, row, holes, cs, seed = 3) => {
  const R = rng(seed),
    L = [],
    ys = new Set([y0, y1]);
  for (let y = y0; y < y1 - 1e-6; y += row) ys.add(+y.toFixed(4));
  holes.forEach((h) => {
    if (h[2] > y0) ys.add(h[2]);
    if (h[3] < y1) ys.add(h[3]);
  });
  const Y = [...ys].sort((a, b) => a - b);
  for (let i = 0; i < Y.length - 1; i++) {
    const lo = Y[i],
      hi = Y[i + 1],
      m = (lo + hi) / 2;
    if (hi - lo < 0.004) continue;
    let seg = [[a0, a1]];
    for (const h of holes)
      if (m > h[2] && m < h[3])
        seg = seg.flatMap(([p, q]) =>
          h[1] <= p || h[0] >= q
            ? [[p, q]]
            : [
                [p, h[0]],
                [h[1], q],
              ].filter((s) => s[1] - s[0] > 0.01),
        );
    const c = cs[floor(((lo - y0) / row) * 1.0001 + 1e-4) % cs.length],
      lap = row < 1 ? 0.004 : 0;
    for (const [p, q] of seg)
      L.push({ g: ax === 'z' ? B(th, hi - lo - lap, q - p) : B(q - p, hi - lo - lap, th), c, at: ax === 'z' ? [at, m, (p + q) / 2] : [(p + q) / 2, m, at] });
  }
  return L;
};
// a window: frame, bars and a sill, standing in a wall
const frame = (ax, at, a0, a1, y0, y1, th, c, nx = 2, ny = 2) => {
  const L = [],
    put = (a, b, lo, hi, t = th) =>
      L.push({
        g: ax === 'z' ? B(t, hi - lo, b - a) : B(b - a, hi - lo, t),
        c,
        at: ax === 'z' ? [at, (lo + hi) / 2, (a + b) / 2] : [(a + b) / 2, (lo + hi) / 2, at],
      });
  const f = 0.07;
  put(a0 - f, a0 + 0.02, y0 - f, y1 + f);
  put(a1 - 0.02, a1 + f, y0 - f, y1 + f);
  put(a0 - f, a1 + f, y1 - 0.02, y1 + f);
  put(a0 - 0.12, a1 + 0.12, y0 - f, y0 + 0.02, th + 0.1);
  for (let i = 1; i < nx; i++) {
    const x = mix(a0, a1, i / nx);
    put(x - 0.02, x + 0.02, y0, y1, 0.045);
  }
  for (let i = 1; i < ny; i++) {
    const y = mix(y0, y1, i / ny);
    put(a0, a1, y - 0.018, y + 0.018, 0.04);
  }
  return L;
};
// a hand with one finger out, and a knitted sleeve. The fingertip is at 0, the arm runs back along -x
function hand() {
  const k = '#c98d66',
    k2 = '#d9a17c',
    L = [],
    f = (P, r) => {
      for (let i = 0; i < P.length - 1; i++) L.push({ g: limb(P[i], P[i + 1], r * (1 - 0.06 * i), r * (1 - 0.06 * i - 0.06)), c: k });
    };
  f(
    [
      [-0.098, -0.004, -0.004],
      [-0.054, 0.013, -0.002],
      [-0.026, 0.007, 0],
      [-0.004, -0.001, 0],
    ]
      .reverse()
      .map((p) => p)
      .reverse(),
    0.0098,
  );
  for (const [z, b] of [
    [0.021, 0],
    [0.041, 0.004],
    [0.059, 0.01],
  ]) {
    f(
      [
        [-0.1 - b, -0.006, z],
        [-0.06 - b, 0.006, z],
        [-0.052 - b, -0.022, z],
        [-0.078 - b, -0.032, z],
      ],
      0.0095,
    );
  }
  f(
    [
      [-0.15, -0.022, -0.012],
      [-0.108, -0.036, -0.02],
      [-0.076, -0.034, -0.01],
      [-0.058, -0.03, 0.004],
    ],
    0.0112,
  );
  L.push(
    { g: new T.SphereGeometry(1, 20, 14), c: k, at: [-0.136, -0.012, 0.027], s: [0.052, 0.021, 0.046] },
    { g: limb([-0.15, -0.012, 0.012], [-0.105, -0.006, 0.0], 0.017, 0.012), c: k },
    { g: limb([-0.15, -0.012, 0.04], [-0.11, -0.008, 0.05], 0.017, 0.012), c: k },
    { g: limb([-0.16, -0.014, 0.026], [-0.25, -0.022, 0.03], 0.027, 0.03), c: k },
    { g: new T.SphereGeometry(1, 10, 8), c: '#f0c8ae', at: [-0.006, 0.0065, 0], s: [0.007, 0.0028, 0.006] },
  );
  const sl = '#3f6f86';
  L.push(
    { g: limb([-0.235, -0.021, 0.03], [-0.27, -0.024, 0.031], 0.043, 0.043), c: '#35607a' },
    { g: limb([-0.26, -0.022, 0.031], [-0.62, -0.07, 0.06], 0.046, 0.062), c: sl },
    { g: limb([-0.62, -0.07, 0.06], [-1.05, -0.02, 0.2], 0.062, 0.085), c: sl },
  );
  for (let i = 0; i < 9; i++)
    L.push({
      g: new T.TorusGeometry(0.044 + 0.0016 * i, 0.0045, 6, 18),
      c: '#467a92',
      at: [-0.262 - i * 0.03, -0.022 - i * 0.004, 0.031 + i * 0.0022],
      r: [0, PI / 2, 0],
    });
  return m0(L, mat({ noise: 0.07, scale: 22, roughness: 0.72 }));
}
export function home(low) {
  const g = new T.Group(),
    IN = new T.Group(),
    EX = new T.Group(),
    ST = new T.Group(),
    anim = [];
  g.add(IN, EX, ST);
  // ---- the room
  const wallc = '#d9cdb4',
    WX = [[-1.35, 1.35, 0.72, 2.3]],
    WZ = [[1.75, 3.35, 1.02, 2.25]],
    WF = [
      [-2.6, -1.6, 0, 2.1],
      [0.4, 2.4, 0.95, 2.2],
    ],
    WE = [];
  const R = rng(5),
    fl = [];
  for (let i = 0; i < 34; i++) {
    const x0 = -4.1;
    let x = x0 - R() * 1.2;
    while (x < 4.05) {
      const l = 1.3 + R() * 1.5,
        a = max(x, x0),
        b = min(x + l, 4.05);
      if (b - a > 0.03)
        fl.push({
          g: B(b - a - 0.004, 0.03, 0.194),
          c: ['#8a5f3e', '#94683f', '#7d5436', '#9a7048'][floor(R() * 4)],
          at: [(a + b) / 2, -0.015, -3.3 + 0.1 + i * 0.2 - 0.02],
        });
      x += l;
    }
  }
  IN.add(m0(fl, mat({ noise: 0.22, scale: 5, roughness: 0.55 })));
  const pl = mat({ noise: 0.05, scale: 3, roughness: 0.95 }),
    plh = mat({ noise: 0.05, scale: 3, roughness: 0.95, hole: HOLE, side: T.DoubleSide }),
    W = [
      ...boards('z', -4.1, 0.02, -3.3, 3.3, 0, 2.6, 3, WX, [wallc]),
      ...boards('x', -3.3, 0.02, -4.1, 4.0, 0, 2.6, 3, WZ, [wallc]),
      ...boards('x', 3.3, 0.02, -4.1, 4.0, 0, 2.6, 3, WF, [wallc]),
    ];
  const wl = m0(W, pl, false);
  IN.add(wl);
  const ceil = m0([{ g: B(8.2, 0.03, 6.7), c: '#e6dfd0', at: [0, 2.615, 0] }], mat({ noise: 0.05, scale: 3, roughness: 0.95 }), false, false);
  IN.add(ceil);
  const dry = m0(boards('z', 4.008, 0.014, -3.3, 3.3, 0, 2.6, 3, [[-0.429, -0.371, 1.152, 1.248]], ['#d4c6a9']), plh, false);
  IN.add(dry);
  // skirting, window frames, the edge of the ceiling
  const trim = [
    { g: B(0.02, 0.11, 1.55), c: '#efe9dc', at: [3.99, 0.055, -0.92] },
    { g: B(8.1, 0.11, 0.02), c: '#efe9dc', at: [0, 0.055, -3.28] },
    { g: B(0.02, 0.11, 6.6), c: '#efe9dc', at: [-4.08, 0.055, 0] },
    { g: B(0.05, 0.06, 6.6), c: '#efe9dc', at: [3.98, 2.58, 0] },
    { g: B(8.1, 0.06, 0.05), c: '#efe9dc', at: [0, 2.58, -3.27] },
    ...frame('x', -3.36, 1.75, 3.35, 1.02, 2.25, 0.2, '#f1ece1', 2, 2),
    ...frame('z', -4.16, -1.35, 1.35, 0.72, 2.3, 0.2, '#f1ece1', 3, 2),
    ...frame('x', 3.36, 0.4, 2.4, 0.95, 2.2, 0.2, '#f1ece1', 2, 2),
  ];
  // curtains, shelves with plates and jars, counter, hood, pictures
  for (const [x, s] of [
    [1.62, 1],
    [3.48, -1],
  ])
    for (let i = 0; i < 5; i++)
      trim.push({ g: C(0.035, 0.045, 1.5, 8), c: i % 2 ? '#b8694a' : '#c67a57', at: [x + s * (i - 2) * 0.055, 1.62, -3.2 + (i % 2) * 0.03] });
  trim.push({ g: C(0.014, 0.014, 2.3, 8), c: '#5a4634', at: [2.55, 2.39, -3.19], r: [0, 0, PI / 2] });
  const cup = [
    { g: rb(0.62, 0.86, 1.5, 0.02, 0.012), c: '#4d6a63', at: [3.68, 0.02, -2.5] },
    { g: rb(0.68, 0.045, 1.56, 0.02, 0.012), c: '#d8cdb8', at: [3.66, 0.89, -2.5] },
    { g: rb(0.36, 0.62, 1.1, 0.02, 0.01), c: '#4d6a63', at: [3.81, 1.62, -2.65] },
  ];
  for (const z of [-3.0, -2.5, -2.0])
    cup.push(
      { g: rb(0.02, 0.7, 0.44, 0.01, 0.005), c: '#5b7a72', at: [3.36, 0.1, z] },
      { g: C(0.011, 0.011, 0.1, 8), c: '#caa35a', at: [3.335, 0.66, z + 0.15] },
    );
  for (const z of [-2.92, -2.38]) cup.push({ g: rb(0.02, 0.54, 0.48, 0.01, 0.005), c: '#5b7a72', at: [3.62, 1.66, z] });
  cup.push(
    { g: C(0.05, 0.06, 0.16, 14), c: '#b8573a', at: [3.72, 1.015, -2.1] },
    { g: C(0.045, 0.045, 0.12, 14), c: '#e9e2d2', at: [3.72, 0.995, -1.95] },
    { g: S(0.085, 14), c: '#c9c3b4', at: [3.68, 1.02, -2.6], s: [1, 0.95, 1] },
    { g: C(0.012, 0.018, 0.1, 8), c: '#c9c3b4', at: [3.58, 1.05, -2.6], r: [0, 0, 0.9] },
  );
  IN.add(m0(trim, mat({ noise: 0.05, scale: 4, roughness: 0.8 })), m0(cup, mat({ noise: 0.08, scale: 4, roughness: 0.5 })));
  // on the wall and in the rest of the room: pictures, a door, a bookshelf, a sofa, a floor lamp
  const mo = [];
  const pic = (z, y, w, h, c, k) => {
    mo.push(
      { g: B(0.03, h, w), c: '#5a4030', at: [3.985, y, z] },
      { g: B(0.034, h - 0.05, w - 0.05), c: '#f2ead9', at: [3.983, y, z] },
      { g: B(0.038, h - 0.17, w - 0.17), c, at: [3.981, y, z] },
      { g: B(0.041, (h - 0.17) * 0.4, w - 0.17), c: k, at: [3.98, y - (h - 0.17) * 0.3, z] },
      { g: S(0.035, 14), c: '#f2c98a', at: [3.963, y + (h - 0.17) * 0.18, z + w * 0.12], s: [0.25, 1, 1] },
    );
  };
  pic(-1.28, 1.62, 0.5, 0.62, '#7fa3b8', '#4f7a5c');
  pic(-0.86, 1.8, 0.26, 0.32, '#d99a6c', '#8a4a3c');
  mo.push(
    { g: B(0.04, 2.08, 0.92), c: '#e8dfcd', at: [3.985, 1.04, 0.98] },
    { g: B(0.05, 2.2, 0.09), c: '#f1ece1', at: [3.985, 1.1, 0.47] },
    { g: B(0.05, 2.2, 0.09), c: '#f1ece1', at: [3.985, 1.1, 1.49] },
    { g: B(0.05, 0.1, 1.11), c: '#f1ece1', at: [3.985, 2.15, 0.98] },
    { g: S(0.035, 12), c: '#caa35a', at: [3.93, 1.0, 0.62] },
  );
  for (const [y, h] of [
    [1.52, 0.8],
    [0.55, 0.72],
  ])
    for (const z of [0.79, 1.17]) mo.push({ g: B(0.02, h, 0.28), c: '#d9cfba', at: [3.965, y, z] });
  for (const y of [0.06, 0.48, 0.9, 1.32, 1.74]) mo.push({ g: B(0.3, 0.03, 1.3), c: '#7d5436', at: [3.84, y, 2.45] });
  for (const z of [1.8, 3.1]) mo.push({ g: B(0.3, 1.74, 0.03), c: '#7d5436', at: [3.84, 0.9, z] });
  {
    const q = rng(9);
    for (const y of [0.075, 0.495, 0.915, 1.335]) {
      let z = 1.86;
      while (z < 2.95) {
        const w = 0.028 + q() * 0.034,
          h = 0.22 + q() * 0.13;
        if (q() < 0.88)
          mo.push({
            g: B(0.2, h, w),
            c: ['#a5492f', '#2f5f7a', '#d9a94e', '#5f7f57', '#e3dac6', '#6b4a6e', '#38424f'][floor(q() * 7)],
            at: [3.85, y + h / 2, z + w / 2],
          });
        z += w + 0.004;
      }
    }
  }
  mo.push(
    { g: rb(2.1, 0.42, 0.9, 0.12, 0.06), c: '#5f7f8c', at: [-1.4, 0.06, 2.75] },
    { g: rb(2.1, 0.5, 0.24, 0.1, 0.06), c: '#557482', at: [-1.4, 0.42, 3.08] },
    { g: rb(0.24, 0.62, 0.9, 0.08, 0.06), c: '#557482', at: [-2.5, 0.06, 2.75] },
    { g: rb(0.24, 0.62, 0.9, 0.08, 0.06), c: '#557482', at: [-0.3, 0.06, 2.75] },
    { g: rb(0.42, 0.4, 0.16, 0.1, 0.06), c: '#d9a04a', at: [-2.1, 0.5, 2.86], r: [-0.2, 0, 0] },
    { g: rb(0.42, 0.4, 0.16, 0.1, 0.06), c: '#c4664a', at: [-0.75, 0.5, 2.86], r: [-0.2, 0, 0] },
    { g: rb(2.6, 0.014, 1.7, 0.02, 0.004), c: '#b8a27e', at: [-1.6, 0.001, 1.2] },
    { g: rb(2.3, 0.015, 1.4, 0.02, 0.004), c: '#6f8a8c', at: [-1.6, 0.002, 1.2] },
    { g: rb(1.0, 0.05, 0.55, 0.08, 0.015), c: '#a4713f', at: [-1.6, 0.36, 1.35] },
  );
  for (const [x, z] of [
    [-0.4, -0.2],
    [0.4, -0.2],
    [-0.4, 0.2],
    [0.4, 0.2],
  ])
    mo.push({ g: C(0.02, 0.016, 0.36, 8), c: '#7b5029', at: [-1.6 + x, 0.18, 1.35 + z] });
  mo.push(
    { g: rb(1.5, 0.7, 0.42, 0.03, 0.012), c: '#8a5f3e', at: [-1.5, 0.02, -3.02] },
    { g: C(0.1, 0.13, 0.22, 16), c: '#c06a48', at: [-2.0, 0.83, -3.02] },
    { g: rb(0.5, 0.36, 0.04, 0.02, 0.01), c: '#5a4030', at: [-1.2, 1.35, -3.27] },
    { g: rb(0.44, 0.3, 0.05, 0.02, 0.01), c: '#d9b27c', at: [-1.2, 1.38, -3.262] },
  );
  for (let i = 0; i < 9; i++)
    mo.push({
      g: S(1, 8),
      c: '#5a8a4c',
      at: [-2.0 + cos(i * 2.4) * 0.12, 1.05 + (i % 3) * 0.08, -3.02 + sin(i * 2.4) * 0.1],
      s: [0.04, 0.15, 0.02],
      r: [sin(i * 2.4) * 0.7, -i * 2.4, -cos(i * 2.4) * 0.7],
    });
  IN.add(m0(mo, mat({ noise: 0.09, scale: 5, roughness: 0.65 })));
  // the table, chairs, a bowl of oranges, a mug, a plant
  const tx = 2.55,
    tz = -2.05,
    tb = [{ g: rb(1.45, 0.045, 0.86, 0.06, 0.015), c: '#a4713f', at: [tx, 0.72, tz] }];
  for (const [x, z] of [
    [-0.62, -0.33],
    [0.62, -0.33],
    [-0.62, 0.33],
    [0.62, 0.33],
  ])
    tb.push({ g: C(0.03, 0.022, 0.72, 10), c: '#8e5f33', at: [tx + x, 0.36, tz + z] });
  const chair = (x, z, s) => {
    tb.push({ g: rb(0.42, 0.04, 0.42, 0.05, 0.012), c: '#8b5c33', at: [x, 0.44, z] });
    for (const [a, b] of [
      [-0.17, -0.17],
      [0.17, -0.17],
      [-0.17, 0.17],
      [0.17, 0.17],
    ])
      tb.push({ g: C(0.017, 0.014, 0.45, 8), c: '#7b5029', at: [x + a, 0.225, z + b] });
    for (const a of [-0.17, 0.17]) tb.push({ g: C(0.015, 0.017, 0.5, 8), c: '#7b5029', at: [x + a, 0.7, z + s * 0.18] });
    for (const y of [0.72, 0.84, 0.94]) tb.push({ g: rb(0.38, 0.05, 0.02, 0.01, 0.006), c: '#8b5c33', at: [x, y - 0.02, z + s * 0.18] });
  };
  chair(tx - 0.32, tz - 0.62, -1);
  chair(tx + 0.32, tz + 0.62, 1);
  tb.push({
    g: new T.LatheGeometry(
      [
        [0.03, 0],
        [0.06, 0.005],
        [0.13, 0.06],
        [0.155, 0.1],
        [0.148, 0.1],
        [0.12, 0.062],
        [0.0, 0.02],
      ].map((p) => new T.Vector2(...p)),
      24,
    ),
    c: '#3d6c8c',
    at: [tx + 0.12, 0.765, tz - 0.05],
  });
  for (const [x, y, z] of [
    [0, 0.075, 0],
    [0.065, 0.085, 0.03],
    [-0.06, 0.085, 0.02],
    [0.0, 0.09, -0.065],
    [0.02, 0.14, 0.01],
  ])
    tb.push({ g: S(0.04, 14), c: '#dd7f22', at: [tx + 0.12 + x, 0.765 + y, tz - 0.05 + z] });
  tb.push(
    { g: C(0.038, 0.034, 0.085, 16), c: '#efe8da', at: [tx - 0.35, 0.81, tz + 0.15] },
    { g: new T.TorusGeometry(0.024, 0.006, 8, 14), c: '#efe8da', at: [tx - 0.395, 0.81, tz + 0.15] },
    { g: rb(0.24, 0.018, 0.17, 0.01, 0.004), c: '#b8513c', at: [tx - 0.05, 0.766, tz + 0.27], r: [0, 0.3, 0] },
    { g: rb(0.22, 0.016, 0.155, 0.01, 0.004), c: '#e8dcc4', at: [tx - 0.05, 0.785, tz + 0.27], r: [0, 0.1, 0] },
  );
  tb.push({ g: C(0.17, 0.13, 0.3, 16), c: '#c06a48', at: [3.2, 0.15, -3.0] });
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4,
      l = 0.5 + (0.35 * ((i * 7) % 5)) / 5,
      h = 0.35 + 0.055 * i;
    tb.push({
      g: S(1, 8),
      c: i % 3 ? '#4e7f43' : '#6b9a4e',
      at: [3.2 + cos(a) * 0.16 * (1.4 - h * 0.5), 0.3 + h * 0.8, -3.0 + sin(a) * 0.12],
      s: [0.055, l * 0.32, 0.02],
      r: [sin(a) * 0.6, -a, -cos(a) * 0.6],
    });
  }
  IN.add(m0(tb, mat({ noise: 0.12, scale: 9, roughness: 0.5 })));
  const rug = m0(
    [
      { g: rb(2.2, 0.012, 1.5, 0.02, 0.004), c: '#8a4a3c', at: [tx - 0.1, 0.001, tz + 0.05] },
      { g: rb(2.0, 0.013, 1.3, 0.02, 0.004), c: '#c49a6a', at: [tx - 0.1, 0.002, tz + 0.05] },
      { g: rb(1.7, 0.014, 1.0, 0.02, 0.004), c: '#7d4438', at: [tx - 0.1, 0.003, tz + 0.05] },
    ],
    mat({ noise: 0.25, scale: 30 }),
    false,
  );
  IN.add(rug);
  // the lamp over the table: cord, shade and a bulb that can shine
  const lamp = m0(
      [
        { g: C(0.005, 0.005, 0.72, 6), c: '#22252b', at: [tx, 2.24, tz] },
        { g: C(0.03, 0.035, 0.07, 12), c: '#c9a052', at: [tx, 1.87, tz] },
        { g: C(0.05, 0.05, 0.02, 12), c: '#22252b', at: [tx, 2.59, tz] },
      ],
      mat({ noise: 0.02 }),
    ),
    shade = m0(
      [
        {
          g: new T.LatheGeometry(
            [
              [0.03, 0.2],
              [0.1, 0.185],
              [0.19, 0.1],
              [0.235, 0],
              [0.228, 0],
              [0.182, 0.092],
              [0.095, 0.172],
              [0.02, 0.186],
            ].map((p) => new T.Vector2(...p)),
            32,
          ),
          c: '#e3a63a',
          at: [tx, 1.66, tz],
        },
      ],
      mat({ noise: 0.03, roughness: 0.45, side: T.DoubleSide }),
      false,
    ),
    bulb = m0([{ g: S(0.052, 18), c: '#ffdf9e', at: [tx, 1.7, tz] }], mat({ noise: 0 }), false, false);
  IN.add(lamp, shade, bulb);
  const halo = glows([{ p: [tx, 1.69, tz], c: '#ffc878', s: 1.5, m: 2 }], 0.8);
  IN.add(halo);
  // the switch, and the hand
  const plate = m0(
    [
      { g: rb(0.116, 0.006, 0.072, 0.006, 0.002), c: '#f4efe3', r: [0, 0, PI / 2], at: [4.0, 1.2, -0.4] },
      { g: B(0.004, 0.03, 0.013), c: '#c9c0ad', at: [3.993, 1.2, -0.4] },
      { g: C(0.0035, 0.0035, 0.004, 8), c: '#b9b3a4', at: [3.993, 1.236, -0.4], r: [0, 0, PI / 2] },
      { g: C(0.0035, 0.0035, 0.004, 8), c: '#b9b3a4', at: [3.993, 1.164, -0.4], r: [0, 0, PI / 2] },
    ],
    mat({ noise: 0.02, roughness: 0.35 }),
  );
  const lev = m0([{ g: rb(0.022, 0.0095, 0.009, 0.003, 0.0015), c: '#fffaf0', at: [-0.01, -0.005, 0] }], mat({ noise: 0, roughness: 0.3 }));
  lev.position.set(3.995, 1.2, -0.4);
  IN.add(plate, lev);
  const H = hand();
  H.scale.setScalar(1.12);
  IN.add(H);
  const seep = pools([{ p: [0, 0, 0], r: 0.2, c: '#ffae35' }], 1);
  seep.rotation.z = PI / 2;
  seep.position.set(3.9985, 1.2, -0.4);
  IN.add(seep);
  // ---- inside the wall: studs, pink wool, the blue box, the yellow cable
  const st = [],
    wool = [];
  for (let i = 0; i < 17; i++) {
    const z = -3.31 + i * 0.4064;
    st.push({ g: B(0.14, 2.6, 0.044), c: i % 2 ? '#d8bd8c' : '#e2c999', at: [4.087, 1.3, z] });
    if (i < 16 && i !== 7) wool.push({ g: rb(0.13, 2.5, 0.36, 0.03, 0.03), c: '#d3a3a0', at: [4.087, 0.05, z + 0.203] });
  }
  st.push({ g: B(0.14, 0.04, 6.7), c: '#c79a62', at: [4.087, 0.02, 0] }, { g: B(0.14, 0.04, 6.7), c: '#c79a62', at: [4.087, 2.58, 0] });
  st.push({ g: rb(0.07, 0.1, 0.06, 0.006, 0.003), c: '#3f78c0', at: [4.05, 1.15, -0.4] }, { g: B(0.05, 0.02, 0.1), c: '#3f78c0', at: [4.05, 1.25, -0.44] });
  for (const y of [1.38, 1.6]) st.push({ g: B(0.012, 0.008, 0.03), c: '#e9e9e9', at: [4.03, y, -0.33] });
  const WI = new T.Group();
  WI.add(m0(st, mat({ noise: 0.22, scale: 7 })), m0(wool, mat({ noise: 0.16, scale: 9, roughness: 1 })));
  const osb = m0(
    [
      ...boards('z', 4.166, 0.012, -3.4, 3.4, 0, 2.9, 1.2, [], ['#a08a66', '#a99370']),
      { g: C(0.024, 0.024, 0.075, 20), c: '#4a5058', at: [4.13, 1.716, -0.302], r: [0, 0, PI / 2] },
      { g: C(0.032, 0.032, 0.02, 20), c: '#6d757b', at: [4.152, 1.716, -0.302], r: [0, 0, PI / 2] },
    ],
    mat({ noise: 0.24, scale: 11, hole: HOLE2, side: T.DoubleSide }),
  );
  WI.add(osb);
  IN.add(WI);
  // the cut edges of the two round openings: white plaster between two sheets of paper, and outside wood, tar paper and painted boards. Radius 1, sized to the opening
  const lip = (L, j, seed) => {
    const R = rng(seed),
      A = Array.from({ length: 49 }, () => R()),
      q = [];
    for (const [x0, x1, r, c, o1 = 1.05] of L) {
      const G = new T.LatheGeometry(
          [
            [r, x0],
            [o1, x0],
            [o1, x1],
            [r, x1],
            [r, x0],
          ].map((p) => new T.Vector2(...p)),
          192,
        ),
        P = G.attributes.position;
      for (let i = 0; i < P.count; i++) {
        const a = (atan2(P.getZ(i), P.getX(i)) / PI) * 24 + 24,
          k = floor(a) % 48,
          u = a - floor(a),
          n = mix(A[k], A[(k + 1) % 48], u * u * (3 - 2 * u)),
          d = hypot(P.getX(i), P.getZ(i));
        if (d < 1.02) {
          const s = 1 - j * n;
          P.setX(i, P.getX(i) * s);
          P.setZ(i, P.getZ(i) * s);
        }
      }
      G.rotateZ(-PI / 2);
      G.computeVertexNormals();
      q.push({ g: G, c });
    }
    const m = m0(q, mat({ noise: 0.12, scale: 40, side: T.DoubleSide }));
    WI.add(m);
    return m;
  };
  const lipA = lip(
      [
        [-0.002, 0.002, 0.972, '#c9a57a', 1.008],
        [0.002, 0.021, 0.955, '#f7f3ea'],
        [0.021, 0.025, 0.98, '#b99668'],
      ],
      0.05,
      31,
    ),
    lipB = lip(
      [
        [-0.044, -0.028, 0.96, '#c9a56c'],
        [-0.028, -0.018, 0.985, '#3c4048'],
        [-0.018, 0.018, 0.95, '#d5dddf'],
      ],
      0.03,
      57,
    );
  // a second, grey cable on its staples, and the heads of the nails
  const ex2 = [{ g: C(0.007, 0.007, 2.4, 8), c: '#dfe3e4', at: [4.135, 1.3, -0.125] }];
  for (const y of [1.36, 1.52, 1.68, 1.84]) ex2.push({ g: B(0.012, 0.008, 0.03), c: '#9aa1a8', at: [4.126, y, -0.125] });
  for (let i = 0; i < 9; i++)
    for (const z of [-0.465]) ex2.push({ g: C(0.005, 0.005, 0.006, 8), c: '#6d7680', at: [4.0155, 1.1 + i * 0.12, z + 0.0], r: [0, 0, PI / 2] });
  WI.add(m0(ex2, mat({ noise: 0.05 })));
  g.lips = (a, b) => {
    for (const [m, h] of [
      [lipA, a],
      [lipB, b],
    ]) {
      m.visible = h.w > 0.01;
      m.position.set(h.x, h.y, h.z);
      m.scale.set(1, max(0.01, h.w), max(0.01, h.w));
    }
  };
  // ---- outside of the house
  const pc = ['#c8d2d4', '#bfcacd', '#cdd6d7'],
    sid = [
      ...boards('x', -3.42, 0.03, -4.2, 4.2, -0.05, 2.9, 0.17, WZ, pc),
      ...boards('x', 3.42, 0.03, -4.2, 4.2, -0.05, 2.9, 0.17, WF, pc),
      ...boards('z', -4.2, 0.03, -3.42, 3.42, -0.05, 2.9, 0.17, WX, pc),
    ],
    side = boards('z', 4.2, 0.03, -3.42, 3.42, -0.05, 2.9, 0.17, WE, pc);
  const gable = (x, L, win) => {
    for (let y = 2.9; y < 5.5; y += 0.17) {
      const h = 3.42 * (1 - (y - 2.9) / 2.68);
      if (h > 0.05) L.push({ g: B(0.03, 0.166, h * 2), c: pc[floor((y - 2.9) / 0.17 + 0.1) % 3], at: [x, y + 0.083, 0] });
    }
  };
  gable(-4.2, sid);
  gable(4.2, side);
  EX.add(m0(sid, mat({ noise: 0.08, scale: 3 })), m0(side, mat({ noise: 0.08, scale: 3, hole: HOLE2, side: T.DoubleSide })));
  const ro = [],
    an = atan2(2.68, 3.42),
    sl = hypot(3.42, 2.68) + 0.5;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const k = (i + 0.5) / 12,
        z = s * (3.42 + 0.36) * (1 - k) * 1.0,
        y = 2.9 - 0.28 + k * (2.68 + 0.36);
      ro.push({ g: B(9.1, 0.05, sl / 12 + 0.05), c: ['#5a5560', '#625c66', '#544f5a'][i % 3], at: [0, y + 0.06, z], r: [s * (an + 0.045), 0, 0] });
    }
  }
  ro.push(
    { g: B(9.1, 0.09, 0.24), c: '#4c4751', at: [0, 5.68, 0] },
    { g: B(0.8, 2.0, 0.7), c: '#9c5a45', at: [-2.4, 5.4, -1.5] },
    { g: B(0.92, 0.12, 0.82), c: '#c9beb0', at: [-2.4, 6.42, -1.5] },
  );
  for (const s of [-1, 1]) for (const x of [-4.5, 4.5]) ro.push({ g: B(0.06, 0.2, sl + 0.05), c: '#f0ece2', at: [x, 4.33, s * 1.85], r: [s * an, 0, 0] });
  for (const s of [-1, 1]) ro.push({ g: B(9.1, 0.16, 0.05), c: '#f0ece2', at: [0, 2.72, s * 3.86] });
  // porch, steps, door, foundation, upstairs windows
  ro.push(
    { g: B(8.5, 0.3, 6.95), c: '#8d8a86', at: [0, -0.18, 0] },
    { g: rb(3.4, 0.16, 1.7, 0.03, 0.02), c: '#a9a39a', at: [-1.6, -0.2, 4.3] },
    { g: B(3.6, 0.1, 2.0), c: '#5a5560', at: [-1.6, 2.55, 4.4], r: [0.1, 0, 0] },
    { g: B(1, 2.1, 0.06), c: '#a5402f', at: [-2.1, 1.05, 3.4] },
    ...frame('x', 3.42, -2.6, -1.6, 0, 2.1, 0.1, '#f0ece2', 1, 1).slice(0, 3),
    ...frame('z', -4.24, -0.55, 0.55, 3.5, 4.5, 0.08, '#f0ece2', 2, 2),
    ...frame('z', 4.24, 0.6, 1.4, 3.4, 4.2, 0.08, '#f0ece2', 2, 2),
  );
  for (const x of [-3.2, 0]) ro.push({ g: C(0.07, 0.08, 2.6, 10), c: '#f0ece2', at: [x, 1.2, 5.1] });
  // the meter and the pipe the cable comes down in
  ro.push(
    { g: rb(0.13, 0.34, 0.24, 0.03, 0.02), c: '#8f979c', at: [4.29, 1.5, -0.92] },
    { g: C(0.085, 0.085, 0.09, 18), c: '#dfe8ea', at: [4.39, 1.72, -0.92], r: [0, 0, PI / 2] },
    { g: C(0.028, 0.028, 4.0, 10), c: '#7d858b', at: [4.29, 3.8, -0.92] },
    { g: C(0.05, 0.028, 0.14, 10), c: '#6d757b', at: [4.29, 5.86, -0.92] },
    { g: C(0.024, 0.024, 0.6, 16), c: '#7d858b', at: [4.27, 1.72, -0.635], r: [PI / 2, 0, 0] },
    { g: C(0.03, 0.03, 0.05, 16), c: '#5f676d', at: [4.27, 1.72, -0.352], r: [PI / 2, 0, 0] },
  );
  EX.add(m0(ro, mat({ noise: 0.14, scale: 2.5 })));
  const up = m0(
    [
      { g: B(0.02, 1, 1.1), c: '#ffc069', at: [-4.215, 4, 0] },
      { g: B(0.02, 0.8, 0.8), c: '#ffc069', at: [4.215, 3.8, 1] },
    ],
    mat({ pane: 1, glow: 0.85, noise: 0.1 }),
    false,
  );
  EX.add(up);
  const inWarm = m0([{ g: B(2, 1.25, 0.01), c: '#ffb861', at: [1.4, 1.57, 3.34] }], mat({ pane: 1, glow: 0.6 }), false);
  EX.add(inWarm);
  // ---- the wires: in the wall, out, up the pipe and over to the pole
  const inw = [
    [4.29, 5.93, -0.92],
    [4.29, 1.95, -0.92],
    [4.29, 1.72, -0.8],
    [4.27, 1.72, -0.5],
    [4.27, 1.721, -0.36],
    [4.255, 1.722, -0.31],
    [4.215, 1.722, -0.292],
    [4.15, 1.718, -0.298],
    [4.112, 1.7, -0.312],
    [4.09, 1.665, -0.324],
    [4.07, 1.6, -0.33],
    [4.07, 1.3, -0.335],
    [4.06, 1.24, -0.38],
    [4.05, 1.215, -0.4],
  ];
  const cr = new T.CatmullRomCurve3(
    inw.slice(2).map((p) => new T.Vector3(...p)),
    false,
    'centripetal',
  ); // between the pipe and the wall it is a solid tube, because a flat ribbon shows its edge where it turns away from us
  const cp = cr.getPoints(90),
    i0 = cp.findIndex((p) => p.z > -0.37),
    i1 = cp.findIndex((p, i) => i > i0 && p.x < 4.15),
    wa = [new T.Vector3(...inw[0]), new T.Vector3(...inw[1]), ...cp.slice(0, i0 + 1)],
    len = (L) => L.reduce((s, p, i) => (i ? s + p.distanceTo(L[i - 1]) : 0), 0),
    wo = { r: 0.0075, hr: 0.032, gap: 0.21, len: 0.035, c: '#e2b631', b: 1, tight: 1 };
  const wire = wires(
      [
        { ...wo, P: wa },
        { ...wo, P: cp.slice(i1), u0: len(wa) + len(cp.slice(i0, i1 + 1)) },
      ],
      { hpx: 3, minpx: 0.8 },
    ),
    elbow = m0(
      new T.TubeGeometry(new T.CatmullRomCurve3(cp.slice(i0 - 2, i1 + 3)), 40, 0.0077, 10),
      new T.MeshStandardMaterial({ color: '#e2b631', roughness: 0.6, emissive: '#ffa51f', emissiveIntensity: 0.5 }),
    );
  WI.add(elbow);
  wire.u.ends.value = 1;
  g.add(wire);
  const drop = wires(
    [0, 1].map((i) => ({
      P: span([15.25, LOWY - 0.05 * i, PZ - 0.12], [4.31, 5.95 - 0.03 * i, -0.92], 0.7, 18),
      r: 0.012,
      hr: 0.12,
      gap: 1.5,
      len: 0.16,
      c: '#20242c',
      b: i ? 0.0 : 1,
    })),
  );
  g.add(drop);
  // ---- the street: road, kerbs, houses in a few kinds, fences, lamps, trees
  const road = m0(
    [
      { g: B(420, 0.04, 7.4), c: '#4a4d55', at: [60, LAWN + 0.0, ROAD] },
      { g: B(420, 0.12, 1.7), c: '#9a978f', at: [60, LAWN, ROAD - 5.4] },
      { g: B(420, 0.12, 1.7), c: '#9a978f', at: [60, LAWN, ROAD + 5.4] },
      { g: B(420, 0.14, 0.2), c: '#aaa69c', at: [60, LAWN, ROAD - 3.85] },
      { g: B(420, 0.14, 0.2), c: '#aaa69c', at: [60, LAWN, ROAD + 3.85] },
      ...Array.from({ length: 42 }, (_, i) => ({ g: B(3.2, 0.045, 0.13), c: '#d9b64c', at: [-145 + i * 10, LAWN + 0.0015, ROAD] })),
      { g: B(3.2, 0.05, 12), c: '#8f8c86', at: [7.6, LAWN, 10.2] },
      { g: B(1.2, 0.06, 9.5), c: '#a39e94', at: [-2.1, LAWN, 10] },
    ],
    mat({ noise: 0.14, scale: 0.9, roughness: 0.95 }),
    false,
  );
  ST.add(road);
  const kind = (w, d, h, rf, wing) => {
    const L = [],
      P = [],
      rise = d * 0.42,
      a = atan2(rise, d / 2),
      s = hypot(rise, d / 2) + 0.5;
    L.push({ g: B(w, h, d), c: '#ffffff', at: [0, h / 2, 0] }, { g: B(w + 0.1, 0.35, d + 0.1), c: '#8a8780', at: [0, 0.1, 0] });
    const tri = new T.Shape(
        [
          [-d / 2, 0],
          [d / 2, 0],
          [0, rise],
        ].map((p) => new T.Vector2(...p)),
      ),
      tg = new T.ExtrudeGeometry(tri, { depth: w, bevelEnabled: false });
    tg.rotateY(PI / 2);
    tg.translate(-w / 2, h, 0);
    L.push({ g: tg, c: '#ffffff' });
    for (const q of [-1, 1]) L.push({ g: B(w + 0.9, 0.14, s), c: rf, at: [0, h + rise / 2 - 0.02, ((q * d) / 4) * 1.06], r: [q * a, 0, 0] });
    const win = (x, y, z, ww, hh, ax) => {
      const f = ax ? [0.1, hh + 0.24, ww + 0.24] : [ww + 0.24, hh + 0.24, 0.1],
        q = ax ? [0.13, hh, ww] : [ww, hh, 0.13];
      L.push({ g: B(...f), c: '#f1eee6', at: [x, y, z] });
      P.push({ g: B(...q), c: '#ffffff', at: [x, y, z] });
      L.push(
        { g: ax ? B(0.15, hh, 0.05) : B(0.05, hh, 0.15), c: '#f1eee6', at: [x, y, z] },
        { g: ax ? B(0.15, 0.05, ww) : B(ww, 0.05, 0.15), c: '#f1eee6', at: [x, y, z] },
      );
    };
    const n = w > 9 ? 3 : 2;
    for (let f = 0; f < (h > 4 ? 2 : 1); f++)
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * (w / n);
        if (f === 0 && i === 0) {
          L.push({ g: B(1, 2.1, 0.14), c: '#7c3b2e', at: [x, 1.35, d / 2] });
          P.push({ g: B(0.55, 0.4, 0.16), c: '#ffffff', at: [x, 2.05, d / 2] });
          L.push(
            { g: B(2.4, 0.12, 1.6), c: rf, at: [x, 2.75, d / 2 + 0.7] },
            { g: B(2.2, 0.28, 1.5), c: '#a39e94', at: [x, 0.14, d / 2 + 0.7] },
            { g: B(0.1, 2.5, 0.1), c: '#f1eee6', at: [x - 1, 1.4, d / 2 + 1.35] },
            { g: B(0.1, 2.5, 0.1), c: '#f1eee6', at: [x + 1, 1.4, d / 2 + 1.35] },
          );
        } else win(x, 1.7 + f * 2.8, d / 2, 1.5, 1.35, 0);
        win(x, 1.7 + f * 2.8, -d / 2, 1.3, 1.3, 0);
      }
    for (const q of [-1, 1]) {
      win((q * w) / 2, 1.7, 0, 1.3, 1.3, 1);
      win((q * w) / 2, h + rise * 0.33, 0, 0.9, 1, 1);
    }
    if (wing) {
      L.push(
        { g: B(5.4, 2.7, 6), c: '#ffffff', at: [w / 2 + 2.7, 1.35, 0.6] },
        { g: B(5.8, 0.16, 6.6), c: rf, at: [w / 2 + 2.7, 2.8, 0.6] },
        { g: B(4.2, 2.2, 0.1), c: '#e3dfd5', at: [w / 2 + 2.7, 1.15, 3.62] },
      );
    }
    L.push({ g: B(0.8, 2.2, 0.8), c: '#95553f', at: [w * 0.28, h + rise * 0.95, -d * 0.14] });
    return [join(L), join(P)];
  };
  const KN = [kind(9.5, 8, 3, '#5b5560', 1), kind(8.5, 8.5, 5.7, '#6a4b3f', 0), kind(11, 8, 3, '#4c5a55', 1), kind(9, 9, 5.7, '#4f525e', 1)],
    HS = KN.map(() => []),
    tint = ['#d9d2c2', '#b9c6cb', '#c9b79c', '#a9b79f', '#d6c0ae', '#e3ddd0', '#93a5b0'],
    lit = ['#ffb75e', '#ffc77c', '#ffab50', '#ffd198', '#3a4152'],
    PNS = KN.map(() => []);
  const addH = (x, z, a) => {
    const k = floor(R() * 4),
      o = { p: [x, LAWN, z], a, s: 0.95 + R() * 0.1, c: tint[floor(R() * 7)] };
    HS[k].push(o);
    PNS[k].push({ ...o, c: lit[floor(R() * 4.55)] });
  };
  for (let i = 0; i < 9; i++) {
    const x = 30 + i * 23;
    if (x < 222) addH(x + R() * 2, 2 + R() * 2, 0);
  }
  for (let i = 0; i < 4; i++) if (i !== 1) addH(-22 - i * 24, 1 + R() * 2, 0);
  for (let i = 0; i < 14; i++) addH(-94 + i * 23 + R() * 3, ROAD + 18 + R() * 2, PI);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 13; i++) addH(-92 + i * 24 + R() * 4 + (r % 2) * 9, -40 - r * 38 + R() * 4, r % 2 ? 0 : PI);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 13; i++) addH(-92 + i * 24 + R() * 4 + (r % 2) * 9, ROAD + 58 + r * 36 + R() * 4, r % 2 ? PI : 0);
  const hm = mat({ noise: 0.09, scale: 0.8 }),
    pm = mat({ pane: 1, glow: 1.05, noise: 0 });
  KN.forEach((k, i) => {
    if (HS[i].length) ST.add(many(k[0], hm, HS[i]), many(k[1], pm, PNS[i], { cast: false }));
  });
  // fence of the back garden, seen from the kitchen, with a shed and a washing line
  const fe = [];
  for (let i = 0; i < 150; i++) fe.push({ p: [-11 + i * 0.17, LAWN, -15], s: 1 });
  const pk = join([
    { g: B(0.13, 1.25, 0.025), c: '#b9a88c', at: [0, 0.62, 0] },
    { g: B(0.18, 0.06, 0.03), c: '#a3927a', at: [0, 0.3, -0.02] },
    { g: B(0.18, 0.06, 0.03), c: '#a3927a', at: [0, 0.95, -0.02] },
  ]);
  ST.add(many(pk, mat({ noise: 0.25, scale: 2 }), fe));
  // street lamps
  const LX = [];
  for (let i = 0; i < 8; i++) LX.push([-86 + i * 40, ROAD - 4.6, 1]);
  for (let i = 0; i < 8; i++) LX.push([-66 + i * 40, ROAD + 4.6, -1]);
  const lampG = join([
    { g: C(0.07, 0.1, 7, 8), c: '#5d646c', at: [0, 3.5, 0] },
    { g: limb([0, 6.9, 0], [0, 7.3, 1.6], 0.045, 0.04), c: '#5d646c' },
    { g: rb(0.26, 0.1, 0.6, 0.06, 0.03), c: '#6d757d', at: [0, 7.25, 1.8] },
  ]);
  ST.add(
    many(
      lampG,
      mat(),
      LX.map(([x, z, s]) => ({ p: [x, LAWN, z], a: s > 0 ? 0 : PI })),
    ),
  );
  const LG = LX.map(([x, z, s]) => ({ p: [x, 6.9, z + s * 1.8], c: '#ffbd6e', s: 3.2, m: 4 }));
  ST.add(
    glows(LG, 0.9),
    pools(
      [
        ...LX.map(([x, z, s]) => ({ p: [x, LAWN + 0.09, z + s * 1.9], r: 9, l: 1.2, c: '#ffae5a' })),
        { p: [-7.4, LAWN + 0.06, 0], r: 4.5, c: '#ffb765', b: 0.9 },
        { p: [2.5, LAWN + 0.06, -6.6], r: 3.6, c: '#ffb765', b: 0.7 },
        ...HS.flat()
          .filter((h) => abs(h.p[2]) < 45)
          .map((h) => ({ p: [h.p[0], LAWN + 0.06, h.p[2] + (h.a ? -7 : 7)], r: 5, c: '#ffb765', b: 0.55 })),
      ],
      0.42,
    ),
  );
  // poles: wood, arms, glass, and the grey can on the one by the house
  const pole = join([
    { g: C(0.13, 0.19, 11, 10), c: '#6d5541', at: [0, 5.2, 0] },
    { g: B(0.12, 0.13, 2.5), c: '#7a6049', at: [0.12, 9.55, 0] },
    { g: B(0.04, 0.05, 1.0), c: '#59616a', at: [0.12, 9.2, 0.35], r: [0.8, 0, 0] },
    { g: B(0.04, 0.05, 1.0), c: '#59616a', at: [0.12, 9.2, -0.35], r: [-0.8, 0, 0] },
    ...[
      [0, 10.75],
      [1.12, 9.66],
      [-1.12, 9.66],
    ].flatMap(([z, y]) => [
      { g: C(0.02, 0.02, 0.16, 6), c: '#6b737b', at: [z ? 0.12 : 0, y, z] },
      { g: C(0.05, 0.075, 0.07, 12), c: '#7fa39a', at: [z ? 0.12 : 0, y + 0.06, z] },
      { g: C(0.04, 0.06, 0.07, 12), c: '#8fb3aa', at: [z ? 0.12 : 0, y + 0.12, z] },
    ]),
    { g: B(0.1, 0.3, 0.08), c: '#59616a', at: [0.0, LOWY, -0.16] },
  ]);
  ST.add(
    many(
      pole,
      mat({ noise: 0.3, scale: 3 }),
      POLES.map((x) => ({ p: [x, LAWN, PZ] })),
    ),
  );
  const can = join([
    { g: C(0.31, 0.31, 0.95, 28), c: '#a9b0b4', at: [0, 0.5, 0] },
    { g: C(0.33, 0.33, 0.05, 28), c: '#969da2', at: [0, 0.99, 0] },
    { g: C(0.12, 0.3, 0.09, 28), c: '#a0a7ac', at: [0, 1.05, 0] },
    { g: C(0.32, 0.32, 0.03, 28), c: '#8c9398', at: [0, 0.05, 0] },
    ...Array.from({ length: 7 }, (_, i) => ({
      g: B(0.05, 0.7, 0.012),
      c: '#9aa1a6',
      at: [cos(i * 0.42 + 1.9) * 0.33, 0.5, sin(i * 0.42 + 1.9) * 0.33],
      r: [0, -(i * 0.42 + 1.9), 0],
    })),
    ...[0, 1, 2, 3].map((i) => ({ g: C(0.055 - 0.006 * (i % 2) * 2, 0.06, 0.05, 14), c: '#6b4636', at: [0.1, 1.1 + i * 0.05, 0.05] })),
    { g: C(0.018, 0.018, 0.1, 8), c: '#c9a052', at: [0.1, 1.31, 0.05] },
    ...[-0.14, 0, 0.14].map((z) => ({ g: C(0.03, 0.035, 0.1, 10), c: '#6b4636', at: [0.33, 0.78, z], r: [0, 0, -PI / 2] })),
    { g: B(0.08, 0.6, 0.3), c: '#59616a', at: [-0.34, 0.5, 0] },
  ]);
  ST.add(
    many(can, mat({ noise: 0.12, scale: 3, roughness: 0.5, metalness: 0.3 }), [
      { p: [15.52, LAWN + 8.35, PZ] },
      { p: [135.52, LAWN + 8.35, PZ] },
      { p: [-64.48, LAWN + 8.35, PZ] },
    ]),
  );
  // street wires: one high, two on the arm, a low bundle to the houses
  const SL = [];
  for (let i = 0; i < POLES.length - 1; i++) {
    const a = POLES[i + 1],
      b = POLES[i],
      u = (POLES.length - i) * 40;
    SL.push({ P: span([a, TOPY + 0.13, PZ], [b, TOPY + 0.13, PZ], 0.75, 16), r: 0.016, hr: 0.42, gap: 7, len: 0.7, u0: u, b: 1 });
    for (const z of [1.12, -1.12])
      SL.push({
        P: span([a + 0.12, 9.42, PZ + z], [b + 0.12, 9.42, PZ + z], 0.7, 14),
        r: 0.014,
        hr: 0.36,
        gap: 7,
        len: 0.6,
        u0: u,
        ph: z > 0 ? 0.33 : 0.66,
        b: 0.75,
      });
    SL.push({ P: span([a, LOWY, PZ - 0.2], [b, LOWY, PZ - 0.2], 0.8, 12), r: 0.022, hr: 0.2, gap: 2.5, len: 0.24, u0: u, b: 0.5 });
  }
  SL.push(
    {
      P: new T.CatmullRomCurve3(
        [
          [15, TOPY + 0.13, PZ],
          [15.35, TOPY - 0.1, PZ + 0.03],
          [15.62, 9.75, PZ + 0.05],
          [15.62, 9.36, PZ + 0.05],
        ].map((p) => new T.Vector3(...p)),
      ).getPoints(16),
      r: 0.016,
      hr: 0.3,
      gap: 1.3,
      len: 0.3,
      b: 1.7,
    },
    {
      P: new T.CatmullRomCurve3(
        [
          [15.9, 8.83, PZ],
          [16.2, 8.7, PZ - 0.05],
          [16.0, 8.0, PZ - 0.2],
          [15.25, LOWY, PZ - 0.12],
        ].map((p) => new T.Vector3(...p)),
      ).getPoints(18),
      r: 0.016,
      hr: 0.17,
      gap: 0.55,
      len: 0.11,
      b: 1.6,
    },
  );
  for (const h of HS.flat())
    if (h.p[2] < 8 && h.p[2] > -2 && h.p[0] > -90 && h.p[0] < 220) {
      const px = POLES.reduce((a, b) => (abs(b - h.p[0]) < abs(a - h.p[0]) ? b : a));
      SL.push({ P: span([px, LOWY, PZ - 0.2], [h.p[0], 5.2, h.p[2] + 2], 0.6, 8), r: 0.012, hr: 0.16, gap: 2.2, len: 0.2, b: 0.7 });
    }
  const lines = wires(SL);
  g.add(lines);
  // cars, some parked and some driving with their lights on
  const car = join([
    { g: rb(4.3, 0.62, 1.78, 0.22, 0.1), c: '#ffffff', at: [0, 0.32, 0] },
    { g: rb(2.3, 0.52, 1.56, 0.3, 0.12), c: '#ffffff', at: [-0.15, 0.86, 0] },
    { g: rb(2.36, 0.36, 1.5, 0.3, 0.05), c: '#20262f', at: [-0.15, 0.92, 0] },
    { g: rb(1.9, 0.34, 1.6, 0.2, 0.05), c: '#20262f', at: [-0.15, 0.92, 0] },
    ...[
      [1.35, 0.8],
      [1.35, -0.8],
      [-1.35, 0.8],
      [-1.35, -0.8],
    ].flatMap(([x, z]) => [
      { g: C(0.33, 0.33, 0.22, 18), c: '#17191d', at: [x, 0.33, z], r: [PI / 2, 0, 0] },
      { g: C(0.19, 0.19, 0.235, 12), c: '#9aa1a8', at: [x, 0.33, z], r: [PI / 2, 0, 0] },
    ]),
    { g: B(0.06, 0.13, 0.34), c: '#fff6dd', at: [2.13, 0.68, 0.6] },
    { g: B(0.06, 0.13, 0.34), c: '#fff6dd', at: [2.13, 0.68, -0.6] },
    { g: B(0.06, 0.12, 0.32), c: '#c22a1f', at: [-2.13, 0.72, 0.62] },
    { g: B(0.06, 0.12, 0.32), c: '#c22a1f', at: [-2.13, 0.72, -0.62] },
  ]);
  const CL = [
      { x: -60, d: 1, v: 9, c: '#b33b30' },
      { x: 40, d: 1, v: 9, c: '#d7dbe0' },
      { x: 150, d: 1, v: 8.5, c: '#3f5f86' },
      { x: 0, d: -1, v: 9, c: '#2f3540' },
      { x: 95, d: -1, v: 8, c: '#c9a24d' },
      { x: 190, d: -1, v: 9.5, c: '#8fa3ad' },
      ...[
        [7.6, 8.2, PI / 2, '#4a6d8c'],
        [52, ROAD + 3, 0, '#8c8f94'],
        [-34, ROAD - 3, 0, '#5e4a43'],
        [118, ROAD - 3, 0, '#a9553f'],
        [81, ROAD + 3, PI, '#35506b'],
      ].map(([x, z, a, c]) => ({ x, z, a, c })),
    ],
    cars = many(
      car,
      mat({ noise: 0.03, roughness: 0.32, metalness: 0.25 }),
      CL.map((l) => ({ p: [l.x, LAWN, l.z || 0], a: l.a || 0, c: l.c })),
    ),
    cg = glows(
      CL.slice(0, 6).flatMap((l) => [
        { p: [0, 0, 0], c: '#fff0cc', s: 1.6, m: 3 },
        { p: [0, 0, 0], c: '#fff0cc', s: 1.6, m: 3 },
        { p: [0, 0, 0], c: '#ff3a22', s: 0.8, m: 2 },
        { p: [0, 0, 0], c: '#ff3a22', s: 0.8, m: 2 },
      ]),
      1,
    );
  ST.add(cars, cg);
  const beam = CL.slice(0, 6).map((l) => {
    const m = pools([{ p: [7, 0, 0], r: 2.6, l: 2.6, c: '#ffedc4' }], 0.5);
    ST.add(m);
    return m;
  });
  anim.push((t) => {
    for (let i = 0; i < 6; i++) {
      const l = CL[i],
        x = ((((l.x + 150 + l.d * l.v * t) % 390) + 390) % 390) - 150,
        z = ROAD + l.d * 1.85;
      cars.L[i].p = [x, LAWN, z];
      cars.L[i].a = l.d > 0 ? 0 : PI;
      cars.put(i);
      for (let j = 0; j < 4; j++) cg.move(i * 4 + j, x + l.d * (j < 2 ? 2.2 : -2.2), LAWN + 0.72, z + (j % 2 ? 0.6 : -0.6));
      beam[i].position.set(x, LAWN + 0.09, z);
      beam[i].rotation.y = l.d > 0 ? 0 : PI;
    }
    cars.instanceMatrix.needsUpdate = true;
  });
  // a person walking a dog, a neighbour, a child on the porch steps
  const wk = solo('walk', '#c4553d', '#8a5a3c'),
    dog = m0(
      [
        { g: limb([-0.26, 0.42, 0], [0.2, 0.44, 0], 0.12, 0.13), c: '#b07a45' },
        { g: limb([0.2, 0.48, 0], [0.38, 0.68, 0], 0.075, 0.07), c: '#b07a45' },
        { g: S(0.1, 12), c: '#b07a45', at: [0.42, 0.72, 0], s: [1.15, 0.95, 0.9] },
        { g: limb([0.46, 0.69, 0], [0.58, 0.67, 0], 0.05, 0.04), c: '#7d5230' },
        { g: limb([-0.34, 0.5, 0], [-0.5, 0.68, 0], 0.028, 0.018), c: '#b07a45' },
        { g: limb([0.36, 0.79, 0.07], [0.31, 0.7, 0.1], 0.03, 0.025), c: '#7d5230' },
        { g: limb([0.36, 0.79, -0.07], [0.31, 0.7, -0.1], 0.03, 0.025), c: '#7d5230' },
        ...[
          [0.2, 0.07, 0.05],
          [0.2, -0.07, -0.05],
          [-0.24, 0.07, -0.06],
          [-0.24, -0.07, 0.06],
        ].map(([x, z, k]) => ({ g: limb([x, 0.36, z], [x + k, 0.04, z], 0.04, 0.028), c: '#a06d3c' })),
      ],
      mat({ noise: 0.1, scale: 9 }),
    ),
    lead = m0([{ g: limb([0.32, 0.95, -0.2], [1.05, 0.66, -0.35], 0.008), c: '#c23a2e' }], mat());
  dog.position.set(1.35, 0, -0.35);
  const WK = new T.Group();
  WK.add(wk, dog, lead);
  ST.add(WK);
  WK.walk = (x, z, a, t) => {
    WK.position.set(x, LAWN + 0.08 + abs(sin(t * 5)) * 0.03, z);
    WK.rotation.y = a;
    dog.rotation.z = sin(t * 11) * 0.04;
    wk.rotation.x = sin(t * 5) * 0.02;
  };
  ST.add(
    crowd('stand', [
      { p: [27, LAWN + 0.08, ROAD - 5.4], a: 2.6 },
      { p: [28, LAWN + 0.08, ROAD - 5.7], a: -0.6 },
      { p: [-20, LAWN + 0.08, ROAD + 5.4], a: 0 },
      { p: [73, LAWN + 0.08, ROAD + 5.4], a: 1 },
    ]),
  );
  // trees
  const TR = [];
  for (let i = 0; i < 13; i++) {
    const x = -78 + i * 23;
    if (abs(x - 7) > 5 && abs(x - 15) > 4) TR.push({ p: [x + R() * 2, LAWN, ROAD - 8.2], s: 0.62 + R() * 0.25 });
  }
  for (let i = 0; i < 14; i++) TR.push({ p: [-85 + i * 22 + R() * 4, LAWN, ROAD + 8.4], s: 0.7 + R() * 0.3 });
  for (let i = 0; i < 70; i++) {
    const x = -110 + R() * 340,
      z = (R() < 0.6 ? -1 : 1) * (18 + R() * 90) + (R() < 0.5 ? 0 : 6);
    if ((z > 8 && z < ROAD + 30) || (abs(x) < 10 && z > -22 && z < 10)) continue;
    TR.push({ p: [x, LAWN, z], s: 0.7 + R() * 0.7 });
  }
  for (const [x, z, s] of [
    [-8.5, -10, 0.9],
    [9.5, -12, 1.0],
    [-6.5, -19, 1.1],
    [12.5, -20, 0.95],
  ])
    TR.push({ p: [x, LAWN, z], s });
  ST.add(forest(TR.slice(0, 46)), forest(TR.slice(46), true));
  // hedge and flowers by the house
  const bs = new T.IcosahedronGeometry(1, 2);
  bs.translate(0, 0.6, 0);
  const HB = [];
  for (let i = 0; i < 9; i++) HB.push({ p: [0.6 + i * 0.42, LAWN, 4.0], s: 0.32 + R() * 0.1, c: '#4f7a42' });
  for (let i = 0; i < 8; i++) HB.push({ p: [-4.8, LAWN, -3 + i * 0.42 + (i > 3 ? 3 : 0)], s: 0.3 + R() * 0.1, c: i % 2 ? '#4f7a42' : '#5f8a4a' });
  for (let i = 0; i < 40; i++)
    HB.push({ p: [(R() - 0.5) * 8, LAWN, -3.9 - R() * 0.5], s: 0.1 + R() * 0.08, c: ['#d95f92', '#f2b632', '#e8e2d6'][floor(R() * 3)] });
  ST.add(many(bs, new T.MeshStandardMaterial({ roughness: 1 }), HB));
  // what the film sets. on: lamp 0 to 1, press: finger, flip: switch, away: hand gone, in: inside seen
  g.set = (t, o) => {
    const on = o.on;
    bulb.material.u.uE.value = 0.12 + on * 2.4;
    shade.material.u.uE.value = on * 0.34;
    halo.visible = on > 0.02;
    halo.material.uniforms.k.value = (o.fl ?? 0.75) * on;
    lev.rotation.z = mix(0.42, -0.42, o.flip);
    const a = o.away;
    H.visible = a < 0.995 && IN.visible;
    seep.visible = (o.seep || 0) > 0.01;
    seep.material.uniforms.k.value = (o.seep || 0) * (0.8 + 0.2 * sin(t * 13.8));
    H.position.set(3.973 - a * 0.9, 1.189 + o.press * 0.013 - a * 0.38, -0.4 + a * 0.95);
    H.rotation.set(0, 0.72, 0.17 + o.press * 0.05);
    inWarm.material.u.uE.value = 0.08 + on * 0.6;
    up.material.u.uE.value = o.up ?? 0.85;
    pm.u.uE.value = o.st ?? 1.05;
    anim.forEach((f) => f(t));
  };
  const cord = wires(
    [{ P: [new T.Vector3(tx, 2.6, tz + 0.012), new T.Vector3(tx, 1.78, tz + 0.012)], r: 0.0055, hr: 0.075, gap: 0.3, len: 0.05, c: '#2a2d34', b: 1.1 }],
    { hpx: 3 },
  );
  IN.add(cord);
  Object.assign(g, { LP: [tx, 1.7, tz], cord, IN, EX, ST, WI, wire, drop, lines, ceil, WK, dry });
  return g;
}
