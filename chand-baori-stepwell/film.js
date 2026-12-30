// The timeline: what the well, the land, the people, the light and the camera do at any second.
import { T, sin, cos, PI, TAU, min, max, abs, hypot, cl, mix, ease, out, pop, rng } from '../shared/kit.js';
import { stage, run, s, into, w, ws, we, END, VOICE } from '../shared/player.js';
import { U, H, L, N, W0, Wn, R0 } from './skin.js';
import { pool } from './skin.js';
import { well, ways, along, meet, spot, P2 } from './well.js';
import { fourth, arcade, T1, T2, T3, Y1, Y2, Y3 } from './fourth.js';
import { land, dust, beams } from './land.js';
import { folk } from './people.js';
const st = await stage({ fog: ['#e6dcc6', 240, 1700], floor: '#b08a5c', exposure: 1.0 }),
  { S, ren, cam, SK, hemi, sun, low, SUN } = st;
S.environmentIntensity = 0.5;
// a value that eases from key to key: [[time, value], ...]
const key = (t, K) => {
  let i = 0;
  while (i < K.length - 2 && t > K[i + 1][0]) i++;
  return mix(K[i][1], K[i + 1][1], ease(K[i][0], K[i + 1][0], t));
};
// the moments everything hangs on
const tA = w(0, 'down') + 0.22,
  M = {
    rain: w(1, 'rain'),
    gone: w(2, 'gone'),
    sinks: w(2, 'sinks'),
    dug: w(2, 'dug'),
    find: w(2, 'find'),
    plain: w(3, 'plain'),
    high: w(3, 'high'),
    far: w(3, 'far'),
    sum: w(3, 'summer'),
    rope: w(4, 'rope'),
    vill: w(4, 'whole'),
    wide: w(5, 'made'),
    t13: w(5, 'thirteen'),
    prob: w(6, 'problem'),
    step: w(6, 'step'),
    tall: w(6, 'taller'),
    lit: w(7, 'little'),
    pairs: w(7, 'pairs'),
    up: w(7, 'up'),
    down: w(7, 'down'),
    tri: w(7, 'triangle'),
    stack: w(7, 'stack'),
    dia: w(7, 'diamonds'),
    rep: w(8, 'repeat'),
    along: w(8, 'along'),
    three: w(8, 'around'),
    all: w(8, 'all'),
    n35: w(9, 'thirty'),
    clever: w(10, 'clever'),
    rise: w(10, 'rises'),
    fall: w(10, 'falls'),
    some: w(10, 'some'),
    edge: w(10, 'edge'),
    four: w(11, 'fourth'),
    pil: w(11, 'pillars'),
    bal: w(11, 'balconies'),
    room: w(11, 'rooms'),
    wat: w(11, 'water'),
    roy: w(11, 'royals'),
    cool: w(12, 'cool'),
    upt: w(12, 'up'),
    came: w(12, 'came'),
    stay: w(12, 'stayed'),
    name: w(13, 'chand'),
    old: w(13, 'old'),
    last: ws(14),
    hole: w(14, 'hole'),
  };
// when each ring lands
const DROP = [M.wide + 1.05, w(5, 'walls') - 0.02, w(5, 'giant'), w(5, 'steps') + 0.02, ...Array.from({ length: 9 }, (_, i) => M.t13 + 0.12 + i * 0.285)];
// when each flight of steps arrives: the first pair, the pair below, then along the wall, round the corner, and down
const T0 = w(7, 'they') + 0.08,
  fl = (sd, n, k) => {
    const u = (k + 0.5) * P2,
      q = cl((sd * 26 + u + 13) / 78);
    if (sd === 0 && n === 4 && (k === -1 || k === 0)) return M.tri - 0.4;
    if (sd === 0 && n === 5 && (k === -1 || k === 0)) return M.stack + 0.02 + (k + 1) * 0.28;
    const a = sd === 0 ? M.rep + 0.02 + (abs(u) / 13) * 1.15 : sd === 1 ? M.three - 0.12 + ((u + 13) / 26) * 0.62 : M.three + 0.5 + ((u + 13) / 26) * 0.6;
    return n < 6 ? a + abs(n - 4.5) * 0.05 : M.all + 0.02 + (n - 6) * 0.125 + q * 0.22;
  };
const WE = well(fl),
  FO = fourth(low),
  AR = arcade(),
  LA = land(low),
  FK = folk({ walkW: low ? 90 : 170, potW: 60, walkM: low ? 90 : 150, reachM: 6, pullM: 4, dig: 4, sitW: 30, sitM: 30, fill: 14 }),
  DU = dust(
    DROP.map((t, n) => ({ t, y: -(n + 1) * H, w: Wn(n) })),
    low,
  ),
  BE = beams(new T.Vector3(-0.4, 0.8, 0.44).normalize());
S.add(WE, FO, AR, LA, FK, DU, BE);
const PM = pool(),
  PO = new T.Mesh(new T.PlaneGeometry(37, 43).rotateX(-PI / 2).translate(0, 0, -3), PM);
PO.renderOrder = 1;
PO.receiveShadow = true;
S.add(PO);
// the frame over the round well: two forked posts, a beam, a wheel, and the rope with its pot
const FR = new T.Group();
{
  const { join, limb, C, vc } = await import('../shared/kit.js'),
    { potG } = await import('./people.js'),
    W_ = '#7b5836',
    L_ = [];
  for (const x of [-1, 1])
    L_.push(
      { g: limb([x * 2.95, 0, -0.35], [x * 2.72, 2.35, -0.35], 0.1, 0.08), c: W_ },
      { g: limb([x * 2.72, 2.3, -0.35], [x * 2.86, 2.75, -0.35], 0.06, 0.04), c: W_ },
      { g: limb([x * 2.72, 2.3, -0.35], [x * 2.56, 2.72, -0.35], 0.06, 0.04), c: W_ },
      { g: limb([x * 3.5, 0, -0.35], [x * 2.8, 1.5, -0.35], 0.06, 0.05), c: W_ },
    );
  L_.push(
    { g: limb([-3.0, 2.5, -0.35], [3.0, 2.5, -0.35], 0.085), c: '#8a6540' },
    { g: new T.TorusGeometry(0.2, 0.045, 8, 20), at: [0, 2.22, -0.35], c: '#5d4128' },
    { g: C(0.04, 0.04, 0.24, 8), at: [0, 2.22, -0.35], r: [PI / 2, 0, 0], c: '#3d2b1c' },
  );
  const f = new T.Mesh(join(L_), vc());
  f.castShadow = true;
  FR.add(f);
  const rope = new T.Mesh(C(0.022, 0.022, 1, 6).translate(0, -0.5, 0), vc({ color: '#d9bf8c', vertexColors: false }));
  rope.position.set(0.2, 2.22, -0.35);
  rope.castShadow = true;
  const pot = new T.Mesh(potG, vc({ color: '#c06a3a', vertexColors: false }));
  pot.castShadow = true;
  pot.scale.setScalar(1.5);
  const pull = new T.Mesh(C(0.022, 0.022, 1, 6).translate(0, -0.5, 0), rope.material);
  FR.add(rope, pot, pull);
  const A = new T.Vector3(-0.2, 2.24, -0.35),
    B = new T.Vector3(),
    d = new T.Vector3();
  FR.set = (y, k, h) => {
    FR.visible = k > 0.01;
    if (!k) return;
    f.scale.set(1, max(0.01, k), 1);
    const l = 2.22 - y - 0.5;
    rope.visible = pot.visible = pull.visible = k > 0.95;
    rope.scale.y = max(0.01, l);
    pot.position.set(0.2, y, -0.35);
    B.set(...h);
    d.copy(B).sub(A);
    pull.position.copy(A);
    pull.scale.y = d.length();
    pull.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), d.normalize());
  };
  S.add(FR);
}
// heaps of earth from the digging
const HP = new T.Group();
{
  const { S: Sp, vc, join } = await import('../shared/kit.js');
  const m = new T.Mesh(
    join(
      [
        [-7.6, -2.4, 1.5],
        [-9.2, -1.5, 1.1],
        [7.9, -2.6, 1.45],
        [9.3, -1.7, 1.0],
      ].map(([x, z, r]) => ({ g: new T.ConeGeometry(r * 1.35, r * 0.95, 22), at: [x, r * 0.42, z], c: '#a9794a' })),
    ),
    vc(),
  );
  m.castShadow = m.receiveShadow = true;
  HP.add(m);
  S.add(HP);
}
// how the walkers go, and the few who follow the water's edge
const WY = ways(low ? 90 : 210, 11),
  WF = ways(60, 5)
    .filter((q) => q.sd === 0 && q.P.length > 20)
    .slice(0, 3)
    .concat(
      ways(60, 8)
        .filter((q) => q.sd === 1 && q.P.length > 20)
        .slice(0, 3),
    );
const GA = Array.from({ length: 46 }, (_, i) => {
  const R = rng(i * 31 + 7);
  R();
  const a = (i / 46) * TAU + R() * 0.1;
  return { a, r: 3.25 + (i % 3) * 0.62 + R() * 0.2, far: 13 + R() * 15, k: i % 5 < 2 ? 'walkM' : i % 5 === 2 ? 'potW' : 'walkW', t: M.vill - 1.5 + R() * 0.55 };
});
// water height through the story
const YW = [
  [0, -26.75],
  [M.find - 0.05, -13.4],
  [M.plain + 0.3, -9.6],
  [w(3, 'inside'), -9.6],
  [w(3, 'moves'), -8.9],
  [M.high - 0.55, -9.3],
  [w(3, 'after') + 0.3, -3.9],
  [M.far - 0.2, -4.1],
  [w(3, 'below') + 0.3, -12.5],
  [M.sum + 0.1, -12.9],
  [M.rope + 0.2, -13.2],
  [M.wide, -27.6],
  [DROP[12], -27.9],
  [DROP[12] + 1.5, -26.75],
  [M.clever - 0.2, -26.75],
  [M.rise + 0.75, -17.9],
  [M.fall - 0.1, -17.9],
  [w(10, 'matter') + 0.1, -23.1],
  [M.some, -23.0],
  [M.edge + 0.2, -21.9],
  [M.four + 1.1, -26.75],
  [END, -26.75],
];
// sun, from: [time, x, y, z, strength], and how blue the shade is
const SN = [
  [0, -0.34, 0.86, 0.38, 3.3],
  [tA, -0.34, 0.86, 0.38, 3.3],
  [tA + 0.01, -0.66, 0.46, 0.5, 3.0],
  [M.high - 1, -0.66, 0.46, 0.5, 3.0],
  [M.sum, -0.3, 0.8, 0.5, 3.7],
  [M.wide, -0.44, 0.7, 0.5, 3.2],
  [DROP[9], -0.42, 0.7, 0.5, 3.2],
  [M.step, -0.44, 0.6, 0.66, 3.6],
  [M.rep + 0.2, -0.44, 0.6, 0.66, 3.6],
  [M.three - 0.1, -0.33, 0.87, 0.35, 3.4],
  [M.n35, -0.33, 0.87, 0.35, 3.4],
  [M.some, -0.36, 0.8, 0.44, 3.3],
  [M.four, -0.4, 0.72, 0.54, 3.2],
  [M.bal, -0.42, 0.6, 0.62, 3.3],
  [M.wat + 1.2, -0.42, 0.6, 0.62, 3.3],
  [M.cool - 0.2, -0.78, 0.44, 0.34, 3.0],
  [M.came, -0.78, 0.46, 0.34, 3.0],
  [M.name, -0.76, 0.5, 0.26, 3.1],
  [M.last - 0.3, -0.74, 0.4, 0.26, 2.6],
  [w(14, 'meet'), -0.8, 0.3, 0.18, 0.9],
  [END, -0.82, 0.26, 0.14, 0.75],
];
const c1 = new T.Color(),
  HS = [new T.Color('#e6eef6'), new T.Color('#8493d2')],
  HG = [new T.Color('#b39c80'), new T.Color('#947a5e')],
  SC = [new T.Color('#fff0d4'), new T.Color('#ff9d5c')],
  FG = [new T.Color('#e6dcc6'), new T.Color('#9aa2a8'), new T.Color('#d08d6e')],
  CO = new T.Color('#a4cdf2'),
  CG = new T.Color('#8aa9b4');
const wide = (t) => ease(M.wide - 0.02, M.wide + 1.25, t);
const sink = (n, t) => (n ? cl((t - (DROP[n] - 0.25)) / 0.25) ** 2 : ease(M.wide + 0.05, DROP[0], t));
function build(t, Q) {
  const fin = !!Q && Q.t === 0,
    F = fin ? 999 : t;
  U.t.value = t;
  // weather
  const storm = fin
      ? 0
      : max(
          ease(M.rain - 0.95, M.rain + 0.55, t) * (1 - ease(M.gone - 0.35, M.gone + 0.9, t)),
          ease(M.high - 1.0, M.high - 0.2, t) * (1 - ease(M.far - 0.55, M.far + 0.35, t)),
        ),
    curt = fin ? 0 : cl((t - (M.rain - 0.6)) / 1.5),
    rain = fin
      ? 0
      : max(
          ease(M.rain + 0.05, M.rain + 0.75, t) * (1 - ease(M.gone - 0.65, M.gone - 0.1, t)),
          ease(M.high - 0.75, M.high - 0.15, t) * (1 - ease(M.far - 0.65, M.far - 0.15, t)),
        );
  const slab = fin ? 0 : 23 * ease(M.gone + 0.75, M.sinks + 0.35, t) * (1 - ease(M.rope - 0.62, M.rope + 0.72, t)),
    dug = fin ? 0 : 14.6 * ease(w(2, 'people'), M.find + 0.1, t),
    wd = fin ? 1 : wide(t),
    yw = fin ? -26.75 : key(t, YW),
    lamp = fin ? 0 : cl((t - (M.old - 1.3)) / (M.last + 2.3 - M.old + 1.3));
  U.wet.value = fin
    ? 0
    : max(
        ease(M.rain + 0.2, M.rain + 1.0, t) * (1 - 0.6 * ease(M.gone + 0.2, M.sinks + 0.8, t)) * (1 - ease(M.high - 1.5, M.high - 0.9, t)),
        ease(M.high - 0.7, M.high, t) * (1 - ease(M.far, M.sum, t)),
      ) *
      (1 - ease(M.rope, M.vill, t));
  U.pud.value = fin ? 0 : ease(M.rain + 0.6, M.rain + 1.7, t) * (1 - ease(M.gone + 0.3, M.sinks + 0.6, t));
  U.rain.value = rain;
  U.crk.value = fin ? 0.0 : 1 - 0.55 * U.wet.value;
  U.crk.value *= 1 - ease(M.wide - 1, M.wide, t);
  U.hole.value = wd * W0;
  U.rnd.value = wd > 0.01 || dug < 0.05 ? 0 : R0;
  U.dug.value = dug;
  U.cut.value = slab;
  U.yw.value = yw;
  U.damp.value = fin ? 0 : t < M.high - 1 ? 14 * ease(M.sinks - 0.75, M.dug + 0.6, t) ** 0.75 : 12 * ease(M.high - 0.4, M.far - 0.2, t);
  U.drip.value = fin
    ? 0
    : max(
        ease(M.sinks - 0.2, M.sinks + 0.2, t) * (1 - ease(M.find, M.plain + 0.6, t)),
        ease(M.high - 0.4, M.high, t) * (1 - ease(M.far - 0.3, M.far + 0.4, t)),
      );
  U.tab.value = t < M.find ? mix(-11.2, -9.8, ease(M.dug, M.find, t)) : key(t, YW) + 0.25;
  U.lamp.value = lamp;
  U.cool.value = fin ? 0 : ease(M.wat + 0.6, M.cool - 0.1, t) * (1 - ease(M.stay + 1.0, M.name + 0.5, t));
  const sp = fin || t > DROP[12] + 0.6;
  U.wr.value = sp ? 99 : R0 + 0.02 + 16 * max(0, t - DROP[12] + 0.02) ** 1.5;
  PO.position.y = yw;
  PO.visible = fin || (t > M.wide - 0.5 ? t > DROP[12] - 0.3 : yw > -dug && dug > 0.1);
  U.flr.value = fin || t > DROP[12] + 1.4 ? 99 : -H * DROP.reduce((a, _, n) => a + sink(n, t), 0);
  // the well
  const back = ease(M.four - 0.1, M.pil - 0.1, F);
  WE.set(F, {
    wide: wd,
    k: (n) => (fin ? 1 : sink(n, t)),
    back,
    rim: fin ? 1 : out(M.wide + 1.1, M.wide + 2.0, t),
    dug,
    curb: fin ? 0 : pop(M.plain - 0.15, t, 0.5),
    slab,
    fin,
    t0: T0,
    t1: M.tri + 0.1,
    ta: T0,
    tb: M.pairs - 0.12,
    ts: 0.105,
    g1: fin ? 0 : ease(M.tri - 0.25, M.tri + 0.05, t) * (1 - ease(M.stack - 0.45, M.stack, t)),
    g2: fin ? 0 : ease(M.dia - 0.15, M.dia + 0.12, t) * (1 - ease(M.rep - 0.15, M.rep + 0.45, t)),
    lamp,
  });
  FO.set(F, fin ? { g: 0, p: 2, b: 3, r: 4, e: 5 } : { g: M.four + 0.1, p: M.pil - 0.3, b: M.bal - 0.3, r: M.room - 0.05, e: M.wat + 0.1 });
  AR.set(F, fin ? 0 : M.name - 0.35, fin ? 5 : M.old - 0.1);
  LA.set(t, {
    slab,
    dug,
    yw,
    storm,
    curt,
    rain,
    fin,
    neem: t > M.four + 1,
    gone: fin ? W0 : wd * W0,
    birds: fin || t > M.four + 0.6 ? 1 : 0,
    bird: fin ? [-3, 17, 8, 13] : t > M.name - 0.6 ? [0, 13, -12, 12] : [0, 10, -2, 15],
  });
  HP.visible = !fin && t > w(2, 'people') && t < M.wide + 0.3;
  if (HP.visible) {
    const k = out(w(2, 'people'), M.find + 0.3, t) * (1 - ease(M.wide - 0.1, M.wide + 0.25, t));
    HP.scale.set(k, k, k);
  }
  const pk = t < M.rope - 0.9 ? -9.4 + 0.0 * t : 0,
    py = fin
      ? 0
      : t < M.high - 0.6
        ? mix(-11.0, yw - 0.25, ease(M.plain, M.plain + 0.6, t))
        : t < M.rope - 0.75
          ? yw - 0.25
          : mix(yw - 0.25, 1.05, ease(M.rope - 0.75, M.vill - 0.35, t));
  FR.set(py, fin ? 0 : pop(M.plain - 0.1, t, 0.5) * (1 - ease(M.wide - 0.35, M.wide, t)), [-2.62, 1.38, -0.33]);
  // light
  let i = 0;
  while (i < SN.length - 2 && t > SN[i + 1][0]) i++;
  const a = SN[i],
    b = SN[i + 1],
    k = ease(a[0], b[0], t);
  SUN.set(mix(a[1], b[1], k), mix(a[2], b[2], k), mix(a[3], b[3], k)).normalize();
  const du = fin ? 0 : ease(M.name - 0.2, M.last + 1.6, t),
    dk = storm,
    co = fin ? 0 : ease(M.wat + 0.6, M.cool - 0.1, t) * (1 - ease(M.stay + 1.0, M.name + 0.5, t));
  sun.intensity = mix(a[4], b[4], k) * (1 - 0.86 * dk);
  sun.color.lerpColors(SC[0], SC[1], du);
  hemi.color.lerpColors(HS[0], HS[1], du).lerp(CO, 0.85 * co);
  hemi.groundColor.lerpColors(HG[0], HG[1], du).lerp(CG, 0.8 * co);
  hemi.intensity = mix(mix(1.0, 0.92, du), 1.0, dk) * (1 + 0.95 * co);
  S.environmentIntensity = mix(mix(0.46, 0.26, du), 0.62, dk) * (1 - 0.35 * co);
  S.fog.color.lerpColors(FG[0], FG[1], dk).lerp(FG[2], du);
  S.fog.near = mix(240, 40, dk);
  S.fog.far = mix(1700, 520, dk);
  SK.material.uniforms.dusk.value = du;
  ren.toneMappingExposure = mix(1.02, 1.06, co);
  FO.glow(lamp);
  WE.lampPx.value = innerHeight * ren.getPixelRatio() * 1.35;
  DU.ring.visible = !fin && t > DROP[0] - 0.1 && t < DROP[12] + 3;
  const px = innerHeight * ren.getPixelRatio() * 1.35;
  DU.ring.material.uniforms.px.value = DU.mote.material.uniforms.px.value = px;
  DU.mote.visible = BE.visible = co > 0.02;
  const sk_ = 1 - ease(M.upt - 1.0, M.upt - 0.4, t) * (1 - ease(M.came - 0.1, M.came + 0.5, t));
  DU.mote.material.uniforms.k.value = co * sk_;
  BE.k.value = co * 0.085 * sk_;
  people(t, fin, { yw, slab, dug, wd, F });
}
// everyone, second by second
function people(t, fin, { yw, slab, dug, wd }) {
  FK.begin();
  const P = FK.add1,
    face = (x, z, X, Z) => Math.atan2(-(Z - z), X - x);
  if (fin) {
    P('walkM', 0.95, 0.13, 19.75, PI / 2 + 0.06, 3, { c1: '#f3ead6', c2: '#d23b2a' });
    const q = 33.6 - t * 1.05;
    P('potW', -3.0, 0.02, q - 3.4, PI / 2, 5, { ph: t * 6, amp: 0.55, c1: '#c8322d', c2: '#f0b429' });
    P('walkW', 2.6, 0.02, q - 6.2, PI / 2, 9, { ph: t * 6 + 1, amp: 0.5, c1: '#1f7a8c', c2: '#e08a1e' });
    for (let i = 0; i < 16; i++) {
      const x = ((i * 7.3) % 34) - 17;
      P(i % 3 ? 'walkW' : 'walkM', x, 0.13, -19.9 - (i % 2) * 0.7 * 0 + (abs(x) < 11 ? -90 : 0), -PI / 2, i + 20);
    }
  }
  // the dry season: women walking far for water, then faces turned up to the rain
  if (!fin && t < M.gone + 3) {
    const o = t - tA;
    for (let i = 0; i < 5; i++) {
      const x = 9.5 - o * 0.95 + i * 1.7,
        z = -9 - i * 0.55;
      P('potW', x, 0, z, PI, i + 2, { ph: t * 6 + i * 2, amp: 0.55 });
    }
    if (t > M.rain - 1.5) {
      const h = t > M.rain + 0.35;
      for (const [x, z, a, d] of [
        [-4.8, -5.4, -0.7, 31],
        [-6.3, -6.6, -0.4, 14],
        [-3.2, -7.4, -1.1, 22],
      ]) {
        const y = h ? abs(sin(t * 6 + d)) * 0.13 : 0;
        P(h && d !== 22 ? 'reachM' : d === 22 ? 'walkW' : 'walkM', x, y, z, a + (h ? sin(t * 2 + d) * 0.5 : 0), d);
      }
    }
  }
  // digging
  if (!fin && t > w(2, 'people') - 0.3 && t < M.plain + 0.1) {
    const y = -dug,
      b = 1 - ease(M.find + 0.15, M.plain, t),
      f = (x) => 0.28 * max(0, sin(t * 11 + x)) ** 2 * b;
    P('dig', -0.95, y, -0.75, 0, 7, { lean: f(0) });
    P('dig', 0.95, y, -0.85, PI, 12, { lean: f(2.2) });
    for (const [x, z, a, d] of [
      [-3.4, -0.9, 0, 6],
      [3.5, -1.1, PI, 8],
      [-6.6, -2.6, 0.4, 10],
      [6.9, -2.6, PI - 0.4, 17],
    ])
      P(d > 8 ? 'walkW' : 'walkM', x, 0, z, a, d, { lean: 0.12 + 0.08 * sin(t * 5 + d) });
  }
  // the round well: one at the rope, then the whole village
  if (!fin && t > M.plain - 0.2 && t < M.wide + 9) {
    const go = wd * (W0 + 1.35),
      lv = 1 - ease(M.prob - 0.4, M.prob + 0.6, t);
    const put = (kd, x, z, id, o = {}) => {
      const m = max(abs(x), abs(z)),
        q = max(1, (go + (id % 3) * 0.62) / m);
      let X = x * q,
        Z = z * q;
      const run = wd > 0.005 && wd < 0.995;
      P(kd, X, 0.13 * wd, Z, run ? face(0, 0, x, z) : face(x, z, 0, 0), id, { s: lv, ph: t * 13 + id, amp: run ? 0.8 : 0, ...o });
    };
    if (wd < 0.01) {
      P(t < M.high - 0.8 || t > M.rope - 1.2 ? 'pullM' : 'pullM', -3.05, 0, -0.35, 0, 3, {
        c1: '#f3ead6',
        c2: '#d23b2a',
        lean: t < M.vill ? -0.1 + 0.12 * sin(t * 5) : 0,
      });
      if (t < M.vill + 2) P('potW', -4.4, 0, -1.3, 0.2, 5, { c1: '#c8322d', c2: '#f0b429' });
    } else put('walkM', -3.05, -0.35, 3, { c1: '#f3ead6', c2: '#d23b2a' });
    if (t > M.vill - 2)
      GA.forEach((g, i) => {
        const k = ease(g.t, g.t + 1.55, t),
          r = mix(g.far, g.r, k);
        if (abs(g.a - PI) < 0.18) return;
        const x = cos(g.a) * r,
          z = sin(g.a) * r - 0.2;
        if (k <= 0 && t < g.t) P(g.k, x, 0, z, face(x, z, 0, 0), i + 9, { s: ease(g.t - 0.5, g.t, t) });
        else if (k < 1 && wd < 0.005) P(g.k, x, 0, z, face(x, z, 0, 0), i + 9, { ph: t * 10 + i, amp: 0.7 * sin(k * PI) });
        else put(g.k, x, z, i + 9);
      });
  }
  // one person and one giant step, then the first little stair
  if (!fin && t > M.prob - 1.2 && t < M.rep + 0.9) {
    const c = { c1: '#f3ead6', c2: '#d23b2a' },
      yl = -5 * H,
      sg = (k) => k;
    let u,
      o,
      y = yl,
      a,
      kd = 'walkM',
      amp = 0;
    const Z = (u, o) => spot(0, 4, u, o, 0);
    if (t < T0 - 0.1) {
      u = -1.15;
      o = mix(0.62, 0.34, ease(M.step - 0.3, M.step + 0.2, t));
      a = 0;
      kd = t > M.tall - 0.45 && t < T0 - 0.45 ? 'reachM' : 'walkM';
      y += kd === 'reachM' ? 0.1 * abs(sin((t - M.tall) * 7)) * (t < w(6, 'you') + 0.1 ? 1 : 0) : 0;
      amp = t < M.step + 0.2 ? 0.4 : 0;
    } else if (t < M.up - 0.12) {
      const k = ease(T0 - 0.1, T0 + 0.8, t);
      u = mix(-1.15, -2.35, k);
      o = mix(0.34, 0.8, min(1, k * 1.8));
      a = k < 0.98 ? PI / 2 : mix(PI / 2, -PI / 2, ease(M.up - 0.6, M.up - 0.15, t));
      amp = 0.6 * sin(k * PI);
    } else if (t < M.down + 0.0) {
      const k = cl((t - M.up + 0.12) / (M.down - M.up + 0.02));
      u = mix(-2.35, -0.02, k);
      o = mix(0.8, 0.3, min(1, k * 6));
      y = yl + H * cl((u + 1.98) / 1.62);
      a = -PI / 2;
      amp = 0.75;
    } else {
      const k = cl((t - M.down) / (M.tri - M.down - 0.25));
      u = mix(-0.02, 2.45, k);
      o = mix(0.3, 0.8, cl(k * 5 - 4));
      y = yl + H * (1 - cl((u - 0.36) / 1.62));
      a = k < 1 ? -PI / 2 : PI;
      amp = k < 1 ? 0.75 : 0;
    }
    const p = Z(u, o);
    P(kd, p[0], y, p[2], a, 3, { ...c, ph: t * 11, amp });
  }
  // people everywhere on the stairs
  if (fin || t > M.n35 - 0.9) {
    WY.forEach((q, i) => {
      const p = fin ? 1 : pop(M.n35 - 0.8 + (((i * 37) % 100) / 100) * 1.0, t, 0.35);
      if (p <= 0) return;
      const v = 0.55 + (i % 7) * 0.05,
        T_ = t + q.at * 400;
      let d = (T_ * v) % (2 * q.L),
        dn = d < q.L;
      if (!dn) d = 2 * q.L - d;
      const mx = meet(q, yw + 0.12);
      const e = min(d, mx);
      const o = along(q, e),
        wait = d > mx;
      const kd = i % 5 < 2 ? 'walkM' : i % 5 === 2 ? 'potW' : 'walkW';
      P(kd, o.x, max(o.y, yw + 0.05), o.z, o.a + (dn ? 0 : PI), i + 1, { s: p, ph: t * 5.2 + i, amp: wait ? 0 : 0.55 });
    });
    // around the rim
    for (let i = 0; i < (low ? 16 : 34); i++) {
      const sd = i % 3,
        u = ((((i * i * 3.7 + i * 11.3 + t * 0.3 * (i % 2 ? 1 : -1) * (i % 4)) % 34) + 34) % 34) - 17,
        q = spot(sd, 0, u, -0.95 - (i % 4) * 0.35, 0.13);
      const p = fin ? 1 : pop(M.n35 - 0.6 + (i % 9) * 0.09, t, 0.4);
      if (fin && sd === 1 && abs(u) < 6) continue;
      P(i % 4 === 0 ? 'walkM' : i % 4 === 1 ? 'potW' : 'walkW', ...q, [PI, PI / 2, 0][sd], i + 60, { s: p });
    }
  }
  // filling pots right at the edge, wherever the edge is
  if (!fin && t > M.clever - 0.6 && t < M.bal)
    WF.forEach((q, i) => {
      const e = meet(q, yw + 0.16),
        o = along(q, e - 0.12),
        still = t > M.some - 0.5 || t < M.rise - 0.6,
        p = pop(M.clever - 0.5 + i * 0.1, t, 0.4);
      P(still ? 'fill' : i % 2 ? 'walkW' : 'walkM', o.x, o.y, o.z, o.a, i * 3 + 1, { s: p, ph: t * 13 + i, amp: still ? 0 : 0.7 });
    });
  // the rooms: someone royal in the open pavilion, others in the balconies
  if (fin || t > M.wat - 0.1) {
    const p = fin ? 1 : pop(M.wat + 0.05, t, 0.5);
    P('sitM', -0.38, Y1 + 0.48, T2 - 1.85, -PI / 2 + 0.15, 2, { s: p * 1.06, c1: '#b3283a', c2: '#f0b429' });
    P('sitW', 0.52, Y1 + 0.48, T2 - 1.8, -PI / 2 - 0.15, 2, { s: p * 1.06, c1: '#1f7a8c', c2: '#e8c547' });
    P('walkW', -2.2, Y1, T2 - 1.9, -0.5, 4, { s: p });
    P('walkM', 2.2, Y1, T2 - 2.0, PI + 0.5, 8, { s: p });
    for (const [x, y, i] of [
      [-4.6, -7.9, 1],
      [-3.9, -7.9, 5],
      [4.3, -7.9, 6],
      [-4.2, -3.62, 3],
      [4.6, -3.62, 10],
      [3.9, -3.62, 4],
    ])
      P(i % 2 ? 'walkW' : 'walkM', x, y + 0.02, T1 + 1.02, -PI / 2 + (x > 0 ? 0.2 : -0.2), i + 30, { s: p * 0.93 });
  }
  // down by the water, in the shade
  if (fin || t > M.cool - 1.4) {
    const p = fin ? 1 : 1;
    for (const [k, x, z, a, i] of [
      ['sitW', -2.7, T3 + 0.28, -0.9, 1],
      ['sitW', -1.75, T3 + 0.22, -2.3, 2],
      ['sitM', -2.2, T3 - 0.75, -PI / 2, 3],
      ['sitM', 1.5, T3 - 0.3, -0.7, 4],
      ['sitW', 2.55, T3 - 0.2, -2.4, 5],
      ['sitM', 2.0, T3 - 1.0, -PI / 2, 6],
      ['walkW', 0.2, T3 - 0.9, -1.2, 8],
      ['walkM', -4.3, T3 - 1.4, -0.8, 9],
      ['walkM', 4.2, T3 - 1.5, -2.2, 10],
      ['sitW', 3.9, T3 - 2.3, -2.0, 12],
    ])
      P(k, x, Y3, z, a, i + 40, { s: p });
    P('fill', 0.55, Y3, T3 + 0.18, -PI / 2, 44, { s: p });
    for (const [sd, u, k, i] of [
      [0, 0.9, 'sitW', 1],
      [0, 1.75, 'sitM', 2],
      [0, -3.0, 'sitW', 3],
      [2, -1.0, 'sitM', 4],
      [2, -1.8, 'sitW', 5],
      [2, 2.6, 'sitW', 6],
      [1, 1.0, 'sitM', 7],
      [1, -2.0, 'sitW', 8],
    ]) {
      const q = spot(sd, 11, u, 0.84, Y3);
      P(k, ...q, [PI, PI / 2, 0][sd] + (i % 2 ? 0.4 : -0.4), i + 70, { s: p });
    }
  }
  FK.end();
}
// the picture from under the water, laid back on top so the pool mirrors the well
const VC = new T.PerspectiveCamera(),
  BM = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1),
  pl = new T.Plane(),
  cp = new T.Vector4(),
  q4 = new T.Vector4(),
  dr = new T.Vector3(),
  NV = new T.Vector3(0, 1, 0),
  vp = new T.Vector4();
let RT = null,
  first = true;
function mirror(t, Q) {
  const y = U.yw.value,
    fin = Q && Q.t === 0,
    on = !fin && t > M.clever - 1 && t < M.last + 0.8,
    h = cam.position.y - y,
    k = on ? 1 - cl((h - 13) / 5) : 0;
  PM.own.on.value = k;
  st.mir = [0, 0];
  if (k <= 0 || h < 0.05) return;
  ren.getDrawingBufferSize(dr);
  const f = low ? 0.36 : 0.45,
    W = max(200, Math.round(dr.x * f)),
    HH = max(200, Math.round(dr.y * f));
  if (!RT) RT = new T.WebGLRenderTarget(W, HH, { type: T.HalfFloatType, samples: low ? 0 : 2 });
  else if (RT.width !== W || RT.height !== HH) RT.setSize(W, HH);
  cam.updateMatrixWorld();
  VC.fov = cam.fov;
  VC.aspect = cam.aspect;
  VC.near = cam.near;
  VC.far = cam.far;
  VC.position.copy(cam.position);
  VC.position.y = 2 * y - cam.position.y;
  cam.getWorldDirection(dr);
  dr.y *= -1;
  dr.add(VC.position);
  VC.up.set(0, 1, 0);
  VC.lookAt(dr);
  VC.updateProjectionMatrix();
  VC.updateMatrixWorld();
  // cut away everything under the surface
  pl.setFromNormalAndCoplanarPoint(NV, dr.set(0, y + 0.01, 0)).applyMatrix4(VC.matrixWorldInverse);
  cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant);
  const p = VC.projectionMatrix.elements;
  q4.x = (Math.sign(cp.x) + p[8]) / p[0];
  q4.y = (Math.sign(cp.y) + p[9]) / p[5];
  q4.z = -1;
  q4.w = (1 + p[10]) / p[14];
  PM.own.mm.value.copy(BM).multiply(VC.projectionMatrix).multiply(VC.matrixWorldInverse);
  cp.multiplyScalar(2 / cp.dot(q4));
  p[2] = cp.x;
  p[6] = cp.y;
  p[10] = cp.z + 1;
  p[14] = cp.w;
  const sh = ren.shadowMap.autoUpdate,
    s0 = PO.visible,
    b0 = BE.visible,
    m0 = DU.mote.visible,
    tm = ren.toneMapping;
  ren.shadowMap.autoUpdate = false;
  PO.visible = BE.visible = DU.mote.visible = LA.visible = false;
  ren.toneMapping = T.NoToneMapping;
  PM.own.mir.value = null;
  SK.position.copy(VC.position);
  ren.setScissorTest(false);
  ren.setRenderTarget(RT);
  ren.clear();
  ren.render(S, VC);
  st.mir = [ren.info.render.calls, ren.info.render.triangles];
  ren.setRenderTarget(null);
  ren.setScissorTest(true);
  SK.position.copy(cam.position);
  ren.shadowMap.autoUpdate = sh;
  ren.toneMapping = tm;
  PO.visible = s0;
  BE.visible = b0;
  DU.mote.visible = m0;
  LA.visible = true;
  PM.own.mir.value = RT.texture;
}
// while playing, the sun's shadows are drawn on every second picture; seeks, stills and the diamond change always draw them
let sT = -9,
  sOdd = false;
function shade(t) {
  const go = window.__film?.run && t > sT && t - sT < 0.12 && (t < tA - 0.2 || t > tA + 1.2);
  sOdd = go && !sOdd;
  sT = t;
  ren.shadowMap.autoUpdate = !sOdd;
}
const after = (t, Q) => {
  LA.dome.position.copy(cam.position);
  if (first) {
    first = false;
    const v = [];
    S.traverse((o) => {
      v.push([o, o.visible]);
      o.visible = true;
    });
    ren.render(S, cam);
    v.forEach(([o, x]) => (o.visible = x));
  }
  mirror(t, Q);
  shade(t);
};
// the shots. The first tips over the edge; the second is one unbroken journey from there to the end
const E4 = (u, o, y) => spot(0, 4, u, o, y);
const SH = [
  s(
    0,
    [0, 0, [3.4, 1.5, 35.5], [-1.2, 3.4, 14], 48, 1],
    [w(0, 'look') - 0.75, 0, [2.4, 1.65, 31.6], [-0.8, 4.2, 12], 48, 1],
    [w(0, 'up') + 0.0, 0, [1.4, 2.4, 28.2], [-4.2, 12.0, 18], 54, 1],
    [w(0, 'this') - 0.08, 0, [0.7, 5.6, 23.4], [0, 5.2, 6], 58, 1],
    [w(0, 'makes'), 0, [0.3, 10.8, 16.5], [0, -5.6, 1.5], 64, 1],
    [w(0, 'down') - 0.1, 0, [0, 15.5, 6.5], [0, -20, -0.6], 70, 1],
    [tA + 1.2, 0, [0, 9, 3.2], [0, -24, -0.8], 70, 1],
  ),
  into(
    s(
      tA,
      [tA, 0, [0, 17, 5.5], [0, 0, -0.6], 52, 1],
      [w(1, 'rajasthan'), 0, [-0.6, 6.8, 10.5], [0, 0.2, -4], 50, 1],
      [w(1, 'in', 2), 0, [-1.6, 2.5, 16.5], [0, 2.4, -14], 46, 1],
      [w(1, 'nearly'), 0, [0.6, 2.6, 18.2], [0.6, 3.2, -14], 46, 1],
      [M.rain, 0, [2.0, 2.9, 19], [0.8, 4.4, -14], 46, 1],
      [M.gone - 0.1, 0, [1.2, 3.4, 19.6], [0.4, 2.0, -10], 46, 1],
      [w(2, 'not'), 0, [0.3, 3.2, 20.4], [0, 0.4, -6], 46, 1],
      [M.sinks, 0, [-0.6, -0.6, 22.6], [0, -3.2, 0], 46, 1],
      [w(2, 'so'), 0, [-1.0, -4.6, 24.6], [0, -5.9, 0], 46, 1],
      [M.find, 0, [0.6, -6.2, 24.2], [0, -7.0, 0], 46, 1],
      [w(3, 'moves'), 0, [1.6, -5.4, 23.4], [0, -6.0, 0], 45, 1],
      [M.high + 0.5, 0, [0.6, -4.6, 23.6], [0, -5.2, 0], 45, 1],
      [M.sum - 0.15, 0, [-1.4, -5.8, 23.4], [0, -6.6, 0], 45, 1],
      [M.rope + 0.02, 0, [1.6, -0.2, 18.0], [-0.4, -1.0, 0], 46, 1],
      [w(4, 'reach') + 0.1, 0, [4.2, 3.5, 9.6], [-1.0, 0.7, -0.2], 46, 1],
      [M.vill - 0.2, 0, [4.6, 5.6, 9.8], [-0.3, 0.2, -0.2], 47, 1],
      [w(4, 'just'), 0, [2.4, 12.2, 9.6], [0, -0.4, -0.1], 48, 1],
      [M.wide + 0.05, 0, [-0.4, 16.2, 12.2], [0, -0.8, 0.5], 49, 1.05],
      [DROP[0] + 0.28, 0, [-5.4, 39, 34], [0, -2, 2.4], 47, 1.1],
      [DROP[2], 0, [-11, 41, 36], [0, -4, 2.6], 45, 1.12],
      [M.t13, 0, [-15, 38, 32], [0, -7, 2.2], 45, 1.12],
      [DROP[9], 0, [-15, 31, 24], [0, -14, 1.6], 46, 1.1],
      [DROP[12], 0, [-12, 17, 15], [2, -15, 0.8], 48, 1],
      [M.prob + 0.2, 0, [2.4, -2.2, 7.4], [13.4, -9.4, -0.6], 46, 1],
      [M.step + 0.15, 0, [7.9, -9.1, 3.6], [14, -9.75, -0.7], 40, 1],
      [w(6, 'are'), 0, [7.6, -9.5, 2.6], [14, -9.7, -0.75], 40, 1],
      [M.lit + 0.1, 0, [5.6, -9.4, 0.9], [14, -10.3, -0.3], 42, 1],
      [M.up, 0, [5.8, -9.3, 0.1], [14, -10.3, 0], 42, 1],
      [M.tri, 0, [5.9, -9.7, 0], [14, -10.45, 0], 42, 1],
      [M.stack + 0.1, 0, [4.2, -10.7, 0], [14, -12.0, 0], 43, 1],
      [M.dia + 0.3, 0, [2.6, -10.9, -0.2], [14, -12.35, 0], 43, 1],
      [M.rep + 0.1, 0, [-0.6, -9.8, -2.0], [14, -10.8, 1.0], 46, 1],
      [M.along + 0.5, 0, [-3.8, -7.2, -8.5], [10, -10.2, 8], 52, 1],
      [M.three + 0.55, 0, [-1.5, -3.8, -14.6], [1, -11.4, 10], 58, 1],
      [M.all + 0.1, 0, [4.5, -3.8, -13], [-5, -13, 7], 58, 1],
      [we(8), 0, [8.6, -6.5, -6.0], [-6, -19.5, 4.5], 56, 1],
      [M.n35 + 0.25, 0, [7.5, 9, -7], [-1.5, -14, 5.5], 54, 1],
      [we(9) + 0.1, 0, [-6, 14, -14], [4.5, -13, 5.5], 50, 1],
      [M.clever + 0.3, 0, [-9.5, -3, -9.2], [6, -18, 3.5], 50, 1],
      [M.rise, 0, [-6.5, -11.5, -5.8], [8, -20, 3.4], 48, 1],
      [M.fall, 0, [-5.6, -12.6, -4.2], [8.6, -18.6, 3.2], 47, 1],
      [w(10, 'matter'), 0, [-3.2, -17.0, -2.2], [8.8, -22.8, 2.8], 45, 1],
      [M.edge, 0, [-0.2, -19.0, -1.3], [9.2, -22.6, 2.0], 44, 1],
      [M.edge + 0.56, 0, [-0.3, -18.2, -0.4], [10, -20.4, -1.6], 46, 1],
      [M.four + 0.02, 0, [0, -15.8, 2.6], [9.4, -17, -2.6], 50, 1],
      [M.four + 0.47, 0, [0.5, -13.2, 5.8], [7.2, -14, -6.5], 53, 1],
      [M.four + 0.97, 0, [1.3, -10.8, 9.0], [1.4, -12, -13], 55, 1],
      [M.pil, 0, [1.6, -9.5, 10.8], [0, -11.5, -13], 56, 1],
      [M.room, 0, [-1.6, -8.0, 11.6], [0, -10.8, -13], 54, 1],
      [M.wat + 0.1, 0, [-2.6, -6.6, 4.0], [0, -8.0, -12.4], 46, 1],
      [M.roy + 0.5, 0, [-1.3, -7.1, -3.4], [0, -7.7, -12], 42, 1],
      [we(11) + 0.2, 0, [-0.6, -8.0, -2.6], [0, -8.5, -12], 43, 1],
      [M.cool - 0.6, 0, [1.6, -18.6, 3.2], [0, -19.5, -8], 50, 1],
      [M.cool + 0.3, 0, [2.3, -24.9, 3.6], [-0.6, -24.9, -6.4], 50, 1],
      [w(12, 'said'), 0, [1.7, -25.3, 2.8], [-0.6, -25.1, -6.4], 48, 1],
      [M.upt - 0.55, 0, [0.4, -25.6, 1.8], [-0.4, -18, -5.2], 60, 1],
      [M.upt - 0.02, 0, [0.2, -25.7, 1.6], [-0.3, -10, -4.2], 70, 1],
      [M.came + 0.35, 0, [0.8, -25.3, 1.6], [-0.7, -25.6, -6.6], 48, 1.2],
      [M.stay + 0.1, 0, [-0.2, -25.2, 0.5], [-0.2, -25.75, -6.8], 44, 1.35],
      [w(12, 'shade'), 0, [-0.6, -25.15, 0.1], [-0.2, -25.6, -6.8], 44, 1.35],
      [M.name - 0.25, 0, [2.2, -16.5, 6.5], [0, -12.5, -10], 54, 1],
      [M.name + 0.75, 0, [3.4, 1.8, 16.5], [0, -2.4, -10], 54, 1],
      [w(13, 'thousand'), 0, [2.4, 15, 31], [0, -3, -3], 48, 1],
      [M.last - 0.2, 0, [1.2, 28, 33], [0, -4, -1.5], 48, 1.05],
      [w(14, 'place'), 0, [0.4, 35, 16], [0, -6, -0.8], 56, 1.1],
      [M.hole, 0, [0, 34, 5.5], [0, -6, -0.4], 66, 1.2],
      [VOICE + 1.1, 0, [0, 36.5, 2.4], [0, -6, -0.2], 67, 1.25],
      [END, 0, [0, 37.5, 1.8], [0, -6, -0.2], 67, 1.25],
    ),
    {
      d: 1.0,
      shape: new T.Shape(
        [
          [0, 1.25],
          [1, 0],
          [0, -1.25],
          [-1, 0],
        ].map((p) => new T.Vector2(...p)),
      ),
      from: [0, -26, 0],
    },
  ),
];
// what makes a sound, and when
const SND = [
  [0.05, 'h', tA],
  [w(0, 'this') - 0.1, 'w', 1.5],
  [tA, 'w', 1.1],
  [M.rain - 0.7, 'w', 1.8],
  [M.rain, 'h', M.gone - M.rain],
  [M.gone + 0.8, 'w', 1.6],
  ...[0, 0.32, 0.64, 0.96, 1.28].map((x) => [w(2, 'people') + x, 'b']),
  [M.find, 'p'],
  [M.high - 0.6, 'h', 1.6],
  [M.far, 'w', 1.2],
  [M.rope - 0.7, 'w', 1.2],
  [M.wide, 'w', 1.3],
  ...DROP.map((t) => [t, 'b']),
  [M.prob - 0.6, 'w', 1.4],
  ...Array.from({ length: 8 }, (_, i) => [T0 + i * 0.105 + 0.1, 'p']),
  ...Array.from({ length: 8 }, (_, i) => [M.pairs - 0.02 + i * 0.105, 'p']),
  [M.tri - 0.1, 'r'],
  [M.stack + 0.1, 'b'],
  [M.stack + 0.38, 'b'],
  [M.dia - 0.05, 'r'],
  [M.rep, 'w', 1.6],
  ...Array.from({ length: 24 }, (_, i) => [M.rep + 0.1 + i * 0.145, 'p']),
  [M.all, 'w', 1.4],
  [M.rise - 0.5, 'w', 1.6],
  [M.fall, 'w', 1.6],
  [M.four, 'b'],
  [M.four + 0.5, 'b'],
  [M.pil, 'p'],
  [M.pil + 0.15, 'p'],
  [M.pil + 0.3, 'p'],
  [M.bal, 'b'],
  [M.bal + 0.3, 'b'],
  [M.room, 'b'],
  [M.room + 0.4, 'b'],
  [M.room + 0.8, 'b'],
  [M.cool - 1.3, 'w', 1.8],
  [M.cool, 'h', 5],
  [M.upt - 0.6, 'w', 1],
  [M.name - 0.9, 'w', 1.9],
  ...Array.from({ length: 14 }, (_, i) => [M.name - 0.2 + i * 0.19, 'p']),
  [M.last - 0.3, 'w', 2.6],
];
await run(st, {
  SH,
  build,
  after,
  E: SND,
  floor: (t, p) => (max(abs(p.x), abs(p.z)) < 17 && t > M.t13 ? -26.4 : t > M.gone + 1 && t < M.rope ? -14 : 0.4),
  rest: 0.3,
  pre: [M.clever + 0.6, M.four + 2],
});
