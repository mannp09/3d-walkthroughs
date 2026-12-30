// The film: what happens when, how the world is folded at each second, the light, and where the camera is.
import { T, sin, cos, PI, min, max, abs, cl, mix, ease, many, B, S as ball } from '../shared/kit.js';
import { join, mesh } from './fast.js';
import { stage, run, s, into, w, ws, we, END, VOICE } from '../shared/player.js';
import { palace } from './palace.js';
import { site, land, night } from './site.js';
import { worlds } from './worlds.js';
import { cube, doors } from './rooms.js';
import { stairs, durbar } from './hall.js';
import { surprises, greys, home, court, lattu, dust } from './house.js';
import { bent, bendy, flat, hinge, U } from './bend.js';
import { DOOR, baluster } from './shapes.js';
const st = await stage({ fog: ['#ecd9ba', 380, 2600] }),
  { S, sun, hemi, SK, ren, low } = st;
st.reach = [9, 230];
// the sky is painted last, only where nothing stands in front of it
SK.renderOrder = 9;
if (!low) {
  st.SM = 3072;
  sun.shadow.mapSize.set(3072, 3072);
}
// the moments everything hangs on, all taken from the spoken words
const bendT = w(0, 'bend'),
  kingT = w(1, 'king'),
  tookT = w(1, 'took'),
  yearT = w(1, 'years'),
  lotT = w(2, 'whole'),
  plT = w(2, 'places'),
  oneT = w(2, 'one', 2),
  archT = w(3, 'arches'),
  F1 = w(3, 'Fold'),
  F2 = w(3, 'Fold', 2),
  keep = ws(4),
  stackT = w(4, 'stacked'),
  turnT = w(4, 'turned'),
  tuckT = w(4, 'tucked'),
  goldT = ws(5),
  marbT = w(5, 'marble'),
  glassT = w(5, 'glass'),
  walkT = ws(6),
  mosT = w(6, 'mosaic'),
  kwT = w(6, 'Keep'),
  wallT = w(6, 'wall'),
  onT = w(6, 'now', 2),
  musT = w(7, 'music'),
  highT = w(7, 'high'),
  scrT = w(7, 'screens'),
  liftT = w(8, 'Elevators'),
  powT = w(8, 'Electric'),
  telT = w(8, 'telephones'),
  fourT = w(9, 'four'),
  buckT = w(9, 'Palace'),
  towT = w(10, 'tower'),
  clkT = w(10, 'clock'),
  redT = w(10, 'red'),
  famT = ws(11),
  doorT = ws(12),
  whichT = w(12, 'which', 2),
  unT = w(13, 'unfold'),
  palT = w(13, 'palace'),
  evT = w(13, 'every');
// two small lamps, there from the start and dimmed to nothing: the red one lights the tower's stone, the warm one spills out of the family's window
const LAMP = new T.PointLight('#ff1c08', 0, 60, 1.6),
  WARM = new T.PointLight('#ffb066', 0, 16, 1.7);
WARM.position.set(0, 2.4, 1.5);
S.add(LAMP, WARM);
// each place is handed to the graphics card as soon as it is built, so its shaders are made while the next place is being built
const add = (g) => {
    ren.compile(g, st.cam, S);
    S.add(g);
    return g;
  },
  P = add(palace(low)),
  G = add(site(low)),
  LA = add(land()),
  NI = add(night()),
  W = add(worlds(low)),
  CU = add(cube(low)),
  SH1 = add(stairs(low)),
  DU = add(durbar(low)),
  HO = add(surprises(low)),
  GR = add(greys()),
  FA = add(home()),
  CO = add(court()),
  DO = add(doors(low)),
  TOP = add(lattu());
LAMP.position.copy(P.lamp).add(new T.Vector3(0, 1, 0));
CO.position.set(-3.4, 0, 31);
CO.scale.setScalar(1.3);
const DU1 = dust(
  [
    [lotT + 0.02, 0.55],
    [archT + 0.04, 1],
    [F1 + 0.12, 1],
    [F2 + 0.12, 1],
    [buckT + 0.3, 0.8],
  ],
  low,
);
S.add(DU1);
// the terrace wall the top spins on, the plain clock face that never came, the red glow
const TW = new T.Group();
{
  const m = mesh([
      { g: B(90, 0.22, 0.95), c: '#f6eee0', at: [0, 1.06, 190.2] },
      { g: B(90, 0.3, 0.8), c: '#eadfca', at: [0, 0.15, 190.2] },
    ]),
    L = [];
  for (let i = -90; i <= 90; i++) if (i % 12) L.push({ p: [i * 0.36, 0.28, 190.2], s: 0.92, w: 1.5, c: '#f6eee0' });
  const p = [];
  for (let i = -7; i <= 7; i++) p.push({ p: [i * 12 * 0.36, 0.55, 190.2] });
  TW.add(
    m,
    many(baluster(), bendy(m.material.clone()), L),
    many(
      join([{ g: B(0.62, 1, 0.85) }]),
      bendy(m.material.clone()),
      p.map((l) => ({ ...l, c: '#f6eee0' })),
    ),
  );
  bent(TW);
  TW.position.y = 0.27;
  S.add(TW);
}
TOP.position.set(0.86, 1.44, 190.2);
TOP.scale.setScalar(0.92);
const CK = new T.Group();
{
  const L = [
    { g: new T.CylinderGeometry(2.7, 2.7, 0.16, 48), r: [PI / 2, 0, 0], c: '#f7eeda' },
    { g: new T.TorusGeometry(2.7, 0.17, 10, 56), c: '#c99a3e' },
    { g: new T.TorusGeometry(2.05, 0.03, 6, 48), c: '#8a6a30', at: [0, 0, 0.09] },
  ];
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    L.push({ g: B(i % 3 ? 0.09 : 0.16, i % 3 ? 0.34 : 0.5, 0.06), c: '#3a2a1c', at: [2.35 * sin(a), 2.35 * cos(a), 0.11], r: [0, 0, -a] });
  }
  {
    const m = mesh(L);
    bendy(m.material, { key: 'dial', glow: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.8,.5)*.55;' });
    CK.add(m);
  }
  CK.h = [
    mesh([{ g: B(0.13, 1.9, 0.06), c: '#3a2a1c', at: [0, 0.8, 0.16] }]),
    mesh([
      { g: B(0.17, 1.3, 0.06), c: '#3a2a1c', at: [0, 0.5, 0.2] },
      { g: ball(0.15, 10), c: '#c99a3e', at: [0, 0, 0.2] },
    ]),
  ];
  CK.add(...CK.h);
  CK.position.set(P.tower[0], 46.2, P.tower[1] + 4.95);
  bent(CK);
  S.add(CK);
}
const GLOW = (() => {
  const m = new T.Sprite(
    new T.SpriteMaterial({
      map: (() => {
        const c = document.createElement('canvas');
        c.width = c.height = 128;
        const x = c.getContext('2d'),
          g = x.createRadialGradient(64, 64, 2, 64, 64, 64);
        g.addColorStop(0, 'rgba(255,90,60,1)');
        g.addColorStop(0.18, 'rgba(255,30,14,.7)');
        g.addColorStop(0.5, 'rgba(240,20,8,.2)');
        g.addColorStop(1, 'rgba(230,10,4,0)');
        x.fillStyle = g;
        x.fillRect(0, 0, 128, 128);
        return new T.CanvasTexture(c);
      })(),
      depthWrite: false,
      transparent: true,
      fog: false,
      toneMapped: false,
    }),
  );
  m.position.copy(P.lamp);
  S.add(m);
  return m;
})();
// light for each kind of hour. a slow blend between two of them is enough for a whole evening
const K = (c) => new T.Color(c),
  HOUR = {
    gold: { s: '#ffd9a2', i: 3.5, h: '#cfe0f6', g: '#b9a27c', hi: 0.78, e: 0.5, d: 0.08, n: 0, x: 1.02, v: [0.5, 0.36, 0.78], f: '#ecd9ba' },
    eve: { s: '#ff9d5c', i: 1.7, h: '#8d93cc', g: '#6d5348', hi: 0.8, e: 0.42, d: 0.92, n: 0, x: 1.04, v: [-0.62, 0.24, 0.74], f: '#c99384' },
    night: { s: '#9fb4ff', i: 0.55, h: '#6573b8', g: '#5a3c34', hi: 0.55, e: 0.24, d: 1, n: 1, x: 1.08, v: [0.5, 0.6, 0.62], f: '#2a2440' },
    lift: { s: '#ffd2a0', i: 1.05, h: '#a9a6d8', g: '#8a624c', hi: 0.72, e: 0.36, d: 1, n: 1, x: 1.06, v: [-0.3, 0.45, 0.84], f: '#2a2440' },
    rooms: { s: '#ffc890', i: 0.75, h: '#7d86c4', g: '#6a4a3c', hi: 0.5, e: 0.24, d: 1, n: 1, x: 1.04, v: [0.5, 0.5, 0.7], f: '#2a2440' },
    hall: { s: '#ffd9a2', i: 0.5, h: '#ffe6c4', g: '#b98a5a', hi: 0.62, e: 0.26, d: 0.3, n: 0, x: 1.02, v: [0.4, 0.8, 0.4], f: '#e8cfa4' },
    stone: { s: '#ffe0b0', i: 3.1, h: '#cfe0f6', g: '#c9ab7c', hi: 0.72, e: 0.42, d: 0.06, n: 0, x: 1, v: [-0.55, 0.62, 0.62], f: '#ecdcbd' },
  };
for (const k in HOUR) {
  const h = HOUR[k];
  for (const c of ['s', 'h', 'g', 'f']) h[c] = K(h[c]);
  h.v = new T.Vector3(...h.v).normalize();
}
const light = (a, b = a, k = 0) => {
  const A = HOUR[a],
    C = HOUR[b],
    m = (q) => mix(A[q], C[q], k);
  sun.color.lerpColors(A.s, C.s, k);
  sun.intensity = m('i');
  hemi.color.lerpColors(A.h, C.h, k);
  hemi.groundColor.lerpColors(A.g, C.g, k);
  hemi.intensity = m('hi');
  S.environmentIntensity = m('e');
  SK.material.uniforms.dusk.value = m('d');
  NI.set(m('n'));
  ren.toneMappingExposure = m('x');
  st.SUN.lerpVectors(A.v, C.v, k).normalize();
  S.fog.color.lerpColors(A.f, C.f, k);
};
// heavy things start slowly, travel, and settle: a long ease with the last few degrees taken gently
const heavy = (a, b, t) => {
    const x = cl((t - a) / (b - a));
    return x < 1 ? 1 - (1 - x ** 2.6) ** 2.1 : 1;
  },
  settle = (t0, t) => (t < t0 ? 0 : 0.012 * sin((t - t0) * 15) * Math.exp(-(t - t0) * 4.5));
const M1 = new T.Matrix4(),
  M2 = new T.Matrix4(),
  spinZ = (a, cx, cy) =>
    U.uG.value
      .makeTranslation(cx, cy, 0)
      .multiply(M1.makeRotationZ(a))
      .multiply(M2.makeTranslation(-cx, -cy, 0));
// the folded ring: r and l lift the side panels, c closes the two flaps overhead, all in quarter turns
const ring = (r, l, c, turn) => {
  hinge(1, 0, 100, 2, (r * PI) / 2);
  hinge(-1, 0, 100, 2, (l * PI) / 2);
  hinge(1, 1, 104, 190, 0);
  hinge(-1, 1, 104, 190, 0);
  hinge(1, 2, 302, 2, (c * PI) / 2);
  hinge(-1, 2, 302, 2, (c * PI) / 2);
  if (turn) spinZ((-turn * PI) / 2, 0, 101.27);
};
const all = [P, G, LA, W, CU, SH1, DU, HO, GR, FA, CO, DO, TOP, TW, CK, GLOW, DU1],
  only = (...L) => all.forEach((o) => (o.visible = L.includes(o)));
const SC = {
  // lines 0 to 3: one unbroken take. The world rolls up, rolls back into a drawing, is built, folds into a ring, and the ring turns over
  fold(t) {
    const thin = st.cam.aspect < 1.15,
      up = (1 - (1 - cl((t - bendT + (thin ? 0.5 : 0.38)) / 1.7) ** 1.45) ** 2.2) * (1 - ease(kingT - 0.35, kingT + 1.5, t)),
      sink = ease(kingT - 0.3, kingT + 0.95, t),
      grow = ease(tookT - 0.6, yearT + 0.75, t),
      pl = ease(kingT - 0.75, kingT + 0.75, t) * (1 - ease(yearT + 0.15, yearT + 1.5, t));
    if (thin) {
      hinge(1, 0, 34, 110, up * 2.5);
      hinge(-1, 0, 34, 110, up * 2.1);
    } else {
      hinge(1, 0, 46, 170, up * 2.75);
      hinge(-1, 0, 46, 160, up * 2.1);
    }
    W.A.children[0].castShadow = W.F.children[2].castShadow = true;
    U.uRise.value =
      t < kingT - 0.3 || t > yearT + 0.8 ? 999 : t < tookT - 0.6 ? mix(63, -0.4, sink) : mix(-0.4, 30, cl(grow / 0.62)) + 34 * cl((grow - 0.62) / 0.38);
    U.uPlan.value = pl;
    const a = ease(yearT + 0.65, yearT + 1.9, t),
      r = heavy(yearT + 1.05, lotT, t) + settle(lotT, t),
      l = heavy(yearT + 1.35, lotT + 0.26, t) + settle(lotT + 0.26, t),
      c = heavy(plT - 0.35, oneT + 0.02, t),
      f =
        heavy(oneT + 0.16, archT + 0.04, t) +
        heavy(F1 - 1.1, F1 + 0.1, t) +
        heavy(F2 - 1.1, F2 + 0.1, t) +
        settle(archT + 0.04, t) +
        settle(F1 + 0.1, t) +
        settle(F2 + 0.1, t);
    if (t > yearT + 0.6) ring(r, l, c, f);
    const on = a > 0;
    only(P, G, on ? W : LA, CO, DU1);
    LA.visible = t < plT;
    W.pop(a, ease(plT - 1.1, plT + 0.1, t), a);
    U.uWorld.value = a;
    G.garden.visible = a < 0.995;
    G.garden.scale.y = max(0.004, 1 - a);
    LA.position.y = -1.2 - 70 * ease(yearT + 1, lotT, t);
    const fr = pl > 0 ? max(0.004, 1 - ease(0.35, 0.85, pl)) : 1;
    G.front.scale.y = fr;
    G.front.visible = fr > 0.01;
    CO.visible = t > kingT - 1.2 && t < yearT + 1.4;
    CO.scale.y = max(0.01, ease(kingT - 0.9, kingT - 0.3, t) * (1 - ease(yearT + 0.5, yearT + 1.3, t)));
    G.birds(t, t < yearT + 1 ? 1 : 0);
    DU1.set(t, innerHeight * st.ren.getPixelRatio());
    if (t > keep - 0.13) P.visible = G.front.visible = false;
    // twelve years go by as the sun swinging over three times
    light('gold');
    const y = ease(tookT - 1.1, yearT + 0.6, t),
      q = sin(y * PI * 6) * 0.9 * sin(PI * y);
    st.SUN.set(0.5 + q * 1.1, 0.36 + 0.22 * sin(PI * y), 0.78).normalize();
    sun.intensity = 3.5 - 0.9 * sin(PI * y) * (0.5 + 0.5 * cos(y * PI * 12));
    U.uLit.value = 0;
  },
  rooms(t) {
    only(CU);
    light('rooms');
    U.uLit.value = 1;
    const s0 = 1 - ease(keep + 0.35, keep + 1.35, t) + ease(stackT - 0.75, stackT + 0.4, t),
      k = [turnT - 0.4, turnT + 0.12, turnT + 0.5, turnT + 0.85, turnT + 1.2, turnT + 1.55, turnT + 1.9, turnT + 2.4];
    let m = 0;
    for (let i = 0; i < k.length - 1; i++) m += cl((t - k[i]) / (k[i + 1] - k[i]));
    CU.set(cl(s0), min(m, 7.999));
    CU.far(t > keep + 0.93);
  },
  stone(t) {
    const inD = t > walkT + 0.75;
    SH1.visible = !inD;
    light('stone', 'hall', ease(walkT - 0.1, walkT + 1.1, t));
    U.uLit.value = ease(walkT - 0.2, walkT + 0.8, t);
    const a = cl((t - goldT + 0.55) / (marbT - goldT - 0.35)),
      b = cl((t - marbT + 0.75) / 2.0),
      c = cl((t - glassT + 0.55) / 1.75),
      d = cl((t - walkT + 0.35) / 0.75);
    only(inD ? DU : SH1);
    DU.visible = d > 0;
    if (!inD) {
      hinge(1, 0, 17, 46, 1.25 * (1 - 0.35 * d));
      hinge(-1, 0, 17, 46, 1.2 * (1 - 0.35 * d));
      SH1.walk(t - goldT);
      SH1.set(a, b, c, d);
      U.uGlass.value = ease(glassT + 0.75, glassT + 1.35, t);
    }
    durb(t);
  },
  lift(t) {
    only(HO);
    light('lift');
    U.uLit.value = 1;
    const p = ease(liftT - 1, liftT + 0.02, t) + ease(liftT - 0.06, powT + 0.02, t) + ease(powT + 0.1, telT + 0.6, t);
    HO.set(p, cl((t - powT + 0.08) / 0.95) * 9.2, t - telT + 0.12);
    WARM.position.copy(HO.car.position);
    WARM.position.z += 2.2;
    WARM.distance = 14;
    WARM.intensity = 20;
  },
  boxes(t) {
    const N = ease(buckT + 0.1, towT + 0.75, t),
      bowl = ease(buckT + 0.55, towT + 1.7, t);
    only(P, G, LA, GR, CK, GLOW, DU1);
    light('gold', 'night', N);
    if (N > 0 && N < 1) HOUR.gold && (st.SUN.y = max(0.2, st.SUN.y));
    U.uLit.value = ease(0.35, 0.95, N);
    const T0 = [fourT + 0.05, fourT + 0.3, fourT + 0.55, fourT + 0.8],
      lid = ease(ws(9) - 0.05, fourT - 0.1, t) * (1 - heavy(fourT + 0.95, buckT + 0.28, t));
    P.position.y = lid * 38;
    GR.set(t, T0);
    GR.visible = t < buckT + 0.34;
    G.garden.visible = true;
    G.garden.scale.y = 1;
    U.uWorld.value = 0;
    LA.position.y = -1.2;
    LA.visible = bowl < 0.6;
    G.birds(t, N < 0.5 ? 1 : 0);
    U.uAx.value.set(P.tower[0], P.tower[1], 1, 0);
    if (bowl > 0) {
      U.uRad.value = 1;
      hinge(1, 0, 46, 190, bowl * 1.45);
    }
    DU1.set(t, innerHeight * st.ren.getPixelRatio());
    const ck = ease(towT + 0.35, towT + 1.05, t) * (1 - ease(clkT + 0.5, clkT + 1.0, t));
    CK.visible = ck > 0.01;
    CK.scale.setScalar(max(0.01, ck));
    CK.h[0].rotation.z = -t * 1.2;
    CK.h[1].rotation.z = -t * 0.1 - 1;
    red(ease(redT - 0.06, redT + 0.22, t), t);
  },
  family(t) {
    only(FA);
    light('night');
    WARM.intensity = 15 * (1 - 0.9 * ease(we(11) - 0.4, doorT + 0.5, t));
    U.uLit.value = 1;
  },
  doors(t) {
    only(DO);
    light('rooms');
    sun.intensity = 0.25;
    U.uLit.value = 1;
    const r =
      (PI / 2) *
      (ease(doorT + 0.45, doorT + 1.35, t) + ease(doorT + 1.5, doorT + 2.4, t) + ease(doorT + 2.55, doorT + 3.45, t) + ease(doorT + 3.6, doorT + 4.5, t));
    st.cam.up.set(sin(r), cos(r), 0);
  },
  // the way back: the flaps open, the walls lie down, the gardens unroll, and the top is still spinning
  home(t) {
    W.A.children[0].castShadow = W.F.children[2].castShadow = false;
    const c = 1 - ease(unT - 0.3, unT + 0.75, t),
      r = 1 - ease(unT + 0.25, palT + 0.2, t),
      l = 1 - ease(unT + 0.45, palT + 0.35, t),
      k = 1 - ease(unT + 0.5, palT + 0.3, t),
      q = ease(unT + 0.3, palT, t) * (1 - ease(palT - 0.1, evT + 1.1, t));
    only(P, G, W, LA, TOP, TW, GLOW);
    ring(r, l, c, 0);
    hinge(1, 1, 104, 190, q * 1.25);
    hinge(-1, 1, 104, 190, q * 1.0);
    const b = ease(0.45, 1, k),
      g = 1 - ease(0, 0.45, k);
    W.pop(b, b, b);
    U.uWorld.value = k;
    G.garden.visible = g > 0.004;
    G.garden.scale.y = max(0.004, g);
    LA.visible = c < 0.5;
    LA.position.y = -1.2 - (70 * (r + l)) / 2;
    light('eve');
    U.uLit.value = 1;
    G.birds(t, 1);
    TW.visible = TOP.visible = t > palT + 0.2;
    red(1, t);
    const e = ease(END - 3.2, END - 0.1, t);
    TOP.set(t - 70, 0.03 + 0.2 * e);
  },
};
const red = (k, t) => {
  const p = k * (0.86 + 0.14 * sin(t * 2.6));
  P.red.material.color.setRGB(mix(0.16, 1.5, p), mix(0.05, 0.13, p), mix(0.04, 0.07, p));
  GLOW.material.opacity = p;
  GLOW.visible = k > 0.01;
  GLOW.scale.setScalar(9 + 17 * p);
  LAMP.intensity = 420 * p;
};
// the hall: it runs flat, then the room rolls a quarter turn under the walkers, so they stroll off the floor and along the wall, over the windows, with the chandeliers sticking out sideways.
// It rolls back, the floor ahead lifts for the music, and at the end the whole room turns over
const durb = (t) => {
  if (!DU.visible) return;
  const A = ease(wallT + 0.5, ws(7) + 0.75, t),
    R = (PI / 2) * ease(kwT - 0.05, onT + 0.1, t) * (1 - ease(wallT + 0.45, ws(7) + 0.6, t));
  if (t > walkT + 0.75) {
    U.uAx.value.set(0, 0, 0, -1);
    hinge(1, 0, mix(34, 9, A), 18, (A * PI) / 2);
    spinZ(PI * ease(scrT + 0.12, ws(8) + 0.35, t) - R, 0, 5.5);
  }
  DU.go(12.4 + (t - walkT) * 0.55, R);
  DU.music.visible = DU.women.visible = t > wallT + 0.5;
};
const dW = [0, 2.4, -3];
const SH = [
  Object.assign(
    s(
      0,
      [0, 9.5, [0, 6.5, 176], [0, 23, 0], 40, 1.72],
      [bendT - 0.7, 10.5, [0, 7, 163], [0, 25, 0], 41, 1.72],
      [bendT + 0.95, 8.5, [0, 9, 150], [0, 42, 0], 56, 1.4],
      [kingT + 0.45, 0, [-1.4, 5.8, 50], [-2.6, -1.8, 10], 54, 1.15],
      [kingT + 1.3, 0, [-1.6, 6.6, 43.4], [-2.6, -3.3, 20], 58, 1.05],
      [kingT + 1.88, 0, [-1.9, 6.5, 42.7], [-2.6, -3.4, 20], 58, 1.05],
      [tookT - 0.4, 0, [3, 46, 72], [0, 0, -14], 50, 1.55],
      [tookT + 0.5, 0, [9, 54, 112], [0, 6, -14], 47, 1.6],
      [yearT + 0.75, 0, [8, 34, 150], [0, 18, -6], 46, 1.6],
      [lotT - 0.2, 0, [0, 15, 142], [0, 48, 0], 60, 1.35],
      [oneT + 0.05, 3, [0, 17, 122], [0, 66, 0], 64, 1.3],
      [archT + 0.1, 0, [0, 13, 106], [0, 25, 0], 58, 1.2],
      [F1 - 1.05, 0, [0, 10, 78], [0, 20, 0], 56, 1.15],
      [F1 + 0.1, 0, [0, 14, 108], [0, 30, 0], 58, 1.2],
      [F2 - 1.1, 0, [0, 12, 64], [0, 23, -20], 54, 1.2],
      [F2 + 0.1, 0, [0, 14, 106], [0, 28, 0], 58, 1.2],
      [keep - 0.15, 0, [0, 11, 64], [0, 15, -40], 54, 1.2],
      [keep + 1, 0, [12, 13, 20], [0, 11, -90], 54, 1],
    ),
    { id: 'fold' },
  ),
  into(
    Object.assign(
      s(
        keep - 0.12,
        [keep - 0.12, 0, [-2.2, 2.4, 17.4], [-2.2, 1.9, 0], 46, 1.1],
        [keep + 1.3, 0, [8, 6, 38], [0, 0, 0], 50, 1.2],
        [turnT - 0.1, 0, [15, 9, 42], [0, 0, 0], 48, 1.3],
        [tuckT + 0.1, 0, [17, 10, 52], [0, 0, 0], 48, 1.3],
        [tuckT + 0.85, 0, [30, 20, 118], [0, 0, 0], 46, 1.4],
        [goldT + 0.6, 0, [64, 46, 330], [-18, 16, -40], 44, 1.5],
      ),
      { id: 'rooms' },
    ),
    { shape: DOOR, from: [0, 9, -80], d: 1.05, max: 3.2 },
  ),
  into(
    Object.assign(
      s(
        goldT - 0.2,
        [goldT - 0.2, 0, [-12, 2.2, 27], [-24, 5.4, 0], 58, 1.1],
        [goldT + 2.1, 0, [-2, 2, 28], [-1, 4.6, 0], 54, 1.25],
        [marbT + 0.9, 0, [3.4, 1.6, 26], [1.4, 4, 0], 54, 1.25],
        [glassT + 0.65, 0, [0.6, 2.6, 22.5], [0, 6.4, 0], 52, 1.3],
        [walkT, 0, [0, 1.4, 15], [0, 3.4, 0], 50, 1.15],
        [walkT + 0.62, 0, [0, 2.4, 4], [0, 2.6, -12], 58, 1],
        [walkT + 1.2, 0, [0, 2.5, -3], [0, 2.6, -20], 62, 1],
        [mosT - 0.9, 0, [0, 3, -5], [0, 1.6, -24], 62, 1],
        [mosT + 0.15, 0, [0.2, 5.4, -7.4], [0, 0, -17], 60, 1],
        [kwT + 0.35, 0, [-0.4, 2.3, -7.2], [-0.3, 2.2, -24], 62, 1],
        [onT, 0, [-2.4, -1.15, -8.9], [-1.7, -3, -24], 70, 1],
        [wallT + 0.4, 0, [-2.3, -1.1, -9.9], [-1.6, -3, -25], 70, 1],
        [ws(7) + 0.6, 0, [2.6, 9.6, -14], [-1, 8, -19], 62, 1],
        [musT + 0.35, 0, [4.6, 13.2, -17.2], [0.3, 0.9, -5.2], 46, 1],
        [highT - 0.3, 0, [4.2, 10.4, -13], [2.4, 3.8, -4.4], 50, 1],
        [highT + 0.95, 0, [2.6, 8.5, -9.6], [7.2, 7.9, -5.6], 48, 1],
        [scrT, 0, [3.5, 8.0, -7.6], [7.4, 7.8, -5.2], 44, 1],
        [ws(8) + 0.05, 0, [0, 5.7, -12.5], [0, 5.6, -2], 64, 1],
        [ws(8) + 1, 0, [0, 5.7, -11], [0, 5.8, 0], 64, 1],
      ),
      { id: 'stone' },
    ),
    { shape: DOOR, from: [0, 0, 0], d: 0.9 },
  ),
  into(
    Object.assign(
      s(
        ws(8) - 0.05,
        [ws(8) - 0.05, 0, [0, 7.6, 38], [0, 7.6, 0], 46, 1.5],
        [liftT - 0.95, 0, [-9.6, 2.6, 9.2], [-11, 1.6, -1.6], 42, 1.12],
        [liftT - 0.02, 0, [-9.4, 14, 8], [-11, 14.7, -1.6], 42, 1.12],
        [liftT + 0.42, 0, [-1.2, 14.2, 7.8], [-0.6, 14.9, -1.6], 42, 1.12],
        [powT - 0.06, 0, [8.8, 14.2, 8], [10.8, 15, -1.6], 42, 1.12],
        [powT + 0.42, 0, [2.4, 7.9, 24], [0.6, 7.2, 0], 46, 1.4],
        [powT + 0.8, 0, [1.4, 6.6, 20], [1.2, 6, 0], 44, 1.35],
        [telT - 0.12, 0, [3.6, 1.95, 1.2], [3.1, 2.0, -3.2], 40, 1.05],
        [telT + 0.75, 0, [2.8, 1.8, 0.35], [3.1, 2.0, -3.2], 40, 1.05],
        [ws(9) - 0.25, 0, [0, 7.6, 29], [0, 7.5, 0], 44, 1.5],
        [ws(9) + 0.8, 0, [0, 7.6, 44], [0, 7.5, 0], 44, 1.5],
      ),
      { id: 'lift' },
    ),
    { shape: DOOR, from: [0, 8.8, -1], d: 0.95 },
  ),
  into(
    Object.assign(
      s(
        ws(9) - 0.25,
        [ws(9) - 0.25, 0, [14, 50, 214], [0, 33, -10], 44, 1.6],
        [fourT + 0.7, 0, [6, 54, 204], [0, 33, -14], 44, 1.65],
        [buckT + 0.35, 0, [-20, 46, 132], [-12, 24, -12], 46, 1.6],
        [towT + 0.45, 0, [-50, 26, 46], [-29, 34, -10], 50, 1.1],
        [clkT + 0.05, 0, [-37, 42, 20], [-28.2, 46.4, -8], 46, 1.1],
        [redT + 0.1, 0, [-16, 51, 17], [-28.2, 53, -10.7], 50, 1.1],
        [w(10, 'king'), 0, [-4, 60, 20], [-27, 50, -14], 56, 1.1],
        [famT - 0.35, 0, [1, 36, 50], [-4, 27, 0], 50, 1.1],
        [famT + 0.7, 0, [0, 23.6, 28], [0, 22.6, 3.7], 44, 1],
      ),
      { id: 'boxes' },
    ),
    { shape: DOOR, from: [0, 7.4, 0], d: 0.95 },
  ),
  into(
    Object.assign(
      s(
        famT - 0.22,
        [famT - 0.22, 0, [0.7, 3.2, 14.5], [0, 1.9, 0], 42, 1.1],
        [we(11) - 0.25, 0, [-0.3, 2.2, 7.4], [0, 1.7, -2], 42, 1.05],
        [doorT + 0.1, 0, [0, 1.95, 2.6], [0, 1.7, -6], 52, 1],
        [doorT + 0.9, 0, [0, 2.2, -0.9], [0, 1.6, -6.3], 60, 1],
      ),
      { id: 'family' },
    ),
    { shape: DOOR, from: [0, 22.6, 3.7], d: 0.9 },
  ),
  into(
    Object.assign(
      s(
        doorT - 0.05,
        [doorT - 0.05, 0, [0, 0.1, 5], [0, 0.1, -8], 74, 1],
        [doorT + 1.8, 0, [-0.5, 0.5, -15], [0.2, -0.2, -27], 74, 1],
        [doorT + 3.4, 0, [0.5, -0.3, -34], [-0.2, 0.2, -46], 74, 1],
        [whichT + 0.55, 0, [-0.4, 0, -49], [0.5, 0, -60], 72, 1],
        [ws(13) - 0.2, 0, [-2.6, 0.1, -55.4], [3.5, 0, -56], 70, 1],
        [ws(13) + 0.9, 0, [0.6, 0.3, -56], [9, 0.6, -56], 70, 1],
      ),
      { id: 'doors' },
    ),
    { shape: DOOR, from: [0, 1.6, -6.3], d: 0.9 },
  ),
  into(
    Object.assign(
      s(
        ws(13) - 0.2,
        [ws(13) - 0.2, 0, [0, 16, 112], [0, 62, 0], 62, 1.25],
        [palT, 0, [0, 13, 146], [0, 38, 0], 52, 1.24],
        [evT + 0.1, 0, [0, 7, 176], [0, 26, 0], 43, 1.05],
        [VOICE + 0.1, 0, [0, 3.4, 191.4], [0, 14, 100], 41, 1],
        [VOICE + 1.25, 1, [0, 2.35, 194], [0, 4.6, 120], 40, 1],
        [END, 1, [-0.05, 2.2, 194.5], [0, 3.9, 120], 39, 1],
      ),
      { id: 'home' },
    ),
    { shape: DOOR, from: [3.4, 0, -56], d: 0.9 },
  ),
];
// on a phone the second number of a key lifts the camera clear of the ground as it pulls back, and at the end slides it toward the top
const PH = { x: 0, y: 0, z: 0 },
  follow = (t, Q) => {
    const a = st.cam.aspect;
    PH.y = a < 1 && Q.id === 'fold' ? 1 : 0;
    PH.x = Q.id === 'home' ? (a < 0.8 ? 0.5 : a < 1.2 ? 0.25 : 0) : 0;
    return PH;
  };
// shadows are kept in two books, one for each of two neighbouring scenes. While one scene opens over another, the old one keeps the shadows it had, and only the new one draws fresh ones
const BOOK = [0, 1].map(() => ({ map: null, m: new T.Matrix4(), q: null, t: -9 })),
  STILL = new Set(['fold', 'rooms', 'boxes', 'doors']);
const shade = (t, Q) => {
  const i = SH.indexOf(Q),
    n = SH[i + 1],
    b = BOOK[i & 1],
    old = n && t >= n.t;
  if (shade.b !== b) {
    if (shade.b) {
      shade.b.map = sun.shadow.map;
      shade.b.m.copy(sun.shadow.matrix);
    }
    sun.shadow.map = b.map;
    sun.shadow.matrix.copy(b.m);
    shade.b = b;
  }
  const d = t - b.t,
    keep = b.map && b.q === Q && d >= 0 && (old && STILL.has(Q.id) ? d < 1.3 : d > 0 && d < 0.045 && !b.odd);
  ren.shadowMap.autoUpdate = !keep;
  if (!keep) {
    b.q = Q;
    b.t = t;
    b.odd = false;
  } else if (!old) b.odd = true;
};
// before the film starts, everything is drawn once, very small, so nothing has to be sent to the graphics card in the middle of a scene
S.add(P);
ren.compile(S, st.cam);
for (let n = 0; n < 900 && ren.info.programs.some((p) => p.isReady && !p.isReady()); n++) await new Promise((r) => setTimeout(r, 20));
{
  all.forEach((o) => (o.visible = true));
  S.traverse((o) => {
    if (o.visible) return;
    o.visible = true;
    o.userData.hid = 1;
  });
  ren.setViewport(0, 0, 4, 4);
  for (let i = 0; i < 2; i++) {
    sun.shadow.map = null;
    ren.render(S, st.cam);
    BOOK[i].map = sun.shadow.map;
  }
  shade.b = BOOK[1];
  S.traverse((o) => {
    if (o.userData.hid) {
      o.visible = false;
      delete o.userData.hid;
    }
  });
}
await run(st, {
  SH,
  follow,
  rest: 0.3,
  build(t, Q) {
    flat();
    U.uT.value = t;
    U.uRise.value = 999;
    U.uPlan.value = 0;
    U.uGlass.value = 0;
    U.uWorld.value = 0;
    P.position.y = 0;
    G.front.scale.y = G.garden.scale.y = 1;
    G.front.visible = G.garden.visible = true;
    LA.position.y = -1.2;
    st.cam.up.set(0, 1, 0);
    WARM.intensity = 0;
    WARM.distance = 16;
    WARM.position.set(0, 2.4, 1.5);
    red(0, t);
    SC[Q.id](t);
  },
  after(t, Q) {
    shade(t, Q);
    const k = sun.shadow.camera.right;
    sun.shadow.normalBias = (k / st.SM) * 4;
    S.fog.near = NI.visible ? 900 : 380;
    S.fog.far = NI.visible ? 5000 : 2600;
  },
  floor: (t, p) => p.y,
  E: [
    [bendT - 0.4, 'w', 2],
    [kingT - 0.3, 'w', 1.8],
    [tookT - 1, 'h', 2.6],
    [yearT + 1.1, 'w', 1.1],
    [lotT, 'b'],
    [lotT + 0.26, 'b'],
    [plT - 0.3, 'w', 1.2],
    [oneT, 'b'],
    [oneT + 0.2, 'w', 1.1],
    [archT + 0.04, 'b'],
    [F1 - 1.05, 'w', 1.1],
    [F1 + 0.1, 'b'],
    [F2 - 1.05, 'w', 1.1],
    [F2 + 0.1, 'b'],
    [stackT - 0.5, 'w', 0.8],
    [stackT + 0.3, 'b'],
    [turnT + 0.12, 'p'],
    [turnT + 0.5, 'p'],
    [turnT + 0.85, 'p'],
    [turnT + 1.2, 'p'],
    [goldT, 'w', 1.6],
    [goldT + 1.6, 'p'],
    [goldT + 2, 'p'],
    [goldT + 2.5, 'p'],
    [marbT - 0.3, 'w', 1.2],
    [marbT + 0.9, 'b'],
    [glassT, 'p'],
    [glassT + 0.3, 'p'],
    [glassT + 0.6, 'p'],
    [walkT - 0.2, 'w', 0.8],
    [kwT, 'w', 2],
    [scrT + 0.2, 'w', 1.1],
    [liftT - 0.2, 'h', 1.4],
    [powT, 'p'],
    [powT + 0.2, 'p'],
    [powT + 0.4, 'p'],
    [powT + 0.6, 'p'],
    ...[0, 0.08, 0.16, 0.24, 0.32, 0.4, 0.75, 0.83, 0.91, 0.99, 1.07].map((x) => [telT - 0.1 + x, 'r']),
    [ws(9), 'w', 0.8],
    [fourT + 0.05, 'b'],
    [fourT + 0.3, 'b'],
    [fourT + 0.55, 'b'],
    [fourT + 0.8, 'b'],
    [buckT + 0.28, 'b'],
    [towT - 0.2, 'w', 1.8],
    [redT, 'p'],
    [doorT + 0.4, 'w', 0.9],
    [doorT + 1.5, 'w', 0.9],
    [doorT + 2.5, 'w', 0.9],
    [doorT + 3.6, 'w', 0.9],
    [unT - 0.3, 'w', 1.6],
    [palT + 0.3, 'b'],
    [VOICE + 0.5, 'h', 2.6],
  ],
});
