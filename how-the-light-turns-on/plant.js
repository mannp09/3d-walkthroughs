// The power plant: the hall, the machine (a magnet inside coils, on one shaft with the blades), the boiler, the transformer cut open in the yard, and the wire that leaves. In metres.
import { T, sin, cos, PI, TAU, D, max, min, abs, floor, hypot, atan2, cl, mix, ease, rng, join, B, C, S, many, rb, limb, crowd } from '../shared/kit.js';
import { mat, glows, pools, wires, puffs, span, U } from './look.js';
import { LAWN } from './home.js';
import { height } from './land.js';
export const X0 = 1262,
  Y0 = 3.7,
  XT = 1228,
  YW = 4.7;
const P2 = (L) => L.map((p) => new T.Vector2(...p)),
  V3 = (L) => L.map((p) => new T.Vector3(...p)),
  me = (L, m, c = true) => {
    const o = new T.Mesh(L.isBufferGeometry ? L : join(L), m);
    o.castShadow = c;
    o.receiveShadow = true;
    return o;
  };
// a ring or a shell that runs along x. pr: outline [x, r], from angle a over angle b
const shell = (pr, a = 0, b = TAU, n = 48) => {
  const g = new T.LatheGeometry(P2(pr.map(([x, r]) => [r, x])), n, a, b);
  g.rotateZ(-PI / 2);
  return g;
};
const ext = (sh, d, x, bv = 0.02) => {
  const g = new T.ExtrudeGeometry(sh, { depth: d - 2 * bv, bevelEnabled: bv > 0, bevelThickness: bv, bevelSize: bv, bevelSegments: 2, curveSegments: 40 });
  g.rotateY(PI / 2);
  g.translate(x + bv, 0, 0);
  return g;
};
// the machine. Its shaft runs along x through 0. The open end looks toward -x. mini: the small one with only a few rows of blades
export function machine({ mini = false, glow = 0 } = {}) {
  const g = new T.Group(),
    fog = !mini,
    steel = mat({ fog, noise: 0.1, scale: 3, roughness: 0.34, metalness: 0.7, glow }),
    paintM = mat({ fog, noise: 0.08, scale: 1.3, roughness: 0.5, metalness: 0.1, glow }),
    magM = mat({ fog, noise: 0.05, scale: 2, roughness: 0.38, glow: glow + 0.12 });
  // the iron ring with six teeth
  const R = 2.45,
    hp = [];
  for (let k = 0; k < 6; k++) {
    const a = k * 60;
    for (const [r, d] of [
      [2.1, -10],
      [1.7, -12.6],
      [1.62, -20],
      [1.53, -20.5],
    ])
      hp.push([r, a + d]);
    for (let i = -3; i <= 3; i++) hp.push([1.53, a + i * 6]);
    for (const [r, d] of [
      [1.53, 20.5],
      [1.62, 20],
      [1.7, 12.6],
      [2.1, 10],
    ])
      hp.push([r, a + d]);
    for (let i = 1; i < 6; i++) hp.push([2.1, a + 10 + (i * 40) / 6]);
  }
  const sh = new T.Shape();
  sh.absarc(0, 0, R, 0, TAU, false);
  sh.holes.push(new T.Path(P2(hp.map(([r, a]) => [r * sin(a * D), r * cos(a * D)]))));
  const lam = [];
  for (let i = 0; i < 4; i++) lam.push({ g: ext(sh, 1.06, -2.15 + i * 1.08, 0.015), c: i % 2 ? '#6c7680' : '#747f89' });
  g.add(me(lam, steel));
  // the coils: thick copper wound round each tooth. Each coil can light up
  const cg = [],
    cp = [],
    cn = [],
    ci = [];
  for (let k = 0; k < 6; k++) {
    const a = k * 60 * D;
    for (let j = 0; j < 5; j++)
      for (let l = 0; l < 2; l++) {
        const r = 1.78 + j * 0.082,
          w = 0.42 + l * 0.09 + (r - 1.78) * 0.05,
          L = 2.28 + l * 0.09,
          q = 0.2,
          pts = [];
        for (const [sx, sz] of [
          [1, 1],
          [1, -1],
          [-1, -1],
          [-1, 1],
        ]) {
          const cx = sx * (L - q),
            cz = sz * (w - q),
            a0 = sx > 0 ? (sz > 0 ? 90 : 0) : sz > 0 ? 180 : 270;
          for (let i = 0; i <= 5; i++) {
            const an = (sx > 0 ? (sz > 0 ? 90 - i * 18 : 0 - i * 18) : sz > 0 ? 180 - i * 18 : 270 - i * 18) * D;
            pts.push(new T.Vector3(cx + q * cos(an), r, cz + q * sin(an)));
          }
        }
        const cv = new T.CatmullRomCurve3(pts, true, 'centripetal'),
          G = new T.TubeGeometry(cv, mini ? 28 : 56, 0.041, mini ? 5 : 7, true).toNonIndexed();
        G.rotateX(a);
        const p = G.attributes.position,
          n = G.attributes.normal;
        for (let i = 0; i < p.count; i++) {
          cp.push(p.getX(i), p.getY(i), p.getZ(i));
          cn.push(n.getX(i), n.getY(i), n.getZ(i));
          ci.push(k);
        }
      }
  }
  const CG = new T.BufferGeometry();
  CG.setAttribute('position', new T.Float32BufferAttribute(cp, 3));
  CG.setAttribute('normal', new T.Float32BufferAttribute(cn, 3));
  CG.setAttribute('ci', new T.Float32BufferAttribute(ci, 1));
  const lit = { value: new Float32Array(6) },
    base = { value: glow },
    CM = new T.MeshStandardMaterial({ fog, color: '#d57c40', roughness: 0.3, metalness: 0.62 });
  CM.onBeforeCompile = (s) => {
    s.uniforms.lit = lit;
    s.uniforms.bs = base;
    s.vertexShader =
      'attribute float ci;uniform float lit[6];varying float vl;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvl=lit[int(ci+.5)];');
    s.fragmentShader =
      'varying float vl;uniform float bs;\n' +
      s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.36,.03)*vl*1.25+diffuseColor.rgb*(bs+.06);',
      );
  };
  const coils = new T.Mesh(CG, CM);
  coils.castShadow = coils.receiveShadow = true;
  g.add(coils);
  // the painted case round it, and two half covers at the open end
  const cs = [
    {
      g: shell([
        [-2.5, 2.5],
        [-2.5, 2.86],
        [-2.2, 2.86],
        [-2.2, 2.74],
        [2.7, 2.74],
        [2.7, 2.86],
        [3.0, 2.86],
        [3.0, 0.62],
      ]),
      c: '#3f7f86',
    },
  ];
  for (let i = 0; i < 5; i++)
    cs.push({
      g: shell([
        [-1.5 + i * 0.85, 2.73],
        [-1.5 + i * 0.85, 2.83],
        [-1.38 + i * 0.85, 2.83],
        [-1.38 + i * 0.85, 2.73],
      ]),
      c: '#4c8f95',
    });
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU + 0.15;
    cs.push({ g: C(0.055, 0.055, 0.1, 6), c: '#c3cace', at: [-2.53, 2.68 * cos(a), 2.68 * sin(a)], r: [0, 0, PI / 2] });
  }
  if (!mini)
    cs.push(
      { g: rb(4.5, 1.5, 4.6, 0.2, 0.06), c: '#8f8a82', at: [0.3, -3.7, 0] },
      { g: rb(4.6, 0.5, 1.2, 0.1, 0.05), c: '#3f7f86', at: [0.2, -2.45, 2.0] },
      { g: rb(4.6, 0.5, 1.2, 0.1, 0.05), c: '#3f7f86', at: [0.2, -2.45, -2.0] },
    );
  g.add(me(cs, paintM));
  const cov = [-1, 1].map((s) => {
    const L = [
      {
        g: shell(
          [
            [-2.95, 0.5],
            [-2.95, 1.2],
            [-2.84, 2.4],
            [-2.58, 2.86],
            [-2.5, 2.86],
            [-2.5, 0.5],
          ],
          s > 0 ? -PI / 2 : PI / 2,
          PI,
          28,
        ),
        c: '#4c8f95',
      },
    ];
    for (let i = 0; i < 7; i++) {
      const a = ((i + 0.5) / 7) * PI;
      L.push(
        { g: C(0.07, 0.07, 0.12, 6), c: '#c3cace', at: [-2.66, 2.62 * cos(a), s * 2.62 * sin(a)], r: [0, 0, PI / 2] },
        { g: B(0.12, 1.3, 0.1), c: '#3f7f86', at: [-2.94, 1.7 * cos(a), s * 1.7 * sin(a)], r: [s * a, 0, 0.05] },
      );
    }
    const m = me(L, paintM);
    g.add(m);
    return m;
  });
  // the magnet: red half, blue half, a pale line where they meet
  const pole = (s) => {
    const h = 0.8,
      a1 = Math.asin(h / 1.42),
      q = [[-h, 0.03 * s]];
    for (let i = 0; i <= 16; i++) {
      const a = mix(-a1, a1, i / 16);
      q.push([1.42 * sin(a), 1.42 * cos(a) * s]);
    }
    q.push([h, 0.03 * s]);
    return new T.Shape(P2(q.map(([x, y]) => [-x, y])));
  };
  const RO = new T.Group();
  g.add(RO);
  const MG = new T.Group();
  RO.add(MG);
  MG.add(
    me(
      [
        { g: ext(pole(1), 4.2, -2.1, 0.05), c: '#d93a2b' },
        { g: ext(pole(-1), 4.2, -2.1, 0.05), c: '#2a5fd4' },
      ],
      magM,
    ),
    me(
      [
        { g: B(4.16, 0.07, 1.56), c: '#dfe4e8' },
        { g: C(0.3, 0.3, 0.7, 28), c: '#c5ccd2', at: [-2.4, 0, 0], r: [0, 0, PI / 2] },
        { g: C(0.44, 0.44, 0.12, 28), c: '#aab2b9', at: [-2.17, 0, 0], r: [0, 0, PI / 2] },
        { g: C(0.12, 0.12, 0.08, 6), c: '#e08a3a', at: [-2.76, 0.14, 0], r: [0, 0, PI / 2] },
        { g: C(0.32, 0.32, 5.4, 28), c: '#c5ccd2', at: [4.7, 0, 0], r: [0, 0, PI / 2] },
      ],
      steel,
    ),
  );
  // the coupling, the long shaft and the rows of blades
  const TR = new T.Group();
  RO.add(TR);
  const fx = mini ? 3.6 : 4.45,
    L = [
      {
        g: shell([
          [fx - 0.42, 0.3],
          [fx - 0.42, 0.55],
          [fx - 0.34, 0.95],
          [fx - 0.02, 0.95],
          [fx - 0.02, 0.3],
        ]),
        c: '#b9c1c8',
      },
      {
        g: shell([
          [fx + 0.02, 0.3],
          [fx + 0.02, 0.95],
          [fx + 0.34, 0.95],
          [fx + 0.42, 0.55],
          [fx + 0.42, 0.3],
        ]),
        c: '#b9c1c8',
      },
    ];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    if (i % 5 === 0) L.push({ g: B(0.5, 0.05, 0.34), c: '#f2c230', at: [fx - 0.2, 0.955 * cos(a + 0.3), 0.955 * sin(a + 0.3)], r: [a + 0.3, 0, 0] });
    L.push({ g: C(0.075, 0.075, 0.96, 6), c: '#e8862e', at: [fx, 0.76 * cos(a), 0.76 * sin(a)], r: [0, 0, PI / 2] });
  }
  const SG = mini
      ? [
          [4.6, 1.9, 18],
          [5.4, 2.3, 20],
          [6.3, 2.75, 22],
        ]
      : [
          [6.9, 2.75, 30],
          [8.4, 2.35, 30],
          [9.8, 1.98, 28],
          [11.1, 1.66, 28],
          [12.3, 1.4, 26],
          [13.4, 1.18, 24],
          [14.4, 1.0, 22],
        ],
    hr = (x) => (mini ? 0.75 : mix(0.95, 0.55, cl((x - 6.9) / 7.5)));
  L.push({
    g: shell(
      mini
        ? [
            [3.9, 0.33],
            [4.3, 0.6],
            [6.6, 0.78],
            [6.9, 0.4],
            [7, 0.0],
          ]
        : [
            [4.8, 0.33],
            [6.0, 0.36],
            [6.3, 0.8],
            [14.8, 0.52],
            [15.2, 0.34],
            [17.2, 0.34],
            [17.2, 0],
          ],
    ),
    c: '#b4bcc3',
  });
  for (const [x, r, n] of SG) {
    const h0 = hr(x),
      w = mix(0.34, 0.62, cl((r - 1) / 1.8));
    L.push({
      g: shell([
        [x - w * 0.5, h0 - 0.1],
        [x - w * 0.5, h0 + 0.08],
        [x + w * 0.5, h0 + 0.08],
        [x + w * 0.5, h0 - 0.1],
      ]),
      c: '#9aa4ac',
    });
    const G = new T.BoxGeometry(w, 1, 0.035, 3, 4, 1),
      p = G.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) + 0.5,
        px = p.getX(i) * mix(1, 0.82, y),
        cv = 0.11 * (1 - ((p.getX(i) / w) * 2) ** 2),
        a = mix(0.35, 1.0, y),
        z = p.getZ(i) + cv;
      p.setXYZ(i, px * cos(a) - z * sin(a), h0 + y * (r - h0), px * sin(a) + z * cos(a));
    }
    G.computeVertexNormals();
    for (let i = 0; i < n; i++) {
      const q = G.clone();
      q.rotateX((i / n) * TAU);
      q.translate(x, 0, 0);
      L.push({ g: q, c: i % 2 ? '#cfd6db' : '#bcc5cb' });
    }
  }
  TR.add(me(L, steel));
  // the lower half of the turbine's case, and the lid that lifts away
  let lid = null;
  if (!mini) {
    const pr = (o) => [
        [5.9, 1.0],
        [6.0, 2.95 + o],
        [7.5, 2.95 + o],
        [9.2, 2.4 + o],
        [11.2, 1.95 + o],
        [13.6, 1.45 + o],
        [15.0, 1.25 + o],
        [15.1, 0.5],
      ],
      hf = (a) => [
        { g: shell(pr(0), a, PI, 40), c: '#b9ae98' },
        { g: shell(pr(0.18), a, PI, 40), c: '#d3c8b0' },
        ...[6.6, 7.6, 9.0, 10.4, 11.8, 13.2].map((x) => {
          const r = x < 7.5 ? 3.13 : x < 9.2 ? mix(3.13, 2.58, (x - 7.5) / 1.7) : x < 11.2 ? mix(2.58, 2.13, (x - 9.2) / 2) : mix(2.13, 1.63, (x - 11.2) / 2.4);
          return {
            g: shell(
              [
                [x - 0.09, r - 0.04],
                [x - 0.09, r + 0.1],
                [x + 0.09, r + 0.1],
                [x + 0.09, r - 0.04],
              ],
              a,
              PI,
              40,
            ),
            c: '#c3b79e',
          };
        }),
      ],
      bed = [...hf(0)];
    for (const s of [-1, 1]) {
      const E = pr(0.2).slice(1, -1);
      for (let i = 0; i < E.length - 1; i++) {
        const [a, b] = [E[i], E[i + 1]],
          l = hypot(b[0] - a[0], b[1] - a[1]);
        bed.push({
          g: B(l + 0.05, 0.16, 0.34),
          c: '#5b979c',
          at: [(a[0] + b[0]) / 2, -0.06, (s * (a[1] + b[1])) / 2],
          r: [0, -s * atan2(b[1] - a[1], b[0] - a[0]), 0],
        });
        for (let j = 0; j < l * 2; j++) {
          const k = (j + 0.5) / (l * 2);
          bed.push({ g: C(0.05, 0.05, 0.16, 6), c: '#c3cace', at: [mix(a[0], b[0], k), 0.05, s * (mix(a[1], b[1], k) + 0.05)] });
        }
      }
    }
    for (const [x, w] of [
      [3.55, 0.6],
      [5.4, 0.5],
      [16, 0.9],
    ])
      bed.push(
        { g: rb(w, 2.9, 1.5, 0.1, 0.05), c: '#8f8a82', at: [x, -3.7, 0] },
        {
          g: shell([
            [x - w / 2, 0.36],
            [x - w / 2, 0.74],
            [x + w / 2, 0.74],
            [x + w / 2, 0.36],
          ]),
          c: '#3f7f86',
        },
      );
    bed.push({ g: rb(9.6, 1.0, 4.4, 0.2, 0.06), c: '#8f8a82', at: [10.4, -3.7, 0] });
    g.add(me(bed, paintM));
    for (const m of [0])
      lid = me(
        [
          ...hf(PI),
          ...[7, 9.5, 12.5].map((x) => ({ g: new T.TorusGeometry(0.22, 0.05, 8, 16), c: '#e8a43a', at: [x, x < 8 ? 3.3 : x < 10 ? 2.75 : 2.05, 0] })),
        ],
        paintM,
      );
    g.add(lid);
    paintM.side = T.DoubleSide;
  }
  // the wire that leaves from the top coil
  const wp = new T.CatmullRomCurve3(
      V3(
        mini
          ? [
              [-2.42, 2.12, 0],
              [-2.62, 2.5, 0],
              [-2.72, 3.0, 0],
              [-2.7, 3.7, 0],
              [-2.2, 4.7, 0],
              [-1.2, 5.6, 0],
              [-0.24, 6.15, 0],
            ]
          : [
              [-2.42, 2.12, 0],
              [-2.62, 2.5, 0],
              [-2.72, 3.0, 0],
              [-2.74, 3.4, -0.06],
              [-2.8, 3.78, -0.42],
              [-2.9, 3.95, -1.1],
              [-3.1, 4.0, -2.2],
              [-4.1, 4.05, -4.0],
              [-7, 4.2, -4.6],
              [-10, 4.2, -2.2],
              [-13, 4.2, 0],
            ],
      ),
      false,
      'centripetal',
    ).getPoints(70),
    wr = wires([{ P: wp, r: 0.085, hr: 0.66, gap: 3.6, len: 0.5, b: 3, tight: 1, c: '#b7683a' }], { hpx: 3 });
  wr.u.ends.value = 1;
  g.add(wr);
  const bsh = me(
    [
      {
        g: shell(
          [
            [0, 0.05],
            [0, 0.17],
            [0.1, 0.17],
            [0.12, 0.1],
            [0.22, 0.1],
            [0.24, 0.16],
            [0.34, 0.16],
            [0.36, 0.09],
            [0.46, 0.09],
            [0.48, 0.13],
            [0.56, 0.13],
            [0.6, 0.05],
          ],
          0,
          TAU,
          16,
        ),
        c: '#7d4c39',
        at: [-2.74, 2.86, 0],
        r: [0, 0, PI / 2 + 0.15],
      },
    ],
    steel,
  );
  g.add(bsh);
  // the left cover is set down on the floor in front of the second machine and stays there; the right one leaves the picture
  // th: how far it has turned, slide: magnet drawn out, open: covers, lift: lid, lightAll: list of 6 extra lights
  g.set = (o) => {
    const th = o.th;
    RO.rotation.x = th;
    MG.position.x = -(o.slide || 0);
    const op = o.open ?? 1;
    cov.forEach((m, i) => {
      const s = i ? 1 : -1;
      m.visible = op < 0.995 || (!mini && !i);
      const go = ease(0.2, 1, op);
      m.position.set(-0.5 * ease(0, 0.3, op) - (i ? 0 : 2.6 * go), i ? 0 : -0.83 * go, s * (i ? 7.5 : 11.6) * go);
    });
    if (lid) {
      lid.position.y = 9 * (o.lift || 0);
      lid.visible = (o.lift || 0) < 0.98;
    }
    for (let k = 0; k < 6; k++) {
      let d = (th - (k * PI) / 3) % PI;
      if (d < 0) d += PI;
      lit.value[k] = (Math.exp(-d * 2.1) + Math.exp(-(PI - d) * 8)) * (o.gen ?? 1) + (o.extra?.[k] || 0);
    }
    wr.u.ph.value = th / PI + 0.5;
    wr.u.k.value = o.gen ?? 1;
    if (o.glow != null) {
      for (const m of [steel, paintM]) m.u.uE.value = o.glow;
      magM.u.uE.value = o.glow + 0.15;
      base.value = o.glow;
    }
  };
  Object.assign(g, { RO, TR, MG, wr, cov, lid });
  return g;
}
export function plant(low) {
  const g = new T.Group(),
    HL = new T.Group(),
    YD = new T.Group(),
    OUT = new T.Group();
  g.add(HL, YD, OUT);
  const M = machine();
  M.position.set(X0, Y0, 0);
  HL.add(M);
  g.M = M;
  const R = rng(23);
  const cm = mat({ noise: 0.16, scale: 0.6, roughness: 0.85 }),
    st = mat({ noise: 0.1, scale: 1.2, roughness: 0.5, metalness: 0.25 }),
    lp = mat({ noise: 0, glow: 2.2 });
  // ---- the hall: floor, columns, tall windows, roof beams, crane
  const HX0 = 1250,
    HX1 = 1304,
    HZ = 17,
    HH = 17,
    F = [{ g: B(HX1 - HX0, 0.3, HZ * 2), c: '#8d8f90', at: [(HX0 + HX1) / 2, -0.15, 0] }];
  for (const z of [-6, 6]) F.push({ g: B(HX1 - HX0 - 6, 0.012, 0.16), c: '#e2b43c', at: [(HX0 + HX1) / 2, 0.006, z] });
  HL.add(me(F, mat({ noise: 0.1, scale: 0.7, roughness: 0.32 }), false));
  const w = [],
    pn = [];
  for (let i = 0; i <= 7; i++) {
    const x = HX0 + 0.4 + i * 7.6;
    for (const s of [-1, 1]) {
      w.push({ g: B(0.5, HH, 0.5), c: '#7f8f98', at: [x, HH / 2, s * (HZ - 0.5)] });
      for (let j = 0; j < 7; j++) w.push({ g: B(0.08, 0.08, 1.2), c: '#7f8f98', at: [x, 2 + j * 2.2, s * (HZ - 0.9)] });
    }
    w.push({ g: B(0.34, 0.4, HZ * 2), c: '#7f8f98', at: [x, HH - 0.2, 0] }, { g: B(0.2, 0.2, HZ * 2 - 2), c: '#7f8f98', at: [x, HH - 1.7, 0] });
    for (let j = -6; j < 6; j++)
      w.push({ g: B(0.12, 0.12, hypot(2.7, 1.4)), c: '#7f8f98', at: [x, HH - 0.95, j * 2.7 + 1.35], r: [(j % 2 ? 1 : -1) * atan2(1.4, 2.7), 0, 0] });
  }
  for (const s of [-1, 1]) {
    w.push(
      { g: B(HX1 - HX0, 4.2, 0.24), c: '#b9b3a4', at: [(HX0 + HX1) / 2, 2.1, s * HZ] },
      { g: B(HX1 - HX0, 4.4, 0.24), c: '#b9b3a4', at: [(HX0 + HX1) / 2, HH - 2.2, s * HZ] },
    );
    for (let i = 0; i < 7; i++) {
      const x = HX0 + 4.2 + i * 7.6;
      for (let k = 1; k < 4; k++) w.push({ g: B(0.07, 8.4, 0.12), c: '#59656d', at: [x - 3.3 + k * 1.65, 8.4, s * HZ] });
      for (const y of [6.3, 8.4, 10.5]) w.push({ g: B(6.9, 0.07, 0.12), c: '#59656d', at: [x, y, s * HZ] });
      pn.push({ g: B(7.2, 8.4, 0.03), c: '#ffffff', at: [x, 8.4, s * (HZ + 0.1)] });
    }
  }
  w.push({ g: B(0.3, HH, HZ * 2), c: '#b9b3a4', at: [HX1, HH / 2, 0] });
  for (const s of [-1, 1]) w.push({ g: B(0.3, HH, HZ - 7.2), c: '#aeb9bd', at: [HX0, HH / 2, (s * (HZ + 7.2)) / 2] });
  w.push(
    { g: B(0.3, HH - 13, 14.4), c: '#aeb9bd', at: [HX0, (HH + 13) / 2, 0] },
    { g: B(0.5, 13, 0.4), c: '#e2b43c', at: [HX0, 6.5, -7.2] },
    { g: B(0.5, 13, 0.4), c: '#e2b43c', at: [HX0, 6.5, 7.2] },
    { g: B(0.5, 0.5, 14.8), c: '#e2b43c', at: [HX0, 13.1, 0] },
  );
  const roof = me([{ g: B(HX1 - HX0 + 0.6, 0.3, HZ * 2 + 0.8), c: '#7b868c', at: [(HX0 + HX1) / 2, HH + 0.15, 0] }], cm, false);
  HL.add(me(w, cm, false), roof);
  const gl = new T.Mesh(
    join(pn),
    new T.MeshStandardMaterial({
      color: '#5d6f8f',
      roughness: 0.1,
      transparent: true,
      opacity: 0.62,
      emissive: '#6a6fa8',
      emissiveIntensity: 0.5,
      depthWrite: false,
    }),
  );
  gl.renderOrder = 3;
  HL.add(gl);
  // crane and hook, lamps, walkways, cabinets, a second machine under its cover
  const cr = [];
  for (const s of [-1, 1]) cr.push({ g: B(HX1 - HX0, 0.5, 0.4), c: '#69757c', at: [(HX0 + HX1) / 2, 13.2, s * (HZ - 1.3)] });
  for (const x of [-0.9, 0.9]) cr.push({ g: B(0.45, 1.1, HZ * 2 - 2.4), c: '#eab033', at: [1273 + x, 14.0, 0] });
  cr.push(
    { g: rb(2.6, 1, 2.2, 0.1, 0.05), c: '#c78f22', at: [1273, 14.5, 0] },
    { g: C(0.035, 0.035, 3.2, 6), c: '#30353a', at: [1273, 12.8, 0.2] },
    { g: C(0.035, 0.035, 3.2, 6), c: '#30353a', at: [1273, 12.8, -0.2] },
    { g: rb(0.5, 0.7, 0.5, 0.1, 0.04), c: '#eab033', at: [1273, 10.6, 0] },
    { g: new T.TorusGeometry(0.26, 0.07, 8, 18, 4.4), c: '#59636a', at: [1273, 10.25, 0] },
  );
  for (const [x, l] of [
    [1262, 7],
    [1273, 10],
  ]) {
    const m2 = [
      {
        g: shell([
          [-l / 2, 0.3],
          [-l / 2 + 0.1, 2.2],
          [l / 2 - 0.1, 2.2],
          [l / 2, 0.3],
        ]),
        c: '#4c8f95',
        at: [x, 3.3, -11],
      },
      { g: rb(l + 0.6, 1.6, 4, 0.2, 0.06), c: '#8f8a82', at: [x, 0, -11] },
    ];
    for (let i = 1; i < l - 1; i += 1.2)
      m2.push({
        g: shell([
          [i - l / 2, 2.1],
          [i - l / 2, 2.34],
          [i - l / 2 + 0.16, 2.34],
          [i - l / 2 + 0.16, 2.1],
        ]),
        c: '#3f7f86',
        at: [x, 3.3, -11],
      });
    cr.push(...m2);
  }
  for (let i = 0; i < 9; i++) cr.push({ g: rb(1.1, 2.2, 0.7, 0.05, 0.02), c: i % 3 ? '#b9c3c4' : '#8fa3a6', at: [1256 + i * 1.25, 0, -15.8] });
  for (let i = 0; i < 9; i++)
    for (const k of [0, 1, 2]) cr.push({ g: S(0.045, 8), c: ['#58c070', '#f2b632', '#d9503c'][k], at: [1255.7 + i * 1.25 + k * 0.2, 1.75, -15.42] });
  cr.push({ g: B(24, 0.1, 1.6), c: '#77838a', at: [1286, 5.6, -14.6] });
  for (let i = 0; i < 13; i++) cr.push({ g: C(0.03, 0.03, 1.1, 6), c: '#e2b43c', at: [1274 + i * 2, 6.2, -13.85] });
  for (const y of [6.2, 6.72]) cr.push({ g: C(0.03, 0.03, 24, 6), c: '#e2b43c', at: [1286, y, -13.85], r: [0, 0, PI / 2] });
  HL.add(me(cr, st));
  const LX = [];
  for (let i = 0; i < 6; i++) for (const z of [-10, 0, 10]) if (!(z === 0 && i > 0 && i < 4)) LX.push([1255 + i * 9, 14.9, z]);
  HL.add(
    me(
      LX.map((p) => ({ g: C(0.55, 0.7, 0.3, 18), c: '#ffe3b0', at: p })),
      lp,
      false,
    ),
    glows(
      LX.map((p) => ({ p: [p[0], p[1] - 0.3, p[2]], c: '#ffd9a0', s: 5, m: 3 })),
      0.55,
    ),
  );
  HL.add(
    pools(
      LX.map((p) => ({ p: [p[0], 0.03, p[2]], r: 6.5, c: '#ffd9a4' })),
      0.32,
    ),
  );
  HL.add(
    crowd(
      'stand',
      [
        { p: [1259.5, 0, -7.2], a: -0.9 },
        { p: [1270, 0, 7.4], a: 2.2 },
        { p: [1271, 0, 7.8], a: PI - 0.2 },
        { p: [1284.5, 0, 6.5], a: 0.9 },
        { p: [1290, 0, -8], a: -1.7 },
      ],
      { vest: true, cap: true },
    ),
    crowd('reach', [{ p: [1262.6, 0, -14.9], a: PI / 2 }], { vest: true, cap: true }),
  );
  // ---- the boiler: gas flames, a drum of water, the steam pipe to the blades
  const BX = 1289.5,
    b = [
      { g: B(8.6, 0.7, 6.4), c: '#8f8a82', at: [BX, 0.35, -1] },
      { g: B(8.6, 10.6, 0.4), c: '#8d5a45', at: [BX, 6, -4] },
      { g: B(0.5, 10.6, 6.2), c: '#9c6650', at: [BX - 4.2, 6, -1] },
      { g: B(0.5, 10.6, 6.2), c: '#9c6650', at: [BX + 4.2, 6, -1] },
      { g: B(8.9, 0.5, 6.6), c: '#6d757b', at: [BX, 11.4, -1] },
    ];
  for (let i = 0; i < 9; i++) b.push({ g: B(8.0, 0.05, 0.06), c: '#754736', at: [BX, 1.4 + i * 1.1, -3.78] });
  for (let i = 0; i < 7; i++) {
    const x = BX - 3 + i;
    b.push({ g: C(0.2, 0.26, 0.55, 14), c: '#59636a', at: [x, 1.0, -0.6] }, { g: C(0.1, 0.1, 0.8, 10), c: '#59636a', at: [x, 0.8, 0.5], r: [PI / 2, 0, 0] });
  }
  b.push({ g: C(0.16, 0.16, 9.4, 14), c: '#e2b43c', at: [BX - 0.2, 0.82, 1.2], r: [0, 0, PI / 2] });
  for (let i = 0; i < 13; i++) b.push({ g: C(0.07, 0.07, 3.2, 8), c: '#b7683a', at: [BX - 3.3 + i * 0.55, 4.4, -1.7] });
  for (const s of [-1, 1]) b.push({ g: C(1.72, 1.72, 0.18, 36), c: '#7f8b92', at: [BX + s * 3.7, 7.6, -0.9], r: [0, 0, PI / 2] });
  b.push({
    g: (() => {
      const G = shell(
        [
          [-3.7, 1.72],
          [3.7, 1.72],
          [3.7, 1.62],
          [-3.7, 1.62],
        ],
        PI * 0.8,
        PI * 1.12,
        36,
      );
      return G;
    })(),
    c: '#8b979e',
    at: [BX, 7.6, -0.9],
  });
  const JX = 1284.3,
    tube = (P, K, L) => {
      const p = new T.CatmullRomCurve3(V3(P), false, 'centripetal');
      L.push({ g: new T.TubeGeometry(p, 50, 0.34, 14), c: '#c2c9cc' });
      for (const k of K) {
        const q = C(0.48, 0.48, 0.15, 18);
        q.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), p.getTangent(k)));
        L.push({ g: q, c: '#8b979e', at: p.getPoint(k).toArray() });
      }
    };
  tube(
    [
      [BX - 1, 9.0, -0.9],
      [BX - 1, 10.1, -0.9],
      [BX - 1.9, 10.7, -0.9],
      [BX - 4, 10.7, -0.7],
      [JX, 10.7, -0.6],
    ],
    [0.16, 0.985],
    b,
  );
  b.push({ g: C(0.28, 0.28, 0.05, 18), c: '#262b33', at: [JX - 0.02, 10.7, -0.6], r: [0, 0, PI / 2] });
  // the rest of the pipe is bolted to the lid of the turbine and goes up with it
  const al = [];
  tube(
    [
      [JX - 0.16, 10.7, -0.6],
      [1282, 10.7, -0.4],
      [1279.2, 10.7, -0.15],
      [1277.4, 10.2, 0],
      [1276.8, 9.0, 0],
      [1276.7, 5.4, 0],
    ],
    [0.012, 0.5, 0.97],
    al,
  );
  const arm = me(al, mat({ noise: 0.14, scale: 1.6, roughness: 0.6 }));
  HL.add(arm);
  const bm = mat({ noise: 0.14, scale: 1.6, roughness: 0.6, side: T.DoubleSide });
  HL.add(me(b, bm));
  const wat = me(
    [
      {
        g: (() => {
          const G = new T.CylinderGeometry(1.58, 1.58, 7.2, 40, 1, false, PI + 0.14, PI - 0.28);
          G.rotateZ(PI / 2);
          return G;
        })(),
        c: '#2e87b5',
        at: [BX, 7.6, -0.9],
      },
    ],
    new T.MeshStandardMaterial({ color: '#4fb0dc', roughness: 0.12, transparent: true, opacity: 0.86, emissive: '#1c6a96', emissiveIntensity: 0.55 }),
    false,
  );
  wat.geometry.deleteAttribute('color');
  HL.add(wat);
  wat.rotation.set(0, 0, 0);
  const fL = [],
    bb = [];
  for (let i = 0; i < 7; i++) {
    const x = BX - 3 + i;
    fL.push(
      {
        a: [x, 1.2, -0.6],
        b: [x + 0.1, 2.4, -0.7],
        c: [x, 3.9, -0.9],
        n: 18,
        s0: 0.36,
        s1: 0.26,
        r0: 0.05,
        r1: 0.42,
        v: 1.25,
        col: '#ff9a2e',
        col2: '#e0370c',
        k: 0.62,
      },
      {
        a: [x, 1.15, -0.6],
        b: [x, 1.5, -0.6],
        c: [x, 2.0, -0.65],
        n: 8,
        s0: 0.24,
        s1: 0.12,
        r0: 0.03,
        r1: 0.08,
        v: 1.8,
        col: '#4f8dff',
        col2: '#ffb347',
        k: 0.7,
      },
    );
  }
  for (let i = 0; i < 13; i++)
    bb.push({
      a: [BX - 3.2 + i * 0.53, 6.2, -0.1],
      b: [BX - 3.2 + i * 0.53, 6.9, -0.05],
      c: [BX - 3.1 + i * 0.53, 7.7, -0.05],
      n: 5,
      s0: 0.05,
      s1: 0.15,
      r0: 0.1,
      r1: 0.24,
      v: 1.1,
      col: '#e6f7ff',
      k: 0.95,
    });
  const fire = puffs(fL, { add: true, soft: 0.8 }),
    bub = puffs(bb, { soft: 0 });
  fire.position.set(0, 0, 0.2);
  bub.position.z = 0.95;
  HL.add(fire, bub);
  const sv = puffs([
    { a: [BX - 2, 7.9, -0.4], b: [BX - 1.6, 8.6, -0.5], c: [BX - 1, 9.1, -0.6], n: 26, s0: 0.3, s1: 0.5, r0: 1.4, r1: 0.3, v: 0.9, col: '#ffffff', k: 0.55 },
    {
      a: [X0 + 15, Y0 + 0.2, 0],
      b: [X0 + 11, Y0, 0],
      c: [X0 + 5.6, Y0, 0],
      n: low ? 110 : 190,
      s0: 0.2,
      s1: 0.62,
      r0: 0.75,
      r1: 2.6,
      v: 0.95,
      col: '#ffffff',
      col2: '#dbe9f3',
      k: 0.62,
      ring: 1,
      id: 1,
    },
    {
      a: [JX - 0.2, 10.7, -0.6],
      b: [1278.4, 11.0, -0.3],
      c: [1276.2, Y0 + 1.2, 0],
      n: 44,
      s0: 0.25,
      s1: 0.62,
      r0: 0.12,
      r1: 0.6,
      v: 1.5,
      col: '#ffffff',
      k: 0.6,
      id: 1,
    },
    {
      a: [X0 + 6.4, Y0 + 1, 0],
      b: [X0 + 5.4, Y0 + 4, 1],
      c: [X0 + 4, Y0 + 7, 1.5],
      n: 26,
      s0: 0.8,
      s1: 2.0,
      r0: 2,
      r1: 2.4,
      v: 0.5,
      col: '#eef4f8',
      k: 0.16,
      id: 1,
    },
  ]);
  HL.add(sv);
  // ---- outside: cladding, stacks, cooling cells, tanks, their lights
  const o = [];
  for (const [x, z] of [
    [1314, -9],
    [1314, 9],
  ]) {
    o.push(
      { g: C(2.0, 2.4, 50, 28), c: '#c9c4b8', at: [x, 25, z] },
      { g: C(2.12, 2.12, 2.4, 28), c: '#b5452f', at: [x, 48, z] },
      { g: C(2.2, 2.2, 2.4, 28), c: '#b5452f', at: [x, 41, z] },
      { g: rb(14, 15, 11, 0.3, 0.1), c: '#9fb0b4', at: [x + 1, 0, z * 1.35] },
      { g: C(2.6, 2.6, 0.2, 24), c: '#6d757b', at: [x, 34, z] },
    );
  }
  o.push({ g: rb(16, 13, 11, 0.3, 0.1), c: '#8ba0a6', at: [1330, 0, 0] });
  for (let i = 0; i < 4; i++)
    o.push({ g: rb(12, 9, 12, 0.2, 0.1), c: '#b8b3a6', at: [1276 + i * 13, 0, 40] }, { g: C(4, 4.6, 2.6, 26), c: '#a39e94', at: [1276 + i * 13, 10.2, 40] });
  for (const [x, z, r] of [
    [1262, -34, 6],
    [1278, -36, 6],
    [1296, -34, 5],
  ])
    o.push({ g: C(r, r, 9, 32), c: '#d8d3c6', at: [x, 4.5, z] }, { g: C(r * 0.3, r * 1.02, 1.1, 32), c: '#c3beb2', at: [x, 9.5, z] });
  o.push({ g: B(230, 0.2, 130), c: '#7d7a72', at: [1290, LAWN, 0] }, { g: B(4, 0.24, 120), c: '#5a5c62', at: [1200, LAWN, 0] });
  for (const z of [-17.2, 17.2]) for (let i = 0; i < 27; i++) o.push({ g: B(0.08, 17, 0.08), c: '#9aa8ad', at: [1251 + i * 2, 8.5, z + (z > 0 ? 0.1 : -0.1)] });
  OUT.add(me(o, cm));
  const ow = [];
  for (let i = 0; i < 5; i++)
    for (const s of [-1, 1])
      for (let k = 0; k < 3; k++) ow.push({ g: B(1.6, 1.2, 0.1), c: '#ffc77c', at: [1309 + i * 3, 3.2 + k * 3.6, s * 17.75 + (s > 0 ? 0.1 : -0.1)] });
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) ow.push({ g: B(6.9, 8.2, 0.02), c: '#ffbd70', at: [1254.2 + i * 7.6, 8.4, s * 17.16] });
  const owm = me(ow, mat({ pane: 1, glow: 0.7, noise: 0 }), false);
  OUT.add(owm);
  g.owm = owm;
  OUT.add(
    glows(
      [
        ...[-9, 9].flatMap((z) => [
          { p: [1314, 50.6, z], c: '#ff4030', s: 4.5, m: 4 },
          { p: [1311.6, 34, z], c: '#ffd9a0', s: 3, m: 3 },
        ]),
        ...Array.from({ length: 9 }, (_, i) => ({ p: [1206 + i * 14, 8, -24], c: '#ffc880', s: 3.6, m: 3 })),
        ...Array.from({ length: 9 }, (_, i) => ({ p: [1206 + i * 14, 8, 27], c: '#ffc880', s: 3.6, m: 3 })),
      ],
      0.95,
    ),
    pools(
      [
        ...Array.from({ length: 9 }, (_, i) => ({ p: [1206 + i * 14, LAWN + 0.13, -22], r: 11, c: '#ffbd70' })),
        { p: [1240, LAWN + 0.13, 0], r: 14, l: 1.2, c: '#ffcf94' },
        { p: [1226, LAWN + 0.13, 4], r: 10, c: '#ffcf94', b: 0.7 },
      ],
      0.4,
    ),
  );
  const pl = puffs([
    ...[-9, 9].map((z) => ({
      a: [1314, 51, z],
      b: [1318, 66, z - 8],
      c: [1352, 84, z - 26],
      n: 26,
      s0: 2.2,
      s1: 10,
      r0: 0.6,
      r1: 5,
      v: 0.085,
      col: '#d9c3bd',
      col2: '#8f8aa6',
      k: 0.34,
    })),
    ...Array.from({ length: 4 }, (_, i) => ({
      a: [1276 + i * 13, 12, 40],
      b: [1278 + i * 13, 24, 38],
      c: [1290 + i * 13, 40, 28],
      n: 14,
      s0: 3.2,
      s1: 9,
      r0: 2,
      r1: 5,
      v: 0.1,
      col: '#e2d2cc',
      col2: '#a39cb2',
      k: 0.32,
    })),
  ]);
  OUT.add(pl);
  // ---- the transformer in the yard, its front cut away
  const ck = (() => {
      const s = new T.Shape(),
        rr = (q, w, h, r) => {
          q.moveTo(-w + r, -h);
          q.lineTo(w - r, -h);
          q.quadraticCurveTo(w, -h, w, -h + r);
          q.lineTo(w, h - r);
          q.quadraticCurveTo(w, h, w - r, h);
          q.lineTo(-w + r, h);
          q.quadraticCurveTo(-w, h, -w, h - r);
          q.lineTo(-w, -h + r);
          q.quadraticCurveTo(-w, -h, -w + r, -h);
        };
      rr(s, 2.55, 2.3, 0.35);
      const h = new T.Path();
      rr(h, 1.5, 1.3, 0.12);
      s.holes.push(h);
      return s;
    })(),
    CY = 3.35,
    cl0 = [];
  for (let i = 0; i < 5; i++) {
    const G = new T.ExtrudeGeometry(ck, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1, curveSegments: 10 });
    cl0.push({ g: G, c: i % 2 ? '#59636d' : '#66717b', at: [XT, CY, -0.56 + i * 0.225] });
  }
  const core = me(cl0, mat({ noise: 0.1, scale: 3, roughness: 0.38, metalness: 0.55 }));
  YD.add(core);
  const hx = (x, r, n, h, tr, seg) => {
    const q = [];
    for (let i = 0; i <= n * seg; i++) {
      const a = (i / seg) * TAU;
      q.push(new T.Vector3(x + r * cos(a), CY + h / 2 - (h * i) / (n * seg), r * sin(a)));
    }
    return new T.TubeGeometry(new T.CatmullRomCurve3(q), n * seg, tr, 8);
  };
  const xR = XT + 2.02,
    xL = XT - 2.02,
    cop = mat({ noise: 0.06, scale: 3, roughness: 0.28, metalness: 0.6, glow: 0.12 });
  const co1 = me(
      [
        { g: hx(xR, 0.92, 4, 2.05, 0.17, 26), c: '#d57c40' },
        { g: C(0.8, 0.8, 2.5, 28), c: '#d9ceb4', at: [xR, CY, 0] },
      ],
      cop,
    ),
    co2 = me(
      [
        { g: hx(xL, 0.9, 30, 2.35, 0.034, 20), c: '#e08a48' },
        { g: C(0.855, 0.855, 2.55, 28), c: '#d9ceb4', at: [xL, CY, 0] },
      ],
      cop,
    );
  YD.add(co1, co2);
  const tk = [
    { g: rb(7.2, 0.5, 3.9, 0.1, 0.05), c: '#a39e94', at: [XT, LAWN, -0.3] },
    { g: B(6.6, 5.4, 0.14), c: '#c9d2cd', at: [XT, 3.4, -1.75] },
    { g: B(0.14, 5.4, 2.6), c: '#7f938f', at: [XT - 3.3, 3.4, -0.45] },
    { g: B(0.14, 5.4, 2.6), c: '#7f938f', at: [XT + 3.3, 3.4, -0.45] },
    { g: B(6.75, 0.2, 2.75), c: '#7f938f', at: [XT, 0.62, -0.45] },
    { g: B(6.75, 0.2, 2.75), c: '#8fa39f', at: [XT, 6.15, -0.45] },
    { g: C(0.6, 0.6, 5, 22), c: '#8fa39f', at: [XT, 7.7, -1.2], r: [0, 0, PI / 2] },
    { g: B(0.12, 1.2, 0.12), c: '#7f938f', at: [XT - 1.5, 6.8, -1.2] },
    { g: B(0.12, 1.2, 0.12), c: '#7f938f', at: [XT + 1.5, 6.8, -1.2] },
  ];
  for (let i = 0; i < 18; i++) tk.push({ g: rb(0.09, 4.2, 1.1, 0.03, 0.02), c: '#9db0ac', at: [XT - 3 + i * 0.352, 1.2, -2.5] });
  for (const s of [-1]) for (let i = 0; i < 5; i++) tk.push({ g: rb(1.0, 4.2, 0.09, 0.03, 0.02), c: '#9db0ac', at: [XT + s * 3.95, 1.2, -1.6 + i * 0.34] });
  const ins = (x, y, z, n, r, q) => {
    for (let i = 0; i < n; i++)
      tk.push({
        g: C(r * (1.1 - (i / n) * 0.35), r * (1.28 - (i / n) * 0.35), 0.13, 18),
        c: '#8a4f38',
        at: [x - sin(q) * i * 0.19, y + cos(q) * i * 0.19, z],
        r: [0, 0, q],
      });
    tk.push({ g: C(0.07, 0.07, 0.4, 10), c: '#c9a052', at: [x - sin(q) * (n * 0.19 + 0.1), y + cos(q) * (n * 0.19 + 0.1), z] });
  };
  ins(XT - 2.3, 6.3, -0.2, 13, 0.27, 0.16);
  for (const [x, h] of [[1213, 20]]) {
    for (const s of [-1, 1])
      for (const [a, b2] of [
        [0.5, 0.5],
        [0.5, -0.5],
        [-0.5, 0.5],
        [-0.5, -0.5],
      ])
        tk.push({ g: B(0.14, h, 0.14), c: '#98a2a9', at: [x + a, h / 2 + LAWN, s * 8 + b2] });
    for (let y = 1; y < h; y += 1.4)
      for (const s of [-1, 1]) tk.push({ g: B(1.25, 0.08, 0.08), c: '#98a2a9', at: [x, y, s * 8 + 0.5], r: [0, 0, 0.8 * (floor(y) % 2 ? 1 : -1)] });
    for (const v of [0.2, 1.2]) tk.push({ g: B(0.16, 0.16, 17), c: '#98a2a9', at: [x, h + LAWN - v, 0] });
    for (let z = -8; z < 8; z++) tk.push({ g: B(0.07, 1.35, 0.07), c: '#98a2a9', at: [x, h + LAWN - 0.7, z + 0.5], r: [0.8 * (z % 2 ? 1 : -1), 0, 0] });
    for (let i = 0; i < 8; i++) tk.push({ g: C(0.18, 0.15, 0.13, 10), c: '#7d4c39', at: [x, h - 1.8 - i * 0.23, 0] });
  }
  tk.push({ g: B(0.12, YW + 0.3, 0.12), c: '#98a2a9', at: [1249 - 0.5, YW / 2, 0] });
  const tm = mat({ noise: 0.12, scale: 1.5, roughness: 0.5 });
  YD.add(me(tk, tm));
  YD.add(
    crowd(
      'stand',
      [
        { p: [1221.5, LAWN + 0.1, 2.6], a: 0.5 },
        { p: [1244, LAWN + 0.1, -6], a: 2.4 },
      ],
      { vest: true, cap: true },
    ),
  );
  // the thick wire from the hall, twisted from seven strands, that can glow with heat
  const HA = [1248.4, YW, 0],
    HB = [xR + 1.0, YW, 0],
    Ln = HA[0] - HB[0],
    hs = [
      {
        g: (() => {
          const G = C(0.045, 0.045, Ln, 8);
          G.rotateZ(PI / 2);
          return G;
        })(),
        c: '#8d9298',
        at: [(HA[0] + HB[0]) / 2, YW, 0],
      },
    ];
  for (let k = 0; k < 8; k++) {
    const q = [];
    for (let i = 0; i <= 150; i++) {
      const a = (k / 8) * TAU + (i / 150) * Ln * 3.1;
      q.push(new T.Vector3(HA[0] - (Ln * i) / 150, YW + 0.082 * cos(a), 0.082 * sin(a)));
    }
    hs.push({ g: new T.TubeGeometry(new T.CatmullRomCurve3(q), 300, 0.036, 7), c: k % 2 ? '#a4a9ae' : '#949aa0' });
  }
  const heat = mat({ noise: 0.12, scale: 14, roughness: 0.42, metalness: 0.5 });
  heat.emissive = new T.Color('#000');
  const hw = me(hs, heat);
  YD.add(hw);
  const inP = [
    ...new T.CatmullRomCurve3(
      V3([
        [X0 - 13, Y0 + 4.2, 0],
        [1248.2, 7.4, 0],
        [1248.35, 5.6, 0],
        [1248.0, YW + 0.08, 0],
        [1247.2, YW, 0],
      ]),
      false,
      'centripetal',
    ).getPoints(20),
  ];
  const feed = wires([{ P: inP, r: 0.055, hr: 0.62, gap: 2.6, len: 0.34, c: '#b7683a' }], { hpx: 3 });
  YD.add(feed);
  const crowdW = wires(
    [{ P: [new T.Vector3(...HA), new T.Vector3(...HB), new T.Vector3(xR + 0.92, CY + 1.03, 0.1)], r: 0.075, hr: 0.26, gap: 0.42, len: 0.16, b: 1.0 }],
    { hpx: 3 },
  );
  crowdW.u.bare.value = 1;
  crowdW.u.shift.value = 0.13;
  YD.add(crowdW);
  const coilIn = (() => {
    const q = [];
    for (let i = 0; i <= 4 * 26; i++) {
      const a = (i / 26) * TAU;
      q.push(new T.Vector3(xR + 0.98 * cos(a), CY + 1.025 - (2.05 * i) / (4 * 26), 0.98 * sin(a)));
    }
    return wires([{ P: q, r: 0.08, hr: 0.17, gap: 0.42, len: 0.16, b: 0.95 }], { hpx: 3 });
  })();
  coilIn.u.bare.value = 1;
  coilIn.u.shift.value = 0.16;
  YD.add(coilIn);
  const oq = [];
  for (let i = 0; i <= 30 * 14; i++) {
    const a = PI + (i / 14) * TAU;
    oq.push(new T.Vector3(xL + 0.93 * cos(a), CY - 1.17 + (2.35 * i) / (30 * 14), 0.93 * sin(a)));
  }
  const coilOut = wires([{ P: oq, r: 0.034, hr: 0.11, gap: 14, len: 1.2, b: 1.35 }], { hpx: 3 });
  coilOut.u.bare.value = 1;
  coilOut.u.shift.value = 0.08;
  YD.add(coilOut);
  const T7 = [1145, height(1145, 0), 0],
    up = new T.CatmullRomCurve3(
      V3([
        [xL - 0.93, CY + 1.18, 0],
        [XT - 3.0, 5.4, 0.2],
        [XT - 2.75, 7.4, -0.1],
        [XT - 2.72, 9.0, -0.2],
        [XT - 3.6, 10.4, -0.2],
        [1213.2, 17.4, 0],
      ]),
      false,
      'centripetal',
    ).getPoints(50),
    out = wires(
      [
        { P: [...up, ...span([1213, 17.4, 0], [T7[0], T7[1] + 33, T7[2] + 5.8], 1.6, 14)], r: 0.05, hr: 0.75, gap: 5.2, len: 0.7, b: 1.5, c: '#8fa9c4' },
        ...[
          [-3, 0.33],
          [3, 0.66],
        ].flatMap(([z, p], i) => [
          { P: span([1213, 17.8, z], [T7[0], T7[1] + [26.6, 20.2][i], T7[2] - 6], 1.6, 14), r: 0.04, hr: 0.75, gap: 5.2, len: 0.7, b: 1, ph: p },
        ]),
      ],
      { hpx: 4 },
    );
  YD.add(out);
  // heat leaving the wire, and the little bits of gold that go with it
  const HZs = [],
    SP = [];
  for (let i = 0; i < 34; i++) {
    const x = mix(HB[0] + 0.4, HA[0] - 0.2, i / 33);
    HZs.push({
      a: [x, YW + 0.05, 0],
      b: [x + 0.03, YW + 0.25, 0],
      c: [x + (R() - 0.5) * 0.3, YW + 0.55 + R() * 0.25, (R() - 0.5) * 0.2],
      n: 9,
      s0: 0.13,
      s1: 0.3,
      r0: 0.03,
      r1: 0.16,
      v: 0.55,
      col: '#ff3208',
      col2: '#3a0a04',
      k: 0.022,
    });
    SP.push({
      a: [x, YW + 0.08, 0],
      b: [x + (R() - 0.5) * 0.3, YW + 0.5, 0.1],
      c: [x + (R() - 0.5) * 0.9, YW + 1.1 + R() * 0.7, (R() - 0.5) * 0.5],
      n: 3,
      s0: 0.03,
      s1: 0.014,
      r0: 0.02,
      r1: 0.12,
      v: 0.42,
      col: '#ffb02a',
      col2: '#ff3a10',
      k: 1.0,
    });
  }
  const hz = puffs(HZs, { add: true, soft: 0.5 }),
    sp = puffs(SP, { add: true, soft: 0 });
  YD.add(hz, sp);
  const flux = wires(
    [
      {
        P: (() => {
          const q = [];
          for (let i = 0; i <= 80; i++) {
            const a = (i / 80) * TAU,
              c = cos(a),
              s = sin(a),
              k = 1 / Math.pow(abs(c / 2.03) ** 6 + abs(s / 1.8) ** 6, 1 / 6);
            q.push(new T.Vector3(XT + c * k, CY + s * k, 0.55));
          }
          return q;
        })(),
        r: 0.02,
        hr: 0.42,
        gap: 3.2,
        len: 1.1,
        b: 0.8,
      },
    ],
    { hpx: 3 },
  );
  flux.u.bare.value = 1;
  flux.material.fragmentShader = flux.material.fragmentShader
    .replace('gold=vec3(1.,.42,.055)', 'gold=vec3(.12,.42,1.)')
    .replace('wh=vec3(1.,.80,.36)', 'wh=vec3(.6,.85,1.)');
  YD.add(flux);
  // heat: 0 to 1, loss: sparks, tr: transformer working, steam, fire, boil 0 to 1
  g.set = (t, q) => {
    M.set(q.m);
    arm.position.y = M.lid.position.y;
    arm.visible = M.lid.visible;
    roof.visible = q.roof !== 0;
    fire.u.t.value = bub.u.t.value = sv.u.t.value = pl.u.t.value = hz.u.t.value = sp.u.t.value = t;
    fire.u.k.value.x = q.fire ?? 1;
    fire.visible = (q.fire ?? 1) > 0.01;
    bub.u.k.value.x = q.boil ?? 1;
    sv.u.k.value.set(q.boil ?? 1, q.steam ?? 1, 1, 1);
    heat.emissive.setRGB(0.82, 0.055, 0.006).multiplyScalar((q.heat || 0) * (0.95 + 0.05 * sin(t * 7)));
    heat.color.setScalar(1 - 0.72 * (q.heat || 0));
    hz.u.k.value.x = q.heat || 0;
    hz.visible = (q.heat || 0) > 0.01;
    sp.u.k.value.x = q.loss || 0;
    sp.visible = (q.loss || 0) > 0.01;
    crowdW.u.heat.value = 0;
    const f = t * 2.1;
    crowdW.u.ph.value = f;
    coilIn.u.ph.value = f - (Ln + 0.9) / 0.42;
    feed.u.ph.value = M.wr.u.ph.value - (M.wrL || 0);
    crowdW.u.k.value = q.cr ?? 1;
    coilIn.u.k.value = q.tr || 0;
    coilOut.u.k.value = flux.u.k.value = q.tr || 0;
    out.u.ph.value = t * 1.15;
    coilOut.u.ph.value = t * 1.15;
    flux.u.ph.value = t * 1.3;
    out.u.k.value = mix(0.0, 1, q.tr ?? 1);
    cop.u.uE.value = 0.12 + 0.12 * (q.tr || 0);
  };
  g.roof = roof;
  Object.assign(g, { HL, YD, OUT, hw });
  return g;
}
