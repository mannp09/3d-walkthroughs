// Two small pictures on the street: twenty pulses in a row, one of which is lost, and the nearly empty battery shelves. In metres.
import { T, sin, cos, PI, max, abs, cl, ease, mix, join, B, C, S, many, rb, mesh } from '../shared/kit.js';
import { mat, glows, wires, span, pools } from './look.js';
import { LAWN, PZ } from './home.js';
export const ROWX = -5,
  ROWY = 12.1,
  BT = [-46, 2.2];
export function extras() {
  const g = new T.Group();
  // ---- twenty pulses on two wires, ten on each
  const RW = new T.Group();
  g.add(RW);
  const ys = [ROWY + 1.15, ROWY - 0.25],
    P = [],
    sg = (y) => span([15, y, PZ], [-25, y, PZ], 0.55, 30);
  RW.add(
    wires(
      ys.map((y) => ({ P: sg(y), r: 0.035, hr: 0.1, b: 0, c: '#4a515d' })),
      { minpx: 2 },
    ),
  );
  for (const y of ys)
    for (let i = 0; i < 10; i++) {
      const x = ROWX + (i - 4.5) * 2.25,
        k = (15 - x) / 40;
      P.push([x, y - 0.55 * 4 * k * (1 - k), PZ]);
    }
  const cap = new T.CapsuleGeometry(0.17, 0.62, 6, 16);
  cap.rotateZ(PI / 2);
  const cm = new T.MeshBasicMaterial({ color: '#ffffff' }),
    bd = new T.InstancedMesh(cap, cm, 20);
  bd.frustumCulled = false;
  RW.add(bd);
  const gw = glows(
    P.map((p) => ({ p, c: '#ffb43c', s: 2.7, m: 7 })),
    1,
  );
  gw.material.blending = T.AdditiveBlending;
  RW.add(gw);
  const ca = gw.geometry.attributes.color,
    O = new T.Object3D(),
    K = new T.Color(),
    gold = new T.Color('#ffd98a'),
    red = new T.Color('#ff4a1c');
  const LOST = 6;
  // two birds on the wire
  const bird = join([
    { g: S(0.11, 12), c: '#39414e', s: [1.5, 1, 1] },
    { g: S(0.07, 10), c: '#39414e', at: [0.14, 0.09, 0] },
    { g: new T.ConeGeometry(0.02, 0.07, 6), c: '#d9a94e', at: [0.225, 0.085, 0], r: [0, 0, -PI / 2] },
    { g: B(0.18, 0.02, 0.07), c: '#2c333e', at: [-0.22, -0.02, 0], r: [0, 0, 0.2] },
  ]);
  RW.add(
    many(bird, mat(), [
      { p: [8.6, ys[0] - 0.17, PZ], s: 1.5 },
      { p: [9.5, ys[0] - 0.14, PZ], a: PI, s: 1.4 },
      { p: [-19, ys[0] - 0.17, PZ], s: 1.5 },
    ]),
  );
  g.row = (t, o) => {
    RW.visible = o.on;
    if (!o.on) return;
    for (let i = 0; i < 20; i++) {
      const q = P[i],
        p = [ROWX + (q[0] - ROWX) * (o.sp || 1), q[1], q[2]],
        L = i === LOST,
        k = ease(o.t0 + (i % 10) * 0.045, o.t0 + (i % 10) * 0.045 + 0.4, t),
        f = L ? cl((t - o.t1) / (o.t2 - o.t1)) : 0,
        h = L ? ease(0.15, 1, f) * 1.5 : 0,
        s = max(1e-4, k * (1 - ease(0.55, 1, f) * 0.99)),
        b = k * (1 - ease(0.45, 1, f));
      O.position.set(p[0] - o.dr, p[1] + h, p[2]);
      O.scale.setScalar(s);
      O.updateMatrix();
      bd.setMatrixAt(i, O.matrix);
      K.copy(gold).lerp(red, ease(0, 0.3, f));
      bd.setColorAt(i, K);
      gw.move(i, p[0] - o.dr, p[1] + h, p[2] + 0.05);
      K.set('#ffb43c')
        .lerp(red, ease(0, 0.3, f))
        .multiplyScalar(b * 0.9);
      ca.setXYZ(i, K.r, K.g, K.b);
    }
    bd.instanceMatrix.needsUpdate = true;
    bd.instanceColor.needsUpdate = true;
    ca.needsUpdate = true;
  };
  // ---- the battery: an open steel house with shelves of cells. Only a few hold any gold
  const BA = new T.Group();
  BA.position.set(BT[0], LAWN, BT[1]);
  g.add(BA);
  const nx = 9,
    ny = 4,
    cw = 1.36,
    ch = 1.28,
    f = [
      { g: rb(nx * cw + 2.4, 0.35, 4.4, 0.1, 0.05), c: '#a39e94', at: [0, 0, 0] },
      { g: B(nx * cw + 1.0, 0.18, 3.2), c: '#dfe4e3', at: [0, 0.45 + ny * ch + 0.2, 0] },
      { g: B(nx * cw + 0.7, ny * ch + 0.2, 0.1), c: '#54636c', at: [0, 0.4 + (ny * ch) / 2, -1.25] },
    ];
  for (const s of [-1, 1]) f.push({ g: B(0.16, ny * ch + 0.3, 2.8), c: '#dfe4e3', at: [s * ((nx * cw) / 2 + 0.25), 0.4 + (ny * ch) / 2, 0] });
  for (let j = 0; j <= ny; j++) f.push({ g: B(nx * cw + 0.4, 0.07, 2.3), c: '#b9c4c6', at: [0, 0.38 + j * ch, 0] });
  for (let i = 0; i <= nx; i++) f.push({ g: B(0.06, ny * ch, 0.08), c: '#b9c4c6', at: [(i - nx / 2) * cw, 0.4 + (ny * ch) / 2, 1.1] });
  const cells = [],
    gl = [],
    lit = new Map([
      [0, 0.85],
      [1, 0.6],
      [2, 0.35],
      [3, 0.12],
    ]);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const x = (i - (nx - 1) / 2) * cw,
        y = 0.42 + j * ch;
      f.push(
        { g: rb(1.02, 0.12, 1.3, 0.05, 0.02), c: '#6d7a82', at: [x, y, 0.2] },
        { g: rb(1.02, 0.12, 1.3, 0.05, 0.02), c: '#6d7a82', at: [x, y + 0.94, 0.2] },
        { g: C(0.06, 0.06, 0.1, 10), c: '#c9a052', at: [x - 0.25, y + 1.1, 0.5] },
        { g: C(0.06, 0.06, 0.1, 10), c: '#c9a052', at: [x + 0.25, y + 1.1, 0.5] },
      );
      cells.push({ p: [x, y + 0.53, 0.2] });
      const n = j === 0 ? lit.get(nx - 1 - i) : 0;
      if (n) gl.push({ g: rb(0.9, 0.8 * n, 1.16, 0.05, 0.02), c: '#ffb52e', at: [x, y + 0.13, 0.2] });
    }
  const fm = new T.Mesh(join(f), mat({ noise: 0.08, scale: 1.6, roughness: 0.5 }));
  fm.castShadow = fm.receiveShadow = true;
  const gm = new T.Mesh(join(gl), mat({ noise: 0.05, glow: 1.5 }));
  const glass = many(
    rb(0.98, 0.84, 1.24, 0.05, 0.02),
    new T.MeshStandardMaterial({ color: '#8fb6c9', roughness: 0.06, transparent: true, opacity: 0.22, depthWrite: false }),
    cells.map((c) => ({ p: [c.p[0], c.p[1] - 0.42, c.p[2]] })),
    { cast: false, recv: false },
  );
  glass.renderOrder = 3;
  BA.add(fm, gm, glass);
  const bx = ((nx - 1) / 2) * cw;
  g.CELL = [BT[0] + bx, LAWN + 1.0, BT[1] + 0.9];
  BA.add(
    glows(
      [
        { p: [bx, 1.0, 0.95], c: '#ffb52e', s: 3.0, m: 4 },
        { p: [bx - cw, 0.9, 0.95], c: '#ffb52e', s: 2.2, m: 4 },
        { p: [bx - cw * 2, 0.8, 0.95], c: '#ffb52e', s: 1.4, m: 4 },
      ],
      0.7,
    ),
    pools(
      [
        { p: [bx - 0.8, 0.37, 2.6], r: 4, c: '#ffb52e' },
        { p: [0, 0.37, 2.4], r: 7, c: '#dfe8ff', b: 0.6 },
      ],
      0.5,
    ),
  );
  const cv = new T.CatmullRomCurve3(
    [
      [-25, 7.7, PZ - 0.2],
      [-31, 6.9, 9],
      [-37.5, 6.5, 4.6],
      [BT[0] + bx + 0.9, 5.9, BT[1] + 1.6],
      [BT[0] + bx + 0.72, 3.5, BT[1] + 1.5],
      [BT[0] + bx + 0.4, 1.7, BT[1] + 1.0],
    ].map((p) => new T.Vector3(...p)),
    false,
    'centripetal',
  );
  const tp = wires([{ P: cv.getPoints(50), r: 0.02, hr: 0.34, gap: 7, len: 0.45, b: 1.1 }], { hpx: 4 });
  g.add(tp);
  g.set = (t, on) => {
    BA.visible = tp.visible = on;
    tp.u.ph.value = t * 0.75;
  };
  return g;
}
