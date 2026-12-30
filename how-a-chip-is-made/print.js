// Printing: the station where the wafer is coated and light shrinks a pattern onto it (in centimetres), and the magnified block where one field is washed, etched, filled, polished and stacked a hundred times.
import { T, sin, cos, PI, TAU, D, min, max, abs, hypot, floor, cl, mix, ease, out, pop, rng, join, rb, vc, B, C, limb } from '../shared/kit.js';
import { noisy, metal, matte, glow, NO, boxes, bevel, flare, beamMat, tube, mat4, waferMat, waferGeo, RW, FLD, ORDER } from './look.js';
import { w, ws, we } from '../shared/player.js';
const gau = (x) => Math.exp(-x * x),
  V3 = T.Vector3,
  lathe = (P, n = 48, a = 0, b = TAU) =>
    new T.LatheGeometry(
      P.map((p) => new T.Vector2(...p)),
      n,
      a,
      b,
    );
export const PX = [175, 0, 30],
  CELL0 = 67; // where the station stands; the first field that is printed
// when each field is flashed: three slow ones on the words, then quicker
export const FL = (() => {
  const a = [w(4, 'flashed') + 0.12, w(4, 'again') + 0.06, w(4, 'again', 2) + 0.06, w(4, 'one') + 0.02];
  let t = a[3],
    d = 0.3;
  while (t < we(4) - 0.12) {
    d = max(0.17, d * 0.9);
    t += d;
    a.push(t);
  }
  return a;
})();
const i0 = ORDER.findIndex((o) => o.id >= CELL0);
export const cellAt = (k) => ORDER[min(ORDER.length - 1, i0 + max(0, k))];
export const nHit = (t) => {
  let n = 0;
  while (n < FL.length && FL[n] <= t) n++;
  return n - 1;
};
// half the width of the beam at each height, mask to wafer
const LV = [
    [62, 7],
    [52, 8],
    [42, 7.3],
    [31, 5.6],
    [21, 3.9],
    [12, 2.7],
    [0.2, 1.25],
  ],
  wide = (y) => {
    for (let i = 0; i < LV.length - 1; i++) {
      const [a, p] = LV[i],
        [b, q] = LV[i + 1];
      if (y >= b) return mix(q, p, cl((y - b) / (a - b)));
    }
    return 1.25;
  };
function maskArt() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d'),
    R = rng(88);
  x.fillStyle = '#05060c';
  x.fillRect(0, 0, 512, 512);
  x.fillStyle = '#fff';
  const blk = (X, Y, W, H, k) => {
    if (k === 0) for (let i = 0; i < W - 6; i += 11) x.fillRect(X + i, Y, 5, H);
    else if (k === 1) for (let i = 0; i < H - 6; i += 11) x.fillRect(X, Y + i, W, 5);
    else if (k === 2) for (let i = 0; i < W - 10; i += 16) for (let j = 0; j < H - 10; j += 16) x.fillRect(X + i, Y + j, 9, 9);
    else
      for (let i = 0; i < H - 8; i += 13) {
        const a = R() * W * 0.5;
        x.fillRect(X + a, Y + i, W * (0.3 + R() * 0.3), 6);
        x.fillRect(X + a, Y + i, 6, 13);
      }
  };
  for (const b of [
    [34, 34, 198, 150, 2],
    [34, 200, 198, 110, 0],
    [250, 34, 110, 110, 3],
    [376, 34, 102, 110, 1],
    [250, 160, 228, 70, 1],
    [250, 246, 70, 150, 3],
    [336, 246, 142, 150, 2],
    [34, 326, 90, 152, 3],
    [140, 326, 92, 152, 1],
    [250, 412, 228, 66, 0],
  ])
    blk(...b);
  x.lineWidth = 8;
  x.strokeStyle = '#fff';
  x.strokeRect(12, 12, 488, 488);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export function station(low) {
  const g = new T.Group();
  g.position.set(...PX);
  const st = new T.Group();
  g.add(st);
  // the table: granite, rails, and the plate the wafer rides on
  g.add(
    boxes(
      [
        { at: [0, -14, 0], size: [150, 12, 110], c: '#3c434e' },
        ...[-1, 1].map((s) => ({ at: [0, -6.6, s * 24], size: [140, 2.8, 7], c: '#b4bcc5' })),
        ...[-1, 1].map((s) => ({ at: [0, -23, s * 40], size: [120, 7, 9], c: '#2c313a' })),
      ],
      bevel(new T.MeshStandardMaterial({ roughness: 0.3, metalness: 0.45 }), 0.7, [0.16, 0.16, 0.16, 0.16]),
    ),
  );
  st.add(
    boxes(
      [
        { at: [0, -3.4, 0], size: [44, 3.6, 44], c: '#9099a5' },
        { at: [0, -5.6, 0], size: [26, 1.6, 62], c: '#c3cedb' },
        { at: [-21.4, -1.1, 0], size: [1.2, 1.3, 42], c: '#dfe9f6' },
        ...[-19, -9.5, 9.5, 19]
          .flatMap((a) => [
            [a, 19.4],
            [a, -18.6],
            [-18.6, a * 0.98],
            [19.4, a * 0.98],
          ])
          .map(([x, z]) => ({ at: [x, -1.5, z], size: [1.3, 0.5, 1.3], c: '#e8d6a8' })),
        { at: [0, -3.2, 22.3], size: [30, 1.2, 0.7], c: '#1f252e' },
        { at: [-9, -3.2, 22.7], size: [5, 0.5, 0.2], c: '#8fe0ff' },
        { at: [0, -1.1, -21.4], size: [42, 1.3, 1.2], c: '#dfe9f6' },
      ],
      bevel(new T.MeshStandardMaterial({ roughness: 0.26, metalness: 0.75 }), 0.35, [0.3, 0.3, 0.3, 0.1]),
    ),
  );
  {
    const c = new T.Mesh(
      lathe(
        [
          [0, 0],
          [15.8, 0],
          [16.2, -0.3],
          [16.2, -1.7],
          [0, -1.7],
        ],
        96,
      ),
      matte('#343b48', 0.35, { metalness: 0.3 }, [0.6, 0.6, 0.6, 0.1]),
    );
    c.receiveShadow = true;
    st.add(c);
    const pn = [];
    for (let i = 0; i < 3; i++) {
      const a = (i * TAU) / 3 + 0.6;
      pn.push({ at: [cos(a) * 16.9, -0.6, sin(a) * 16.9], size: [1.2, 1.9, 1.2], r: [0, -a, 0], c: '#ffd27a' });
    }
    st.add(boxes(pn, bevel(new T.MeshStandardMaterial({ metalness: 0.8, roughness: 0.3 }), 0.2)));
  }
  // the lens column, open at the front: rings of steel, thick glass, and the mask on top
  const OP = new T.Group();
  g.add(OP);
  const glass = new T.MeshStandardMaterial({
      color: '#ceddf7',
      roughness: 0.02,
      metalness: 0.0,
      transparent: true,
      opacity: 0.2,
      envMapIntensity: 3.2,
      depthWrite: false,
      side: T.DoubleSide,
    }),
    rs = metal('#b8bfc7', 0.26, { side: T.DoubleSide }, [0.4, 2, 0.4, 0.1]),
    dk = metal('#575f6a', 0.42, { side: T.DoubleSide }, [0.4, 0.4, 0.4, 0.14]);
  for (const [y, r] of [
    [52, 11.2],
    [42, 10.6],
    [31, 8.6],
    [21, 6.4],
    [12, 4.8],
  ]) {
    const h = r * 0.2,
      P = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      P.push([r * u, h * (1 - u * u) + 0.4]);
    }
    for (let i = 14; i >= 0; i--) {
      const u = i / 14;
      P.push([r * u, -h * (1 - u * u) - 0.4]);
    }
    const m = new T.Mesh(lathe(P, 64), glass);
    m.position.y = y;
    m.renderOrder = 3;
    OP.add(m);
    const q = new T.Mesh(
      lathe(
        [
          [r - 0.15, -1.1],
          [r + 1.1, -1.1],
          [r + 1.1, 1.1],
          [r - 0.15, 1.1],
          [r - 0.15, -1.1],
        ],
        72,
      ),
      rs,
    );
    q.position.y = y;
    q.castShadow = true;
    OP.add(q);
  }
  {
    const P = [
        [6.6, 9],
        [6.6, 17],
        [8.6, 18],
        [8.6, 26],
        [11, 27.5],
        [11, 37],
        [13.2, 38.5],
        [13.2, 57],
        [13.9, 57],
        [13.9, 38],
        [11.7, 36.7],
        [11.7, 27],
        [9.3, 25.6],
        [9.3, 17.5],
        [7.3, 16.5],
        [7.3, 9],
        [6.6, 9],
      ],
      b = new T.Mesh(lathe(P, 72, PI / 2 + 0.05, PI - 0.1), dk);
    b.castShadow = true;
    b.receiveShadow = true;
    OP.add(b);
  }
  OP.add(
    boxes(
      [
        ...[-1, 1].map((s) => ({ at: [s * 25, 30, -17], size: [5, 82, 6], c: '#525b67' })),
        { at: [0, 68, -17], size: [56, 5, 7], c: '#525b67' },
        { at: [-16.5, 62, 0], size: [13, 1.6, 26], c: '#99a1ac' },
        { at: [16.5, 62, 0], size: [13, 1.6, 26], c: '#99a1ac' },
        { at: [0, 62, -12.5], size: [46, 1.6, 5], c: '#99a1ac' },
        ...[-1, 1].map((s) => ({ at: [s * 8.7, 62.6, 0], size: [2.2, 2.6, 19], c: '#d4deea' })),
        { at: [0, 62.6, 8.8], size: [19, 2.2, 1.8], c: '#d4deea' },
      ],
      bevel(new T.MeshStandardMaterial({ roughness: 0.34, metalness: 0.6 }), 0.4, [0.2, 0.2, 0.2, 0.1]),
    ),
  );
  const art = maskArt(),
    mk = new T.Mesh(new T.PlaneGeometry(15.6, 15.6), new T.MeshBasicMaterial({ map: art, color: '#8a6cff', side: T.DoubleSide, fog: false }));
  mk.rotation.x = -PI / 2;
  mk.position.y = 62.3;
  OP.add(mk);
  // the light: down to the mask, then shrinking to the wafer
  const BM = beamMat('#6d4dff', 0.5),
    pyr = (k) => {
      const p = [],
        n = [],
        uv = [],
        N = LV.length;
      for (let s = 0; s < 4; s++) {
        const a = (s * PI) / 2 + PI / 4,
          b = a + PI / 2,
          q = 1.4142 * k;
        for (let i = 0; i < N - 1; i++) {
          const [y0, h0] = LV[i],
            [y1, h1] = LV[i + 1],
            P = [
              [cos(a) * h0 * q, y0, sin(a) * h0 * q],
              [cos(b) * h0 * q, y0, sin(b) * h0 * q],
              [cos(b) * h1 * q, y1, sin(b) * h1 * q],
              [cos(a) * h1 * q, y1, sin(a) * h1 * q],
            ],
            m = (a + b) / 2,
            v = [1 - y0 / 62, 1 - y0 / 62, 1 - y1 / 62, 1 - y1 / 62];
          for (const j of [0, 1, 2, 0, 2, 3]) {
            p.push(...P[j]);
            n.push(cos(m), 0, sin(m));
            uv.push(0, v[j]);
          }
        }
      }
      const G = new T.BufferGeometry();
      G.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      G.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
      G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      return G;
    };
  const cone = new T.Mesh(pyr(1), BM);
  cone.renderOrder = 5;
  const core = new T.Mesh(pyr(0.55), BM);
  core.renderOrder = 5;
  g.add(cone, core);
  const LM = beamMat('#7a5cff', 0.5),
    lamp = tube([0, 112, 0], [0, 62.4, 0], 9.4, 8.4, LM, 4);
  lamp.rotation.y = PI / 4;
  g.add(lamp);
  const gh = [];
  for (let i = 0; i < 5; i++) {
    const m = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.MeshBasicMaterial({
        map: art,
        color: '#9f86ff',
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        side: T.DoubleSide,
        fog: false,
      }),
    );
    m.rotation.x = -PI / 2;
    m.renderOrder = 6;
    g.add(m);
    gh.push(m);
  }
  const spot = flare('#a48bff', 16, 0, true),
    top = flare('#8f74ff', 46, 0);
  spot.position.y = 0.6;
  top.position.y = 64;
  g.add(spot, top);
  // the clean beam that answers "with light"
  const CB = beamMat('#e0e4f7', 0.5),
    cb = tube([0, 120, 0], [0, 0.15, 0], 7.5, 7.5, CB, 48);
  g.add(cb);
  const cs = flare('#e0e4f7', 52, 0, true);
  cs.position.y = 0.8;
  g.add(cs);
  const disc = new T.Mesh(new T.CircleGeometry(7.4, 64), beamMat('#e0e4f7', 0.6));
  disc.material.uniforms.flat_.value = 1;
  disc.rotation.x = -PI / 2;
  disc.position.y = 0.24;
  disc.renderOrder = 5;
  g.add(disc);
  // the arm that drops the coating
  const arm = new T.Group();
  {
    const m = new T.Mesh(
      join([
        { g: C(1.6, 2, 26, 20), c: '#9fa7b2', at: [-27, 3, 0] },
        { g: rb(29, 1.7, 2.4, 0.6, 0.2), c: '#c4d0de', at: [-13.6, 14.6, 0] },
        { g: C(0.62, 0.62, 4.4, 16), c: '#d8e2ee', at: [0, 13.2, 0] },
        { g: C(0.55, 0.22, 1.7, 16), c: '#ff9d6a', at: [0, 10.2, 0] },
      ]),
      noisy(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.7 }), [0.5, 0.5, 0.5, 0.08]),
    );
    m.castShadow = true;
    arm.add(m);
  }
  g.add(arm);
  const dm = new T.MeshStandardMaterial({ color: '#ff8a5e', roughness: 0.05, metalness: 0, emissive: '#7a2414', envMapIntensity: 1.6 }),
    drop = new T.Mesh(new T.SphereGeometry(0.95, 24, 18), dm);
  g.add(drop);
  // a hammer and chisel: the wrong tool
  const ch = new T.Group();
  {
    const m = new T.Mesh(
      join([
        { g: C(0.62, 0.62, 9, 8), c: '#acb4be', at: [0, 9, 0] },
        { g: new T.CylinderGeometry(0.62, 0.14, 4.4, 4), c: '#dfe8f2', at: [0, 2.3, 0], s: [1.5, 1, 0.55] },
        { g: C(1.05, 0.85, 5.6, 16), c: '#b4552b', at: [0, 14.6, 0] },
        { g: C(1.2, 1.2, 0.7, 16), c: '#c7d2df', at: [0, 17.6, 0] },
      ]),
      noisy(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.55 }), [1, 1, 1, 0.12]),
    );
    m.castShadow = true;
    ch.add(m);
  }
  const mal = new T.Group();
  {
    const m = new T.Mesh(
      join([
        { g: C(2.7, 2.7, 8.4, 24), r: [0, 0, PI / 2], c: '#b98046', at: [0, 0, 0] },
        { g: C(2.78, 2.78, 0.7, 24), r: [0, 0, PI / 2], c: '#8a5a2c', at: [-3.3, 0, 0] },
        { g: C(2.78, 2.78, 0.7, 24), r: [0, 0, PI / 2], c: '#8a5a2c', at: [3.3, 0, 0] },
        { g: C(0.8, 0.95, 18, 16), r: [PI / 2, 0, 0], c: '#d9a869', at: [0, 0, 9] },
      ]),
      noisy(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), [0.5, 3, 3, 0.16]),
    );
    m.castShadow = true;
    mal.add(m);
  }
  g.add(ch, mal);
  const tp = w(4, 'pattern'),
    ts = w(4, 'shrunk'),
    tc = w(4, 'coating'),
    tn = w(3, 'nobody'),
    tl = w(3, 'light'),
    tt = w(3, 'they'),
    V = new V3();
  g.stage = (t, v) => {
    const n = nHit(t),
      a = cellAt(max(0, n)),
      b = cellAt(n + 1),
      nx = FL[n + 1] ?? t + 9,
      pv = n < 0 ? FL[0] - 9 : FL[n],
      k = n < 0 ? 1 : ease(pv + min(0.1, (nx - pv) * 0.3), max(pv + 0.12, nx - 0.06), t),
      o = ease(tp - 0.5, tp + 0.4, t);
    v.set(-mix(a.x, b.x, k) * FLD * o, 0, -mix(a.z, b.z, k) * FLD * o);
    return v;
  };
  g.hot = (v) => cone.localToWorld(v.set(0, 0.2, 0));
  g.set = (t, U) => {
    g.stage(t, V);
    st.position.copy(V);
    const n = nHit(t),
      h = n < 0 ? 9 : t - FL[n],
      fl = Math.exp(-h * (n < 3 ? 4.2 : 7)),
      on = ease(tp - 0.12, tp + 0.45, t),
      go = ease(ts - 0.15, w(4, 'tiny') + 0.4, t);
    {
      const o = ease(tc + 0.55, tp + 0.05, t);
      OP.visible = o > 0.001;
      OP.position.y = (1 - o) * 95;
    }
    const kl = 1 - ease(FL.at(-1) + 0.1, FL.at(-1) + 0.55, t);
    mk.material.color.setRGB(0.3 + 1.2 * on + 1.6 * fl, 0.24 + 0.9 * on + 1.2 * fl, 0.62 + 2.3 * on + 2 * fl);
    LM.uniforms.k.value = 0.34 * on + 0.5 * fl;
    lamp.visible = on > 0.01;
    cone.visible = core.visible = go > 0.001;
    BM.uniforms.k.value = (0.17 + 0.42 * fl) * (t < FL[0] ? 1 : 0.8 + 0.2 * fl) * kl;
    BM.uniforms.hi.value = go >= 1 ? 1.01 : go;
    BM.uniforms.t.value = t;
    gh.forEach((m, i) => {
      const u = t < FL[0] ? cl(go * 1.0 - i * 0.13) : (t * 0.9 + i / 5) % 1,
        y = mix(62, 0.4, u);
      m.visible = go > 0.01 && u > 0.01 && (t < FL[0] || t < FL[3]);
      m.position.y = y;
      m.scale.setScalar(wide(y));
      m.material.opacity = (t < FL[0] ? 0.95 - 0.16 * i : 0.5) * cl(u * 8) * (t < FL[0] ? 1 : cl((1 - u) * 6));
    });
    spot.set(go >= 1 ? (0.3 + 1.1 * fl) * kl : 0, 9 + 6 * fl);
    top.set(0.5 * on + 0.5 * fl, 44);
    const c = n < 0 ? null : cellAt(n);
    U.uFl.value = n < 0 ? 0 : 0.12 + 1.25 * fl;
    if (c) U.uHot.value.set(c.x, c.z);
    else U.uHot.value.set(99, 99);
    U.uA.value = CELL0;
    U.uB.value = n < 0 ? -1 : c.id;
    const cbk = ease(tl - 0.18, tl + 0.12, t) * (1 - ease(tc - 0.55, tc - 0.1, t));
    cb.visible = disc.visible = cbk > 0.004;
    CB.uniforms.k.value = 0.24 * cbk;
    CB.uniforms.t.value = t;
    CB.uniforms.lo.value = 0;
    CB.uniforms.hi.value = t < tl + 0.1 ? ease(tl - 0.3, tl + 0.05, t) + 0.001 : 1.01;
    disc.material.uniforms.k.value = 0.5 * cbk * ease(tl, tl + 0.12, t);
    cs.set(0.26 * cbk * ease(tl - 0.05, tl + 0.15, t));
    const ai = ease(tc - 0.75, tc - 0.12, t) * (1 - ease(tc + 1.0, tc + 1.75, t));
    arm.visible = ai > 0.001;
    arm.rotation.y = (1 - ai) * -1.9;
    arm.position.set(-27 + 27, 0, 0);
    arm.position.set(0, 0, 0);
    {
      const p = (1 - ai) * 1.9;
      arm.position.set(-27 + 27 * cos(p), 0, -27 * sin(p) * 1);
      arm.rotation.y = p;
    }
    const df = (t - (tc - 0.12)) / 0.24;
    drop.visible = ai > 0.9 && df < 1 && t > tc - 0.45;
    drop.position.set(0, df < 0 ? 9.0 - 0.3 * cl((t - tc + 0.45) / 0.3) : 8.7 - 8.6 * df * df, 0);
    const ds = df < 0 ? 0.35 + 0.65 * cl((t - tc + 0.45) / 0.3) : 1;
    drop.scale.set(ds * (1 - 0.15 * cl(df)), ds * (1 + 0.3 * cl(df)), ds * (1 - 0.15 * cl(df)));
    U.uFilm.value = t < tc + 0.1 ? 0 : 0.1 + 0.9 * out(tc + 0.1, tc + 1.5, t);
    U.uT.value = t;
    const ci = ease(tn - 0.95, tn - 0.25, t) * (1 - ease(tt - 0.05, tt + 0.55, t));
    ch.visible = mal.visible = ci > 0.001;
    const tapk = 0.8 * gau((t - tn - 0.42) * 7);
    ch.position.set(-2 + (1 - ci) * -18, 1.1 + (1 - ci) * 34, 2 + (1 - ci) * 10);
    ch.rotation.set(0, 0, 0.34 + (1 - ci) * 0.4);
    const ml = ease(tn - 0.2, tn + 0.12, t) * (1 - ease(tn + 0.12, tn + 0.42, t)) + 0.25;
    mal.position.set(-8.6 - (1 - ci) * 22 - 3.6 * ml, 23.6 + (1 - ci) * 36 + 4.5 * ml, 2 + (1 - ci) * 10);
    mal.rotation.set(0, 0, 1.9 + 0.5 * ml);
  };
  g.st = st;
  return g;
}
// how the wafer spins under the coating
export const spin = (t) => {
  const a = w(4, 'coating');
  return TAU * 9 * ease(a - 0.5, a + 2.0, t);
};
// ---- one field, magnified: lines cut into a block, filled with copper, and stacked
const H = 8,
  W0 = 1.15,
  TR = [
    [
      [-6, 8],
      [-6, 2.2],
      [-3.6, 2.2],
      [-3.6, -6.2],
    ],
    [
      [-3.2, 8],
      [-3.2, 4.6],
      [-1, 4.6],
      [-1, -3],
    ],
    [
      [-0.6, 8],
      [-0.6, 6.6],
      [1.6, 6.6],
      [1.6, -6.4],
    ],
    [
      [4, 8],
      [4, -1.2],
      [6.3, -1.2],
      [6.3, -6.4],
    ],
  ],
  IN = [
    [
      [-6.4, -0.6],
      [-6.4, -6.4],
    ],
    [
      [-1.1, -5.2],
      [-1.1, -6.6],
    ],
    [
      [6.5, 6.6],
      [6.5, 1.2],
    ],
    [
      [4, -3.4],
      [4, -6.4],
    ],
  ];
function ring(P, w, open) {
  const n = P.length,
    L = [],
    R = [],
    dir = (i) => {
      const a = P[i],
        b = P[i + 1],
        l = hypot(b[0] - a[0], b[1] - a[1]);
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    };
  for (let i = 0; i < n; i++) {
    const a = i ? dir(i - 1) : dir(0),
      b = i < n - 1 ? dir(i) : dir(n - 2);
    let nx = -a[1],
      nz = a[0];
    if (i && i < n - 1) {
      nx -= b[1];
      nz += b[0];
    }
    const e = i === 0 && !open ? -1 : i === n - 1 ? 1 : 0,
      ex = e * b[0],
      ez = e * b[1];
    L.push([P[i][0] + (nx * w) / 2 + (ex * w) / 2, P[i][1] + (nz * w) / 2 + (ez * w) / 2]);
    R.push([P[i][0] - (nx * w) / 2 + (ex * w) / 2, P[i][1] - (nz * w) / 2 + (ez * w) / 2]);
  }
  return [L, R];
}
export const BLK = (() => {
  const v = (q) => new T.Vector2(q[0], -q[1]),
    ex = (s, b = 0.05) => {
      const g = new T.ExtrudeGeometry(s, {
        depth: 1 - 2 * b,
        bevelEnabled: true,
        bevelThickness: b,
        bevelSize: b,
        bevelOffset: -b,
        bevelSegments: 1,
        curveSegments: 2,
      });
      g.rotateX(-PI / 2);
      g.translate(0, b, 0);
      return g;
    };
  const o = [[-H, H]];
  for (const p of TR) {
    let [a, b] = ring(p, W0, true);
    if (a[0][0] > b[0][0]) [a, b] = [b, a];
    o.push(...a, ...b.slice().reverse());
  }
  o.push([H, H], [H, -H], [-H, -H]);
  const K = new T.Shape(o.map(v)),
    holes = IN.map((p) => {
      const [a, b] = ring(p, W0);
      return [...a, ...b.reverse()];
    });
  K.holes = holes.map((q) => new T.Path(q.map(v)));
  const Wg = TR.map((p) => {
    const [a, b] = ring(p, W0, true);
    return [...a, ...b.reverse()];
  })
    .concat(holes)
    .map((q) => ex(new T.Shape(q.map(v))));
  return {
    K: ex(K),
    W: (() => {
      const g = join(Wg.map((g) => ({ g })));
      g.deleteAttribute('color');
      return g;
    })(),
    h: H,
  };
})();
export const LY = 1.5;
export function etch(low) {
  const g = new T.Group(),
    R = rng(909),
    K = BLK.K,
    W = BLK.W,
    add = (q, m, s = true) => {
      const x = new T.Mesh(q, m);
      x.castShadow = x.receiveShadow = s;
      g.add(x);
      return x;
    };
  const di = () => noisy(new T.MeshStandardMaterial({ color: '#7f8792', roughness: 0.3, metalness: 0.1 }), [0.7, 2.4, 0.7, 0.09]),
    cu = () =>
      noisy(
        new T.MeshStandardMaterial({ color: '#ffb07a', roughness: 0.28, metalness: 1, emissive: '#8a3410', emissiveIntensity: 0.55 }),
        [1.3, 1.3, 1.3, 0.12],
      );
  g.add(
    boxes(
      [{ at: [0, -3.5, 0], size: [16, 7, 16], c: '#50555d' }],
      bevel(new T.MeshStandardMaterial({ roughness: 0.3, metalness: 0.55 }), 0.1, [0.5, 0.5, 0.5, 0.14]),
    ),
  );
  const KD = add(K, di()),
    wm = di();
  wm.color.set('#a2a9b4');
  wm.emissive.set('#7a3cff');
  const WD = add(W, wm),
    CM = cu(),
    WC = add(W, CM);
  KD.scale.y = LY;
  // the coating: amber and see-through; where light landed it glows, then washes off
  const rm = new T.MeshStandardMaterial({
      color: '#ff8d62',
      roughness: 0.12,
      transparent: true,
      opacity: 0.8,
      emissive: '#7a2412',
      emissiveIntensity: 0.35,
      envMapIntensity: 1.5,
    }),
    KR = add(K, rm);
  const wp = [new T.Plane(new V3(1, 0, 0), 9)],
    xm = new T.MeshStandardMaterial({ color: '#b79cff', roughness: 0.2, emissive: '#6a35ff', emissiveIntensity: 1.4, clippingPlanes: wp }),
    WR = add(W, xm);
  KR.position.y = WR.position.y = LY;
  KR.scale.y = WR.scale.y = 0.9;
  // the wash: a rolling sheet of clear liquid
  const wv = (() => {
    const n = 60,
      m = 48,
      q = new T.PlaneGeometry(9, 17.6, n, m);
    q.rotateX(-PI / 2);
    const M = new T.MeshStandardMaterial({
        color: '#b9ddf7',
        roughness: 0.04,
        metalness: 0.1,
        transparent: true,
        opacity: 0.42,
        envMapIntensity: 3,
        side: T.DoubleSide,
        depthWrite: false,
      }),
      U = { t: { value: 0 } };
    M.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { wt: U.t });
      const f = `uniform float wt;${NO}\nfloat wh(vec2 p){float e=smoothstep(-4.5,-3.6,p.x)*smoothstep(4.5,2.0,p.x);return e*(.55+1.25*exp(-pow((p.x-2.4)*1.1,2.))+.55*(n3(vec3(p*.8,wt*2.2))-.5)+.22*n3(vec3(p*2.3,wt*4.)));}\n`;
      s.vertexShader =
        f +
        s.vertexShader
          .replace(
            '#include <beginnormal_vertex>',
            '#include <beginnormal_vertex>\n{float e=.12,h=wh(position.xz);objectNormal=normalize(vec3(h-wh(position.xz+vec2(e,0.)),e,h-wh(position.xz+vec2(0.,e))));}',
          )
          .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y+=wh(position.xz);');
    };
    const x = new T.Mesh(q, M);
    x.U = U;
    x.renderOrder = 4;
    x.position.y = LY + 0.12;
    g.add(x);
    return x;
  })();
  const nb = low ? 90 : 170,
    dg = new T.SphereGeometry(1, 10, 8),
    DR = new T.InstancedMesh(dg, new T.MeshStandardMaterial({ color: '#cee6f7', roughness: 0.05, metalness: 0.2, envMapIntensity: 2.4 }), nb),
    dd = [];
  for (let i = 0; i < nb; i++) dd.push([R(), R(), R(), R()]);
  DR.frustumCulled = false;
  g.add(DR);
  // the gas: a violet rain of tiny streaks that only bites where the coating is gone
  const ng = low ? 380 : 760,
    gm = new T.MeshBasicMaterial({
      color: new T.Color('#9d7bff').multiplyScalar(1.5),
      transparent: true,
      opacity: 0.75,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
    GS = new T.InstancedMesh(new T.CylinderGeometry(0.035, 0.012, 1, 5), gm, ng),
    gd = [],
    P = [...TR, ...IN];
  for (let i = 0; i < ng; i++) {
    if (i % 3) {
      const p = P[floor(R() * P.length)],
        k = floor(R() * (p.length - 1)),
        u = R();
      gd.push([mix(p[k][0], p[k + 1][0], u) + (R() - 0.5) * 0.7, mix(p[k][1], p[k + 1][1], u) + (R() - 0.5) * 0.7, R(), 1, 0.6 + R() * 0.8]);
    } else gd.push([(R() * 2 - 1) * 7.8, (R() * 2 - 1) * 7.8, R(), 0, 0.6 + R() * 0.8]);
  }
  GS.frustumCulled = false;
  GS.renderOrder = 6;
  g.add(GS);
  const haze = flare('#7a4dff', 34, 0);
  haze.position.set(0, 6, 0);
  g.add(haze);
  // extra copper on top, and the pad that polishes it away
  const op = [new T.Plane(new V3(-1, 0, 0), 9)],
    om = cu();
  om.clippingPlanes = op;
  om.roughness = 0.42;
  const OV = add(rb(15.96, 0.7, 15.96, 0.1, 0.06), om);
  OV.position.y = LY;
  const pad = new T.Group();
  {
    const m = new T.Mesh(
      join([
        { g: C(12.5, 12.5, 0.9, 72), c: '#cfd8e2', at: [0, 0.45, 0] },
        { g: C(12.7, 12.7, 1.6, 72), c: '#6d7683', at: [0, 1.7, 0] },
        { g: C(11.4, 12.2, 0.8, 72), c: '#a0a9b4', at: [0, 2.9, 0] },
        { g: C(3, 3.4, 16, 32), c: '#c0c6ce', at: [0, 11, 0] },
        ...Array.from({ length: 8 }, (_, i) => ({ g: C(0.5, 0.5, 0.5, 6), c: '#e6edf5', at: [cos((i * PI) / 4) * 9, 3.5, sin((i * PI) / 4) * 9] })),
      ]),
      noisy(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.6 }), [0.5, 0.5, 0.5, 0.1]),
    );
    m.castShadow = true;
    pad.add(m);
  }
  g.add(pad);
  // the layers that follow, drawn top first so the hidden ones cost nothing. Each is a plate and its copper, turned a quarter from the one below
  const NL = 99,
    KI = new T.InstancedMesh(K, di(), NL),
    WI = new T.InstancedMesh(W, CM, NL);
  for (const I of [KI, WI]) {
    I.frustumCulled = false;
    I.castShadow = I.receiveShadow = true;
    g.add(I);
  }
  const T0 = w(6, 'start') - 0.1,
    T1 = w(6, 'hundred') + 0.12,
    hy = [LY],
    tl = [];
  for (let i = 0; i < NL; i++) {
    const h = i < 1 ? LY : max(0.4, LY * Math.exp(-i * 0.42));
    hy.push(hy[i] + h);
    tl.push(T0 + (T1 - T0 - 0.12) * (i / (NL - 1)) ** 0.42);
  }
  g.top = (t) => {
    let y = LY;
    for (let i = 0; i < NL && t > tl[i]; i++) y = mix(y, hy[i + 1], ease(tl[i], tl[i] + 0.3, t));
    return y;
  };
  g.H = hy[NL];
  const shade = new T.Color();
  for (let i = 0; i < NL; i++) {
    KI.setColorAt(NL - 1 - i, shade.set(['#ffffff', '#e4ecff', '#dce2ef', '#f4ecff'][i % 4]));
  }
  // the count
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 128;
  const cx = cv.getContext('2d'),
    ct = new T.CanvasTexture(cv);
  ct.colorSpace = T.SRGBColorSpace;
  let cn = -1;
  const num = new T.Sprite(new T.SpriteMaterial({ map: ct, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false }));
  num.renderOrder = 9;
  g.add(num);
  const write = (n) => {
    if (n === cn) return;
    cn = n;
    cx.clearRect(0, 0, 512, 128);
    cx.fillStyle = '#fff';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.font = '800 85px Manrope,system-ui,sans-serif';
    cx.shadowColor = 'rgba(8,20,36,.7)';
    cx.shadowBlur = 9;
    cx.fillText('Layer ' + n, 256, 67);
    ct.needsUpdate = true;
  };
  write(1);
  // the finest lines, on the very top: too fine for the old light, right for the new
  const FN = new T.Group();
  g.add(FN);
  FN.position.y = g.H;
  const nl = 45,
    FM = [];
  {
    FN.add(
      boxes(
        [{ at: [0, 0.05, 0], size: [15.9, 0.1, 15.9], c: '#32363c' }],
        bevel(new T.MeshStandardMaterial({ roughness: 0.16, metalness: 0.6 }), 0.04, [1, 1, 1, 0.1]),
      ),
    );
    const L = [];
    for (let i = 0; i < nl; i++) L.push({ at: [(i - 22) * 0.2, 0.17, 0], size: [0.09, 0.16, 6.4 - (i % 5) * 0.35], c: '#ffffff' });
    const m = bevel(new T.MeshStandardMaterial({ color: '#9499a1', roughness: 0.3, metalness: 0.7 }), 0.02);
    FN.add(boxes(L, m));
    for (let i = 0; i < nl; i++) {
      const q = new T.Mesh(
        new T.PlaneGeometry(0.1, L[i].size[2]),
        glow('#a78bff', 2.2, { transparent: true, blending: T.AdditiveBlending, depthWrite: false }),
      );
      q.rotation.x = -PI / 2;
      q.position.set((i - 22) * 0.2, 0.27, 0);
      q.renderOrder = 5;
      FN.add(q);
      FM.push(q);
    }
  }
  const FB = beamMat('#2f7dff', 0.5),
    fat = tube([0, 60, 0], [0, 0.26, 0], 1.5, 1.5, FB, 40),
    fs = flare('#3f8dff', 5.4, 0, true);
  fs.position.y = 0.5;
  const HB = beamMat('#7a50ff', 0.16),
    halo = tube([0, 60, 0], [0, 0.4, 0], 1.5, 0.35, HB, 24);
  FN.add(halo);
  const TB = beamMat('#a27bff', 1.5),
    thin = tube([0, 60, 0], [0, 0.26, 0], 0.34, 0.04, TB, 18),
    tf = flare('#b79bff', 1.5, 0, true),
    src = flare('#c9b3ff', 16, 0);
  src.position.y = 52;
  const patch = new T.Mesh(new T.CircleGeometry(1.5, 48), beamMat('#2f7dff', 0.8));
  patch.material.uniforms.flat_.value = 1;
  patch.rotation.x = -PI / 2;
  patch.position.y = 0.28;
  patch.renderOrder = 5;
  const smM = glow('#2a6df0', 1.0, { transparent: true, depthWrite: false }),
    smear = new T.Mesh(new T.PlaneGeometry(1, 1), smM),
    smE = new T.Mesh(new T.CircleGeometry(1.5, 48), smM);
  for (const q of [smear, smE]) {
    q.rotation.x = -PI / 2;
    q.position.y = 0.275;
    q.renderOrder = 4;
    FN.add(q);
  }
  const cB = new T.Color('#2f7dff'),
    cV = new T.Color('#8a5cff');
  FN.add(fat, fs, thin, tf, src, patch);
  g.SRC = [0, g.H + 52, 0];
  const t1 = w(5, 'washes') - 0.12,
    t2 = w(5, 'gas'),
    t3 = w(5, 'eats'),
    t4 = w(5, 'open') + 0.1,
    t5 = w(6, 'fill'),
    t6 = w(6, 'polish'),
    t7 = w(6, 'flat') + 0.12,
    tb = w(7, 'smallest'),
    tv = w(7, 'special');
  const mm = new T.Matrix4();
  g.set = (t, A) => {
    const wx = mix(-13, 14, ease(t1 - 0.25, t1 + 1.15, t));
    wv.position.x = wx;
    wv.visible = wx > -12.9 && wx < 13.9;
    wv.U.t.value = t;
    wv.material.opacity = 0.46 * cl((13.9 - wx) / 4) * cl((wx + 12.9) / 3);
    wp[0].constant = -(wx + 1.2);
    WR.visible = t < t1 + 1.2;
    xm.emissiveIntensity = 0.7 + 1.5 * Math.exp(-max(0, t - ws(5) - 0.35) * 1.6) * (t > ws(5) - 0.6 ? ease(ws(5) - 0.6, w(5, 'light') + 0.1, t) : 0);
    for (let i = 0; i < nb; i++) {
      const [a, b, c, d] = dd[i],
        u = (t * (1.1 + a) + b) % 1,
        s = 0.05 + 0.1 * c * c;
      const x = wx + 2.5 + u * 3.6 * (1 + a),
        y = LY + 1.2 + u * (2.6 * d + 1) - u * u * 4.2;
      y > LY - 1 && wv.visible && wx > -11 ? mat4(DR, i, x, y, (d * 2 - 1) * 8, s * (1 - u * 0.4)) : mat4(DR, i, 0, -99, 0, 0);
    }
    DR.instanceMatrix.needsUpdate = true;
    DR.visible = wv.visible;
    const et = ease(t3 - 0.05, t4 - 0.12, t),
      gk = ease(t2 - 0.15, t2 + 0.3, t) * (1 - ease(t4, t4 + 0.4, t));
    WD.scale.y = max(0.001, LY * (1 - et));
    WD.visible = et < 0.999;
    WD.material.emissiveIntensity = 0.9 * gk;
    GS.visible = gk > 0.01;
    gm.opacity = 0.8 * gk;
    if (GS.visible) {
      for (let i = 0; i < ng; i++) {
        const [x, z, p, o, v] = gd[i],
          lo = o ? LY * (1 - et) : LY + 0.9,
          u = (t * 1.5 * v + p) % 1,
          y = mix(17, lo, u);
        mat4(GS, i, x, y + 0.5, z, 1, 0.7 + 0.8 * v, 1);
      }
      GS.instanceMatrix.needsUpdate = true;
    }
    haze.set(0.34 * gk, 34);
    const rk = 1 - ease(t4 + 0.05, t5 + 0.1, t);
    KR.visible = rk > 0.004;
    KR.scale.y = max(0.001, 0.9 * rk);
    const fk = ease(t5 - 0.05, t5 + 0.55, t),
      ov = ease(t5 + 0.4, t6 + 0.05, t),
      pd = ease(t6 - 0.35, t7 + 0.35, t),
      px = mix(31, -34, pd);
    WC.visible = fk > 0.002;
    WC.scale.y = LY * max(0.002, fk);
    OV.visible = ov > 0.003 && px > -9;
    OV.scale.y = max(0.003, ov);
    op[0].constant = px;
    pad.visible = pd > 0.001 && pd < 0.999;
    pad.position.set(px, LY + 0.02, 0.5);
    pad.rotation.y = t * 5;
    let n = 1;
    for (let i = 0; i < NL; i++) {
      const k = cl((t - tl[i]) / 0.3);
      if (t < tl[i]) {
        mm.makeScale(0, 0, 0);
        KI.setMatrixAt(NL - 1 - i, mm);
        WI.setMatrixAt(NL - 1 - i, mm);
        continue;
      }
      n = i + 2;
      const f = 1 - (1 - k) ** 3,
        y = hy[i] + (1 - f) * (i < 2 ? 7 : 2.4);
      for (const I of [KI, WI]) mat4(I, NL - 1 - i, 0, y, 0, 1, (hy[i + 1] - hy[i]) * 0.985, 1, 0, ((i + 1) * PI) / 2, 0);
    }
    KI.instanceMatrix.needsUpdate = WI.instanceMatrix.needsUpdate = true;
    KI.visible = WI.visible = t > tl[0];
    const nk = ease(T0 + 0.05, T0 + 0.4, t) * (1 - ease(we(6) + 0.1, we(6) + 0.6, t));
    num.visible = nk > 0.01;
    num.material.opacity = nk;
    if (num.visible) write(min(100, n));
    FN.visible = t > T1;
    const sq = ease(tv - 0.28, tv + 0.22, t),
      fa = ease(tb - 0.15, tb + 0.12, t) * (1 - ease(tv + 0.12, tv + 0.3, t)),
      th = ease(tv + 0.1, tv + 0.3, t),
      wz = mix(-3.0, 3.0, ease(tb + 0.1, tv - 0.45, t)),
      wd = 1 - ease(tv - 0.3, tv + 0.02, t),
      fz = wz * (1 - sq),
      fw = mix(1, 0.12, sq),
      sx = (mix(22, 10, 1) - 22) * 0.2 * sq;
    fat.scale.set(fw, 1, fw);
    fat.position.set(sx, 30.13, fz);
    patch.scale.setScalar(fw);
    patch.position.set(sx, 0.28, fz);
    FB.uniforms.c.value.copy(cB).lerp(cV, sq);
    patch.material.uniforms.c.value.copy(FB.uniforms.c.value);
    smear.visible = smE.visible = t > tb && wd > 0.004;
    smM.opacity = 0.93 * wd * ease(tb, tb + 0.12, t);
    smear.scale.set(3, max(0.01, wz + 3), 1);
    smear.position.z = (wz - 3) / 2;
    smE.position.z = wz;
    fs.position.set(sx, 0.5, fz);
    FB.uniforms.k.value = 0.27 * fa * (1 + 1.9 * sq);
    FB.uniforms.t.value = t;
    fat.visible = patch.visible = fa > 0.004;
    patch.material.uniforms.k.value = mix(0.16, 0.7, sq) * fa;
    fs.set(0.3 * fa);
    const xi = mix(mix(10, 34, cl((t - tv - 0.12) / 1.0)), 22, ease(w(7, 'light') + 0.02, w(7, 'light') + 0.32, t)),
      li = Math.round(xi);
    thin.visible = th > 0.004;
    TB.uniforms.k.value = 1.5 * th;
    TB.uniforms.t.value = t;
    const tx = (mix(xi, li, 0.85) - 22) * 0.2;
    thin.position.x = halo.position.x = tx;
    halo.visible = th > 0.004;
    HB.uniforms.k.value = 0.16 * th;
    HB.uniforms.t.value = t * 3;
    tf.position.set(tx, 0.35, 0);
    tf.set(1.1 * th, 1.7);
    src.set(1.5 * th, 15 + 18 * ease(ws(7) + 2.6, w(7, 'machine'), t));
    src.position.x = tx;
    FM.forEach((q, i) => {
      const d = abs(i - xi);
      q.material.opacity = th * max(i >= 9.5 && i <= mix(10, 34, cl((t - tv - 0.12) / 1.0)) + 0.1 ? 0.42 : 0, Math.exp(-d * d * 1.6));
      q.visible = q.material.opacity > 0.01;
    });
  };
  g.num = num;
  return g;
}
