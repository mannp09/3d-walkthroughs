// The well itself: thirteen square rings that sink one after another, and one flight of eight steps copied hundreds of times over three sides.
import { T, sin, cos, PI, min, max, abs, floor, cl, mix, ease, pop, join, C, rng } from '../shared/kit.js';
import { H, L, N, W0, Wn, R0, U, stone } from './skin.js';
export const P2 = 2.1,
  OUT = 0.58,
  SIDES = [-PI / 2, PI, PI / 2];
const MG = 0.62;
// how much of the middle of the fourth side the rooms take up, level by level
export const cw = (n) => (n < 4 ? 10 : n < 9 ? 8 : 5.6);
// a place on a stair wall. side 0 east, 1 south, 2 west; u runs along it, always onward round the well; o is how far out from the wall
export const spot = (sd, n, u, o, y) => {
  const a = SIDES[sd],
    r = -Wn(n) + o;
  return [sin(a) * r + cos(a) * u, y, cos(a) * r - sin(a) * u];
};
export const fits = (n, k) => k * P2 >= -(Wn(n) - MG) - 0.001 && (k + 1) * P2 <= Wn(n) - MG + 0.001;
export const apex = (n, k) => (((k + n) % 2) + 2) % 2 === 0;
// box with its edges taken off a little, so every step catches the light
const cham = (x, y, z, b = 0.022) => {
  const p = [],
    n = [],
    X = x / 2,
    Z = z / 2,
    c = (a, q) => {
      p.push(...a);
    };
  const V = (sx, sy, sz, f) => [sx * (X - (f === 0 ? 0 : b)), y * (sy > 0 ? 1 : 0) - (sy > 0 ? 1 : -1) * (f === 1 ? 0 : b), sz * (Z - (f === 2 ? 0 : b))],
    q = (a, b_, c_, d, nn) => {
      const u = [b_[0] - a[0], b_[1] - a[1], b_[2] - a[2]],
        v = [c_[0] - a[0], c_[1] - a[1], c_[2] - a[2]],
        k = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      if (k[0] * nn[0] + k[1] * nn[1] + k[2] * nn[2] < 0) [b_, d] = [d, b_];
      for (const e of [a, b_, c_, a, c_, d]) {
        p.push(...e);
        n.push(...nn);
      }
    };
  for (const s of [-1, 1]) {
    q(V(s, -1, -1, 0), V(s, 1, -1, 0), V(s, 1, 1, 0), V(s, -1, 1, 0), [s, 0, 0]);
    if (s > 0) q(V(-1, s, -1, 1), V(1, s, -1, 1), V(1, s, 1, 1), V(-1, s, 1, 1), [0, s, 0]);
    q(V(-1, -1, s, 2), V(1, -1, s, 2), V(1, 1, s, 2), V(-1, 1, s, 2), [0, 0, s]);
    const r = 0.7071;
    q(V(s, 1, -1, 0), V(s, 1, 1, 0), V(s, 1, 1, 1), V(s, 1, -1, 1), [s * r, r, 0]);
    q(V(-1, 1, s, 2), V(1, 1, s, 2), V(1, 1, s, 1), V(-1, 1, s, 1), [0, r, s * r]);
  }
  for (const s of [-1, 1]) q(V(s, -1, 1, 0), V(s, 1, 1, 0), V(s, 1, 1, 2), V(s, -1, 1, 2), [s * 0.7071, 0, 0.7071]);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  return g;
};
// the eight steps of a flight: [middle, width, height]
export const STEPS = Array.from({ length: 8 }, (_, i) => {
  const t = 0.225;
  return i < 7 ? [0.2 + t * (i + 0.5), t, ((i + 1) * H) / 8] : [0.2 + t * 7 + 0.1625, 0.325, H];
});
// each step is a block of the wall with a tread laid on it that sticks out a finger's width
const block = (w, h) => [
  { g: new T.BoxGeometry(w, h - 0.07, OUT), at: [0, (h - 0.07) / 2, 0], c: '#f6e9d6' },
  { g: cham(w + 0.035, 0.075, OUT + 0.035, 0.016), at: [-0.0175, h - 0.075, 0.0175], c: '#ffffff' },
];
const flight = (dir) =>
  join(STEPS.flatMap(([x, w, h]) => block(w, h).map((b) => ({ ...b, at: [dir > 0 ? x + b.at[0] : P2 - x - b.at[0], b.at[1], OUT / 2 + b.at[2]] }))));
const MX = new T.Matrix4(),
  Q = new T.Quaternion(),
  UPV = new T.Vector3(0, 1, 0),
  PV = new T.Vector3(),
  SV = new T.Vector3();
const inst = (g, m, n, cast = true) => {
  const I = new T.InstancedMesh(g, m, n);
  I.frustumCulled = false;
  I.castShadow = cast;
  I.receiveShadow = true;
  return I;
};
const set = (I, i, x, y, z, a, sx, sy, sz) => I.setMatrixAt(i, MX.compose(PV.set(x, y, z), Q.setFromAxisAngle(UPV, a), SV.set(sx, sy, sz)));
export function well(times) {
  const g = new T.Group(),
    rock = stone('#ab8453'),
    cut = stone('#cfab79'),
    tread = stone('#e6c396', { vertexColors: true }, { key: 'v' });
  // rock: walls hang down from y 0, ledges are slabs whose top is y 0, both 1 wide, growing inward along z
  const wg = new T.PlaneGeometry(1, 1).translate(0, -0.5, 0),
    lg = join([{ g: new T.BoxGeometry(1, 1, 1), at: [0, -0.5, 0.5] }]);
  const NS = 6,
    W = inst(wg, rock, N * NS),
    LD = inst(lg, cut, N * NS);
  g.add(W, LD);
  const FL = new T.Shape(
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map((p) => new T.Vector2(...p)),
  );
  {
    const h = new T.Path();
    h.absarc(0, 0, R0 / Wn(N), 0, PI * 2, true);
    FL.holes.push(h);
  }
  const fg = new T.ShapeGeometry(FL, 40);
  fg.rotateX(-PI / 2);
  const fl = new T.Mesh(fg, rock);
  fl.receiveShadow = true;
  g.add(fl);
  // the plain round well: its lining, and the ring of worn stones round its mouth in two halves, since the front half sinks away with the ground
  const sg = new T.CylinderGeometry(R0, R0, 1, 48, 1, true).translate(0, -0.5, 0);
  {
    const i = sg.index.array;
    for (let k = 0; k < i.length; k += 3) {
      const a = i[k];
      i[k] = i[k + 1];
      i[k + 1] = a;
    }
    const n = sg.attributes.normal;
    for (let k = 0; k < n.count; k++) n.setXYZ(k, -n.getX(k), 0, -n.getZ(k));
  }
  const sh = new T.Mesh(sg, rock);
  sh.receiveShadow = true;
  const bot = new T.Mesh(new T.CircleGeometry(R0, 40).rotateX(-PI / 2), stone('#6d4a30'));
  g.add(sh, bot);
  const curb = (half) => {
    const L = [],
      n = 9,
      R = rng(half + 3);
    for (let i = 0; i < n; i++) {
      const a = (half ? 0 : PI) + ((i + 0.5) / n) * PI;
      L.push({
        g: cham(0.78, 0.34 + R() * 0.05, 0.62, 0.05),
        at: [cos(a) * (R0 + 0.27), 0, sin(a) * (R0 + 0.27)],
        r: [0, -a + PI / 2, 0],
        c: ['#fff', '#e8dccb', '#f6ead8'][i % 3],
      });
    }
    const m = new T.Mesh(join(L), stone('#c79b67', { vertexColors: true }));
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  const cb = [curb(0), curb(1)];
  // paving round the rim
  const RM = inst(lg, cut, 4);
  g.add(RM);
  // every flight of steps, sorted by when it arrives
  const FA = [],
    FB = [];
  let steps = 0;
  for (let sd = 0; sd < 3; sd++)
    for (let n = 0; n < N; n++)
      for (let k = -9; k < 9; k++)
        if (fits(n, k)) {
          (apex(n, k + 1) ? FA : FB).push({ sd, n, k, t: times(sd, n, k) });
          steps += 8;
        }
  const MA = inst(flight(1), tread, FA.length),
    MB = inst(flight(-1), tread, FB.length);
  g.add(MA, MB);
  const put = (I, F, t) => {
    F.forEach((f, i) => {
      const k = t > 90 ? 1 : pop(f.t, t, 0.4),
        y = -(f.n + 1) * H,
        p = spot(f.sd, f.n, f.k * P2, 0, y);
      set(I, i, ...p, SIDES[f.sd], 1, max(1e-4, k), max(1e-4, min(1.12, k)));
    });
    I.instanceMatrix.needsUpdate = true;
  };
  let lp = -9,
    wk = '';
  const TL = max(...FA.map((f) => f.t), ...FB.map((f) => f.t)) + 0.6;
  // the first flight and its mirror arrive one step at a time
  const HS = STEPS.flatMap((e, i) =>
    [1, -1].map((d) => {
      const m = new T.Mesh(join(block(e[1], e[2]).map((b) => ({ ...b, at: [b.at[0] * d, b.at[1], b.at[2]] }))), tread);
      m.castShadow = m.receiveShadow = true;
      const p = spot(0, 4, d > 0 ? -P2 + STEPS[i][0] : P2 - STEPS[i][0], OUT / 2, -5 * H);
      m.position.set(...p);
      m.rotation.y = SIDES[0];
      m.d = d;
      m.i = i;
      g.add(m);
      return m;
    }),
  );
  // glowing outlines, first the triangle and then the diamond
  const GM = [0, 1].map(() => new T.MeshBasicMaterial({ color: '#ffe2a0', transparent: true, opacity: 0, depthWrite: false, fog: false })),
    bar = (a, b, r = 0.032) => {
      const A = new T.Vector3(...a),
        B = new T.Vector3(...b),
        d = B.clone().sub(A),
        q = new T.CapsuleGeometry(r, d.length(), 4, 8);
      q.applyQuaternion(new T.Quaternion().setFromUnitVectors(UPV, d.normalize()));
      q.translate(...A.add(B).multiplyScalar(0.5).toArray());
      return { g: q };
    };
  const S4 = (u, y, o = OUT + 0.07) => spot(0, 4, u, o, y),
    TR = [S4(-2.16, -10.9), S4(0, -8.52), S4(2.16, -10.9)],
    LO = [S4(-2.12, -10.86, L + OUT + 0.07), S4(0, -13.02, L + OUT + 0.07), S4(2.12, -10.86, L + OUT + 0.07)];
  const g1 = new T.Mesh(join([bar(TR[0], TR[1]), bar(TR[1], TR[2]), bar(TR[2], TR[0])]), GM[0]),
    g2 = new T.Mesh(join([bar(TR[0], TR[1]), bar(TR[1], TR[2]), bar(TR[0], LO[0]), bar(TR[2], LO[2]), bar(LO[0], LO[1]), bar(LO[1], LO[2])]), GM[1]);
  g1.renderOrder = g2.renderOrder = 5;
  g.add(g1, g2);
  // a small lamp on every step, lit from the water up as the evening comes, so the diamonds end as lines of light
  const LQ = [],
    LA_ = [];
  for (const f of [...FA, ...FB])
    STEPS.forEach(([x, w, h], i) => {
      const up = apex(f.n, f.k + 1),
        p = spot(f.sd, f.n, f.k * P2 + (up ? x : P2 - x), OUT - 0.11, -(f.n + 1) * H + h + 0.07);
      LQ.push(...p);
      LA_.push(f.n, (i * 7.3 + f.k * 3.1 + f.n * 5.7) % 1);
    });
  for (const [y, z, x, n] of [
    [-8.8, -10.05, 8.6, 4],
    [-19.8, -5.8, 8.6, 9],
    [-26.4, -6.05, 5.2, 12],
    [0.17, -15.4, 10, 0],
  ])
    for (let i = 0; i <= 26; i++) {
      const q = ((i / 26) * 2 - 1) * x;
      if (n === 4 && abs(q) < 0) continue;
      LQ.push(q, y + 0.09, z);
      LA_.push(n, (i * 0.37) % 1);
    }
  const LG = new T.BufferGeometry();
  LG.setAttribute('position', new T.Float32BufferAttribute(LQ, 3));
  LG.setAttribute('q', new T.Float32BufferAttribute(LA_, 2));
  const LM = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      blending: T.AdditiveBlending,
      uniforms: { t: U.t, k: U.lamp, px: { value: 900 } },
      vertexShader:
        'attribute vec2 q;uniform float t,k,px;varying float a;void main(){vec4 m=viewMatrix*vec4(position,1.);float on=smoothstep(0.,1.,k*17.-(12.-q.x)-q.y*.6);a=on*(.86+.14*sin(t*(7.+q.y*5.)+q.y*60.));gl_PointSize=a>.001?clamp(px*.30/-m.z,2.5,46.):0.;gl_Position=projectionMatrix*m;gl_Position.z-=.0004*gl_Position.w;}',
      fragmentShader:
        'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float c=smoothstep(.34,.10,d),h=pow(max(0.,1.-d),2.2);gl_FragColor=vec4((vec3(1.,.90,.62)*c+vec3(1.,.50,.14)*h*.55)*a,1.);}',
    }),
    LB = new T.Points(LG, LM);
  LB.frustumCulled = false;
  LB.renderOrder = 5;
  g.add(LB);
  g.lampPx = LM.uniforms.px;
  // sinks: how far each ring has dropped, 0 to 1. wide: how far the square has opened. fin: everything is there
  g.set = (t, o) => {
    const D = [];
    let y = 0;
    for (let n = 0; n < N; n++) {
      y += H * o.k(n);
      D.push(y);
    }
    const s = o.wide,
      on = s > 0.01,
      yb = y;
    W.visible = LD.visible = RM.visible = fl.visible = on;
    MA.visible = MB.visible = on && t > o.t0 - 0.1;
    const key = s + '/' + y + '/' + o.back + '/' + o.rim;
    if (on && key !== wk) {
      wk = key;
      let i = 0;
      for (let n = 0; n < N; n++) {
        const w = Wn(n) * s,
          w2 = Wn(n + 1) * s,
          y0 = n ? D[n - 1] : 0,
          h = max(1e-4, D[n] - y0),
          c = cw(n) * s,
          l = w - w2 + 0.05;
        const side = (a, len, mid, back, hide) => {
          const r = -(w + back),
            x = sin(a) * r + cos(a) * mid,
            z = cos(a) * r - sin(a) * mid;
          hide ? set(W, i, 0, -90, 0, 0, 1e-4, 1e-4, 1e-4) : set(W, i, x, -y0, z, a, len, h, 1);
          hide === 1 ? set(LD, i, 0, -90, 0, 0, 1e-4, 1e-4, 1e-4) : set(LD, i, x, -D[n], z, a, len, 0.15, l);
          i++;
        };
        side(-PI / 2, 2 * w, 0, 0);
        side(PI / 2, 2 * w, 0, 0);
        side(PI, 2 * w, 0, 0);
        side(0, 2 * c, 0, 0, o.back >= 1 && n < 12 ? 1 : o.back >= 1 ? 2 : 0);
        side(0, w - c + 0.3, -(w + c - 0.3) / 2, 0);
        side(0, w - c + 0.3, (w + c - 0.3) / 2, 0);
      }
      W.instanceMatrix.needsUpdate = LD.instanceMatrix.needsUpdate = true;
      fl.position.y = -yb + 0.001;
      fl.scale.set(Wn(N) * s, 1, Wn(N) * s);
      const rk = o.rim;
      RM.visible = rk > 0.01;
      [0, PI / 2, PI, -PI / 2].forEach((a, j) => {
        const r = W0 - 0.07,
          q = 3.2 * rk + 0.07,
          len = j % 2 ? 2 * r : 2 * (r + q);
        set(RM, j, -sin(a) * r, 0.13, -cos(a) * r, a + PI, len, 0.4, q);
      });
      RM.instanceMatrix.needsUpdate = true;
    }
    const yf = on ? yb : 0;
    sh.visible = bot.visible = o.dug > 0.05 && yf < 29;
    if (sh.visible) {
      sh.position.y = -yf;
      sh.scale.y = max(0.01, (on ? 31 : o.dug) - yf);
      bot.position.y = on ? -max(29, yf + 0.05) : -o.dug;
    }
    cb.forEach((c, j) => {
      c.visible = o.curb > 0.01 && !o.fin;
      c.scale.setScalar(max(0.01, o.curb));
      c.position.y = on ? -yb : j ? -o.slab : 0;
    });
    const tp = min(t, TL);
    if (tp !== lp) {
      lp = tp;
      put(MA, FA, t);
      put(MB, FB, t);
    }
    const hero = t > o.t0 - 0.1 && t < o.t1;
    HS.forEach((m) => {
      const a = (m.d > 0 ? o.ta : o.tb) + m.i * o.ts,
        k = pop(a, t, 0.3);
      m.visible = hero && k > 0;
      m.scale.set(1, max(0.001, k), max(0.001, min(k, 1.1)));
    });
    g1.visible = o.g1 > 0.01;
    GM[0].opacity = o.g1;
    g2.visible = o.g2 > 0.01;
    GM[1].opacity = o.g2;
    LB.visible = o.lamp > 0.001;
  };
  g.add(...cb);
  g.steps = steps;
  g.flights = FA.length + FB.length;
  return g;
}
// ways down: at the foot of one flight is the head of the next, so a person can zigzag from the rim to the water
export function ways(count, seed) {
  const R = rng(seed),
    A = [];
  while (A.length < count) {
    const sd = A.length % 3,
      P = [];
    let k = floor(R() * 15) - 7,
      n = 0;
    if (!apex(0, k)) {
      k++;
    }
    if (!apex(0, k) || !(fits(0, k) || fits(0, k - 1))) continue;
    let ok = true;
    const c = spot(sd, 0, k * P2, -0.9, 0.13);
    P.push(c);
    for (n = 0; n < N - 1; n++) {
      let d = R() < 0.5 ? 1 : -1;
      const can = (q) => (q > 0 ? fits(n, k) : fits(n, k - 1));
      if (!can(d)) d = -d;
      if (!can(d)) {
        ok = false;
        break;
      }
      const o = OUT / 2;
      P.push(spot(sd, n, k * P2, o, -n * H), spot(sd, n, (k + d * 0.92) * P2, o, -(n + 1) * H));
      k += d;
    }
    if (!ok && P.length < 9) continue;
    const S = [0];
    for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]));
    A.push({ P, S, L: S.at(-1), sd, ph: R() * 99, dir: R() < 0.5 ? 1 : -1, at: R() });
  }
  return A;
}
// where someone is, s metres along a way; or where that way meets a height
export const along = (w, s) => {
  s = cl(s, 0, w.L - 0.01);
  let i = 0;
  while (i < w.S.length - 2 && s > w.S[i + 1]) i++;
  const a = w.P[i],
    b = w.P[i + 1],
    k = (s - w.S[i]) / (w.S[i + 1] - w.S[i] || 1);
  return { x: mix(a[0], b[0], k), y: mix(a[1], b[1], k), z: mix(a[2], b[2], k), a: Math.atan2(-(b[2] - a[2]), b[0] - a[0]) };
};
export const meet = (w, y) => {
  for (let i = 0; i < w.P.length - 1; i++) {
    const a = w.P[i][1],
      b = w.P[i + 1][1];
    if (b <= y && a > y) return w.S[i] + ((w.S[i + 1] - w.S[i]) * (a - y)) / (a - b);
  }
  return w.L;
};
