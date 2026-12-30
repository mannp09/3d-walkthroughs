// The plant as it stands on the horizon in the last shot: one great hall with an arched glass front, lit from inside, room for the machine to turn in it, two stacks with steam. In metres.
import { T, sin, cos, PI, TAU, D, max, min, abs, floor, mix, sqrt, join, B, C, rb } from '../shared/kit.js';
import { mat, glows, wires, puffs, pools, span } from './look.js';
import { LAWN } from './home.js';
import { height } from './land.js';
export const FX = 1262,
  FW = 100,
  FH = 46,
  FR = 58,
  FD = 150,
  FZ = 64,
  FAXIS = [FX + 60, 53, FZ]; // where the front stands, how far it stands to the side, so the tall towers do not hide it, half its width, the straight part of its walls, the rise of the arch, how deep it is, where the machine's shaft is
const top = (z, g = 0) => FH + (FR + g) * sqrt(max(0, 1 - (z / (FW + g)) ** 2));
// an arch as an outline: g makes it larger or smaller
const arch = (g = 0, n = 40) => {
  const P = [[-(FW + g), 0]];
  for (let i = 0; i <= n; i++) {
    const a = PI * (1 - i / n);
    P.push([(FW + g) * cos(a), FH + (FR + g) * sin(a)]);
  }
  P.push([FW + g, 0]);
  return P.map((p) => new T.Vector2(...p));
};
const band = (a, b, d, x) => {
  const s = new T.Shape([...arch(a), ...arch(b).reverse()]),
    g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.rotateY(PI / 2);
  g.translate(x, 0, 0);
  return g;
};
export function far() {
  const g = new T.Group(),
    H = new T.Group();
  H.position.set(0, LAWN, FZ);
  g.add(H);
  const M = (L, m) => {
    const o = new T.Mesh(join(L), m);
    H.add(o);
    return o;
  };
  // ---- inside: a warm back wall, floor and side walls, ribs that carry the roof, the stand under the machine
  const glow = mat({ noise: 0.05, scale: 0.05, glow: 0.85, fog: false }),
    back = (() => {
      const s = new T.ShapeGeometry(new T.Shape(arch(-3)), 40);
      s.rotateY(-PI / 2);
      return s;
    })();
  const inn = [
    { g: back, c: '#c9742f', at: [FX + FD - 6, 0, 0] },
    { g: B(FD - 8, 1.2, FW * 2 - 8), c: '#a86a36', at: [FX + FD / 2, 0.6, 0] },
  ];
  for (const s of [-1, 1]) inn.push({ g: B(FD - 8, FH, 1.5), c: '#a9622c', at: [FX + FD / 2, FH / 2, s * (FW - 4)] });
  for (let i = 0; i < 7; i++) inn.push({ g: band(-4, -9, 2.4, FX + 14 + i * 20), c: i % 2 ? '#f0b062' : '#d98f45' });
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) inn.push({ g: B(9, 15, 0.6), c: '#ffdc9c', at: [FX + 16 + i * 15, 24, s * (FW - 5.2)] });
  M(inn, glow);
  M(
    [
      { g: rb(66, 6, 46, 1, 0.4), c: '#5d4a3f', at: [FAXIS[0], 0, 0] },
      { g: rb(42, 4, 36, 1, 0.4), c: '#6e5847', at: [FAXIS[0], 5.6, 0] },
    ],
    mat({ noise: 0.05, glow: 0.4, fog: false }),
  );
  // ---- the shell: roof, walls, and the dark bars of the glass front
  const sh = mat({ noise: 0.08, scale: 0.05, roughness: 0.7 }),
    bar = mat({ noise: 0.03, scale: 0.05, roughness: 0.6 }),
    o = [{ g: band(3, 0, FD, FX), c: '#66758a' }],
    f = [{ g: band(5, -2.5, 5, FX - 3), c: '#323d50' }];
  for (let i = 0; i < 8; i++) o.push({ g: band(4.6, 2.6, 1.6, FX + 12 + i * 18), c: '#8291a5' });
  for (let i = -5; i <= 5; i++) {
    const z = i * 16.5,
      h = top(z, -2);
    f.push({ g: B(1.7, h, 1.7), c: '#323d50', at: [FX, h / 2, z] });
  }
  for (const y of [17, 34, 51, 68, 85]) {
    const w = y < FH ? FW : FW * sqrt(max(0, 1 - ((y - FH) / FR) ** 2));
    f.push({ g: B(1.5, 1.5, w * 2), c: '#323d50', at: [FX, y, 0] });
  }
  f.push({ g: B(8, 3, FW * 2 + 14), c: '#46536a', at: [FX - 3, 1.5, 0] });
  // ---- the boiler house and a lower hall beside it, two stacks, tanks
  const lit = mat({ pane: 1, glow: 1.25, noise: 0, fog: false }),
    wn = [];
  o.push(
    { g: rb(96, 82, 62, 1.5, 0.6), c: '#56647a', at: [FX + 76, 0, 142] },
    { g: rb(60, 99, 34, 1.5, 0.6), c: '#4d5a70', at: [FX + 92, 0, 140] },
    { g: rb(110, 30, 74, 1.5, 0.6), c: '#56647a', at: [FX + 66, 0, -146] },
    { g: rb(40, 43, 30, 1.5, 0.6), c: '#4d5a70', at: [FX + 80, 0, -140] },
  );
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 5; i++)
      if ((i * 7 + j * 5) % 6) wn.push({ g: B(0.6, 6, 7), c: (i + j) % 4 ? '#ffb861' : '#ffd9a0', at: [FX + 27.8, 12 + j * 12, 120 + i * 11] });
  for (let i = 0; i < 6; i++) wn.push({ g: B(0.6, 11, 8), c: '#ffc070', at: [FX + 10.8, 13, -176 + i * 12] });
  M(wn, lit);
  const ST = [
    [FX + 112, 196],
    [FX + 128, 232],
  ];
  for (const [x, z] of ST) {
    o.push({ g: C(6.2, 9.4, 182, 28), c: '#8d8a92', at: [x, 91, z] });
    for (const y of [176, 160]) o.push({ g: C(6.5 + (182 - y) * 0.018, 6.7 + (182 - y) * 0.018, 8, 28), c: '#b5523f', at: [x, y, z] });
    o.push({ g: C(9, 9, 1.2, 24), c: '#5d6a7c', at: [x, 120, z] });
  }
  for (const [x, z, r] of [
    [FX + 30, -222, 20],
    [FX + 40, -270, 20],
  ])
    o.push({ g: C(r, r, 24, 32), c: '#77818f', at: [x, 12, z] }, { g: C(r * 0.3, r * 1.02, 4, 32), c: '#6a7482', at: [x, 26, z] });
  M(o, sh);
  M(f, bar);
  // ---- glass, with a little of the evening in it
  const gs = (() => {
      const s = new T.ShapeGeometry(new T.Shape(arch(-1)), 40);
      s.rotateY(-PI / 2);
      return s;
    })(),
    gl = new T.Mesh(gs, new T.MeshBasicMaterial({ color: '#ffcf96', transparent: true, opacity: 0.1, depthWrite: false, fog: false, side: T.DoubleSide }));
  gl.position.x = FX + 1;
  gl.renderOrder = 3;
  H.add(gl);
  // ---- light in the air before the front and on the ground, red lamps on the stacks, lamps in the yard
  const air = pools([{ p: [0, 0, 0], r: 260, c: '#ff9a48' }], 0.34);
  air.rotation.z = PI / 2;
  air.position.set(FX + FD + 8, 60, 0);
  H.add(air);
  const gr = pools(
    [
      { p: [FX - 70, 0.8, 0], r: 190, c: '#ffa04e' },
      { p: [FX - 40, 0.8, 150], r: 80, c: '#ffb870', b: 0.6 },
      { p: [FX - 40, 0.8, -150], r: 80, c: '#ffb870', b: 0.6 },
    ],
    0.55,
  );
  H.add(gr);
  const bc = glows(
    ST.flatMap(([x, z]) => [
      { p: [x, 186, z], c: '#ff3c2c', s: 16, m: 4 },
      { p: [x - 9, 121, z], c: '#ff3c2c', s: 9, m: 2.5 },
    ]),
    1,
  );
  H.add(bc, glows([...Array.from({ length: 12 }, (_, i) => ({ p: [FX - 24, 11, -190 + i * 36], c: '#ffd09a', s: 14, m: 3 }))], 0.8));
  // ---- steam from the stacks and from the ridge of the hall
  const sm = puffs([
    ...ST.map(([x, z]) => ({
      a: [x, 186, z],
      b: [x + 6, 262, z + 12],
      c: [x + 40, 330, z + 92],
      n: 46,
      s0: 9,
      s1: 44,
      r0: 2,
      r1: 20,
      v: 0.05,
      col: '#ffd2a4',
      col2: '#a79cc0',
      k: 0.5,
    })),
    ...[-34, 0, 34].map((z, i) => ({
      a: [FX + 40 + i * 14, LAWN + top(z) + 2, z],
      b: [FX + 44 + i * 14, top(z) + 34, z + 6],
      c: [FX + 60 + i * 14, top(z) + 58, z + 34],
      n: 16,
      s0: 4,
      s1: 17,
      r0: 3,
      r1: 9,
      v: 0.07,
      col: '#ffd9b0',
      col2: '#b0a4c2',
      k: 0.34,
      id: 1,
    })),
  ]);
  g.add(sm);
  sm.position.z = FZ;
  // ---- the last stretch of line, from the last tall tower into the hall
  const h7 = height(1145, 0),
    W = [];
  for (const [y, l] of [
    [20.2, 6.4],
    [26.6, 7.8],
    [33, 5.8],
  ])
    for (const s of [-1, 1])
      W.push({
        P: span([1145, h7 + y, s * l], [FX + 4, 30 + y * 0.5, FZ - 62 + s * (l * 2.4)], 3, 14),
        r: 0.05,
        hr: 1.9,
        gap: 44,
        len: 3.6,
        b: 1.2,
        ph: y * 0.1 + s * 0.2,
        c: '#343a44',
      });
  const ln = wires(W, { minpx: 1.5, hpx: 5 });
  g.add(ln);
  // clock: the steam and the pulses hurry when the machine does. push: 0 to 1, how hard it is working
  g.set = (t, q) => {
    sm.u.t.value = q.clock;
    sm.u.k.value.set(mix(0.5, 1.35, q.push), q.push * 0.9, 1, 1);
    glow.u.uE.value = mix(0.62, 1.0, q.push);
    lit.u.uE.value = mix(1.1, 1.4, q.push);
    air.material.uniforms.k.value = mix(0.4, 0.8, q.push);
    gr.material.uniforms.k.value = mix(0.42, 0.72, q.push);
    bc.material.uniforms.k.value = 0.5 + 0.5 * (0.5 + 0.5 * sin(t * 2.2));
    ln.u.ph.value = t * 1.25;
  };
  return g;
}
