// The finished temple, built once and hidden in the rock: gate, bull shrine, bridge, hall, tower, columns and the row of elephants. In metres, court floor at 0.
import { T, sin, cos, PI, min, max, abs, hypot, floor, cl, mix, rng, many, C, B } from '../shared/kit.js';
import { Bag, rect, poly, plan, eave, foot, elephant, lion, bull, figure } from './carve.js';
import { rock, U, X0, X1, Z } from './rock.js';
export const TX = 23.5,
  BUD = [TX - 4.35, 23.73, 4.35]; // the middle of the tower, and the stone bud that breaks
let figs = [[], []];
// a slab stuck on a wall: s along it, d out of it
const slab = (b, f, s0, s1, y0, y1, d0, d1, k = 0) => {
  const X = [s0, s1].flatMap((s) => [d0, d1].map((d) => [f.a[0] + f.t[0] * s + f.n[0] * d, f.a[1] + f.t[1] * s + f.n[1] * d])),
    x = X.map((v) => v[0]),
    z = X.map((v) => v[1]);
  b.box(min(...x), max(...x), y0, y1, min(...z), max(...z), k);
};
const pil = (b, f, s, y, h, w = 0.36, d = 0.2) => {
  const q = (a, c, e, o, k) => slab(b, f, s - (w * e) / 2, s + (w * e) / 2, y + h * a, y + h * c, 0, d * o, k);
  q(0, 0.1, 1.5, 1.35);
  q(0.1, 0.66, 1, 1, w > 0.3 ? 6 : 0);
  q(0.66, 0.7, 1.3, 1.25);
  q(0.7, 0.76, 0.9, 0.9);
  q(0.76, 0.84, 1.6, 1.5);
  q(0.84, 0.88, 1.2, 1.2);
  q(0.88, 1, 2.3, 1.6);
};
// dress a wall: little pillars, and between them niches with a figure, or a carved panel
const faces = (P) => {
  let A = 0;
  P.forEach((a, i) => {
    const b = P[(i + 1) % P.length];
    A += a[0] * b[1] - b[0] * a[1];
  });
  if (A < 0) P = P.slice().reverse();
  return P.map((a, i) => {
    const b = P[(i + 1) % P.length],
      L = hypot(b[0] - a[0], b[1] - a[1]),
      t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    return { a, L, t, n: [t[1], -t[0]] };
  });
};
const dressF = (b, f, y, h, { gap = 1.9, fig = 1, w = 0.36 } = {}) => {
  if (f.L < 0.7) return;
  const n = max(1, Math.round((f.L - w * 1.6) / gap)),
    m = w * 0.85,
    st = (f.L - 2 * m) / n;
  for (let i = 0; i <= n; i++) pil(b, f, m + i * st, y, h, w, w * 0.6);
  for (let i = 0; i < n; i++) {
    const c = m + (i + 0.5) * st,
      q = (st - w * 1.9) / 2;
    if (q < 0.22) continue;
    const F = n % 2 ? i % 2 === (n >> 1) % 2 : i % 2;
    if (F || n === 1) {
      slab(b, f, c - q, c + q, y + h * 0.02, y + h * 0.12, 0, 0.26, 1);
      slab(b, f, c - q, c - q + 0.09, y + h * 0.12, y + h * 0.72, 0, 0.2);
      slab(b, f, c + q - 0.09, c + q, y + h * 0.12, y + h * 0.72, 0, 0.2);
      slab(b, f, c - q - 0.05, c + q + 0.05, y + h * 0.72, y + h * 0.93, 0, 0.22, 7);
      if (fig) {
        const s = min((h * 0.56) / 2.15, q * 1.9);
        figs[(i + floor(abs(f.a[0] * 3 + f.a[1]))) % 2].push({
          p: [f.a[0] + f.t[0] * c + f.n[0] * 0.02, y + h * 0.12, f.a[1] + f.t[1] * c + f.n[1] * 0.02],
          a: Math.atan2(-f.n[1], f.n[0]),
          s,
        });
      }
    } else {
      slab(b, f, c - q, c + q, y + h * 0.1, y + h * 0.44, 0, 0.08, 8);
      slab(b, f, c - q, c + q, y + h * 0.5, y + h * 0.66, 0, 0.08, 2);
      slab(b, f, c - q * 0.8, c + q * 0.8, y + h * 0.7, y + h * 0.9, 0, 0.06, 3);
    }
  }
};
const dress = (b, P, y, h, o) => faces(P).forEach((f) => dressF(b, f, y, h, o));
// a tiny shrine with a round eight-sided cap, and a long one with a barrel roof. s: half its width
const kuta = (b, x, y, z, s, top = true) => {
  b.ring(
    rect(x - s * 0.8, x + s * 0.8, z - s * 0.8, z + s * 0.8),
    [[0.12 * s, 0], [0.12 * s, 0.2 * s], [0, 0.24 * s], [0, 1.0 * s, 8], ...eave(0.24 * s, 0.42 * s).map(([d, h, k]) => [d, h + 1.0 * s, k])],
    y,
  );
  b.ring(
    poly(x, z, s * 0.62),
    [
      [0, 1.4 * s],
      [0, 1.62 * s],
      [0.16 * s, 1.66 * s],
      [0.24 * s, 1.86 * s],
      [0.16 * s, 2.12 * s],
      [-0.08 * s, 2.34 * s],
      [-0.4 * s, 2.48 * s],
    ],
    y,
  );
  if (top)
    b.ring(
      poly(x, z, s * 0.1, 6),
      [
        [0.03 * s, 2.46 * s],
        [0.12 * s, 2.58 * s],
        [0.1 * s, 2.7 * s],
        [-0.06 * s, 2.95 * s],
      ],
      y,
    );
};
const barrel = (b, x, y, z, s, l, ax) => {
  const hx = ax ? l : s * 0.8,
    hz = ax ? s * 0.8 : l;
  b.ring(
    rect(x - hx, x + hx, z - hz, z + hz),
    [[0.12 * s, 0], [0.12 * s, 0.2 * s], [0, 0.24 * s], [0, 1.0 * s, 8], ...eave(0.24 * s, 0.42 * s).map(([d, h, k]) => [d, h + 1.0 * s, k])],
    y,
  );
  const g = new T.CylinderGeometry(s * 0.82, s * 0.82, l * 1.9, 12, 1);
  b.add(g, { at: [x, y + 1.62 * s, z], r: ax ? [0, 0, PI / 2] : [PI / 2, 0, 0] });
  for (const e of [-1, 1])
    b.add(new T.CylinderGeometry(s * 0.95, s * 0.95, s * 0.16, 12), {
      at: [x + (ax ? e * l * 0.95 : 0), y + 1.62 * s, z + (ax ? 0 : e * l * 0.95)],
      r: ax ? [0, 0, PI / 2] : [PI / 2, 0, 0],
    });
  for (const e of [-0.6, 0, 0.6])
    b.ring(
      poly(x + (ax ? e * l : 0), z + (ax ? 0 : e * l), s * 0.09, 6),
      [
        [0.03 * s, 2.4 * s],
        [0.1 * s, 2.5 * s],
        [-0.06 * s, 2.8 * s],
      ],
      y,
    );
};
const parapet = (b, cx, cz, h, y, s, skip) => {
  for (const [i, j] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    kuta(b, cx + i * (h - s * 0.75), y, cz + j * (h - s * 0.75), s, !(skip && i < 0 && j > 0));
  for (const e of [-1, 1]) {
    barrel(b, cx, y, cz + e * (h - s * 0.75), s, s * 1.7, 1);
    if (!(skip !== undefined && e < 0)) barrel(b, cx + e * (h - s * 0.75), y, cz, s, s * 1.7, 0);
    if (h > 5.4)
      for (const g of [-1, 1]) {
        kuta(b, cx + g * h * 0.52, y, cz + e * (h - s * 0.7), s * 0.66);
        kuta(b, cx + e * (h - s * 0.7), y, cz + g * h * 0.52, s * 0.66);
      }
  }
};
// a horseshoe arch that stands on a roof and looks to the front
const arch = (b, x, y, z, w, d) => {
  const s = new T.Shape(),
    r = w / 2;
  s.moveTo(-r * 0.95, 0);
  s.bezierCurveTo(-r * 1.5, r * 1.0, -r * 0.9, r * 1.75, -r * 0.18, r * 1.95);
  s.lineTo(0, r * 2.5);
  s.lineTo(r * 0.18, r * 1.95);
  s.bezierCurveTo(r * 0.9, r * 1.75, r * 1.5, r * 1.0, r * 0.95, 0);
  const h = new T.Path();
  h.moveTo(r * 0.5, r * 0.12);
  h.absarc(0, r * 0.88, r * 0.66, -0.95, PI + 0.95, false);
  s.holes.push(h);
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: r * 0.09, bevelThickness: r * 0.09, bevelSegments: 2, curveSegments: 10 });
  b.add(g, { at: [x, y, z], r: [0, -PI / 2, 0] });
  b.box(x - d * 0.6, x - d * 0.1, y + r * 0.1, y + r * 1.5, z - r * 0.7, z + r * 0.7, 0);
};
const pillar = (b, x, y, z, h, w) => {
  const S = (k) => rect(x - (w * k) / 2, x + (w * k) / 2, z - (w * k) / 2, z + (w * k) / 2);
  b.ring(
    S(1),
    [
      [0.12 * w, 0],
      [0.12 * w, h * 0.07],
      [0, h * 0.09],
      [0, h * 0.36, 6],
      [0.04 * w, h * 0.37],
      [0.04 * w, h * 0.44, 2],
      [-0.04 * w, h * 0.45],
    ],
    y,
    false,
  );
  b.ring(
    poly(x, z, w * 0.5),
    [
      [0, h * 0.45],
      [0, h * 0.62],
      [0.05 * w, h * 0.63],
      [0.05 * w, h * 0.67],
      [-0.06 * w, h * 0.69],
      [-0.02 * w, h * 0.71],
      [0.2 * w, h * 0.76],
      [0.2 * w, h * 0.79],
      [-0.02 * w, h * 0.83],
    ],
    y,
    false,
  );
  b.ring(
    S(1.05),
    [
      [0, h * 0.83],
      [0, h * 0.88],
    ],
    y,
  );
  b.box(x - w * 1.15, x + w * 1.15, y + h * 0.88, y + h, z - w * 0.42, z + w * 0.42, 1);
  b.box(x - w * 0.42, x + w * 0.42, y + h * 0.88, y + h, z - w * 1.15, z + w * 1.15, 1);
};
const stairs = (b, x0, x1, z0, z1, y, n) => {
  for (let i = 0; i < n; i++) {
    const a = mix(z0, z1, i / n),
      c = mix(z0, z1, 1);
    b.box(x0, x1, (y * i) / n, (y * (i + 1)) / n, min(a, c), max(a, c));
  }
  for (const x of [x0 - 0.3, x1])
    for (let i = 0; i < 6; i++) {
      const a = mix(z0, z1, i / 6);
      b.box(x, x + 0.3, 0, (y * (i + 1)) / 6 + 0.35, min(a, z1), max(a, z1));
    }
};
export const BASE = [
  [-5.2, -3.2],
  [-1.2, -3.2],
  [-1.2, -12.5],
  [5.2, -12.5],
  [5.2, -14.6],
  [11.2, -14.6],
  [11.2, -12.5],
  [32, -12.5],
  [32, 12.5],
  [11.2, 12.5],
  [11.2, 14.6],
  [5.2, 14.6],
  [5.2, 12.5],
  [-1.2, 12.5],
  [-1.2, 3.2],
  [-5.2, 3.2],
];
// four walls with a doorway in the middle of each side that has one
const room = (b, x0, x1, z0, z1, y, h, th, door, dh, doors, o) => {
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2;
  for (const [sd, on] of Object.entries(doors)) {
    const A = sd === 'w' ? [x0, x0 + th] : sd === 'e' ? [x1 - th, x1] : [x0, x1],
      C = sd === 'n' ? [z0, z0 + th] : sd === 's' ? [z1 - th, z1] : [z0 + th, z1 - th],
      al = sd === 'n' || sd === 's',
      c = al ? cx : cz,
      P = al ? A : C;
    const seg = (p, q, ya, yb) => (al ? b.box(p, q, ya, yb, C[0], C[1]) : b.box(A[0], A[1], ya, yb, p, q));
    if (!on) seg(P[0], P[1], y, y + h);
    else {
      seg(P[0], c - door / 2, y, y + h);
      seg(c + door / 2, P[1], y, y + h);
      seg(c - door / 2, c + door / 2, y + dh, y + h);
    }
    const F = al
      ? faces(rect(x0, x1, z0, z1)).find((f) => abs(f.n[1] - (sd === 'n' ? -1 : 1)) < 0.1)
      : faces(rect(x0, x1, z0, z1)).find((f) => abs(f.n[0] - (sd === 'w' ? -1 : 1)) < 0.1);
    if (!on) dressF(b, F, y, h, o);
    else {
      const g = (F.L - door) / 2 - 0.15,
        cut = (s) => ({ a: [F.a[0] + F.t[0] * s, F.a[1] + F.t[1] * s], L: g, t: F.t, n: F.n });
      dressF(b, cut(0), y, h, o);
      dressF(b, cut(F.L - g), y, h, o);
      const m = F.L / 2;
      for (const e of [-1, 1]) slab(b, F, m + e * (door / 2 + 0.02) - 0.16, m + e * (door / 2 + 0.02) + 0.16, y, y + dh + 0.2, 0, 0.22, 2);
      slab(b, F, m - door / 2 - 0.4, m + door / 2 + 0.4, y + dh + 0.05, y + dh + 0.4, 0, 0.3, 1);
      slab(b, F, m - door / 2 - 0.2, m + door / 2 + 0.2, y + dh + 0.4, y + h * 0.97, 0, 0.16, 7);
    }
  }
};
export function temple(low) {
  const g = new T.Group(),
    M = rock('temple'),
    MS = rock('temple', { side: T.DoubleSide }, 1),
    b = new Bag(),
    add = (geo, o = [0, 0, 0], mt = M) => {
      const m = new T.Mesh(geo, mt);
      m.position.set(...o);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
      return m;
    };
  // the tall base: stepped foot, a ledge for the elephants, and the floor they hold up
  b.ring(BASE, [
    [1.5, 0],
    [1.5, 0.5],
    [1.2, 0.56],
    [1.25, 1.0],
    [1.25, 1.42, 1],
    [0.9, 1.5],
    [0.9, 2.05, 2],
    [1.15, 2.14],
    [1.15, 2.55],
    [0.95, 2.9],
    [-0.6, 2.9],
    [-0.6, 5.6],
    [0.95, 5.8],
    [1.05, 6.2],
    [0.75, 6.36],
    [0.75, 6.95, 4],
    [1.0, 7.06],
    [1.05, 7.4],
    [0.9, 7.6],
    [0, 7.6],
  ]);
  const E = [[], [], []],
    R = rng(5);
  for (const f of faces(BASE)) {
    if (f.L < 1.6 || (f.a[0] < -1.3 && abs(f.a[1]) < 4)) continue;
    const n = max(1, floor(f.L / 2.02));
    for (let i = 0; i < n; i++) {
      const s = (f.L * (i + 0.5)) / n,
        q = 1.2;
      E[floor(R() * 3)].push({
        p: [f.a[0] + f.t[0] * s - f.n[0] * q, 2.88, f.a[1] + f.t[1] * s - f.n[1] * q],
        a: Math.atan2(-f.n[1], f.n[0]) + (R() - 0.5) * 0.22,
        s: 0.86 + R() * 0.05,
      });
    }
  }
  // a fine herd for when we walk past, and a simple one for every other view
  g.row = E.map((L, i) => many(elephant(i, low ? 0.18 : 0.15), M, L, { cast: false }));
  g.herd = E.map((L, i) => many(elephant(i, 0.27), M, L, { cast: false }));
  g.add(...g.row, ...g.herd);
  // low wall round the edge of the base, open where the stairs arrive
  for (const f of faces(BASE)) if (f.a[0] > -1.3 || abs(f.a[1]) > 4) slab(b, f, 0.1, f.L - 0.1, 7.6, 8.35, 0.45, 0.75, 2);
  for (const e of [-1, 1]) stairs(b, -4.6, -2.1, e * 11.5, e * 3.4, 7.6, 26);
  // the hall: walls, sixteen pillars, three porches
  for (const i of [0, 1, 2, 3])
    for (const j of [0, 1, 2, 3]) pillar(b, 8.2 + (i - 1.5) * 3.7 + (i < 2 ? -0.35 : 0.35), 7.6, (j - 1.5) * 3.9 + (j < 2 ? -0.35 : 0.35), 5.4, 1.05);
  b.ring(
    poly(8.2, 0, 1.5, 24),
    [
      [0.1, 0],
      [0.1, 0.12],
      [0, 0.16],
    ],
    7.6,
  );
  // the shrine under the tower
  const bays = [[-0.34, 0.34, 0.5]],
    P0 = plan(TX, 0, 6.9, 6.9, [
      [-0.86, -0.6, 0.3],
      [-0.34, 0.34, 0.55],
      [0.6, 0.86, 0.3],
    ]);
  b.ring(P0, foot(0.6, 1.2), 7.6);
  b.ring(
    P0,
    [
      [0, 0],
      [0, 4.1],
    ],
    8.7,
    false,
  );
  dress(b, P0, 8.8, 4.0, { gap: 1.5 });
  b.ring(P0, eave(0.9, 1.15), 12.75);
  b.box(16.6, 18, 7.6, 13.6, -5, 5);
  // the stepped tower
  parapet(b, TX, 0, 7.3, 13.85, 0.95);
  const tier = (h, y, wh, e, eh, o) => {
    const P = plan(TX, 0, h, h, [[-0.3, 0.3, 0.35]]);
    b.ring(
      P,
      [
        [0.3, 0],
        [0.3, 0.35],
        [0.1, 0.42],
        [0, 0.5],
        [0, wh],
      ],
      y,
      false,
    );
    dress(b, P, y + 0.5, wh - 0.5, o);
    b.ring(P, eave(e, eh), y + wh);
  };
  tier(5.85, 13.85, 3.3, 0.75, 0.95, { gap: 1.35, w: 0.3 });
  parapet(b, TX, 0, 6.1, 18.1, 0.88);
  tier(4.65, 18.1, 2.6, 0.65, 0.85, { gap: 1.2, w: 0.26 });
  parapet(b, TX, 0, 4.95, 21.45, 0.8, true);
  tier(3.4, 21.45, 2.1, 0.55, 0.75, { gap: 1.1, w: 0.22 });
  // the neck, the round cap and its peak
  const O = poly(TX, 0, 2.45);
  b.ring(
    O,
    [
      [0.35, 0],
      [0.35, 0.3],
      [0, 0.4],
      [0, 1.75, 8],
      [0.25, 1.85],
      [0.25, 2.05, 1],
    ],
    24.3,
  );
  b.ring(
    poly(TX, 0, 2.75),
    [
      [0, 0],
      [0.85, 0.12],
      [1.15, 0.4],
      [1.28, 0.85],
      [1.22, 1.35],
      [1.0, 1.9],
      [0.62, 2.4],
      [0.1, 2.85],
      [-0.6, 3.2],
      [-1.5, 3.45],
    ],
    26.3,
  );
  for (let i = 0; i < 8; i++) {
    const a = (PI / 8) * (2 * i),
      r = 3.62;
    const q = new Bag();
    arch(q, 0, 0, 0, 1.5, 0.25);
    b.add(q.geo(), { at: [TX + cos(a) * r, 26.55, sin(a) * r], r: [0, PI - a, 0], s: 0.8 });
  }
  b.ring(
    poly(TX, 0, 1.35, 16),
    [
      [0, 0],
      [0.22, 0.1],
      [0.22, 0.35, 1],
      [-0.1, 0.5],
    ],
    29.65,
  );
  b.ring(
    poly(TX, 0, 0.42, 12),
    [
      [0, 0],
      [-0.12, 0.25],
      [0.38, 0.5],
      [0.5, 0.85],
      [0.34, 1.2],
      [-0.1, 1.42],
      [-0.02, 1.55],
      [-0.2, 1.75],
      [-0.38, 2.45],
    ],
    30.1,
  );
  const li = lion(low ? 0.13 : 0.1);
  for (const [i, j] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    b.add(li, { at: [TX + i * 2.95, 24.28, j * 2.95], r: [0, Math.atan2(-j, i), 0], s: 0.72 });
  // the big arch on the front of the tower
  b.box(17.05, 18.4, 13.6, 17.6, -2.5, 2.5, 0);
  b.ring(rect(17.05, 18.4, -2.5, 2.5), eave(0.4, 0.6), 17.5);
  slab(b, { a: [17.05, -2.4], t: [0, 1], n: [-1, 0] }, 0, 4.8, 14.2, 17.4, 0, 0.12, 8);
  arch(b, 17.3, 18.1, 0, 3.5, 0.7);
  // small shrines at the corners of the base
  for (const [x, z] of [
    [29.6, 10],
    [29.6, -10],
    [20.3, 10.6],
    [20.3, -10.6],
  ]) {
    const P = plan(
      x,
      z,
      1.45,
      1.45,
      bays.map(([a, c, d]) => [a, c, d * 0.4]),
    );
    b.ring(P, foot(0.25, 0.5), 7.6);
    b.ring(
      P,
      [
        [0, 0],
        [0, 2.2],
      ],
      8.1,
      false,
    );
    dress(b, P, 8.1, 2.2, { gap: 1.1, w: 0.22 });
    b.ring(P, eave(0.4, 0.55), 10.3);
    kuta(b, x, 10.8, z, 1.1);
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      kuta(b, x + i * 1.35, 10.8, z + j * 1.35, 0.34);
  }
  // the bull's shrine, two storeys, joined by a bridge at each end
  const N = rect(-22.5, -13, -4.8, 4.8);
  b.ring(N, foot(0.6, 1.3), 0);
  b.ring(
    N,
    [
      [0, 0],
      [0, 4.7],
    ],
    1.2,
    false,
  );
  dress(b, N, 1.35, 4.4, { gap: 1.75 });
  b.ring(N, eave(0.75, 1.0), 5.8);
  b.ring(
    N,
    [
      [0.2, 0],
      [0.2, 0.5, 4],
      [0.3, 0.6],
      [0.3, 0.8],
    ],
    6.75,
  );
  for (const [x0, x1] of [
    [-13.6, -4.9],
    [-42.6, -22.1],
  ]) {
    b.box(x0, x1, 5.75, 7.55, -1.9, 1.9, 0);
    for (const e of [-1, 1]) {
      b.box(x0, x1, 5.6, 6.3, e > 0 ? 1.9 : -2.15, e > 0 ? 2.15 : -1.9, 1);
      b.box(x0, x1, 7.5, 8.35, e > 0 ? 1.65 : -2.0, e > 0 ? 2.0 : -1.65, 2);
      b.box(x0, x1, 8.35, 8.5, e > 0 ? 1.58 : -2.08, e > 0 ? 2.08 : -1.58);
    }
  }
  // two free columns, and an elephant by each
  for (const e of [-1, 1]) {
    const z = e * 13.4,
      x = -17.6,
      Q = (k) => rect(x - k, x + k, z - k, z + k);
    b.ring(Q(1.45), [
      [0.2, 0],
      [0.2, 0.5],
      [0, 0.56],
      [0.1, 0.9],
      [0.1, 1.25, 1],
      [-0.15, 1.35],
      [-0.15, 1.8, 2],
      [0, 1.9],
      [0, 2.3],
      [-0.3, 2.45],
    ]);
    b.ring(Q(1.08), [
      [0, 2.4],
      [-0.03, 5.2, 6],
      [0.07, 5.3],
      [0.07, 5.8, 3],
      [-0.05, 5.9],
      [-0.09, 8.4, 6],
      [0.03, 8.5],
      [0.03, 9.1, 2],
      [-0.12, 9.2],
      [-0.16, 11.4, 6],
      [0, 11.5],
      [0.02, 11.9, 1],
      [-0.18, 12.0],
      [-0.22, 13.0, 8],
      [0.22, 13.4],
      [0.24, 13.8],
      [-0.2, 14.0],
      [-0.22, 14.7],
      [0.05, 14.9],
      [0.05, 15.3],
      [-0.7, 15.6],
    ]);
  }
  // the gate across the front, two storeys, with a way through the middle
  {
    const x0 = -47,
      x1 = -42.6;
    for (const [a, c] of [
      [-22.8, -2],
      [2, 22.8],
    ]) {
      const P = rect(x0, x1, a, c);
      b.ring(P, foot(0.5, 1.2), 0);
      b.ring(
        P,
        [
          [0, 0],
          [0, 5],
        ],
        1.2,
        false,
      );
      dress(b, P, 1.3, 4.7, { gap: 2.1, w: 0.42 });
      b.ring(P, eave(0.8, 1.0), 6.0);
      b.ring(
        P,
        [
          [0, 0],
          [0, 4.2],
        ],
        6.9,
        false,
      );
      dress(b, P, 7.0, 4.0, { gap: 1.75, w: 0.34 });
      b.ring(P, eave(0.9, 1.1), 11);
      for (let i = 0; i < 4; i++) barrel(b, (x0 + x1) / 2 - 0.9, 12.05, mix(a, c, (i + 0.5) / 4), 0.78, 1.5, 0);
    }
    b.box(x0, x1, 5.2, 11.4, -2.1, 2.1);
    dressF(b, { a: [x0, 2], L: 4, t: [0, -1], n: [-1, 0] }, 7, 4, { gap: 2 });
    b.ring(rect(x0 - 0.6, x1 + 0.6, -3, 3), eave(0.8, 1.1), 11.3);
    barrel(b, (x0 + x1) / 2, 12.35, 0, 1.1, 2.1, 0);
  }
  g.main = add(b.geo());
  const put = (o, L, sh) => o.add(...L.map((l, i) => many(figure(i, low ? 0.13 : 0.1), o === g ? M : MS, l, { cast: sh })));
  put(g, figs, false);
  // the hall and the bull's room are separate shells, walls and roof together, so each can be lifted for a look inside
  figs = [[], []];
  const r = new Bag();
  const porch = (x0, x1, z0, z1, px) => {
    for (const [x, z] of px) pillar(r, x, 7.6, z, 4.2, 0.8);
    r.ring(rect(x0, x1, z0, z1), eave(0.8, 1.0), 11.8);
    r.ring(
      rect(x0 + 0.5, x1 - 0.5, z0 + 0.5, z1 - 0.5),
      [
        [0, 0],
        [0, 0.5, 1],
        [0.12, 0.55],
        [0.12, 0.75],
        [-0.4, 1.0],
      ],
      12.7,
    );
  };
  porch(-5, 0, -3, 3, [
    [-4.3, -2.3],
    [-4.3, 2.3],
    [-1.4, -2.3],
    [-1.4, 2.3],
  ]);
  for (const e of [-1, 1])
    porch(5.4, 11, e > 0 ? 8.6 : -14.4, e > 0 ? 14.4 : -8.6, [
      [6.1, e * 13.6],
      [10.3, e * 13.6],
      [6.1, e * 10.6],
      [10.3, e * 10.6],
    ]);
  room(r, -0.3, 16.7, -9, 9, 7.62, 5.4, 0.8, 2.6, 3.9, { w: 1, n: 1, s: 1, e: 0 }, { gap: 2 });
  const H = rect(-0.3, 16.7, -9, 9),
    li2 = lion(low ? 0.13 : 0.1);
  r.box(-0.2, 16.6, 12.95, 13.1, -8.9, 8.9);
  r.ring(H, eave(1.1, 1.25), 13);
  r.ring(
    rect(1.2, 15.2, -7.5, 7.5),
    [
      [0.2, 0],
      [0.2, 0.5, 1],
      [0, 0.6],
      [0, 0.95, 4],
      [0.25, 1.1],
      [0.1, 1.35],
      [-0.8, 1.4],
    ],
    14.2,
  );
  r.ring(
    rect(3.4, 13, -5.4, 5.4),
    [
      [0, 0],
      [0, 0.45, 3],
      [0.2, 0.55],
      [0.05, 0.8],
    ],
    15.55,
  );
  r.ring(
    poly(8.2, 0, 2.6, 24),
    [
      [0.3, 0],
      [0.45, 0.18],
      [0.2, 0.42, 1],
      [-0.3, 0.5],
      [-0.2, 0.75, 1],
      [-0.9, 0.95],
      [-1.1, 1.25],
      [-1.9, 1.4],
    ],
    16.3,
  );
  for (const [i, j] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    r.add(li2, { at: [8.2 + i * 3.6, 16.3, j * 3.9], r: [0, Math.atan2(-j, i), 0], s: 1.05 });
  g.roof = add(r.geo(), [0, 0, 0], MS);
  put(g.roof, figs, false);
  figs = [[], []];
  const q = new Bag();
  room(q, -22.3, -13.2, -4.6, 4.6, 7.57, 4.9, 0.6, 2.7, 3.6, { w: 1, e: 1, n: 1, s: 1 }, { gap: 1.5, w: 0.3 });
  q.box(-22.3, -13.2, 12.45, 12.6, -4.6, 4.6);
  q.ring(rect(-22.5, -13, -4.8, 4.8), eave(1.0, 1.15), 12.5);
  q.ring(
    rect(-21.2, -14.3, -3.5, 3.5),
    [
      [0.2, 0],
      [0.2, 0.45, 1],
      [0, 0.5],
      [0, 0.85, 4],
      [0.3, 1.0],
      [0.1, 1.25],
      [-0.6, 1.4],
    ],
    13.6,
  );
  q.ring(
    rect(-19.6, -15.9, -1.9, 1.9),
    [
      [0, 0],
      [0, 0.35, 1],
      [0.15, 0.4],
      [-0.3, 0.75],
    ],
    15,
  );
  g.lid = add(q.geo(), [0, 0, 0], MS);
  put(g.lid, figs, false);
  const el = add(elephant(1, low ? 0.14 : 0.11, true), [-29.5, 0, 13.2]);
  el.rotation.y = PI * 0.94;
  el.scale.setScalar(1.05);
  const e2 = el.clone();
  e2.position.z = -13.2;
  e2.rotation.y = -PI * 0.94;
  g.add(e2);
  const bg = bull(low ? 0.1 : 0.08);
  {
    const n = bg.attributes.position.count,
      a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a[i * 3 + 2] = -1;
    bg.setAttribute('aR', new T.BufferAttribute(a, 3));
  }
  const bl = add(bg, [-18, 7.62, 0]);
  bl.scale.setScalar(1.12);
  const pl = new Bag();
  pl.ring(
    rect(-20.6, -15.4, -1.5, 1.5),
    [
      [0, 0],
      [0, 0.12],
    ],
    7.55,
  );
  g.add(new T.Mesh(pl.geo(), M));
  // 0: walls and roof in place, 1: melted away to show the pillars, or the bull
  g.set = (a, c) => {
    U.open.value.set(a, c);
    g.roof.castShadow = a < 0.5;
    g.lid.castShadow = c < 0.5;
  };
  return g;
}
// the same temple as a plan in the carver's mind: plain shapes, glowing edges
export function ghost() {
  const L = [],
    p = (P, prof, y = 0) => L.push(new Bag().ring(P, prof, y).geo()),
    bx = (...a) => L.push(new Bag().box(...a).geo());
  p(BASE, [
    [1.2, 0],
    [1.2, 2.9],
    [0, 2.9],
    [0, 5.7],
    [0.9, 5.9],
    [0.9, 7.6],
  ]);
  p(
    rect(-0.3, 16.7, -9, 9),
    [
      [0, 0],
      [0, 5.4],
      [1, 5.8],
      [0.6, 6.6],
    ],
    7.6,
  );
  p(
    rect(1.2, 15.2, -7.5, 7.5),
    [
      [0, 0],
      [0, 1.3],
    ],
    14.2,
  );
  p(
    rect(3.4, 13, -5.4, 5.4),
    [
      [0, 0],
      [0, 0.8],
    ],
    15.5,
  );
  p(
    rect(-5, 0, -3, 3),
    [
      [0, 0],
      [0, 4.2],
      [0.7, 4.5],
      [0.2, 5.4],
    ],
    7.6,
  );
  for (const e of [-1, 1])
    p(
      rect(5.4, 11, e > 0 ? 9 : -14.4, e > 0 ? 14.4 : -9),
      [
        [0, 0],
        [0, 4.2],
        [0.7, 4.5],
        [0.2, 5.4],
      ],
      7.6,
    );
  const t = (h, y, a, e, c, o = 0.4) =>
    p(
      plan(TX, 0, h, h, [[-0.3, 0.3, o]]),
      [
        [0, 0],
        [0, a],
        [e, a + 0.3],
        [e * 0.6, a + c],
      ],
      y,
    );
  t(6.9, 7.6, 5.2, 0.8, 1.05, 0.5);
  t(5.85, 13.85, 3.3, 0.75, 0.95);
  t(4.65, 18.1, 2.6, 0.65, 0.75);
  t(3.4, 21.45, 2.1, 0.55, 0.75);
  for (const [h, y, s] of [
    [6.55, 13.85, 0.95],
    [5.45, 18.1, 0.88],
    [4.35, 21.45, 0.8],
  ])
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      bx(TX + i * h - s * 0.8, TX + i * h + s * 0.8, y, y + s * 2.4, j * h - s * 0.8, j * h + s * 0.8);
  p(
    poly(TX, 0, 2.45),
    [
      [0, 0],
      [0, 1.9],
    ],
    24.3,
  );
  p(
    poly(TX, 0, 2.75),
    [
      [0, 0],
      [1.15, 0.4],
      [1.22, 1.35],
      [0.62, 2.4],
      [-1.5, 3.45],
    ],
    26.3,
  );
  p(
    poly(TX, 0, 0.42),
    [
      [0, 0],
      [0.5, 0.85],
      [-0.38, 2.45],
    ],
    30.1,
  );
  p(
    rect(17.05, 18.4, -2.5, 2.5),
    [
      [0, 0],
      [0, 4],
    ],
    13.8,
  );
  p(rect(-22.5, -13, -4.8, 4.8), [
    [0, 0],
    [0, 5.8],
    [0.7, 6.2],
    [0.2, 7.4],
    [0, 7.5],
    [0, 12.4],
    [0.9, 12.8],
    [0.2, 13.6],
  ]);
  p(
    rect(-21.2, -14.3, -3.5, 3.5),
    [
      [0, 0],
      [0, 1.4],
    ],
    13.6,
  );
  bx(-13, -5, 5.7, 8, -2, 2);
  bx(-42.6, -22.5, 5.7, 8, -2, 2);
  for (const e of [-1, 1])
    p(rect(-19, -16.2, e * 13.4 - 1.4, e * 13.4 + 1.4), [
      [0, 0],
      [0, 2.3],
      [-0.4, 2.4],
      [-0.6, 12.8],
      [-0.1, 13.6],
      [-0.3, 15.5],
    ]);
  for (const [a, c] of [
    [-22.8, -2],
    [2, 22.8],
  ])
    p(rect(-47, -42.6, a, c), [
      [0, 0],
      [0, 6],
      [0.7, 6.3],
      [0, 7],
      [0, 11],
      [0.8, 11.4],
      [0, 12.1],
    ]);
  bx(-47, -42.6, 5.2, 12, -2, 2);
  for (const [x, z] of [
    [29.6, 10],
    [29.6, -10],
    [20.3, 10.6],
    [20.3, -10.6],
  ])
    p(
      rect(x - 1.45, x + 1.45, z - 1.45, z + 1.45),
      [
        [0, 0],
        [0, 2.7],
        [0.4, 3],
        [-0.3, 4.4],
        [-1, 5.6],
      ],
      7.6,
    );
  for (const i of [0, 1, 2, 3])
    for (const j of [0, 1, 2, 3]) {
      const x = 8.2 + (i - 1.5) * 3.7 + (i < 2 ? -0.35 : 0.35),
        z = (j - 1.5) * 3.9 + (j < 2 ? -0.35 : 0.35);
      bx(x - 0.5, x + 0.5, 7.6, 13, z - 0.5, z + 0.5);
    }
  const G = new Bag();
  L.forEach((g) => G.add(g));
  const V = [];
  L.forEach((g) => {
    const e = new T.EdgesGeometry(g, 28).attributes.position;
    for (let i = 0; i < e.count; i += 2) V.push([e.getX(i), e.getY(i), e.getZ(i), e.getX(i + 1), e.getY(i + 1), e.getZ(i + 1)]);
  });
  // every edge becomes a thin ribbon that always faces the eye
  const uf = { k: { value: 0 }, from: { value: 40 }, body: { value: 0 }, px: { value: new T.Vector2(1, 1) }, wd: { value: 3 } },
    ribbon = (V) => {
      const n = V.length,
        A = new Float32Array(n * 12),
        Q = new Float32Array(n * 12),
        S = new Float32Array(n * 8),
        ix = [];
      V.forEach((v, i) => {
        for (let c = 0; c < 4; c++) {
          const e = c >> 1;
          for (let d = 0; d < 3; d++) {
            A[i * 12 + c * 3 + d] = v[e * 3 + d];
            Q[i * 12 + c * 3 + d] = v[(1 - e) * 3 + d];
          }
          S[i * 8 + c * 2] = c & 1 ? 1 : -1;
          S[i * 8 + c * 2 + 1] = e ? -1 : 1;
        }
        ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2);
      });
      const lg = new T.BufferGeometry();
      lg.setAttribute('position', new T.BufferAttribute(A, 3));
      lg.setAttribute('q', new T.BufferAttribute(Q, 3));
      lg.setAttribute('s', new T.BufferAttribute(S, 2));
      lg.setIndex(ix);
      return lg;
    };
  const o = {
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: T.CustomBlending,
    blendEquation: T.AddEquation,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcColorFactor,
    side: T.DoubleSide,
    toneMapped: false,
    uniforms: uf,
  };
  const lines = new T.Mesh(
    ribbon(V),
    new T.ShaderMaterial({
      ...o,
      vertexShader:
        'attribute vec3 q;attribute vec2 s;uniform vec2 px;uniform float wd;varying float e,y,d;void main(){vec4 a=projectionMatrix*modelViewMatrix*vec4(position,1.),b=projectionMatrix*modelViewMatrix*vec4(q,1.);vec2 u=normalize((b.xy/max(b.w,.01)-a.xy/max(a.w,.01))*px+1e-6)*s.y;e=s.x;y=position.y;d=a.w;a.xy+=vec2(-u.y,u.x)*s.x*wd/px*a.w;gl_Position=a;}',
      fragmentShader:
        'uniform float k,from;varying float e,y,d;void main(){float c=exp(-e*e*26.)*.55+exp(-e*e*3.5)*.05;float on=smoothstep(from-.4,from+.4,y),hot=exp(-abs(y-from)*.45);vec3 C=mix(vec3(1.,.60,.17),vec3(1.,.90,.62),hot);gl_FragColor=vec4(C*c*k*on*(.8+hot*1.3),1.);\n#include <colorspace_fragment>\n}',
    }),
  );
  const body = new T.Mesh(
    G.geo(),
    new T.ShaderMaterial({
      ...o,
      vertexShader:
        'varying vec3 n,v;varying float y;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;y=position.y;gl_Position=projectionMatrix*p;}',
      fragmentShader:
        'uniform float body,from;varying vec3 n,v;varying float y;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(vec3(1.,.62,.24)*body*(.012+.055*f*f)*smoothstep(from-.4,from+.4,y),1.);\n#include <colorspace_fragment>\n}',
    }),
  );
  const g = new T.Group(); // the shaft it sinks into: the outline of the pit on the ground, and the same outline again and again on the way down
  const W = [],
    RX = [X0, X1],
    top = (x) => 27.6 + (x - X0) * 0.148;
  for (let i = 0; i <= 5; i++) {
    const f = 1 - (i / 5) * 0.97,
      c = [
        [X0, -Z],
        [X1, -Z],
        [X1, Z],
        [X0, Z],
      ].map(([x, z]) => [x, top(x) * f, z]);
    c.forEach((a, j) => W.push([...a, ...c[(j + 1) % 4]]));
  }
  for (const x of RX) for (const z of [-Z, Z]) W.push([x, top(x), z, x, 1, z]);
  const u2 = { ...uf, k: { value: 0 }, from: { value: -9 }, wd: { value: 2 } },
    shaft = new T.Mesh(ribbon(W), lines.material.clone());
  shaft.material.uniforms = u2;
  u2.px = uf.px;
  shaft.material.fragmentShader =
    'uniform float k;varying float e,y,d;void main(){float c=exp(-e*e*18.)*.5;gl_FragColor=vec4(mix(vec3(.20,.42,.62),vec3(.62,.80,.95),smoothstep(0.,36.,y))*c*k*mix(.35,1.,smoothstep(0.,34.,y)),1.);\n#include <colorspace_fragment>\n}';
  shaft.frustumCulled = false;
  shaft.renderOrder = 8;
  g.add(shaft);
  lines.renderOrder = 9;
  body.renderOrder = 8;
  lines.frustumCulled = body.frustumCulled = false;
  g.add(body, lines);
  g.set = (k, from, b, w, h, sink = 0, sh = 0) => {
    g.visible = k > 0.004;
    lines.position.y = body.position.y = sink;
    u2.k.value = k * sh;
    shaft.visible = sh > 0.01;
    u2.wd.value = max(1.8, Math.sqrt(w * h) * 0.0028);
    uf.k.value = k;
    uf.from.value = from;
    uf.body.value = b;
    uf.px.value.set(w / 2, h / 2);
    uf.wd.value = max(2.2, Math.sqrt(w * h) * 0.0036);
  };
  return g;
}
