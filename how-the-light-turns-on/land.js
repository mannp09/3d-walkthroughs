// The country between the town and the plant: hills, a river with a dam, wind turbines on a ridge, the tall towers, the substation, trees and deer. In metres.
import { T, sin, cos, PI, max, min, abs, floor, hypot, atan2, cl, mix, rng, join, B, C, S, many, rb, limb, crowd, forest, solo } from '../shared/kit.js';
import { mat, ground, glows, pools, wires, span, puffs, water } from './look.js';
import { LAWN, PZ, TOPY, ROAD } from './home.js';
const ss = (a, b, x) => {
    x = cl((x - a) / (b - a));
    return x * x * (3 - 2 * x);
  },
  gs = (x) => Math.exp(-x * x);
export const RX = 640,
  CUT = 628,
  DZ = -120,
  HUB = [CUT + 0.2, 3.1, -113.6],
  TWX = Array.from({ length: 8 }, (_, i) => 340 + i * 115),
  zL = (x) => mix(PZ, 0, cl((x - 340) / 805)),
  SUB = [245, 305];
const nz = (x, z) => {
  const h = (i, j) => {
      const s = sin(i * 127.1 + j * 311.7) * 43758.5453;
      return s - floor(s);
    },
    i = floor(x),
    j = floor(z),
    u = x - i,
    v = z - j,
    a = u * u * (3 - 2 * u),
    b = v * v * (3 - 2 * v);
  return mix(mix(h(i, j), h(i + 1, j), a), mix(h(i, j + 1), h(i + 1, j + 1), a), b);
};
export function height(x, z) {
  const town = 1 - ss(300, 400, x),
    pl = ss(1120, 1190, x) * (1 - ss(1420, 1620, x)) * ss(-190, -110, z) * (1 - ss(120, 240, z)),
    flat = max(town * (1 - ss(420, 900, abs(z))), pl);
  let h = 3 + 19 * (nz(x * 0.0062 + 3, z * 0.0062 + 7) * 0.7 + nz(x * 0.017, z * 0.017 + 2) * 0.3) - 4;
  h += 70 * gs((z + 322) / 88) * ss(690, 860, x) * (0.85 + 0.3 * nz(x * 0.01, 4));
  h += 210 * (ss(520, 1500, abs(z + 60)) * 0.55 + ss(1500, 2500, x) * 0.75 + ss(900, 2100, -x) * 0.4) * (0.35 + 0.9 * nz(x * 0.0023 + 9, z * 0.0023));
  const cx = RX + 26 * sin((z + 120) * 0.006),
    d = abs(x - cx),
    dm = 1 - ss(-125, -60, z);
  h = mix(h, max(h, 20 + 8 * nz(x * 0.03, z * 0.03)), dm * (1 - ss(120, 230, d)));
  h = mix(-2.2, h, ss(40 + dm * 4, 92 - dm * 14, d));
  return mix(h, LAWN, flat);
}
export function land(low) {
  const g = new T.Group(),
    R = rng(41),
    anim = [];
  // ---- the ground itself, finer where the camera goes
  {
    const ax = (a, b, f) => {
        const v = [a];
        while (v.at(-1) < b) v.push(min(b, v.at(-1) + f(v.at(-1))));
        return v;
      },
      X = ax(-1500, 3100, (x) => (x < -1000 || x > 1800 ? 70 : x > 300 && x < 1200 ? 9 : 22)),
      Z = ax(-1700, 1300, (z) => (abs(z) < 170 ? 9 : abs(z) < 420 ? 16 : 62)),
      p = [],
      c = [],
      ix = [],
      a = new T.Color(),
      b = new T.Color('#5d7f47'),
      e = new T.Color('#8a8a4c'),
      r = new T.Color('#6d6a63'),
      q = new T.Color('#7a9550'),
      n = X.length;
    for (const z of Z)
      for (const x of X) {
        const h = height(x, z);
        p.push(x, h, z);
        const f = nz(floor(x / 64) * 3.7, floor(z / 52) * 5.1),
          wild = ss(28, 60, h);
        a.copy(b)
          .lerp(f > 0.62 ? e : f < 0.3 ? q : b, 0.75 * (1 - wild) * (x > 300 ? 1 : 0.2))
          .lerp(r, ss(70, 130, h) * 0.6);
        if (h < -1) a.lerp(r, 0.8);
        c.push(a.r, a.g, a.b);
      }
    for (let j = 0; j < Z.length - 1; j++)
      for (let i = 0; i < n - 1; i++) {
        const o = j * n + i;
        ix.push(o, o + n, o + 1, o + 1, o + n, o + n + 1);
      }
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    G.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    G.setIndex(ix);
    G.computeVertexNormals();
    const m = new T.Mesh(G, ground());
    m.receiveShadow = true;
    g.add(m);
    g.tri = ix.length / 3;
  }
  // ---- the river, and the dam that can be seen in section
  const RV = new T.Group(),
    wm = water(),
    wf = water();
  g.add(RV);
  wf.w.fl.value = 1;
  const sheet = (x0, x1, z0, z1, y, m) => {
    const G = new T.PlaneGeometry(x1 - x0, z1 - z0);
    G.rotateX(-PI / 2);
    const o = new T.Mesh(G, m);
    o.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
    o.receiveShadow = true;
    return o;
  };
  const farW = [sheet(CUT, 780, -900, DZ - 9, 15, wm), sheet(CUT, 760, DZ + 11, 1300, 1.8, wf)],
    nearW = new T.Group();
  nearW.add(sheet(520, CUT, -900, DZ - 9, 15, wm), sheet(520, CUT, DZ + 11, 1300, 1.8, wf));
  RV.add(...farW, nearW);
  // the body of the dam: outline in [-z, y]
  const V = (L) => L.map(([z, y]) => new T.Vector2(-z, y)),
    body = [
      [-130, -4],
      [-130, 19],
      [-125, 19],
      [-124, 16],
      [-117, 9.5],
      [-101, 9.5],
      [-101, -4],
    ],
    tube = [
      [-130.01, 9.4],
      [-126, 8.3],
      [-120, 5.9],
      [-113.6, 5.9],
      [-107, 6.2],
      [-100.99, 6.4],
      [-100.99, -0.6],
      [-107, -0.2],
      [-113.6, 0.3],
      [-120, 0.3],
      [-126, 2.4],
      [-130.01, 3.2],
    ];
  const ex = (sh, d, x, c) => {
      const G = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false });
      G.rotateY(PI / 2);
      return { g: G, c, at: [x, 0, 0] };
    },
    s1 = new T.Shape(
      V([
        ...body.slice(0, 1),
        [-130, 3.2],
        ...tube
          .slice(6, 12)
          .reverse()
          .slice(1, -1)
          .map((p) => p),
        [-101, -0.6],
        [-101, -4],
      ]),
    ),
    s2 = new T.Shape(
      V([
        [-130, 9.4],
        [-130, 19],
        [-125, 19],
        [-124, 16],
        [-117, 9.5],
        [-101, 9.5],
        [-101, 6.4],
        [-107, 6.2],
        [-113.6, 5.9],
        [-120, 5.9],
        [-126, 8.3],
      ]),
    ),
    s3 = new T.Shape(V(body)),
    con = '#a8a196';
  const dm = [ex(s1, 3.4, CUT, con), ex(s2, 3.4, CUT, con), ex(s3, 120, CUT + 3.4, '#9d968b')];
  for (let i = 0; i < 9; i++)
    dm.push(
      { g: B(1.1, 21, 5), c: '#b0a99e', at: [CUT + 14 + i * 9, 8, -127.5] },
      { g: B(5.2, 2.2, 0.3), c: '#3f5f74', at: [CUT + 18.5 + i * 9, 17.4, -130.2] },
    );
  dm.push({ g: B(120, 0.9, 0.2), c: '#c9c2b6', at: [CUT + 63, 19.6, -125] }, { g: B(120, 0.9, 0.2), c: '#c9c2b6', at: [CUT + 63, 19.6, -130] });
  for (let i = 0; i < 8; i++) dm.push({ g: B(2.6, 2.4, 0.2), c: '#5b6b75', at: [CUT + 10 + i * 8, 7, -100.9] });
  const dmat = mat({ noise: 0.22, scale: 0.7, roughness: 0.95 }),
    DM = new T.Mesh(join(dm), dmat);
  DM.castShadow = DM.receiveShadow = true;
  RV.add(DM);
  const near = new T.Mesh(
    join([ex(s3, 100, CUT - 100, '#9d968b'), ...Array.from({ length: 7 }, (_, i) => ({ g: B(1.1, 21, 5), c: '#b0a99e', at: [CUT - 8 - i * 9, 8, -127.5] }))]),
    dmat,
  );
  near.castShadow = near.receiveShadow = true;
  RV.add(near);
  // the cut face of the water, and the water in the tube
  const cw = (L, x, c0, c1) => {
    const sh = new T.ShapeGeometry(new T.Shape(V(L)));
    sh.rotateY(PI / 2);
    const p = sh.attributes.position,
      c = [],
      a = new T.Color(),
      b = new T.Color(c1);
    for (let i = 0; i < p.count; i++) {
      a.set(c0).lerp(b, cl((p.getY(i) + 2) / 17));
      c.push(a.r, a.g, a.b);
    }
    sh.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    const m = new T.Mesh(sh, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
    m.position.x = x;
    return m;
  };
  const SEC = new T.Group();
  SEC.add(
    cw(
      [
        [-420, -2.3],
        [-420, 15],
        [-130, 15],
        [-130, -2.3],
      ],
      CUT,
      '#0b2f4c',
      '#2f86ad',
    ),
    cw(
      [
        [-101, -2.3],
        [-101, 1.8],
        [300, 1.8],
        [300, -2.3],
      ],
      CUT,
      '#0b2f4c',
      '#2f86ad',
    ),
    cw(
      [
        [-130, 3.2],
        [-130, 9.4],
        [-126, 8.3],
        [-120, 5.9],
        [-113.6, 5.9],
        [-107, 6.2],
        [-101, 6.4],
        [-101, -0.6],
        [-107, -0.2],
        [-113.6, 0.3],
        [-120, 0.3],
        [-126, 2.4],
      ],
      CUT + 3.35,
      '#1b6288',
      '#4aa6c8',
    ),
  );
  {
    const G = new T.PlaneGeometry(3.4, 7);
    G.translate(CUT + 1.7, 6, DZ - 10.02);
    SEC.add(new T.Mesh(G, new T.MeshBasicMaterial({ color: '#2b7ba3', side: T.DoubleSide })));
  }
  RV.add(SEC);
  const fl = [];
  for (const y of [-1.7, 0, 1.7])
    for (const x of [0.3, 1.5])
      fl.push(
        {
          a: [CUT + x, 6.6 + y, -131],
          b: [CUT + x, 3 + y * 1.15, -120],
          c: [CUT + x, 3.1 + y, -112],
          n: 15,
          s0: 0.35,
          s1: 0.7,
          r0: 0.2,
          r1: 0.6,
          v: 1.2,
          col: '#bfe9f7',
          k: 0.34,
        },
        {
          a: [CUT + x, 3.1 + y, -113],
          b: [CUT + x, 3.0 + y * 1.2, -106],
          c: [CUT + x, 2.2 + y * 0.5, -94],
          n: 15,
          s0: 0.6,
          s1: 1.6,
          r0: 0.4,
          r1: 1.1,
          v: 1.0,
          col: '#d9f3fb',
          k: 0.36,
        },
      );
  const flow = puffs(fl);
  RV.add(flow);
  const foam = puffs([
    { a: [CUT + 2, 1.9, -101], b: [CUT + 4, 2.4, -88], c: [CUT + 4, 1.8, -68], n: 46, s0: 0.8, s1: 2.6, r0: 1, r1: 6, v: 0.35, col: '#e8f6fb', k: 0.6 },
  ]);
  RV.add(foam);
  // the wheel in the tube: a propeller on a level shaft
  const wh = [
    { g: C(0.62, 0.62, 1.3, 24), c: '#c9a45a', r: [PI / 2, 0, 0] },
    { g: S(0.62, 22), c: '#d8b568', at: [0, 0, 0.65], s: [1, 1, 1.5] },
    { g: C(0.3, 0.3, 9, 16), c: '#aab2b8', at: [0, 0, -5], r: [PI / 2, 0, 0] },
  ];
  const bl = (() => {
    const G = new T.BoxGeometry(1.5, 2.0, 0.09, 8, 8, 1),
      p = G.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = (p.getY(i) + 1) / 2,
        x = p.getX(i) * mix(0.62, 1.12, y),
        a = mix(1.0, 0.42, y);
      p.setXYZ(i, x * cos(a) - p.getZ(i) * sin(a), 0.5 + y * 2.05, x * sin(a) * 0.8 + p.getZ(i) * cos(a));
    }
    G.computeVertexNormals();
    return G;
  })();
  for (let i = 0; i < 5; i++) {
    const G = bl.clone();
    G.rotateZ((i / 5) * PI * 2);
    wh.push({ g: G, c: '#dcb766' });
  }
  const WH = new T.Mesh(join(wh), mat({ noise: 0.1, scale: 2, roughness: 0.32, metalness: 0.65, glow: 0.1 }));
  WH.castShadow = true;
  WH.position.set(...HUB);
  RV.add(WH);
  const ped = new T.Mesh(
    join([
      { g: rb(1.2, 1.3, 3, 0.3, 0.1), c: '#7b858c', at: [CUT + 0.4, 2.45, -117.4] },
      { g: B(0.3, 3.2, 0.9), c: '#6d777e', at: [CUT + 0.8, 1.4, -117.4] },
    ]),
    mat({ metalness: 0.3, roughness: 0.5 }),
  );
  RV.add(ped);
  RV.add(
    glows(
      Array.from({ length: 9 }, (_, i) => ({ p: [CUT + 6 + i * 9, 21.5, -125], c: '#ffc47a', s: 2.4, m: 2.5 })),
      0.9,
    ),
  );
  // ---- wind turbines on the ridge
  const WT = new T.Group();
  g.add(WT);
  const bs = new T.Shape(
      [
        [-0.5, 0],
        [-0.75, 3],
        [-1.9, 7],
        [-1.3, 18],
        [-0.35, 37.4],
        [0.12, 38],
        [0.28, 37],
        [0.55, 18],
        [0.75, 7],
        [0.7, 3],
        [0.5, 0],
      ].map((p) => new T.Vector2(...p)),
    ),
    bg = new T.ExtrudeGeometry(bs, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.22, bevelSize: 0.12, bevelSegments: 2 });
  const rot = [{ g: S(1.7, 20), c: '#e6e9ea', s: [1, 1, 1.35] }];
  for (let i = 0; i < 3; i++) {
    const G = bg.clone();
    G.rotateY(0.16);
    G.rotateZ((i * PI * 2) / 3);
    rot.push({ g: G, c: '#eceff0' });
  }
  const rg = join(rot),
    wtm = mat({ noise: 0.03, roughness: 0.5 }),
    rtm = mat({ noise: 0.03, roughness: 0.5 }),
    bodyT = join([
      { g: C(1.15, 2.1, 70, 24), c: '#e3e6e7', at: [0, 35, -3.4] },
      { g: rb(3.0, 3.2, 9.4, 0.8, 0.4), c: '#dfe3e4', at: [0, 68.6, -4.4] },
      { g: C(2.6, 3.2, 1, 24), c: '#a39e94', at: [0, 0.2, -3.4] },
    ]);
  const WP = [
      [1230, -300],
      [1122, -326],
      [1014, -306],
      [1346, -322],
      [1462, -300],
      [900, -330],
    ],
    RT = WP.map(([x, z], i) => {
      const m = new T.Mesh(rg, rtm);
      m.castShadow = true;
      m.position.set(x, height(x, z) + 70.2, z + 1.2);
      WT.add(m);
      return m;
    });
  WT.add(
    many(
      bodyT,
      wtm,
      WP.map(([x, z]) => ({ p: [x, height(x, z), z] })),
    ),
  );
  const bcn = glows(
    WP.map(([x, z]) => ({ p: [x, height(x, z) + 72.6, z - 6], c: '#ff4030', s: 5, m: 3 })),
    1,
  );
  WT.add(bcn);
  g.wind = RT[0].position;
  // the line that brings the wind power down the hill, straight at the plant
  const LP = Array.from({ length: 7 }, (_, i) => {
      const z = [-282, -240, -198, -158, -122, -90, -60][i],
        x = mix(1230, 1236, i / 6);
      return [x, height(x, z), z];
    }),
    hp = join([
      ...[-1.5, 1.5].map((x) => ({ g: C(0.13, 0.19, 10, 8), c: '#7a6049', at: [x, 4.6, 0] })),
      { g: B(4.6, 0.22, 0.2), c: '#8a6d52', at: [0, 8.9, 0] },
      ...[-1.9, 0, 1.9].map((x) => ({ g: C(0.06, 0.09, 0.4, 8), c: '#a9c4bd', at: [x, 9.2, 0] })),
      { g: B(3.4, 0.1, 0.1), c: '#8a6d52', at: [0, 6.6, 0], r: [0, 0, 0.7] },
      { g: B(3.4, 0.1, 0.1), c: '#8a6d52', at: [0, 6.6, 0], r: [0, 0, -0.7] },
    ]);
  WT.add(
    many(
      hp,
      mat({ noise: 0.25, scale: 2 }),
      LP.map((p) => ({ p })),
    ),
  );
  const DL = [];
  for (const o of [-1.9, 0, 1.9]) {
    let u = o * 3;
    const Q = [[1230 + o * 0.3, LP[0][1] + 5, -297], ...LP.map((p) => [p[0] + o, p[1] + 9.4, p[2]]), [1236 + o * 0.8, 2.6, -47]];
    for (let i = 0; i < Q.length - 1; i++) {
      DL.push({ P: span(Q[i], Q[i + 1], i && i < Q.length - 2 ? 1.3 : 0.3, 10), r: 0.04, hr: 0.8, gap: 15, len: 2.0, u0: u, b: 1.4, c: '#3a404a' });
      u += hypot(Q[i][0] - Q[i + 1][0], Q[i][1] - Q[i + 1][1], Q[i][2] - Q[i + 1][2]);
    }
  }
  WT.add(
    (() => {
      const m = new T.Mesh(
        join([
          { g: rb(5.4, 2.6, 2.6, 0.2, 0.08), c: '#8fa39f', at: [1236, LAWN + 0.2, -47] },
          { g: rb(6.4, 0.5, 3.6, 0.1, 0.05), c: '#a39e94', at: [1236, LAWN, -47] },
        ]),
        mat({ noise: 0.1, scale: 1.5 }),
      );
      m.castShadow = m.receiveShadow = true;
      return m;
    })(),
  );
  const dl = wires(DL, { minpx: 1.4, hpx: 5 });
  WT.add(dl);
  g.dl = dl;
  // ---- the tall towers
  const st = [],
    bar = (a, b, w = 0.13) =>
      st.push({
        g: (() => {
          const A = new T.Vector3(...a),
            d = new T.Vector3(...b).sub(A),
            L = d.length(),
            q = B(w, L, w);
          q.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()));
          q.translate(...A.addScaledVector(d, L / 2).toArray());
          return q;
        })(),
        c: '#aab4bb',
      });
  const hw = (y) => (y < 20 ? mix(4.3, 1.45, y / 20) : mix(1.45, 0.55, (y - 20) / 21)),
    lv = [0, 5.5, 10.5, 14.8, 18.4, 21.4, 24.2, 27, 29.8, 32.6, 35.4, 38, 41];
  for (const [a, b] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ])
    for (let i = 0; i < lv.length - 1; i++) bar([a * hw(lv[i]), lv[i], b * hw(lv[i])], [a * hw(lv[i + 1]), lv[i + 1], b * hw(lv[i + 1])], i < 5 ? 0.2 : 0.15);
  for (let i = 0; i < lv.length - 1; i++) {
    const p = hw(lv[i]),
      q = hw(lv[i + 1]),
      y = lv[i],
      z = lv[i + 1];
    for (const s of [-1, 1]) {
      bar([-p, y, s * p], [q, z, s * q], 0.09);
      bar([p, y, s * p], [-q, z, s * q], 0.09);
      bar([s * p, y, -p], [s * q, z, q], 0.09);
      bar([s * p, y, p], [s * q, z, -q], 0.09);
      bar([-q, z, s * q], [q, z, s * q], 0.09);
      bar([s * q, z, -q], [s * q, z, q], 0.09);
    }
  }
  const ARM = [
    [22.6, 6.4],
    [29, 7.8],
    [35.4, 5.8],
  ];
  for (const [y, l] of ARM)
    for (const s of [-1, 1]) {
      const q = hw(y);
      bar([q, y, s * q], [0, y + 0.2, s * l], 0.12);
      bar([-q, y, s * q], [0, y + 0.2, s * l], 0.12);
      bar([q, y + 2.4, s * hw(y + 2.4)], [0, y + 0.2, s * l], 0.1);
      bar([-q, y + 2.4, s * hw(y + 2.4)], [0, y + 0.2, s * l], 0.1);
      for (const k of [0.35, 0.65]) bar([q * (1 - k), y + 0.1, s * mix(q, l, k)], [-q * (1 - k), y + 0.1, s * mix(q, l, k)], 0.08);
      for (let i = 0; i < 9; i++) st.push({ g: C(0.17, 0.14, 0.13, 10), c: '#7d4c39', at: [0, y - 0.2 - i * 0.23, s * l] });
      st.push({ g: B(0.8, 0.08, 0.08), c: '#8d979e', at: [0, y - 2.35, s * l] });
    }
  for (const [a, b] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ])
    st.push({ g: C(0.5, 0.6, 0.9, 10), c: '#a39e94', at: [a * 4.35, 0.1, b * 4.35] });
  const TWg = join(st),
    TW = TWX.map((x) => ({ p: [x, height(x, zL(x)), zL(x)], a: 0.016 })),
    tw = many(TWg, mat({ noise: 0.1, scale: 0.7, roughness: 0.5, metalness: 0.25 }), TW);
  g.add(tw);
  g.towers = TW;
  const HV = [];
  for (let k = 0; k < ARM.length; k++)
    for (const s of [-1, 1]) {
      let u = k * 13 + (s > 0 ? 6 : 0);
      for (let i = TW.length - 1; i > 0; i--) {
        const a = TW[i].p,
          b = TW[i - 1].p,
          P = span([a[0], a[1] + ARM[k][0] - 2.4, a[2] + s * ARM[k][1]], [b[0], b[1] + ARM[k][0] - 2.4, b[2] + s * ARM[k][1]], 4.6, 22);
        HV.push({ P, r: 0.035, hr: 1.55, gap: 44, len: 3.6, u0: u, b: 1.15, c: '#343a44' });
        u += 115;
      }
    }
  for (let i = TW.length - 1; i > 0; i--) {
    const a = TW[i].p,
      b = TW[i - 1].p;
    HV.push({ P: span([a[0], a[1] + 41, a[2]], [b[0], b[1] + 41, b[2]], 3, 14), r: 0.02, hr: 0.1, b: 0, c: '#3a404a' });
  }
  // ---- the substation: the line comes in high, leaves low
  const sb = [],
    pad = { g: B(66, 0.16, 40), c: '#8b8880', at: [275, LAWN + 0.0, PZ] };
  const gan = (x, h, w) => {
    for (const s of [-1, 1]) {
      for (const [a, b] of [
        [0.5, 0.5],
        [0.5, -0.5],
        [-0.5, 0.5],
        [-0.5, -0.5],
      ])
        sb.push({ g: B(0.12, h, 0.12), c: '#98a2a9', at: [x + a * 0.8, h / 2 + LAWN, PZ + s * w + b * 0.8] });
      for (let y = 0.8; y < h; y += 1.3)
        sb.push(
          { g: B(0.9, 0.07, 0.07), c: '#98a2a9', at: [x, y, PZ + s * w + 0.4], r: [0, 0, 0.75 * (floor(y) % 2 ? 1 : -1)] },
          { g: B(0.07, 0.07, 0.9), c: '#98a2a9', at: [x + 0.4, y, PZ + s * w], r: [0.75 * (floor(y) % 2 ? 1 : -1), 0, 0] },
        );
    }
    for (const o of [-0.4, 0.4]) for (const v of [0, 0.8]) sb.push({ g: B(0.1, 0.1, w * 2 + 0.8), c: '#98a2a9', at: [x + o, h + LAWN - 0.4 - v, PZ] });
    for (let z = -w; z < w; z += 1.1)
      sb.push({ g: B(0.06, 1.2, 0.06), c: '#98a2a9', at: [x + 0.4, h + LAWN - 0.8, PZ + z + 0.5], r: [0.8 * (floor(z * 2) % 2 ? 1 : -1), 0, 0] });
  };
  gan(303, 17, 9);
  gan(254, 12, 7.5);
  const bush = (x, y, z, n, r, rx = 0) => {
    for (let i = 0; i < n; i++)
      sb.push({
        g: C(r * (1.15 - (i / n) * 0.4), r * (1.3 - (i / n) * 0.4), 0.11, 14),
        c: '#7d4c39',
        at: [x - sin(rx) * i * 0.17, y + cos(rx) * i * 0.17, z],
        r: [0, 0, rx],
      });
    sb.push({ g: C(0.05, 0.05, 0.35, 8), c: '#c9a052', at: [x - sin(rx) * (n * 0.17 + 0.1), y + cos(rx) * (n * 0.17 + 0.1), z] });
  };
  const xf = (z) => {
    sb.push(
      { g: rb(5.4, 4.1, 3.4, 0.25, 0.08), c: '#8fa39f', at: [278, LAWN + 0.7, z] },
      { g: rb(5.8, 0.3, 3.8, 0.2, 0.08), c: '#7f938f', at: [278, LAWN + 4.7, z] },
      { g: B(6.4, 0.7, 4.4), c: '#a39e94', at: [278, LAWN + 0.35, z] },
      { g: C(0.55, 0.55, 4.2, 18), c: '#8fa39f', at: [278.4, 7.0, z - 1.2], r: [0, 0, PI / 2] },
      { g: B(0.12, 1.6, 0.12), c: '#7f938f', at: [277.2, 5.7, z - 1.2] },
      { g: B(0.12, 1.6, 0.12), c: '#7f938f', at: [279.6, 5.7, z - 1.2] },
    );
    for (const s of [-1, 1])
      for (let i = 0; i < 14; i++) sb.push({ g: rb(0.09, 3.1, 0.9, 0.03, 0.02), c: '#9db0ac', at: [275.7 + i * 0.35, LAWN + 1.2, z + s * 2.25] });
    for (const s of [-1, 1])
      sb.push(
        { g: C(0.12, 0.12, 5, 10), c: '#7f938f', at: [278, LAWN + 4.1, z + s * 2.2], r: [0, 0, PI / 2] },
        { g: C(0.12, 0.12, 5, 10), c: '#7f938f', at: [278, LAWN + 1.35, z + s * 2.2], r: [0, 0, PI / 2] },
      );
    for (const q of [-1, 0, 1]) {
      bush(280.1, 4.7, z + q * 1.0, 17, 0.2, -0.12);
      bush(276, 4.7, z + q * 0.8, 8, 0.13, 0.12);
    }
  };
  xf(PZ - 5.6);
  xf(PZ + 5.6);
  for (const z of [-13, -9.6, 9.6, 13]) for (const x of [290, 294]) sb.push({ g: C(0.09, 0.09, 2.4, 8), c: '#98a2a9', at: [x, 1, PZ + z * 0.55] });
  for (const z of [-6.6, -5.6, -4.6, 4.6, 5.6, 6.6]) {
    for (const x of [291]) {
      sb.push(
        { g: rb(1.6, 0.9, 0.7, 0.1, 0.04), c: '#9aa7ab', at: [x, 1.6, PZ + z] },
        { g: B(0.12, 1.9, 0.12), c: '#98a2a9', at: [x - 0.5, 0.7, PZ + z] },
        { g: B(0.12, 1.9, 0.12), c: '#98a2a9', at: [x + 0.5, 0.7, PZ + z] },
      );
      bush(x - 0.45, 2.5, PZ + z, 12, 0.13, 0.25);
      bush(x + 0.45, 2.5, PZ + z, 12, 0.13, -0.25);
    }
  }
  sb.push(
    { g: rb(9, 3.4, 5, 0.1, 0.05), c: '#b9b1a2', at: [262, LAWN, PZ - 14] },
    { g: B(9.6, 0.2, 5.6), c: '#6d6a68', at: [262, 3.2, PZ - 14] },
    { g: B(1, 2.1, 0.1), c: '#4d6a63', at: [260, 0.9, PZ - 11.46] },
  );
  // a battery house beside it: white cabinets in two rows
  const SM = mat({ noise: 0.12, scale: 1.4, roughness: 0.6 });
  const sbm = new T.Mesh(join([pad, ...sb]), SM);
  sbm.castShadow = sbm.receiveShadow = true;
  const SUBG = new T.Group();
  SUBG.add(sbm);
  g.add(SUBG);
  const fp = [];
  for (let i = 0; i < 22; i++) {
    fp.push({ p: [243.5 + i * 3, LAWN, PZ - 19.8], a: 0 }, { p: [243.5 + i * 3, LAWN, PZ + 19.8], a: 0 });
  }
  for (let i = 0; i < 13; i++) fp.push({ p: [242, LAWN, PZ - 18.3 + i * 3], a: PI / 2 }, { p: [308, LAWN, PZ - 18.3 + i * 3], a: PI / 2 });
  const fg = join([
    { g: C(0.035, 0.035, 2.4, 6), c: '#8f999f', at: [-1.5, 1.2, 0] },
    ...[0.15, 1.2, 2.3].map((y) => ({ g: B(3, 0.03, 0.03), c: '#8f999f', at: [0, y, 0] })),
    ...Array.from({ length: 15 }, (_, i) => ({ g: B(0.012, 2.2, 0.012), c: '#8f999f', at: [-1.4 + i * 0.2, 1.2, 0] })),
  ]);
  SUBG.add(many(fg, mat({ noise: 0.12, scale: 1.4, roughness: 0.6 }), fp, { cast: false }));
  SUBG.add(
    glows(
      [
        [247, 7],
        [262, 7],
        [284, 7],
        [300, 7],
      ].flatMap(([x, y]) => [{ p: [x, y, PZ - 17], c: '#ffdca6', s: 3, m: 3 }]),
      0.8,
    ),
    pools(
      [
        [247, -15],
        [262, -15],
        [284, -15],
        [300, -15],
        [247, 15],
        [284, 15],
        [300, 15],
      ].map(([x, z]) => ({ p: [x, LAWN + 0.1, PZ + z * 0.8], r: 11, c: '#ffe2ae' })),
      0.4,
    ),
  );
  SUBG.add(
    crowd(
      'stand',
      [
        { p: [268, LAWN + 0.08, PZ + 3], a: 0.4 },
        { p: [269.2, LAWN + 0.08, PZ + 3.2], a: PI },
      ],
      { vest: true, cap: true },
    ),
  );
  // conductors through it
  const a0 = TW[0].p;
  for (let k = 0; k < 3; k++)
    for (const s of [-1, 1]) {
      const zq = PZ + s * 5.6 + (k - 1) * 1.0;
      HV.push(
        {
          P: [
            ...span([a0[0], a0[1] + ARM[k][0] - 2.4, a0[2] + s * ARM[k][1]], [303, 16.2, PZ + s * 5.2 + (k - 1) * 2], 1.2, 10),
            ...span([303, 16.2, PZ + s * 5.2 + (k - 1) * 2], [291.6, 5.2, zq], 0.5, 8),
            ...span([290.2, 5.2, zq], [280.5, 7.9, zq], -0.2, 8),
          ],
          r: 0.04,
          hr: 0.8,
          gap: 16,
          len: 1.6,
          u0: k * 5,
          b: 1.1,
          c: '#343a44',
        },
        {
          P: [
            ...span([275.6, 6.4, PZ + s * 5.6 + (k - 1) * 0.8], [254, 11.2, PZ + s * 2.6 + (k - 1) * 1.4], 0.4, 10),
            ...span([254, 11.2, PZ + s * 2.6 + (k - 1) * 1.4], [215 + (k === 1 ? 0 : 0.12), k === 1 ? TOPY + 0.13 : 9.42, PZ + (k - 1) * 1.12], 0.7, 10),
          ],
          r: 0.03,
          hr: 0.4,
          gap: 5,
          len: 0.6,
          u0: k * 1.7,
          b: 0.9,
        },
      );
    }
  const hv = wires(HV, { minpx: 1.5, hpx: 5 });
  g.add(hv);
  g.hv = hv;
  // ---- trees, deer and a walker below the towers
  const F1 = [],
    F2 = [],
    ok = (x, z) => {
      const c = RX + 26 * sin((z + 120) * 0.006);
      return (
        abs(x - c) > 84 &&
        !(x > 1165 && x < 1400 && abs(z) < 70) &&
        !(x < 310 && abs(z) < 190) &&
        abs(z - zL(x)) > 24 &&
        !(x > 700 && x < 985 && z > 0 && z < 88) &&
        !(x > 305 && x < 560 && z > 0 && z < 88)
      );
    };
  for (let i = 0; i < (low ? 420 : 900); i++) {
    const x = 310 + R() * 1200,
      z = (R() < 0.5 ? -1 : 1) * (26 + R() ** 1.5 * 420),
      k = nz(x * 0.012 + 5, z * 0.012);
    if (k < 0.42 || !ok(x, z)) continue;
    (R() < 0.45 ? F2 : F1).push({ p: [x, height(x, z) - 0.3, z], s: 1.3 + R() * 1.6 });
  }
  for (let i = 0; i < 260; i++) {
    const x = -130 + R() * 430,
      z = (R() < 0.5 ? -1 : 1) * (195 + R() * 340);
    F1.push({ p: [x, height(x, z) - 0.3, z], s: 1.3 + R() * 1.5 });
  }
  const pine = join([
    { g: C(0.25, 0.4, 2.4, 6), c: '#6b5240', at: [0, 1.2, 0] },
    ...[0, 1, 2, 3].map((i) => ({
      g: new T.ConeGeometry(2.3 - i * 0.5, 2.9, 7),
      c: ['#3c5f45', '#42684b', '#487152', '#4e7a58'][i],
      at: [0, 3 + i * 1.65, 0],
      r: [0, i, 0],
    })),
  ]);
  const free = (l) => !(l.p[0] > 1220 && l.p[0] < 1249 && l.p[2] < 0 && l.p[2] > -305) && !(l.p[0] > 1250 && l.p[0] < 1425 && l.p[2] > -112 && l.p[2] < 172);
  g.add(
    forest(F1.filter(free), true),
    many(
      pine,
      mat({ noise: 0.2, scale: 0.8, flatShading: true }),
      F2.filter(free).map((l) => ({ ...l, a: R() * 6 })),
    ),
  );
  const dr = (ht) =>
    join([
      { g: limb([-0.5, 1.0, 0], [0.42, 1.04, 0], 0.24, 0.25), c: '#a5714a' },
      { g: limb([0.5, 1.12, 0], ht ? [0.86, 1.62, 0] : [1.0, 0.62, 0], 0.13, 0.09), c: '#a5714a' },
      { g: limb(ht ? [0.86, 1.68, 0] : [1.02, 0.56, 0], ht ? [1.16, 1.6, 0] : [1.14, 0.24, 0], 0.095, 0.055), c: '#8f5f3c' },
      { g: limb([-0.66, 1.12, 0], [-0.76, 0.92, 0], 0.06, 0.04), c: '#e9dfd0' },
      ...[
        [0.4, 0.13, 0.03],
        [0.4, -0.13, -0.06],
        [-0.46, 0.13, -0.05],
        [-0.46, -0.13, 0.05],
      ].flatMap(([x, z, k]) => [
        { g: limb([x, 0.92, z], [x + k, 0.48, z], 0.075, 0.045), c: '#94633f' },
        { g: limb([x + k, 0.48, z], [x + k * 0.4, 0.05, z], 0.04, 0.032), c: '#7d5333' },
      ]),
      ...(ht
        ? [-1, 1].flatMap((s) => [
            { g: limb([0.84, 1.78, s * 0.05], [0.72, 2.12, s * 0.22], 0.022, 0.016), c: '#d9c8a8' },
            { g: limb([0.72, 2.12, s * 0.22], [0.92, 2.36, s * 0.3], 0.016, 0.01), c: '#d9c8a8' },
            { g: limb([0.76, 2.02, s * 0.18], [0.98, 2.12, s * 0.2], 0.014, 0.01), c: '#d9c8a8' },
            { g: limb([0.82, 1.74, s * 0.09], [0.72, 1.8, s * 0.2], 0.04, 0.02), c: '#94633f' },
          ])
        : [-1, 1].map((s) => ({ g: limb([0.98, 0.62, s * 0.07], [0.88, 0.66, s * 0.18], 0.035, 0.02), c: '#94633f' }))),
    ]);
  const dp = (x, z, a, s = 1) => ({ p: [x, height(x, z) - 0.02, z], a, s });
  g.DP = [941, 16];
  const dmt = mat({ noise: 0.12, scale: 4 });
  g.add(many(dr(1), dmt, [dp(893, 41, 0.4, 1.12)]), many(dr(0), dmt, [dp(896.6, 38.6, 2.5), dp(889.4, 43.2, -0.6, 0.9), dp(900.5, 43.4, 0.2, 0.95)]));
  // the turning: a: how far the shared shaft has turned
  g.set = (t, o) => {
    const sec = o.river;
    near.visible = !sec;
    nearW.visible = !sec;
    SEC.visible = ped.visible = flow.visible = foam.visible = WH.visible = sec;
    RV.visible = o.rv !== 0;
    flow.u.t.value = foam.u.t.value = t;
    WH.rotation.z = o.spin;
    RT.forEach((m, i) => (m.rotation.z = (i ? t * 0.9 + i * 1.7 : 0) + (i ? 0 : (o.wspin ?? t * 0.9))));
    WT.visible = o.wt !== 0;
    SUBG.visible = o.sub !== 0;
    bcn.material.uniforms.k.value = 0.35 + 0.65 * (0.5 + 0.5 * sin(t * 2.2));
    bcn.visible = WT.visible;
  };
  g.RT = RT;
  return g;
}
