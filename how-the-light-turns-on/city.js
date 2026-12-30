// The city behind the house, and over it the big level scale: the machine on one side, the city's use on the other. In metres.
import { T, sin, cos, PI, TAU, max, min, abs, floor, hypot, cl, mix, rng, join, B, C, S, many, rb } from '../shared/kit.js';
import { mat, tower, glows, pools, wires, puffs, CITY } from './look.js';
import { LAWN, ROAD } from './home.js';
import { machine } from './plant.js';
export const BC = [-392, 250, ROAD],
  ARM = 96,
  CX = -318; // the middle of the scale, half its beam, the middle of downtown
export function city(low) {
  const g = new T.Group(),
    BD = new T.Group(),
    SC = new T.Group(),
    R = rng(61);
  g.add(BD, SC);
  // ---- blocks on a grid, taller toward the middle
  const L = [],
    tops = [],
    bc = [],
    nb = [],
    col = ['#8f8b88', '#a59a8c', '#7b8490', '#9c8577', '#b0a896', '#6d7885', '#8a7468'];
  const put = (x, z, w, d, h, c) => L.push({ p: [x, LAWN + h / 2, z], w, h, d, c: c || col[floor(R() * 7)] });
  for (let i = 0; i < 22; i++)
    for (let j = -13; j <= 13; j++) {
      const x = -146 - i * 42,
        z = ROAD + j * 42;
      if (j === 0) continue;
      const q = hypot((x - CX) / 250, (z - ROAD) / 190),
        pk = Math.exp(-q * q);
      if (q > 2.2 && R() < 0.5) continue;
      const h = 9 + R() * 10 + pk * (30 + R() * R() * 104) * (abs(j) === 1 ? 0.9 : 1);
      if (low && q > 1.7 && R() < 0.4) continue;
      const n = pk > 0.3 ? 1 + (R() < 0.4 ? 1 : 0) : 2;
      for (let k = 0; k < n; k++) {
        const w = n === 1 ? 25 + R() * 6 : 12.5 + R() * 2.5,
          d = 22 + R() * 9,
          ox = n === 1 ? 0 : (k - 0.5) * 16,
          hh = n === 1 ? h : h * (0.6 + R() * 0.6);
        put(x + ox, z + (R() - 0.5) * 3, w, d, hh);
        const t = LAWN + hh;
        if (hh > 62) {
          const h2 = hh * (0.12 + R() * 0.16);
          L.push({ p: [x + ox, t + h2 / 2, z], w: w * 0.68, h: h2, d: d * 0.68, c: L.at(-1).c });
          if (R() < 0.45) {
            tops.push({ g: C(0.12, 0.5, 16, 6), c: '#8d979e', at: [x + ox, t + h2 + 8, z] });
            bc.push({ p: [x + ox, t + h2 + 16.4, z], c: '#ff3c2c', s: 3, m: 2.5 });
          }
        } else
          for (let r = 0; r < 2; r++)
            tops.push({
              g: B(3 + R() * 4, 1.6 + R() * 1.6, 3 + R() * 3),
              c: '#6f757b',
              at: [x + ox + (R() - 0.5) * w * 0.5, t + 1, z + (R() - 0.5) * d * 0.5],
            });
        if (hh < 34 && R() < 0.13) {
          const tx = x + ox + w * 0.2,
            tz = z;
          tops.push(
            { g: C(1.7, 1.7, 3, 12), c: '#7a5a45', at: [tx, t + 5, tz] },
            { g: new T.ConeGeometry(1.95, 1.2, 12), c: '#5f4636', at: [tx, t + 7.1, tz] },
          );
          for (const [a, b] of [
            [1, 1],
            [1, -1],
            [-1, 1],
            [-1, -1],
          ])
            tops.push({ g: B(0.16, 3.6, 0.16), c: '#59626a', at: [tx + a * 1.1, t + 1.8, tz + b * 1.1] });
        }
      }
    }
  const TM = tower(),
    bl = many(B(1, 1, 1), TM, L);
  BD.add(bl);
  g.n = L.length;
  const tm = mat({ noise: 0.1, scale: 0.6 });
  BD.add(
    (() => {
      const m = new T.Mesh(join(tops), tm);
      m.castShadow = true;
      return m;
    })(),
    glows(bc, 1),
  );
  const gr = [{ g: B(930, 0.12, 1130), c: '#3b3e46', at: [-582, LAWN - 0.02, ROAD] }];
  for (let i = 0; i < 23; i++) gr.push({ g: B(8.4, 0.05, 1100), c: '#4a4e57', at: [-125 - i * 42, LAWN + 0.05, ROAD] });
  gr.push({ g: B(930, 0.07, 17), c: '#4a4e57', at: [-582, LAWN + 0.05, ROAD] }, { g: B(930, 0.1, 0.3), c: '#d9b64c', at: [-582, LAWN + 0.05, ROAD] });
  for (const s of [-1, 1]) gr.push({ g: B(930, 0.16, 5), c: '#8a8880', at: [-582, LAWN + 0.04, ROAD + s * 11] });
  BD.add(
    (() => {
      const m = new T.Mesh(join(gr), mat({ noise: 0.14, scale: 0.3 }));
      m.receiveShadow = true;
      return m;
    })(),
  );
  // street lamps and cars along the avenues
  const lg = [],
    pg = [];
  for (let i = 0; i < 46; i++)
    for (const s of [-1, 1]) {
      const x = -128 - i * 20 + (s > 0 ? 10 : 0);
      lg.push({ p: [x, 8.4, ROAD + s * 9.4], c: '#ffc078', s: 4, m: 2.6 });
      pg.push({ p: [x, LAWN + 0.24, ROAD + s * 8], r: 11, c: '#ffb364' });
    }
  for (let i = 0; i < 22; i++)
    for (let j = -12; j <= 12; j++)
      if (j && R() < 0.7) lg.push({ p: [-125 - i * 42 + (R() < 0.5 ? -4 : 4), 7.5, ROAD + j * 42 + 21], c: R() < 0.8 ? '#ffb870' : '#dfe8ff', s: 4, m: 2 });
  BD.add(glows(lg, 0.75), pools(pg, 0.42));
  const N = 64,
    cl0 = [];
  for (let i = 0; i < N; i++) cl0.push({ p: [0, 0, 0], c: i % 2 ? '#fff0cf' : '#ff3e28', s: 2, m: 2.6 });
  const cg = glows(cl0, 1);
  BD.add(cg);
  const cb = join([
      { g: rb(4.4, 0.7, 1.8, 0.2, 0.1), c: '#ffffff', at: [0, 0.3, 0] },
      { g: rb(2.4, 0.6, 1.6, 0.3, 0.12), c: '#39424e', at: [-0.15, 0.95, 0] },
    ]),
    CB = many(
      cb,
      mat({ roughness: 0.35, noise: 0.02 }),
      Array.from({ length: N / 2 }, (_, i) => ({ p: [0, 0, 0], c: ['#d7dbe0', '#b33b30', '#3f5f86', '#2f3540', '#c9a24d'][i % 5] })),
      { cast: false },
    );
  BD.add(CB);
  // ---- the scale
  const br = mat({ noise: 0.07, scale: 0.12, roughness: 0.34, metalness: 0.55, glow: 0.34 }),
    V = [],
    by = BC[1];
  const c1 = '#d9a94e',
    c2 = '#b98a3a';
  const lat = (P) =>
    new T.LatheGeometry(
      P.map((p) => new T.Vector2(...p)),
      36,
    );
  V.push({
    g: lat([
      [17, 0],
      [17, 3],
      [13, 5],
      [9, 9],
      [5.2, 16],
      [4.2, 30],
      [3.4, 120],
      [2.9, by - 16],
      [4.6, by - 13],
      [4.6, by - 11],
      [2.6, by - 8],
      [2.0, by - 1],
      [0, by],
    ]),
    c: c1,
    at: [BC[0], LAWN, BC[2]],
  });
  for (const y of [34, 70, 106, 142]) V.push({ g: new T.TorusGeometry(4.6 - y * 0.007, 0.7, 10, 30), c: c2, at: [BC[0], y, BC[2]], r: [PI / 2, 0, 0] });
  const col0 = new T.Mesh(join(V), br);
  col0.castShadow = true;
  SC.add(col0);
  const bm = [],
    prof = (k) => mix(4.4, 1.3, Math.pow(abs(k), 0.8));
  for (let i = -24; i < 24; i++) {
    const a = i / 24,
      b = (i + 1) / 24,
      h = (prof(a) + prof(b)) / 2;
    bm.push(
      { g: rb(3.2, h * 0.36, ARM / 24 + 0.06, 0.2, 0.12), c: c1, at: [0, h * 0.62, ((i + 0.5) / 24) * ARM] },
      { g: rb(3.2, h * 0.36, ARM / 24 + 0.06, 0.2, 0.12), c: c1, at: [0, -h * 0.98, ((i + 0.5) / 24) * ARM] },
      { g: B(1.6, h * 1.5, 0.5), c: c2, at: [0, 0, ((i + 0.5) / 24) * ARM], r: [(i % 2 ? 1 : -1) * 0.75, 0, 0] },
    );
  }
  bm.push({ g: C(6.4, 6.4, 5, 40), c: c2, r: [0, 0, PI / 2] }, { g: C(4.6, 4.6, 6, 40), c: '#f0cf83', r: [0, 0, PI / 2] });
  for (const s of [-1, 1]) bm.push({ g: C(2.3, 2.3, 4.4, 28), c: '#f0cf83', at: [0, 0, s * ARM], r: [0, 0, PI / 2] });
  const beam = new T.Mesh(join(bm), br);
  beam.castShadow = true;
  beam.position.set(...BC);
  SC.add(beam);
  // a needle that shows how level it is, on a pale round plate
  const nd = new T.Mesh(join([{ g: C(0.32, 1.0, 15, 10), c: '#d9452f', at: [0, -8, 0] }]), mat({ glow: 0.8, noise: 0 }));
  nd.position.set(-3.6, 0, 0);
  beam.add(nd);
  const PH = 92,
    PR = 38,
    pan = () => {
      const P = new T.Group(),
        M = [
          {
            g: lat([
              [0, -6],
              [10, -5.6],
              [24, -4],
              [PR - 2, -0.6],
              [PR, 0.9],
              [PR - 1.2, 1.1],
              [PR - 3, 0.2],
              [0, -0.3],
            ]),
            c: c1,
          },
          { g: new T.TorusGeometry(PR - 0.4, 0.9, 10, 60), c: '#f0cf83', at: [0, 1, 0], r: [PI / 2, 0, 0] },
        ];
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU + (91 * PI) / 180,
          A = new T.Vector3(cos(a) * (PR - 1), 1, sin(a) * (PR - 1)),
          d = new T.Vector3(0, PH, 0).sub(A),
          G = C(0.42, 0.42, d.length(), 8);
        G.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()));
        M.push({ g: G, c: c2, at: A.addScaledVector(d, 0.5).toArray() });
      }
      M.push({ g: S(2, 16), c: '#f0cf83', at: [0, PH, 0] });
      const m = new T.Mesh(join(M), br);
      m.castShadow = true;
      P.add(m);
      SC.add(P);
      return P;
    };
  const P1 = pan(),
    P2 = pan();
  // supply: the machine. use: a piece of the city
  const GM = machine({ mini: true, glow: 0.5 });
  GM.scale.setScalar(8.4);
  const cr = new T.Mesh(join([{ g: rb(4.6, 1.9, 4.4, 0.2, 0.06), c: '#8f8a82', at: [0.2, -4.6, 0] }]), mat({ glow: 0.3 }));
  GM.add(cr);
  const holder = new T.Group();
  holder.add(GM);
  g.add(holder);
  const SM = puffs([
    { a: [8.2, 0, 0], b: [6, 0, 0], c: [3.4, 0, 0], n: 90, s0: 0.5, s1: 1.5, r0: 2.3, r1: 4.0, v: 0.8, col: '#ffffff', col2: '#dfe6f2', k: 0.42, ring: 1 },
  ]);
  GM.add(SM);
  const uL = [];
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      const d = hypot(i, j);
      if (d > 2.5) continue;
      const h = 12 + R() * 9 + max(0, 2.4 - d) * 13 * (0.6 + R() * 0.7);
      uL.push({ p: [i * 12.2, h / 2 - 0.3, j * 12.2], w: 9.2, h, d: 9.2, c: col[floor(R() * 7)] });
    }
  const um = many(B(1, 1, 1), TM, uL);
  P2.add(um);
  const ug = glows(
    [...Array.from({ length: 14 }, (_, i) => ({ p: [cos((i / 14) * TAU) * 33, 3, sin((i / 14) * TAU) * 33], c: '#ffc078', s: 4, m: 2.5 }))],
    0.9,
  );
  P2.add(ug);
  // gold runs along the beam from supply to use
  const run = wires(
    [
      {
        P: [
          new T.Vector3(-1.9, 3.4, -ARM),
          new T.Vector3(-1.9, 5.6, -30),
          new T.Vector3(-1.9, 7, 0),
          new T.Vector3(-1.9, 5.6, 30),
          new T.Vector3(-1.9, 3.4, ARM),
        ],
        r: 0.5,
        hr: 4.4,
        gap: 19,
        len: 4.4,
        b: 1.2,
        c: '#8a6a35',
      },
    ],
    { hpx: 3 },
  );
  run.u.bare.value = 0;
  beam.add(run);
  // on: how far the light has spread, tilt: radians, machine: what it is doing, big: 0 on the pan, 1 far off over the plant
  g.set = (t, q) => {
    BD.visible = q.city !== 0;
    SC.visible = q.scale > 0;
    const drop0 = 0;
    if (SC.visible) {
      beam.rotation.x = q.tilt;
      nd.rotation.x = 0;
      for (const [P, s] of [
        [P1, -1],
        [P2, 1],
      ]) {
        const z = s * ARM * cos(q.tilt),
          y = -s * ARM * sin(q.tilt);
        P.position.set(BC[0], by + y - PH, BC[2] + z);
        P.rotation.set(sin(t * 1.1 + s) * 0.008, 0, q.tilt * 0.12);
      }
      run.u.ph.value = t * 0.62 * (q.flow ?? 1);
    }
    holder.visible = q.scale > 0 || q.big > 0;
    if (holder.visible) {
      if (q.big > 0) {
        holder.position.set(...q.at);
        holder.rotation.set(0, q.yaw || 0, q.lean || 0);
        GM.scale.setScalar(q.sz);
      } else {
        holder.position.set(P1.position.x + 2, P1.position.y + 40, P1.position.z);
        holder.rotation.set(0, q.yaw ?? 0.5, 0);
        GM.scale.setScalar(8.4);
      }
      cr.visible = !(q.big > 0);
      GM.set(q.m);
      GM.wr.visible = !(q.big > 0);
      SM.visible = (q.steam || 0) > 0.01;
      SM.u.k.value.x = q.steam || 0;
      SM.u.t.value = t;
    }
    CB.L.forEach((l, i) => {
      const s = i % 2 ? 1 : -1,
        v = 10 + (i % 5) * 1.4,
        x = ((((i * 61.7 + s * v * t) % 900) + 900) % 900) - 1035,
        z = ROAD + s * (2.4 + (i % 3 ? 0 : 3.6));
      l.p = [x, LAWN + 0.12, z];
      l.a = s > 0 ? 0 : PI;
      CB.put(i);
      cg.move(i * 2, x - s * 2.3, LAWN + 0.9, z);
      cg.move(i * 2 + 1, x + s * 2.3, LAWN + 0.8, z);
    });
    CB.instanceMatrix.needsUpdate = true;
    CB.visible = cg.visible = BD.visible;
  };
  Object.assign(g, { GM, holder, P1, P2, BD, SC });
  return g;
}
