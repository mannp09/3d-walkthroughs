// The carver's tools: a bag that collects stone shapes, mouldings that run round any plan, and bodies modelled like clay (elephants, lions, the bull, people).
import { T, sin, cos, PI, D, min, max, abs, hypot, floor, sqrt, cl, mix, limb } from '../shared/kit.js';
// collects shapes into one. r holds the carved pattern: metres along, share of the height, which pattern
export class Bag {
  constructor() {
    this.p = [];
    this.n = [];
    this.r = [];
  }
  tri(a, b, c, n, u) {
    for (const [i, v] of [a, b, c].entries()) {
      this.p.push(v[0], v[1], v[2]);
      this.n.push(n[0], n[1], n[2]);
      const q = u ? u[i] : 0;
      q ? this.r.push(q[0], q[1], q[2]) : this.r.push(0, 0, 0);
    }
  }
  quad(a, b, c, d, n, k = 0, w = 1, h = 1, u0 = 0) {
    const U = k
      ? [
          [u0 / h, 0, k],
          [(u0 + w) / h, 0, k],
          [(u0 + w) / h, 1, k],
          [u0 / h, 1, k],
        ]
      : 0;
    this.tri(a, b, c, n, U && [U[0], U[1], U[2]]);
    this.tri(a, c, d, n, U && [U[0], U[2], U[3]]);
  }
  add(g, { at: a = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}) {
    const G = g.index ? g.toNonIndexed() : g,
      M = new T.Matrix4().compose(new T.Vector3(...a), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...(s.length ? s : [s, s, s]))),
      N = new T.Matrix3().getNormalMatrix(M),
      v = new T.Vector3(),
      P = G.attributes.position,
      Q = G.attributes.normal,
      A = G.attributes.aR;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M);
      this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize();
      this.n.push(v.x, v.y, v.z);
      A ? this.r.push(A.getX(i), A.getY(i), A.getZ(i)) : this.r.push(0, 0, 0);
    }
    return this;
  }
  // a box from corner to corner, k: pattern on its sides
  box(x0, x1, y0, y1, z0, z1, k = 0) {
    const h = y1 - y0;
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], k, x1 - x0, h, x0);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], k, x1 - x0, h, -x1);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], k, z1 - z0, h, -z1);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], k, z1 - z0, h, z0);
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]);
    this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
    return this;
  }
  // run a moulding round a plan P (list of [x,z]). prof: list of [out, up, pattern]
  ring(P, prof, y = 0, lid = true) {
    P = wise(P);
    const n = P.length,
      E = P.map((a, i) => {
        const b = P[(i + 1) % n],
          L = hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return { L, n: [(b[1] - a[1]) / L, -(b[0] - a[0]) / L] };
      }),
      off = (i, d) => {
        const u = E[(i + n - 1) % n].n,
          v = E[i].n,
          k = d / max(0.3, 1 + u[0] * v[0] + u[1] * v[1]);
        return [P[i][0] + (u[0] + v[0]) * k, P[i][1] + (u[1] + v[1]) * k];
      };
    for (let j = 0; j < prof.length - 1; j++) {
      const [d0, y0] = prof[j],
        [d1, y1, k = 0] = prof[j + 1],
        l = hypot(d1 - d0, y1 - y0);
      if (l < 1e-4) continue;
      let u = 0;
      for (let i = 0; i < n; i++) {
        const q = (i + 1) % n,
          a = off(i, d0),
          b = off(q, d0),
          c = off(q, d1),
          d = off(i, d1),
          e = E[i].n,
          N = [(e[0] * (y1 - y0)) / l, -(d1 - d0) / l, (e[1] * (y1 - y0)) / l];
        this.quad([b[0], y + y0, b[1]], [a[0], y + y0, a[1]], [d[0], y + y1, d[1]], [c[0], y + y1, c[1]], N, k, E[i].L, l, u);
        u += E[i].L;
      }
    }
    if (lid) {
      const [d, h] = prof.at(-1),
        Q = P.map((_, i) => off(i, d)),
        V = Q.map((a) => new T.Vector2(...a));
      for (const [a, b, c] of T.ShapeUtils.triangulateShape(V, [])) {
        const A = [Q[a][0], y + h, Q[a][1]],
          G = [Q[b][0], y + h, Q[b][1]],
          C = [Q[c][0], y + h, Q[c][1]],
          s = (G[0] - A[0]) * (C[2] - A[2]) - (G[2] - A[2]) * (C[0] - A[0]);
        s > 0 ? this.tri(A, C, G, [0, 1, 0]) : this.tri(A, G, C, [0, 1, 0]);
      }
    }
    return this;
  }
  geo() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('aR', new T.Float32BufferAttribute(this.r, 3));
    return g;
  }
}
const wise = (P) => {
  let s = 0;
  P.forEach((a, i) => {
    const b = P[(i + 1) % P.length];
    s += a[0] * b[1] - b[0] * a[1];
  });
  return s < 0 ? P.slice().reverse() : P;
};
export const rect = (x0, x1, z0, z1) => [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ],
  poly = (x, z, r, n = 8, a = PI / n) => Array.from({ length: n }, (_, i) => [x + r * cos(a + (i * 2 * PI) / n), z + r * sin(a + (i * 2 * PI) / n)]);
// a square plan with parts that step forward. bays: list of [from, to, how far out] along each side, -1 to 1
export const plan = (cx, cz, hx, hz, bays) => {
  const o = [],
    side = (x, z, dx, dz, h, nx, nz) => {
      o.push([x - dx * h, z - dz * h]);
      for (const [a, b, d] of bays) {
        for (const [s, e] of [
          [a, 0],
          [a, d],
          [b, d],
          [b, 0],
        ]) {
          const q = [x + dx * h * s + nx * e, z + dz * h * s + nz * e];
          const l = o.at(-1);
          if (hypot(l[0] - q[0], l[1] - q[1]) > 0.01) o.push(q);
        }
      }
    };
  side(cx, cz - hz, 1, 0, hx, 0, -1);
  side(cx + hx, cz, 0, 1, hz, 1, 0);
  side(cx, cz + hz, -1, 0, hx, 0, 1);
  side(cx - hx, cz, 0, -1, hz, -1, 0);
  return o;
};
// the rounded eave that hangs over every wall, h high and w out, and the stepped foot under every wall
export const eave = (w, h) => [
    [0, 0],
    [w * 0.55, h * 0.1],
    [w * 0.55, h * 0.22],
    [w, h * 0.26],
    [w * 0.98, h * 0.42],
    [w * 0.8, h * 0.66, 7],
    [w * 0.42, h * 0.86],
    [w * 0.12, h * 0.94],
    [w * 0.12, h],
  ],
  foot = (w, h) => [
    [w, 0],
    [w, h * 0.3],
    [w * 0.8, h * 0.34],
    [w * 0.9, h * 0.42],
    [w * 0.9, h * 0.6, 1],
    [w * 0.45, h * 0.66],
    [w * 0.35, h * 0.84, 2],
    [w * 0.55, h * 0.88],
    [w * 0.55, h],
    [0, h],
  ];
// clay: balls and limbs melted together, then a skin drawn round them. L: {a,b,r,r2} a limb, {c,s,q} a squashed ball turned by q. k how much they melt, col colour, j joint
export function sculpt(L, h = 0.1, k0 = 0.1) {
  const lo = [9, 9, 9].map(() => 1e9),
    hi = [0, 0, 0].map(() => -1e9);
  const P = L.map((l) => {
    const o = { ...l };
    if (l.c) {
      o.R = max(...l.s);
      o.lo = l.c.map((v) => v - o.R);
      o.hi = l.c.map((v) => v + o.R);
      if (l.q) {
        const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(...l.q)).invert().elements;
        o.m = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]];
      }
    } else {
      const r = max(l.r, l.r2 ?? l.r);
      o.r2 = l.r2 ?? l.r;
      o.d = l.b.map((v, i) => v - l.a[i]);
      o.l2 = o.d[0] ** 2 + o.d[1] ** 2 + o.d[2] ** 2 || 1e-9;
      o.lo = l.a.map((v, i) => min(v, l.b[i]) - r);
      o.hi = l.a.map((v, i) => max(v, l.b[i]) + r);
    }
    for (let i = 0; i < 3; i++) {
      lo[i] = min(lo[i], o.lo[i]);
      hi[i] = max(hi[i], o.hi[i]);
    }
    o.k = l.k ?? k0;
    return o;
  });
  const pad = h * 2.2,
    N = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i] + 2 * pad) / h) + 1),
    O = lo.map((v) => v - pad),
    [nx, ny, nz] = N,
    F = new Float32Array(nx * ny * nz).fill(1);
  const ds = (o, x, y, z) => {
    if (o.c) {
      let a = x - o.c[0],
        b = y - o.c[1],
        c = z - o.c[2];
      if (o.m) {
        const m = o.m,
          u = m[0] * a + m[1] * b + m[2] * c,
          v = m[3] * a + m[4] * b + m[5] * c;
        c = m[6] * a + m[7] * b + m[8] * c;
        a = u;
        b = v;
      }
      const s = o.s,
        k = hypot(a / s[0], b / s[1], c / s[2]),
        g = hypot(a / s[0] ** 2, b / s[1] ** 2, c / s[2] ** 2);
      return g < 1e-6 ? -min(...s) : (k * (k - 1)) / g;
    }
    const a = o.a,
      d = o.d,
      t = cl(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / o.l2);
    return hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t) - mix(o.r, o.r2, t);
  };
  for (const o of P) {
    const m = pad + o.k,
      a = [0, 1, 2].map((i) => max(0, floor((o.lo[i] - m - O[i]) / h))),
      b = [0, 1, 2].map((i) => min(N[i] - 1, Math.ceil((o.hi[i] + m - O[i]) / h)));
    for (let k = a[2]; k <= b[2]; k++)
      for (let j = a[1]; j <= b[1]; j++)
        for (let i = a[0]; i <= b[0]; i++) {
          const q = (k * ny + j) * nx + i,
            d = ds(o, O[0] + i * h, O[1] + j * h, O[2] + k * h),
            e = F[q],
            w = o.k,
            x = cl(0.5 + (0.5 * (e - d)) / w);
          F[q] = e * (1 - x) + d * x - w * x * (1 - x);
        }
  }
  // surface nets: one point in every cell the skin passes through
  const id = new Int32Array(nx * ny * nz).fill(-1),
    p = [],
    E = [
      [0, 1],
      [2, 3],
      [4, 5],
      [6, 7],
      [0, 2],
      [1, 3],
      [4, 6],
      [5, 7],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ],
    f = new Float32Array(8);
  const at = (i, j, k) => (k * ny + j) * nx + i;
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let s = 0;
        for (let c = 0; c < 8; c++) {
          f[c] = F[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))];
          if (f[c] < 0) s++;
        }
        if (!s || s === 8) continue;
        let x = 0,
          y = 0,
          z = 0,
          n = 0;
        for (const [a, b] of E)
          if (f[a] < 0 !== f[b] < 0) {
            const t = f[a] / (f[a] - f[b]);
            x += mix(a & 1, b & 1, t);
            y += mix((a >> 1) & 1, (b >> 1) & 1, t);
            z += mix(a >> 2, b >> 2, t);
            n++;
          }
        id[at(i, j, k)] = p.length / 3;
        p.push(O[0] + (i + x / n) * h, O[1] + (j + y / n) * h, O[2] + (k + z / n) * h);
      }
  const ix = [],
    face = (a, b, c, d, s) => {
      if (min(a, b, c, d) < 0) return;
      s ? ix.push(a, b, c, a, c, d) : ix.push(a, c, b, a, d, c);
    };
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const s = F[at(i, j, k)] < 0;
        if (s !== F[at(i + 1, j, k)] < 0) face(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], s);
        if (s !== F[at(i, j + 1, k)] < 0) face(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], s);
        if (s !== F[at(i, j, k + 1)] < 0) face(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], s);
      }
  const g = new T.BufferGeometry(),
    n = p.length / 3,
    cc = new Float32Array(n * 3),
    J = new Float32Array(n),
    K = new T.Color();
  for (let v = 0; v < n; v++) {
    let b = 1e9,
      o = P[0];
    for (const q of P) {
      const d = ds(q, p[v * 3], p[v * 3 + 1], p[v * 3 + 2]);
      if (d < b) {
        b = d;
        o = q;
      }
    }
    K.set(o.col || '#fff');
    cc[v * 3] = K.r;
    cc[v * 3 + 1] = K.g;
    cc[v * 3 + 2] = K.b;
    J[v] = o.j || 0;
  }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  g.setAttribute('color', new T.BufferAttribute(cc, 3));
  g.setAttribute('aJ', new T.BufferAttribute(J, 1));
  g.setAttribute('aR', new T.BufferAttribute(new Float32Array(n * 3), 3));
  return g;
}
const chain = (P, R, o = {}) => P.slice(1).map((b, i) => ({ a: P[i], b, r: R[i], r2: R[i + 1], ...o })),
  two = (f) => [...f(1), ...f(-1)];
// hard parts (tools, tusks) are plain rounded bars set into the soft body, so they stay crisp
export function clay(L, h, k) {
  const g = sculpt(
      L.filter((l) => !l.hard),
      h,
      k,
    ),
    H = L.filter((l) => l.hard);
  if (!H.length) return g;
  const G = g.toNonIndexed ? g : g,
    A = {
      position: [...G.attributes.position.array],
      normal: [...G.attributes.normal.array],
      color: [...G.attributes.color.array],
      aJ: [...G.attributes.aJ.array],
    },
    ix = [...G.index.array],
    K = new T.Color();
  for (const l of H) {
    const q = limb(l.a, l.b, l.r, l.r2 ?? l.r),
      o = A.position.length / 3,
      n = q.attributes.position.count;
    K.set(l.col || '#fff');
    A.position.push(...q.attributes.position.array);
    A.normal.push(...q.attributes.normal.array);
    for (let i = 0; i < n; i++) {
      A.color.push(K.r, K.g, K.b);
      A.aJ.push(l.j || 0);
    }
    for (const i of q.index.array) ix.push(i + o);
  }
  const o = new T.BufferGeometry();
  for (const k in A) o.setAttribute(k, new T.Float32BufferAttribute(A[k], k === 'aJ' ? 1 : 3));
  o.setAttribute('aR', new T.BufferAttribute(new Float32Array(A.position.length), 3));
  o.setIndex(ix);
  return o;
}
// an elephant about 3 m high, facing +x. The back half sinks into the wall when it stands in the row
export const elephant = (v = 0, h = 0.1, whole = false) =>
  clay(
    [
      { c: [-0.1, 1.9, 0], s: [1.5, 0.98, 0.84] },
      { c: [0.65, 1.95, 0], s: [0.75, 0.9, 0.74] },
      { c: [1.55, 2.2, 0], s: [0.62, 0.7, 0.55] },
      { c: [1.85, 1.95, 0], s: [0.42, 0.48, 0.42] },
      ...two((s) => [
        { c: [1.52, 2.74, s * 0.25], s: [0.38, 0.32, 0.28] },
        { c: [1.18, 2.08, s * 0.86], s: [0.13, 0.74, 0.44], q: [0, s * 0.42, 0], k: 0.05 },
        { c: [1.98, 2.3, s * 0.42], s: [0.08, 0.07, 0.07], k: 0.03 },
        { a: [1.95, 1.66, s * 0.27], b: [2.32, 1.26, s * 0.33], r: 0.085, r2: 0.07, hard: 1 },
        { a: [2.32, 1.26, s * 0.33], b: [2.62, 1.2, s * 0.3], r: 0.07, r2: 0.035, hard: 1 },
        { a: [0.95, 1.5, s * 0.46], b: [1.0, 0.2, s * 0.46], r: 0.34, r2: 0.27, k: 0.12 },
        { a: [1.0, 0.2, s * 0.46], b: [1.02, 0.08, s * 0.46], r: 0.3, r2: 0.32, k: 0.04 },
        ...(whole
          ? [
              { a: [-1.05, 1.6, s * 0.44], b: [-1.1, 0.2, s * 0.44], r: 0.37, r2: 0.25 },
              { a: [-1.1, 0.2, s * 0.44], b: [-1.08, 0.08, s * 0.44], r: 0.29, r2: 0.31, k: 0.04 },
            ]
          : []),
      ]),
      ...(whole
        ? [
            { c: [-1.0, 1.95, 0], s: [0.85, 0.92, 0.8] },
            { a: [-1.8, 2.1, 0], b: [-1.98, 1.0, 0], r: 0.08, r2: 0.05, hard: 1 },
          ]
        : []),
      ...(v === 1
        ? chain(
            [
              [2.0, 2.0, 0],
              [2.34, 1.5, 0],
              [2.42, 0.95, 0.03],
              [2.55, 0.5, 0.05],
              [2.86, 0.42, 0.05],
              [3.0, 0.68, 0.05],
            ],
            [0.36, 0.28, 0.22, 0.18, 0.15, 0.11],
          )
        : v === 2
          ? chain(
              [
                [2.0, 2.0, 0],
                [2.32, 1.45, -0.05],
                [2.32, 0.95, -0.22],
                [2.12, 0.5, -0.4],
                [1.85, 0.36, -0.5],
              ],
              [0.36, 0.28, 0.22, 0.18, 0.13],
            )
          : chain(
              [
                [2.0, 2.0, 0],
                [2.33, 1.5, 0],
                [2.38, 0.9, 0],
                [2.3, 0.4, 0],
                [2.42, 0.14, 0],
              ],
              [0.36, 0.28, 0.22, 0.18, 0.15],
            )),
    ],
    h,
    0.12,
  );
// a guardian lion with a big mane, one paw up
export const lion = (h = 0.06) =>
  sculpt(
    [
      { c: [-0.25, 0.85, 0], s: [0.62, 0.36, 0.3] },
      { c: [0.3, 1.0, 0], s: [0.42, 0.48, 0.38] },
      { c: [0.55, 1.45, 0], s: [0.4, 0.46, 0.44] },
      { c: [0.8, 1.5, 0], s: [0.27, 0.27, 0.26] },
      { c: [1.02, 1.4, 0], s: [0.18, 0.14, 0.18], k: 0.05 },
      ...two((s) => [
        { c: [0.92, 1.62, s * 0.14], s: [0.07, 0.07, 0.07], k: 0.02 },
        { c: [0.52, 1.84, s * 0.24], s: [0.1, 0.15, 0.08], k: 0.04 },
        { a: [-0.6, 0.75, s * 0.2], b: [-0.55, 0.35, s * 0.24], r: 0.2, r2: 0.12 },
        { a: [-0.55, 0.35, s * 0.24], b: [-0.6, 0.08, s * 0.24], r: 0.11, r2: 0.09 },
        { c: [-0.5, 0.07, s * 0.24], s: [0.17, 0.08, 0.11], k: 0.04 },
      ]),
      { a: [0.4, 0.9, 0.2], b: [0.46, 0.1, 0.22], r: 0.17, r2: 0.11 },
      { c: [0.54, 0.07, 0.22], s: [0.18, 0.08, 0.12], k: 0.04 },
      { a: [0.45, 0.95, -0.2], b: [0.85, 0.75, -0.22], r: 0.16, r2: 0.11 },
      { a: [0.85, 0.75, -0.22], b: [1.02, 0.95, -0.22], r: 0.1, r2: 0.11 },
      ...chain(
        [
          [-0.8, 0.95, 0],
          [-1.12, 1.1, 0],
          [-1.15, 1.5, 0],
          [-0.9, 1.68, 0],
        ],
        [0.07, 0.06, 0.06, 0.1],
      ),
    ],
    h,
    0.1,
  );
// the bull, lying down, calm, with a bell on a cord
export const bull = (h = 0.05) =>
  sculpt(
    [
      { c: [0, 0.72, 0], s: [1.35, 0.62, 0.66] },
      { c: [-0.95, 0.68, 0], s: [0.7, 0.62, 0.68] },
      { c: [0.62, 1.28, 0], s: [0.42, 0.36, 0.28] },
      { a: [0.9, 0.95, 0], b: [1.45, 1.6, 0], r: 0.46, r2: 0.27 },
      { a: [1.45, 1.68, 0], b: [1.98, 1.5, 0], r: 0.27, r2: 0.165 },
      { c: [2.02, 1.47, 0], s: [0.16, 0.14, 0.17], k: 0.06 },
      ...two((s) => [
        { a: [1.42, 1.82, s * 0.12], b: [1.46, 2.16, s * 0.26], r: 0.075, r2: 0.035, k: 0.04 },
        { c: [1.3, 1.72, s * 0.36], s: [0.12, 0.09, 0.24], q: [s * 0.35, 0, 0], k: 0.04 },
        { a: [0.75, 0.4, s * 0.45], b: [1.3, 0.2, s * 0.5], r: 0.22, r2: 0.14 },
        { a: [1.3, 0.2, s * 0.5], b: [0.95, 0.12, s * 0.62], r: 0.13, r2: 0.1 },
        { a: [-0.8, 0.5, s * 0.6], b: [-0.1, 0.22, s * 0.78], r: 0.28, r2: 0.13 },
        { a: [-0.1, 0.18, s * 0.78], b: [-0.5, 0.1, s * 0.85], r: 0.11, r2: 0.09 },
        { c: [1.72, 1.7, s * 0.17], s: [0.05, 0.05, 0.04], k: 0.02 },
      ]),
      { a: [1.02, 1.42, 0.34], b: [1.36, 0.98, 0.12], r: 0.05, k: 0.03 },
      { a: [1.02, 1.42, -0.34], b: [1.36, 0.98, -0.12], r: 0.05, k: 0.03 },
      { c: [1.46, 0.86, 0], s: [0.1, 0.13, 0.1], k: 0.03 },
      ...chain(
        [
          [-1.6, 0.75, 0.1],
          [-1.72, 0.4, 0.3],
          [-1.4, 0.12, 0.75],
        ],
        [0.08, 0.06, 0.08],
      ),
    ],
    h,
    0.12,
  );
// a quiet standing figure with a tall crown, for the wall niches. Only the front half shows
export const figure = (v = 0, h = 0.07) => {
  const s = v ? -1 : 1;
  return sculpt(
    [
      { c: [0, 1.02, 0], s: [0.13, 0.2, 0.21] },
      { c: [0, 1.34, s * 0.03], s: [0.14, 0.2, 0.25] },
      { c: [0.03, 1.72, s * 0.05], s: [0.13, 0.16, 0.13] },
      { a: [0, 1.84, s * 0.05], b: [0, 2.12, s * 0.05], r: 0.13, r2: 0.05, k: 0.03 },
      { a: [0, 1.0, 0.1], b: [0.04 + 0.04 * v, 0.5, 0.12], r: 0.13, r2: 0.09 },
      { a: [0.04 + 0.04 * v, 0.5, 0.12], b: [0, 0.06, 0.12], r: 0.085, r2: 0.07 },
      { a: [0, 1.0, -0.1], b: [0.04, 0.5, -0.14], r: 0.13, r2: 0.09 },
      { a: [0.04, 0.5, -0.14], b: [0, 0.06, -0.15], r: 0.085, r2: 0.07 },
      { a: [0.02, 1.46, s * 0.26], b: [0.05, 1.1, s * 0.38], r: 0.07, r2: 0.055, k: 0.05 },
      { a: [0.05, 1.1, s * 0.38], b: [0.12, 0.82, s * 0.34], r: 0.055, r2: 0.05, k: 0.04 },
      { a: [0.02, 1.46, -s * 0.24], b: [0.08, 1.18, -s * 0.36], r: 0.07, r2: 0.055, k: 0.05 },
      { a: [0.08, 1.18, -s * 0.36], b: [0.14, 1.42, -s * 0.3], r: 0.055, r2: 0.06, k: 0.04 },
      { a: [0, 0, -0.24], b: [0, 0, 0.24], r: 0.1 },
    ],
    h,
    0.06,
  );
};
