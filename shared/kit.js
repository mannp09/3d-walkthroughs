// Shared helpers: easing, solid shapes joined into one, many copies of one shape, paths that things ride along, and people.
import * as T from '../vendor/three/three.module.min.js';
export { T };
export const { sin, cos, PI, min, max, abs, hypot, atan2, floor, sqrt } = Math,
  TAU = PI * 2,
  D = PI / 180;
export const cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
  mix = (a, b, k) => a + (b - a) * k,
  ease = (a, b, t) => {
    const x = cl((t - a) / (b - a));
    return x * x * x * (x * (x * 6 - 15) + 10);
  },
  out = (a, b, t) => 1 - (1 - cl((t - a) / (b - a))) ** 3;
// a small overshoot, for things that pop into place
export const pop = (a, t, d = 0.45) => {
  const x = cl((t - a) / d);
  return x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
};
export const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const at = (r, a, y = 0) => new T.Vector3(r * cos(a * D), y, r * sin(a * D));
const cache = {};
export const paint = (c, o = {}) => {
  const k = c + JSON.stringify(o);
  return cache[k] || (cache[k] = new T.MeshStandardMaterial({ color: c, roughness: 0.8, metalness: 0, ...o }));
};
// push a flat outline (list of [x,z]) up from y0 to y1. Group 0 is the wall in glass, group 1 the lid
export function prism(P, y0, y1, { kind = 3, wall = paint('#e9ddc9'), top = paint('#f3efe4'), hole = null, under = false } = {}) {
  const p = [],
    n = [],
    f = [],
    ix = [],
    g = new T.BufferGeometry();
  const area = (Q) =>
      Q.reduce((s, a, i) => {
        const b = Q[(i + 1) % Q.length];
        return s + a[0] * b[1] - b[0] * a[1];
      }, 0),
    side = (Q, flip) => {
      const cw = area(Q) > 0 !== flip;
      Q.forEach((a, i) => {
        const b = Q[(i + 1) % Q.length],
          L = hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 1e-4) return;
        let nx = (b[1] - a[1]) / L,
          nz = -(b[0] - a[0]) / L;
        if (!cw) {
          nx = -nx;
          nz = -nz;
        }
        const o = p.length / 3;
        for (const [q, u] of [
          [a, 0],
          [b, L],
        ])
          for (const y of [y0, y1]) {
            p.push(q[0], y, q[1]);
            n.push(nx, 0, nz);
            f.push(u, y, L, kind);
          }
        cw ? ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2) : ix.push(o, o + 2, o + 1, o + 1, o + 2, o + 3);
      });
    };
  side(P, false);
  if (hole) side(hole, true);
  const nw = ix.length,
    V = (Q) => Q.map((a) => new T.Vector2(a[0], a[1])),
    A = V(P),
    H = hole ? [V(hole)] : [];
  if (T.ShapeUtils.isClockWise(A)) A.reverse();
  H.forEach((h) => {
    if (!T.ShapeUtils.isClockWise(h)) h.reverse();
  });
  const all = [...A, ...H.flat()],
    tri = T.ShapeUtils.triangulateShape(A, H);
  for (const up of under ? [1, -1] : [1]) {
    const o = p.length / 3;
    all.forEach((a) => {
      p.push(a.x, up > 0 ? y1 : y0, a.y);
      n.push(0, up, 0);
      f.push(0, 0, 0, 0);
    });
    tri.forEach((t) => (up > 0 ? ix.push(o + t[0], o + t[2], o + t[1]) : ix.push(o + t[0], o + t[1], o + t[2])));
  }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  g.setAttribute('aF', new T.Float32BufferAttribute(f, 4));
  g.setIndex(ix);
  g.addGroup(0, nw, 0);
  g.addGroup(nw, ix.length - nw, 1);
  const m = new T.Mesh(g, [wall, top]);
  m.castShadow = m.receiveShadow = true;
  return m;
}
// join simple shapes into one, each with its own colour
export function join(L) {
  const p = [],
    n = [],
    c = [],
    col = new T.Color(),
    M = new T.Matrix4(),
    N = new T.Matrix3(),
    v = new T.Vector3();
  for (const { g, c: cc = '#fff', at: a = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } of L) {
    const G = g.index ? g.toNonIndexed() : g;
    M.compose(new T.Vector3(...a), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...(s.length ? s : [s, s, s])));
    N.getNormalMatrix(M);
    col.set(cc);
    const P = G.attributes.position,
      Q = G.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M);
      p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize();
      n.push(v.x, v.y, v.z);
      c.push(col.r, col.g, col.b);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  return g;
}
export const vc = (o = {}) => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, ...o });
export const B = (x, y, z) => new T.BoxGeometry(x, y, z),
  C = (a, b, h, n = 12) => new T.CylinderGeometry(a, b, h, n),
  S = (r, n = 12) => new T.SphereGeometry(r, n, max(6, n >> 1));
// many copies of one shape. list: {p:Vector3|[x,y,z], a:angle, s:scale, c:colour, t:time it pops in}
const O = new T.Object3D(),
  cc = new T.Color();
export function many(g, m, L, { cast = true, recv = true } = {}) {
  const I = new T.InstancedMesh(g, m, L.length);
  I.castShadow = cast;
  I.receiveShadow = recv;
  I.frustumCulled = false;
  I.L = L;
  const put = (i, k = 1) => {
    const l = L[i],
      p = l.p.isVector3 ? l.p : { x: l.p[0], y: l.p[1], z: l.p[2] };
    O.position.set(p.x, p.y, p.z);
    O.rotation.set(0, l.a || 0, 0);
    const s = max(1e-4, (l.s ?? 1) * k);
    O.scale.set(s * (l.w || 1), s * (l.h || 1), s * (l.d || l.w || 1));
    O.updateMatrix();
    I.setMatrixAt(i, O.matrix);
  };
  L.forEach((l, i) => {
    put(i);
    if (l.c) I.setColorAt(i, cc.set(l.c));
  });
  I.put = put;
  let last = -9;
  const T0 = min(...L.map((l) => l.t ?? -9)),
    T1 = max(...L.map((l) => l.t ?? -9)) + 0.6;
  I.grow = (t) => {
    const k = cl(t, T0 - 0.01, T1);
    if (k === last) return;
    last = k;
    I.visible = t > T0;
    if (!I.visible) return;
    L.forEach((l, i) => put(i, l.t == null ? 1 : pop(l.t, t)));
    I.instanceMatrix.needsUpdate = true;
  };
  return I;
}
// a box with round corners: l along, h up, w across, sitting on the ground
export function rb(l, h, w, r = 0.06, b = 0.03) {
  const s = new T.Shape(),
    x = l / 2 - b,
    y = w / 2 - b,
    q = min(r, x, y);
  s.moveTo(-x + q, -y);
  s.lineTo(x - q, -y);
  s.quadraticCurveTo(x, -y, x, -y + q);
  s.lineTo(x, y - q);
  s.quadraticCurveTo(x, y, x - q, y);
  s.lineTo(-x + q, y);
  s.quadraticCurveTo(-x, y, -x, y - q);
  s.lineTo(-x, -y + q);
  s.quadraticCurveTo(-x, -y, -x + q, -y);
  const g = new T.ExtrudeGeometry(s, { depth: max(0.001, h - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 4 });
  g.rotateX(-PI / 2);
  g.translate(0, b, 0);
  return g;
}
// a rounded bar between two points
export const limb = (a, b, r = 0.05, r2 = r) => {
  const A = new T.Vector3(...a),
    d = new T.Vector3(...b).sub(A),
    L = max(0.001, d.length()),
    g = new T.CapsuleGeometry(r, L, 4, 9);
  if (r2 !== r) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = mix(r2 / r, 1, cl(0.5 - p.getY(i) / L));
      p.setX(i, p.getX(i) * k);
      p.setZ(i, p.getZ(i) * k);
    }
  }
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()));
  g.translate(...A.addScaledVector(d, 0.5).toArray());
  return g;
};
// a line with rounded corners that things can ride along. get(s) gives the place and heading s metres in
export function path(P, r = 1) {
  P = P.map((p) => new T.Vector3(...p));
  const q = [P[0].clone()];
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1],
      b = P[i],
      c = P[i + 1],
      k = min(r, a.distanceTo(b) * 0.48, b.distanceTo(c) * 0.48),
      u = b.clone().addScaledVector(a.clone().sub(b).normalize(), k),
      v = b.clone().addScaledVector(c.clone().sub(b).normalize(), k);
    for (let j = 0; j <= 10; j++) {
      const t = j / 10;
      q.push(
        new T.Vector3()
          .addScaledVector(u, (1 - t) ** 2)
          .addScaledVector(b, 2 * t * (1 - t))
          .addScaledVector(v, t * t),
      );
    }
  }
  q.push(P.at(-1).clone());
  return curve(q);
}
export function curve(q, shut) {
  const S = [0];
  for (let i = 1; i < q.length; i++) S.push(S[i - 1] + q[i].distanceTo(q[i - 1]));
  const L = S.at(-1),
    n = max(4, Math.ceil(L / 0.12)),
    R = [];
  let j = 0;
  for (let i = 0; i <= n; i++) {
    const s = (L * i) / n;
    while (j < S.length - 2 && S[j + 1] < s) j++;
    const h = S[j + 1] - S[j] || 1;
    R.push(q[j].clone().lerp(q[j + 1], cl((s - S[j]) / h)));
  }
  const get = (s) => {
    s = shut ? ((s % L) + L) % L : cl(s, 0, L);
    const f = (s / L) * n,
      i = min(n - 1, floor(f)),
      k = f - i,
      a = R[i],
      b = R[i + 1],
      u = shut ? R[(i - 2 + n) % n] : R[max(0, i - 2)],
      v = shut ? R[(i + 3) % n] : R[min(n, i + 3)],
      dx = v.x - u.x,
      dy = v.y - u.y,
      dz = v.z - u.z,
      h = hypot(dx, dy, dz) || 1;
    return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z: mix(a.z, b.z, k), yaw: atan2(-dz, dx), pitch: Math.asin(dy / h) };
  };
  return {
    L,
    get,
    shut,
    near: (x, z = null, y = null) => {
      let m = 1e9,
        o = 0;
      for (let i = 0; i <= n; i++) {
        const p = R[i],
          d = abs(p.x - x) + (z === null ? 0 : abs(p.z - z)) + (y === null ? 0 : abs(p.y - y));
        if (d < m - 1e-6) {
          m = d;
          o = i;
        }
      }
      return (o / n) * L;
    },
  };
}
// pull a flat outline [across, up] along a path. uv runs in metres
export function sweep(c, prof, { step = 0.25, shut = false, from = 0, to = c.L, color = '#fff' } = {}) {
  const n = max(2, Math.ceil((to - from) / step)),
    p = [],
    nn = [],
    uv = [],
    cc = [],
    K = new T.Color(color),
    F = [];
  for (let i = 0; i <= n; i++) {
    const s = from + ((to - from) * i) / n,
      q = c.get(s);
    F.push({ s, q, sx: sin(q.yaw), sz: cos(q.yaw) });
  }
  const m = shut ? prof.length : prof.length - 1,
    V = (f, k) => [f.q.x + f.sx * k[0], f.q.y + k[1], f.q.z + f.sz * k[0]];
  for (let j = 0; j < m; j++) {
    const a = prof[j],
      b = prof[(j + 1) % prof.length],
      L = hypot(b[0] - a[0], b[1] - a[1]) || 1,
      na = -(b[1] - a[1]) / L,
      nu = (b[0] - a[0]) / L;
    for (let i = 0; i < n; i++) {
      const f = F[i],
        h = F[i + 1],
        A = V(f, a),
        Q = V(f, b),
        E = V(h, a),
        G = V(h, b),
        N = (k) => [k.sx * na, nu, k.sz * na];
      const put = (v, k, u, w) => {
        p.push(...v);
        nn.push(...N(k));
        uv.push(u, w);
        cc.push(K.r, K.g, K.b);
      };
      put(A, f, f.s, 0);
      put(E, h, h.s, 0);
      put(Q, f, f.s, L);
      put(E, h, h.s, 0);
      put(G, h, h.s, L);
      put(Q, f, f.s, L);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(cc, 3));
  // make every face look outward
  const P = g.attributes.position,
    NN = g.attributes.normal,
    a = new T.Vector3(),
    b = new T.Vector3(),
    d = new T.Vector3(),
    e = new T.Vector3();
  for (let i = 0; i < P.count; i += 3) {
    a.fromBufferAttribute(P, i);
    b.fromBufferAttribute(P, i + 1);
    d.fromBufferAttribute(P, i + 2);
    e.crossVectors(b.sub(a), d.sub(a));
    if (e.dot(a.fromBufferAttribute(NN, i)) < 0) {
      for (const A of [P, NN, g.attributes.uv, g.attributes.color])
        for (let k = 0; k < A.itemSize; k++) {
          const x = A.getComponent(i + 1, k);
          A.setComponent(i + 1, k, A.getComponent(i + 2, k));
          A.setComponent(i + 2, k, x);
        }
    }
  }
  return g;
}
// people, facing +x. Cloth, skin and dark parts are kept apart so a crowd can differ
const POSE = {
  stand: {
    h: 0.92,
    l: [
      [0.02, -0.1],
      [-0.02, 0.1],
    ],
    a: [
      [0.06, 1.12, 0.27, 0.12, 0.88, 0.26],
      [-0.02, 1.12, -0.27, 0.04, 0.88, -0.27],
    ],
  },
  walk: {
    h: 0.9,
    l: [
      [0.3, -0.1],
      [-0.3, 0.1],
    ],
    a: [
      [-0.14, 1.14, 0.27, -0.12, 0.9, 0.27],
      [0.16, 1.14, -0.27, 0.3, 0.95, -0.25],
    ],
  },
  lift: {
    h: 0.9,
    lean: 0.12,
    l: [
      [0.14, -0.13],
      [-0.16, 0.13],
    ],
    a: [
      [0.24, 1.12, 0.25, 0.52, 1.08, 0.2],
      [0.24, 1.12, -0.25, 0.52, 1.08, -0.2],
    ],
  },
  reach: {
    h: 0.92,
    l: [
      [0.05, -0.1],
      [-0.05, 0.1],
    ],
    a: [
      [0.22, 1.16, 0.24, 0.5, 1.2, 0.18],
      [-0.02, 1.12, -0.27, 0.04, 0.88, -0.27],
    ],
  },
  sit: {
    h: 0.48,
    sit: 1,
    l: [
      [0.44, -0.1],
      [0.44, 0.1],
    ],
    a: [
      [0.12, 0.72, 0.25, 0.34, 0.68, 0.16],
      [0.12, 0.72, -0.25, 0.34, 0.68, -0.16],
    ],
  },
  kneel: {
    h: 0.42,
    knee: 1,
    lean: 0.1,
    l: [
      [0, -0.12],
      [0, 0.12],
    ],
    a: [
      [0.26, 0.72, 0.24, 0.52, 0.62, 0.2],
      [0.26, 0.72, -0.24, 0.52, 0.62, -0.2],
    ],
  },
};
export function folk(pose, { vest, cap } = {}) {
  const o = POSE[pose],
    h = o.h,
    ln = o.lean || 0,
    sh = h + 0.5,
    X = (y) => (ln * (y - h)) / 0.5,
    cloth = [{ g: limb([X(h + 0.08), h + 0.08, 0], [X(sh - 0.02), sh - 0.06, 0], 0.165, 0.185), s: [0.72, 1, 1] }],
    skin = [
      { g: S(0.135, 14), at: [X(sh) + 0.03, sh + 0.27, 0], s: [1, 1.1, 0.92] },
      { g: C(0.05, 0.06, 0.14, 8), at: [X(sh), sh + 0.1, 0] },
    ],
    dark = [{ g: S(0.15, 14), c: '#2a1d17', at: [X(sh) - 0.02, sh + 0.31, 0], s: [1, 0.95, 0.98] }],
    tr = '#2b3447';
  for (const [x, z] of o.l) {
    if (o.sit)
      dark.push(
        { g: limb([0.02, h, z], [x - 0.02, h, z], 0.085, 0.07), c: tr },
        { g: limb([x, h - 0.04, z], [x, 0.1, z], 0.066, 0.05), c: tr },
        { g: rb(0.26, 0.09, 0.1, 0.04), c: '#15171c', at: [x + 0.05, 0, z] },
      );
    else if (o.knee) dark.push({ g: limb([0, h, z], [0.18, 0.08, z], 0.09, 0.075), c: tr }, { g: limb([0.16, 0.07, z], [-0.3, 0.07, z], 0.065, 0.05), c: tr });
    else
      dark.push(
        { g: limb([0, h, z * 0.8], [x * 0.55 + 0.03, h * 0.52, z], 0.09, 0.07), c: tr },
        { g: limb([x * 0.55 + 0.03, h * 0.52, z], [x, 0.1, z], 0.068, 0.05), c: tr },
        { g: rb(0.27, 0.09, 0.1, 0.04), c: '#15171c', at: [x + 0.05, 0, z] },
      );
  }
  for (const [ex, ey, ez, hx, hy, hz] of o.a) {
    const k = h - 0.92 + (o.sit ? 0.44 - 0.44 : 0),
      b = o.sit || o.knee ? 0 : 0;
    const s = Math.sign(ez);
    cloth.push({ g: limb([X(sh) - 0.01, sh - 0.05, s * 0.19], [ex + ln, ey + b, ez], 0.056, 0.048) });
    skin.push({ g: limb([ex + ln, ey + b, ez], [hx + ln, hy + b, hz], 0.042, 0.036) }, { g: S(0.05, 8), at: [hx + ln + 0.02, hy + b, hz] });
  }
  if (vest) {
    dark.push(
      { g: limb([X(h + 0.12), h + 0.12, 0], [X(sh - 0.02), sh - 0.07, 0], 0.178, 0.198), c: '#c6e02a', s: [0.76, 1, 1.0] },
      { g: C(0.187, 0.183, 0.05, 14), c: '#eef2f0', at: [X(h + 0.2), h + 0.2, 0], s: [0.8, 1, 1.03] },
      { g: C(0.199, 0.197, 0.05, 14), c: '#eef2f0', at: [X(h + 0.33), h + 0.33, 0], s: [0.8, 1, 1.03] },
    );
  }
  if (cap)
    dark.push(
      { g: C(0.15, 0.155, 0.09, 14), c: '#22304a', at: [X(sh) - 0.005, sh + 0.4, 0] },
      { g: rb(0.16, 0.02, 0.2, 0.05, 0.008), c: '#22304a', at: [X(sh) + 0.18, sh + 0.36, 0] },
    );
  return { cloth: join(cloth), skin: join(skin), dark: join(dark) };
}
export const SKIN = ['#8a5a3c', '#c68f68', '#e2b48f', '#6b4430', '#d9a179', '#a56f4a'],
  WEAR = ['#3f6ea3', '#c9d3dc', '#7a8fa6', '#8d5a6e', '#4f7d6a', '#d8dde2', '#5b6472', '#b9683f', '#344b6e', '#a3adb8', '#6d5a86', '#e4e0d6'];
// a crowd in one pose. list: {p, a, c, k, t}
export function crowd(pose, L, o) {
  const f = folk(pose, o),
    R = rng(L.length * 7 + pose.length * 131),
    g = new T.Group();
  L.forEach((l) => {
    l.k = l.k || SKIN[floor(R() * 6)];
    l.c = l.c || WEAR[floor(R() * 12)];
    l.h = l.h || 0.95 + R() * 0.1;
  });
  const m = [
    many(f.cloth, vc(), L),
    many(
      f.skin,
      vc({ roughness: 0.65 }),
      L.map((l) => ({ ...l, c: l.k })),
    ),
    many(
      f.dark,
      vc(),
      L.map((l) => ({ ...l, c: null })),
    ),
  ];
  g.add(...m);
  g.grow = (t) => m.forEach((x) => x.grow(t));
  return g;
}
export const solo = (pose, c, k, o) => {
  const f = folk(pose, o),
    g = new T.Group();
  for (const [a, q] of [
    [f.cloth, c],
    [f.skin, k],
    [f.dark, '#ffffff'],
  ]) {
    const m = new T.Mesh(a, vc({ color: q }));
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }
  return g;
};
export const mesh = (L, o) => {
  const m = new T.Mesh(L.isBufferGeometry ? L : join(L), vc(o));
  m.castShadow = m.receiveShadow = true;
  return m;
};
// trees
const ico = (r, sd) => {
  const g = new T.IcosahedronGeometry(r, 1),
    p = g.attributes.position,
    R = rng(sd),
    J = {};
  for (let i = 0; i < p.count; i++) {
    const k = [p.getX(i), p.getY(i), p.getZ(i)].map((x) => x.toFixed(2)).join();
    const j = J[k] ?? (J[k] = 0.86 + R() * 0.26);
    p.setXYZ(i, p.getX(i) * j, p.getY(i) * j * 0.92, p.getZ(i) * j);
  }
  g.computeVertexNormals();
  return g;
};
export const crown = join([
    { g: ico(2.3, 5), at: [0, 5.2, 0] },
    { g: ico(1.7, 9), at: [1.5, 4.3, 0.5] },
    { g: ico(1.6, 12), at: [-1.3, 4.2, -0.7] },
    { g: ico(1.3, 17), at: [0.2, 6.9, 0.2] },
  ]),
  trunk = join([{ g: C(0.22, 0.36, 3.8, 7), c: '#7a5a40', at: [0, 1.9, 0] }]),
  bush = join([
    { g: ico(1, 3), at: [0, 0.6, 0] },
    { g: ico(0.75, 7), at: [0.9, 0.45, 0.2] },
    { g: ico(0.7, 8), at: [-0.8, 0.4, -0.3] },
  ]);
export const leaf = new T.MeshStandardMaterial({ roughness: 0.95, flatShading: true }),
  GREENS = ['#6f9f45', '#7fae4c', '#5f8f3f', '#8fb95a', '#547f3b', '#a3bf55'];
const far = join([
    { g: new T.IcosahedronGeometry(2.7, 0), at: [0, 4.9, 0] },
    { g: new T.IcosahedronGeometry(1.8, 0), at: [0.7, 6.3, 0.3] },
  ]),
  post = join([{ g: C(0.2, 0.3, 3.6, 4), c: '#7a5a40', at: [0, 1.8, 0] }]);
export const forest = (L, f) => {
  const g = new T.Group(),
    R = rng(77);
  L.forEach((l) => {
    l.a = l.a ?? R() * 6;
    l.c = l.c || GREENS[floor(R() * 6)];
  });
  const a = many(f ? far : crown, leaf, L),
    b = many(
      f ? post : trunk,
      vc(),
      L.map((l) => ({ ...l, c: null })),
    );
  g.add(a, b);
  g.grow = (t) => {
    a.grow(t);
    b.grow(t);
  };
  return g;
};
// sky. uniforms: t (seconds, drifts the cloud), dusk 0 day to 1 evening with stars
export const sky = () => {
  const m = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { t: { value: 0 }, dusk: { value: 0 } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform float t,dusk;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);float e=smoothstep(0.,.6,y);vec3 day=mix(vec3(.90,.90,.86),mix(vec3(.55,.74,.90),vec3(.24,.50,.80),e),pow(smoothstep(0.,.5,y),.6));
 vec3 S=normalize(vec3(-.55,.05,-.84));float az=max(dot(normalize(v.xz+1e-4),normalize(S.xz)),0.);vec3 eve=mix(mix(vec3(.86,.44,.30),vec3(1.,.66,.36),az),mix(vec3(.38,.34,.54),vec3(.07,.12,.30),smoothstep(.12,.62,y)),smoothstep(0.,.26,y));vec3 c=mix(day,eve,dusk);
 vec2 p=v.xz/(y+.13)*1.25+t*.008;mat2 M=mat2(.8,.6,-.6,.8);vec2 q=p*vec2(.7,1.6)+n(p*1.4)*.7;float f=0.,A=.5;for(int i=0;i<5;i++){f+=A*n(q);q=M*q*2.03+7.3;A*=.5;}float k=smoothstep(.48,.80,f)*smoothstep(.03,.32,y);c=mix(c,mix(vec3(1.),mix(vec3(.55,.36,.48),vec3(1.,.62,.44),az),dusk),k*.62);
 float st=step(.9975,h(floor(v.xz/(y+.35)*210.)))*dusk*smoothstep(.25,.6,y)*(1.-k);c+=st*.7;gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  });
  const s = new T.Mesh(new T.SphereGeometry(4200, 32, 20), m);
  s.frustumCulled = false;
  return s;
};
