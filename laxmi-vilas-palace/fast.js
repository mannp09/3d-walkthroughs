// Joining shapes, the quick way: corners that are the same are kept once, so the graphics card has far less to move, and nothing is built twice.
import { T, vc } from '../shared/kit.js';
const F32 = new Float32Array(6),
  I32 = new Int32Array(F32.buffer),
  LEAN = new WeakMap();
// a shape with every repeated corner taken out
function lean(g) {
  if (LEAN.has(g)) return LEAN.get(g);
  const p = g.attributes.position.array,
    n = g.attributes.normal.array;
  let r;
  if (g.index) r = { p, n, ix: g.index.array, k: p.length / 3 };
  else {
    const m = p.length / 3,
      H = 1 << Math.ceil(Math.log2(m * 2 + 2)),
      T0 = new Int32Array(H).fill(-1),
      P = new Float32Array(m * 3),
      N = new Float32Array(m * 3),
      ix = new Uint32Array(m);
    let k = 0;
    for (let i = 0; i < m; i++) {
      const o = i * 3;
      F32[0] = p[o] + 0;
      F32[1] = p[o + 1] + 0;
      F32[2] = p[o + 2] + 0;
      F32[3] = n[o] + 0;
      F32[4] = n[o + 1] + 0;
      F32[5] = n[o + 2] + 0;
      let h = 0;
      for (let j = 0; j < 6; j++) {
        h = Math.imul(h ^ I32[j], 0x9e3779b1);
        h ^= h >>> 15;
      }
      h &= H - 1;
      for (;;) {
        const e = T0[h];
        if (e < 0) {
          T0[h] = k;
          P.set(F32.subarray(0, 3), k * 3);
          N.set(F32.subarray(3), k * 3);
          ix[i] = k++;
          break;
        }
        const q = e * 3;
        if (P[q] === F32[0] && P[q + 1] === F32[1] && P[q + 2] === F32[2] && N[q] === F32[3] && N[q + 1] === F32[4] && N[q + 2] === F32[5]) {
          ix[i] = e;
          break;
        }
        h = (h + 1) & (H - 1);
      }
    }
    r = { p: P.subarray(0, k * 3), n: N.subarray(0, k * 3), ix, k };
  }
  LEAN.set(g, r);
  return r;
}
const M = new T.Matrix4(),
  V = new T.Vector3(),
  Q = new T.Quaternion(),
  Z = new T.Vector3(),
  E = new T.Euler(),
  K = new T.Color(),
  NM = new T.Matrix3();
export function join(L) {
  const G = L.map((l) => lean(l.g));
  let v = 0,
    t = 0;
  for (const g of G) {
    v += g.k;
    t += g.ix.length;
  }
  const p = new Float32Array(v * 3),
    n = new Float32Array(v * 3),
    c = new Float32Array(v * 3),
    ix = v > 65535 ? new Uint32Array(t) : new Uint16Array(t);
  let o = 0,
    w = 0;
  L.forEach(({ c: cc = '#fff', at: a, r, s }, i) => {
    const g = G[i],
      P = g.p,
      N = g.n,
      m = g.k;
    K.set(cc);
    const plain = !r && !s,
      ax = a ? a[0] : 0,
      ay = a ? a[1] : 0,
      az = a ? a[2] : 0;
    if (plain)
      for (let j = 0; j < m * 3; j += 3) {
        const q = o * 3 + j;
        p[q] = P[j] + ax;
        p[q + 1] = P[j + 1] + ay;
        p[q + 2] = P[j + 2] + az;
        n[q] = N[j];
        n[q + 1] = N[j + 1];
        n[q + 2] = N[j + 2];
      }
    else {
      const S = s == null ? 1 : s;
      Z.set(S.length ? S[0] : S, S.length ? S[1] : S, S.length ? S[2] : S);
      M.compose(V.set(ax, ay, az), Q.setFromEuler(E.set(...(r || [0, 0, 0]))), Z);
      NM.getNormalMatrix(M);
      const e = M.elements,
        f = NM.elements;
      for (let j = 0; j < m * 3; j += 3) {
        const q = o * 3 + j,
          x = P[j],
          y = P[j + 1],
          z = P[j + 2],
          a1 = N[j],
          b1 = N[j + 1],
          c1 = N[j + 2];
        p[q] = e[0] * x + e[4] * y + e[8] * z + e[12];
        p[q + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
        p[q + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        const u = f[0] * a1 + f[3] * b1 + f[6] * c1,
          h = f[1] * a1 + f[4] * b1 + f[7] * c1,
          k = f[2] * a1 + f[5] * b1 + f[8] * c1,
          d = Math.sqrt(u * u + h * h + k * k) || 1;
        n[q] = u / d;
        n[q + 1] = h / d;
        n[q + 2] = k / d;
      }
    }
    for (let j = 0; j < m; j++) {
      const q = (o + j) * 3;
      c[q] = K.r;
      c[q + 1] = K.g;
      c[q + 2] = K.b;
    }
    const X = g.ix;
    for (let j = 0; j < X.length; j++) ix[w + j] = X[j] + o;
    w += X.length;
    o += m;
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setAttribute('normal', new T.BufferAttribute(n, 3));
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  g.setIndex(new T.BufferAttribute(ix, 1));
  return g;
}
export const mesh = (L, o) => {
  const m = new T.Mesh(L.isBufferGeometry ? L : join(L), vc(o));
  m.castShadow = m.receiveShadow = true;
  return m;
};
// remember what a builder made, so the second time is free
export const once = (f) => {
  const m = new Map();
  return (...a) => {
    const k = JSON.stringify(a);
    if (!m.has(k)) m.set(k, f(...a));
    return m.get(k);
  };
};
