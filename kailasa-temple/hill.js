// The mountain: the cliff and the hill (one skin, whose middle drops as the rock is cut away), the pit walls, the galleries, the grass and trees, the hill of waste rock.
import { T, sin, cos, PI, TAU, min, max, abs, floor, cl, mix, rng, many, join } from '../shared/kit.js';
import { Bag, rect } from './carve.js';
import { rock, U, LEV, vn, chunk, lump, Z, X0, X1, ZB, XB, XF, XO, GY } from './rock.js';
const sm = (a, b, x) => {
  const k = cl((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
// how high the untouched hill is
const rise = (x) => (x < X1 ? 27.6 + (x - X0) * 0.148 : 39.74 + 30 * (1 - Math.exp(-(x - X1) / 120)));
const hillY = (x, z) => {
  const o = max(sm(0, 14, abs(z) - Z - 1), sm(0, 16, x - X1 - 1));
  let y =
    rise(x) + (vn(x / 13, z / 13, 3) - 0.5) * 1.2 + (vn(x / 55, z / 55, 4) - 0.5) * 7 * o + (vn(z / 130 + 3, x / 400, 6) - 0.5) * 18 * sm(40, 160, abs(z));
  const L = 5.2,
    f = y / L,
    r = f - floor(f);
  return mix(y, L * (floor(f) + sm(0.3, 0.62, r)), 0.72 * o);
};
const bend = (z) => (vn(z / 75 + 9.3, 0, 11) - 0.5) * 30 * sm(24, 70, abs(z)),
  face = (z, y) => (vn(z * 0.16, y * 0.06, 12) - 0.5) * 3.0 + (vn(z * 0.46, y * 0.1, 13) - 0.5) * 1.5 + (chunk(z * 0.22, y * 0.12, 17) - 0.5) * 1.3;
export const ground = (x, z) => (x >= X0 ? hillY(x, z) : x > -47 ? mix(26.3, hillY(X0, z), cl((x + 47) / 6)) : 0);
const E = 0.003;
// the lines of the skin, front to back and left to right. Lines are doubled where one part of the rock can drop and its neighbour stays
const rows = (() => {
  const r = [];
  for (let x = -900, s = 120; x < -74; x += s, s = max(6, s * 0.8)) r.push({ x, y: 0, f: 0 });
  for (let x = -72; x < XO; x += 3) r.push({ x, y: 0, f: 0 });
  r.push({ x: XO - E, y: 0, f: 0 }, { x: XO + E, y: 0, f: 0 });
  for (let i = 1; i <= 9; i++) {
    const k = i / 9;
    r.push({ x: mix(XO, -54.6, k), y: 3.4 * k * k, f: k * 0.6 });
  }
  for (let i = 1; i <= 34; i++) {
    const k = i / 34,
      l = k * 5,
      q = l - floor(l);
    r.push({ x: -54.6 + (6.2 * (floor(l) + sm(0.55, 1, q))) / 5 + k * 0.3, y: 3.4 + 22.4 * k, f: 1 });
  }
  for (let i = 1; i <= 8; i++) {
    const k = i / 8;
    r.push({ x: mix(-48.1, X0 - E, k), k, f: 1 - k * k });
  }
  r.push({ x: X0 + E, f: 0, h: 1 });
  for (let x = X0 + 0.5; x < X1 - 0.1; x += 0.5) {
    if (abs(x - XB) < 0.1 || abs(x - XF) < 0.1) r.push({ x: x - E, h: 1, f: 0 }, { x: x + E, h: 1, f: 0 });
    else r.push({ x, h: 1, f: 0 });
  }
  r.push({ x: X1 - E, h: 1, f: 0 }, { x: X1 + E, h: 1, f: 0 });
  for (let x = X1 + 1, s = 1; x < 900; x += s, s *= 1.09) r.push({ x, h: 1, f: 0 });
  return r;
})();
const colz = (() => {
  const h = [];
  for (let z = 0.5; z < Z - 0.1; z += 0.5) abs(z - ZB) < 0.1 ? h.push(z - E, z + E) : h.push(z);
  h.push(Z - E, Z + E);
  for (let z = Z + 0.8, s = 0.8; z < 900; z += s, s *= 1.085) h.push(z);
  return [
    ...h
      .slice()
      .reverse()
      .map((z) => -z),
    0,
    ...h,
  ];
})();
const pt = (r, z) => {
  const wb = 1 - sm(-46, -4, r.x),
    wp = r.x < -60 ? 1 - sm(-60, -190, r.x) * 1 : 1,
    b = bend(z) * wb * (r.x < -60 ? 1 - sm(60, 190, -r.x) : 1);
  if (r.h) return [r.x + b, hillY(r.x, z), z];
  if (r.k) return [r.x + b + face(z, 26) * r.f, mix(25.8, hillY(X0, z), r.k) + sin(r.k * PI) * 0.9, z];
  const y = r.y;
  return [
    r.x + b + (r.f ? face(z, y) * r.f : 0),
    y
      ? y * (1 + 0.08 * (vn(z / 9, 2, 5) - 0.5) * 0) + (y < 4 ? (vn(z * 0.3, r.x * 0.3, 21) - 0.3) * 1.1 * r.f : 0)
      : (vn(r.x / 40, z / 40, 22) - 0.5) * 1.6 * sm(68, 110, -r.x + max(0, abs(z) - 26) * 0.9),
    z,
  ];
};
export function hill(low) {
  const g = new T.Group(),
    NR = rows.length,
    NC = colz.length,
    P = new Float32Array(NR * NC * 3),
    A = new Float32Array(NR * NC),
    G = (i, j) => i * NC + j;
  rows.forEach((r, i) =>
    colz.forEach((z, j) => {
      const p = pt(r, z),
        o = G(i, j);
      P.set(p, o * 3);
      A[o] = abs(z) <= Z && r.x <= X1 && r.x >= XO ? lump(p[0], z) : 0;
    }),
  );
  const N = new Float32Array(NR * NC * 3),
    a = new T.Vector3(),
    b = new T.Vector3(),
    V = (i, j, v) => {
      const o = G(i, j) * 3;
      return v.set(P[o], P[o + 1], P[o + 2]);
    },
    c = new T.Vector3(),
    near = (L, i, d) => {
      let k = cl(i + d, 0, L.length - 1);
      if (abs((L[k].x ?? L[k]) - (L[i].x ?? L[i])) < 0.05) k = cl(k + d, 0, L.length - 1);
      return k;
    };
  for (let i = 0; i < NR; i++)
    for (let j = 0; j < NC; j++) {
      V(near(rows, i, 1), j, a).sub(V(near(rows, i, -1), j, c));
      V(i, near(colz, j, 1), b).sub(V(i, near(colz, j, -1), c));
      b.cross(a).normalize();
      N.set([b.x, b.y, b.z], G(i, j) * 3);
    }
  // the skin leaves the outer pit walls out: those are separate, with real relief and rooms cut in them
  const gap = (L, k, v) => abs((L[k].x ?? L[k]) - (v - E)) < 0.001 && abs((L[k + 1].x ?? L[k + 1]) - (v + E)) < 0.001,
    ix = [];
  for (let i = 0; i < NR - 1; i++)
    for (let j = 0; j < NC - 1; j++) {
      const zc = (colz[j] + colz[j + 1]) / 2,
        xc = (rows[i].x + rows[i + 1].x) / 2;
      if ((gap(colz, j, Z) || gap(colz, j, -Z)) && xc < X1 && xc > XO) continue;
      if (gap(rows, i, X1) && abs(zc) < Z) continue;
      const p = G(i, j),
        q = G(i, j + 1),
        r = G(i + 1, j),
        s = G(i + 1, j + 1);
      ix.push(p, q, r, q, s, r);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(P, 3));
  geo.setAttribute('normal', new T.BufferAttribute(N, 3));
  geo.setAttribute('aN', new T.BufferAttribute(A, 1));
  geo.setIndex(ix);
  const M = rock('hill', { side: T.DoubleSide }),
    m = new T.Mesh(geo, M);
  m.customDepthMaterial = M.userData.depth;
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  g.add(m);
  // the pit walls. top: the edge of the hill as a list of [x,y,z]; n: which way is into the rock; the rooms start at s0 and end at s1
  const WM = rock('wall', { side: T.DoubleSide }),
    wall = (top, n, s0, s1, axis) => {
      const K = 52,
        p = [],
        id = [];
      top.forEach((t) => {
        const s = t[axis],
          zone = cl(min(s - s0, s1 - s) / 3 + 1),
          e0 = cl((s - (axis ? -Z : -50)) / 2.5),
          e1 = cl(((axis ? Z : X1) - s) / 2.5),
          edge = min(e0, e1);
        for (let k = 0; k <= K; k++) {
          const y = t[1] > 20 ? (k <= 26 ? k * 0.6 : mix(GY, t[1], (k - 26) / 26)) : (t[1] * k) / K,
            f = edge * sm(0, 2.5, t[1] - y);
          let d = (vn(s * 0.13, y * 0.07, 31) - 0.35) * 2.0 + (vn(s * 0.42, y * 0.16, 33) - 0.5) * 0.9 + (chunk(s * 0.3, y * 0.35, 35) - 0.5) * 0.55;
          d = max(d, -0.7);
          const over = sm(GY - 0.8, GY + 0.4, y) * sm(GY + 9, GY + 2, y) * zone;
          d = mix(d, -1.5 + (vn(s * 0.35, y * 0.3, 37) - 0.5) * 1.3, over);
          const inz = zone * sm(GY + 0.5, GY - 0.5, y);
          d = mix(d, 0.1, inz);
          p.push(t[0] + n[0] * d * f, y, t[2] + n[1] * d * f);
        }
        id.push(s);
      });
      const I = [];
      for (let i = 0; i < top.length - 1; i++)
        for (let k = 0; k < K; k++) {
          const s = (id[i] + id[i + 1]) / 2,
            o = i * (K + 1) + k;
          if (k < 26 && s > s0 && s < s1 && top[i][1] > 20) continue;
          I.push(o, o + 1, o + K + 1, o + 1, o + K + 2, o + K + 1);
        }
      // the underside of the overhang
      const base = p.length / 3;
      top.forEach((t, i) => {
        const o = (i * (K + 1) + 26) * 3;
        p.push(p[o], GY, p[o + 2], t[0] + n[0] * 2.2, GY - 0.1, t[2] + n[1] * 2.2);
      });
      for (let i = 0; i < top.length - 1; i++) {
        const s = (id[i] + id[i + 1]) / 2;
        if (s > s0 && s < s1) I.push(base + i * 2, base + i * 2 + 1, base + i * 2 + 2, base + i * 2 + 1, base + i * 2 + 3, base + i * 2 + 2);
      }
      const q = new T.BufferGeometry();
      q.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      q.setIndex(I);
      q.computeVertexNormals();
      const w = new T.Mesh(q, WM);
      w.castShadow = w.receiveShadow = true;
      g.add(w);
    };
  const line = (j) =>
      rows
        .map((r, i) => [r, i])
        .filter(([r]) => r.x > -64 && r.x < X1)
        .map(([, i]) => [...P.slice(G(i, j) * 3, G(i, j) * 3 + 3)]),
    jo = colz.findIndex((z) => abs(z - Z - E) < 0.001),
    jn = colz.findIndex((z) => abs(z + Z + E) < 0.001),
    io = rows.findIndex((r) => abs(r.x - X1 - E) < 0.001);
  const S0 = -20.5,
    PT = 3.5,
    NB = 17;
  const cap = (L, a, b) => {
    const z = L.at(-1),
      o = L[0];
    if (b) L.unshift([o[0], o[1], b]);
    L.push(a === null ? [z[0], z[1], -b] : [a, z[1], z[2]]);
    return L;
  };
  wall(cap(line(jo), X1 + 0.08), [0, 1], S0, S0 + NB * PT, 0);
  wall(cap(line(jn), X1 + 0.08), [0, -1], S0, S0 + NB * PT, 0);
  wall(
    cap(
      colz
        .map((z, j) => [z, j])
        .filter(([z]) => abs(z) < Z)
        .map(([, j]) => [...P.slice(G(io, j) * 3, G(io, j) * 3 + 3)]),
      null,
      -Z - 0.08,
    ),
    [1, 0],
    -21,
    21,
    2,
  );
  // the rooms: posts and floors stand still, and the rock between them backs away into the cliff
  const sides = [
      { n: NB, s0: S0, o: (s) => [s, 0, Z], a: 0, f: (s, d) => [s, Z + d] },
      { n: NB, s0: S0, a: PI, f: (s, d) => [s, -Z - d] },
      { n: 12, s0: -21, a: PI / 2, f: (s, d) => [X1 + d, s] },
    ],
    FL = [0, 5.2, 10.4],
    post = [],
    plug = [];
  const pb = new Bag(),
    w = 0.62;
  pb.ring(rect(-w, w, -w, w), [
    [0.14, 0],
    [0.14, 0.42],
    [0.05, 0.5],
    [0.05, 0.62],
    [0, 0.66],
    [0, 2.5, 6],
    [0.05, 2.55],
    [0.05, 2.8, 3],
    [-0.05, 2.85],
    [-0.05, 3.05],
    [0.1, 3.2],
    [0.1, 3.4],
    [-0.06, 3.5],
    [-0.06, 3.62],
  ]);
  pb.box(-1.15, 1.15, 3.6, 4.02, -0.5, 0.5, 1);
  pb.box(-0.85, 0.85, 4.0, 4.45, -0.56, 0.56);
  const fb = new Bag();
  sides.forEach((s, k) => {
    const L = s.n * PT;
    FL.forEach((y, l) => {
      for (let i = 0; i <= s.n; i++) {
        const [x, z] = s.f(s.s0 + i * PT, 1.25);
        post.push({ p: [x, y, z], a: s.a });
      }
      for (let i = 0; i < s.n; i++) plug.push({ k, i, l, s: s.s0 + (i + 0.5) * PT, y, a: s.a });
      const bar = (d0, d1, y0, y1, kk = 0) => {
        const A = s.f(s.s0 - 0.7, d0),
          C = s.f(s.s0 + L + 0.7, d1);
        fb.box(min(A[0], C[0]), max(A[0], C[0]), y0, y1, min(A[1], C[1]), max(A[1], C[1]), kk);
      };
      bar(0.45, 8.4, y + 4.45, y + 5.2);
      bar(0.25, 0.6, y + 4.5, y + 4.95, 1);
      if (l) {
        bar(0.55, 0.8, y, y + 0.85, 2);
        bar(0.45, 0.9, y + 0.85, y + 1.0);
      } else bar(0.4, 8.4, -0.4, 0.02);
    });
    if (k < 2) {
      const A = s.f(-66, -0.1),
        C = s.f(X1 + 3, 3.4);
      fb.box(A[0], C[0], -0.5, -0.005, min(A[1], C[1]), max(A[1], C[1]));
    } else fb.box(X1 - 0.1, X1 + 3, -0.5, -0.005, -Z - 3, Z + 3);

    // solid rock at both ends of the row
    for (const e of [s.s0 - 0.95, s.s0 + L + 0.05]) {
      const A = s.f(e, 0.08),
        C = s.f(e + 0.9, 8.4);
      fb.box(min(A[0], C[0]), max(A[0], C[0]), 0, GY, min(A[1], C[1]), max(A[1], C[1]));
    }
  });
  const TM = rock('temple');
  const posts = many(pb.geo(), TM, post);
  const slabs = new T.Mesh(fb.geo(), TM);
  slabs.castShadow = slabs.receiveShadow = true;
  g.add(posts, slabs);
  const pg = new T.BoxGeometry(PT, 5.2, 7.6, 8, 11, 1);
  {
    const p = pg.attributes.position,
      n = pg.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        e = min(1, (PT / 2 - abs(x)) * 2, (2.6 - abs(y)) * 2);
      if (p.getZ(i) < 0) p.setZ(i, -3.8 + (e > 0.01 ? (chunk(x * 0.8 + 4, y * 0.8 + 7, 51) - 0.5) * 0.9 * e - 0.12 * e : 0));
    }
    pg.translate(0, 2.6, 3.8);
    pg.computeVertexNormals();
  }
  const PL = new T.InstancedMesh(pg, WM, plug.length);
  PL.receiveShadow = true;
  PL.frustumCulled = false;
  g.add(PL);
  const O = new T.Object3D();
  // open(k,l,i): how far each room is cut, 0 to 1
  const rooms = (f) => {
    plug.forEach((q, n) => {
      const e = f(q.k, q.l, q.i),
        d = mix(-0.12, 6.3, e),
        [x, z] = sides[q.k].f(q.s, d);
      O.position.set(x, q.y, z);
      O.rotation.set(0, q.a, 0);
      O.scale.setScalar(1);
      O.updateMatrix();
      PL.setMatrixAt(n, O.matrix);
    });
    PL.instanceMatrix.needsUpdate = true;
  };
  // dry grass and small trees. What grows on the rock that goes, goes with it
  const R = rng(17),
    bl = (() => {
      const p = [],
        n = [],
        c = [];
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4,
          l = 0.28 + 0.34 * (((i * 37) % 10) / 10),
          s = 0.05,
          x = cos(a) * 0.13,
          z = sin(a) * 0.13,
          dx = cos(a) * 0.24,
          dz = sin(a) * 0.24;
        p.push(x - s * sin(a), 0, z + s * cos(a), x + s * sin(a), 0, z - s * cos(a), x + dx, l * 1.5, z + dz);
        for (let k = 0; k < 3; k++) {
          n.push(0, 1, 0);
          const v = k === 2 ? 1.05 : 0.72;
          c.push(v, v, v);
        }
      }
      const q = new T.BufferGeometry();
      q.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      q.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
      q.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      return q;
    })();
  const GM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide });
  GM.onBeforeCompile = (s) => {
    s.uniforms.uA = U.A;
    s.uniforms.uB = U.B;
    s.uniforms.uF = U.F;
    s.uniforms.uT = U.t;
    s.vertexShader =
      `uniform float uT;${LEV}
` +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 w0=instanceMatrix[3].xyz;transformed*=step(w0.y+.7,lev(w0.xz));transformed.x+=position.y*.12*sin(uT*1.7+w0.x*.6+w0.z*.4);\n#endif',
      );
  };
  const gt = ['#bba95c', '#a1994f', '#ccb872', '#8d8f47', '#90974d'],
    tf = [];
  for (let i = 0; tf.length < (low ? 2600 : 6500) && i < 40000; i++) {
    const n = i % 3,
      x = n ? mix(-47, 46, R()) : mix(-46, 130, R()),
      z = (R() - 0.5) * (n ? 76 : 190),
      wb = bend(z) * (1 - sm(-46, -4, x));
    if (vn(x / 6, z / 6, 61) < 0.42) continue;
    const y = x > X0 ? hillY(x, z) : ground(x, z);
    tf.push({ p: [x + wb, y - 0.05, z], a: R() * 6, s: 0.36 + R() * 0.48, c: gt[floor(R() * 5)] });
  }
  for (let i = 0; i < (low ? 900 : 2400); i++) {
    const x = mix(-190, -72, R() ** 0.6),
      z = (R() - 0.5) * 260;
    tf.push({
      p: [x, (vn(x / 40, z / 40, 22) - 0.5) * 1.6 * sm(68, 110, -x + max(0, abs(z) - 26) * 0.9) - 0.05, z],
      a: R() * 6,
      s: 0.6 + R() * 0.8,
      c: gt[floor(R() * 5)],
    });
  }
  const gr = many(bl, GM, tf, { cast: false });
  g.add(gr);
  // small thorn trees: a bent trunk with branches, and flat clumps of leaves
  const ball = (r, s) => {
      const q = new T.IcosahedronGeometry(r, 1),
        p = q.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i),
          k = 0.72 + 0.5 * vn((x * 2.3) / r + s * 7 + 20, (y * 2.3) / r + (z * 1.7) / r + 30, s + 70);
        p.setXYZ(i, x * k, y * k * 0.55, z * k);
      }
      q.computeVertexNormals();
      return q;
    },
    K = [
      [0, 3.9, 0, 1.5],
      [1.4, 3.3, 0.5, 1.15],
      [-1.3, 3.5, -0.4, 1.2],
      [0.3, 3.2, -1.4, 1.05],
      [-0.5, 3.1, 1.35, 1.1],
      [0.5, 4.6, 0.3, 1.0],
    ].filter((_, i) => i !== 4);
  const lm = join(K.map(([x, y, z, r], i) => ({ g: ball(r, i + 1), at: [x, y, z] }))),
    limbs = [];
  const lb = (a, b, r, q) => {
    const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      c = new T.CylinderGeometry(q, r, d.length(), 6, 1),
      e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()));
    limbs.push({ g: c, c: '#6d5139', at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: [e.x, e.y, e.z] });
  };
  lb([0, -0.4, 0], [0.15, 1.6, 0.05], 0.2, 0.14);
  K.forEach(([x, y, z]) => lb([0.15, 1.5, 0.05], [x * 0.8, y - 0.2, z * 0.8], 0.1, 0.04));
  const tr = [],
    LM = new T.MeshStandardMaterial({ roughness: 1, vertexColors: true }),
    gc = ['#6f8a3c', '#5d7a37', '#83924a', '#4f6d34', '#91964b'];
  const TG = [
    [-41, 47],
    [-39.5, -29],
    [-20, 48],
    [-8, -37],
    [9, -30],
    [30, -29],
    [34, 40],
    [44, -12],
    [46, 8],
    [49, 22],
    [-44, -36],
    [-26, -31],
    [-3, -34],
    [52, -28],
  ];
  for (const [x, z] of TG) tr.push([x, z, 0.8 + R() * 0.5]);
  for (let i = 0; i < (low ? 40 : 90); i++) {
    const x = mix(48, 330, R() ** 1.7),
      z = (R() - 0.5) * 420;
    tr.push([x, z, 0.9 + R() * 1.1]);
  }
  for (let i = 0; i < (low ? 24 : 54); i++) {
    const x = mix(-47, 20, R()),
      z = (44 + R() * 110) * (R() < 0.5 ? -1 : 1);
    tr.push([x, z, 0.8 + R() * 0.9]);
  }
  for (let i = 0; i < (low ? 30 : 80); i++) {
    const a = R(),
      x = mix(-480, -190, a),
      z = (R() - 0.5) * 560;
    if (x > -320 && z > -150 && z < 10) continue;
    tr.push([x, z, 1.3 + R() * 1.3]);
  }
  const TL = tr.map(([x, z, s]) => ({
    p: [x + (x > -60 ? bend(z) * (1 - sm(-46, -4, x)) : 0), (x < -60 ? 0 : x > X0 ? hillY(x, z) : ground(x, z)) - 0.15, z],
    s,
    a: R() * 6,
    c: gc[floor(R() * 5)],
  }));
  const tg = new T.Group(),
    WD = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
    wd = join(limbs);
  for (const nr of [true, false]) {
    const L = TL.filter((l) => nr === (l.p[0] > -60 && l.p[0] < 75 && abs(l.p[2]) < 66));
    tg.add(
      many(lm, LM, L, { cast: nr, recv: nr }),
      many(
        wd,
        WD,
        L.map((l) => ({ ...l, c: null })),
        { cast: nr, recv: nr },
      ),
    );
  }
  g.add(tg);
  // low thorn bushes, more of them; those on the pit go when the rock goes
  const bg = join(
      [
        [0, 0.45, 0, 0.75],
        [0.75, 0.3, 0.3, 0.5],
        [-0.6, 0.32, -0.35, 0.55],
      ].map(([x, y, z, r], i) => ({ g: ball(r, i + 11), c: i ? '#e8e8e8' : '#ffffff', at: [x, y, z] })),
    ),
    BL = [];
  for (let i = 0; i < (low ? 260 : 620); i++) {
    const f = i % 4,
      x = f < 2 ? mix(-46, 44, R()) : f < 3 ? mix(44, 150, R()) : mix(-165, -74, R()),
      z = (R() - 0.5) * (f < 2 ? 86 : 220),
      X = x + (x > -60 ? bend(z) * (1 - sm(-46, -4, x)) : 0);
    if (vn(x / 9 + 4, z / 9, 63) < 0.56) continue;
    BL.push({
      p: [X, (x < -60 ? 0 : x > X0 ? hillY(x, z) : ground(x, z)) - 0.1, z],
      a: R() * 6,
      s: 0.28 + R() ** 2 * 0.75,
      c: ['#7a8547', '#6a7a42', '#8c8b4b', '#5f7040'][floor(R() * 4)],
    });
  }
  const BM = GM.clone();
  BM.onBeforeCompile = GM.onBeforeCompile;
  const bu = many(bg, BM, BL, { cast: false });
  g.add(bu);
  // loose stones at the foot of the cliff and on the hill
  const st = new T.DodecahedronGeometry(0.6, 0),
    SL = [];
  for (let i = 0; i < (low ? 160 : 420); i++) {
    const f = i % 2,
      z = (R() - 0.5) * (f ? 170 : 150),
      x = f ? -56 - R() ** 2 * 16 : mix(-44, 120, R());
    if (abs(z) < Z + 1 && x > XO - 6 && x < X1 + 1) continue;
    SL.push({
      p: [x + bend(z) * (1 - sm(-46, -4, x)), (f ? 0.2 : hillY(max(x, X0), z)) + (f && x > -60 ? 0.8 : 0), z],
      a: R() * 6,
      s: 0.35 + R() ** 3 * 2.2,
      h: 0.7,
      d: 1.2,
      c: '#ffffff',
    });
  }
  g.add(many(st, WM, SL));
  g.rooms = rooms;
  g.show = (cut, open, green) => {
    gr.visible = tg.visible = bu.visible = green;
    PL.visible = cut;
    posts.visible = slabs.visible = open;
  };
  g.bend = bend;
  return g;
}
// the hill of waste rock. Its size follows how much has been dug
export const PILE = { x: -104, z: 64, r: 43, h: 29 };
export function waste(low) {
  const g = new T.Group(),
    n = low ? 56 : 84,
    m = low ? 26 : 40,
    p = [],
    ix = [],
    Y = (r, a) => {
      const x = r * cos(a),
        z = r * sin(a);
      return max(
        -0.03,
        (1 - r) ** 1.04 * (0.86 + 0.28 * vn(x * 3 + 9, z * 3 + 9, 81)) + (vn(x * 16 + 30, z * 16 + 30, 82) - 0.5) * 0.045 * (1 - r) ** 0.3 - 0.012,
      );
    };
  for (let i = 0; i <= m; i++)
    for (let j = 0; j <= n; j++) {
      const r = (i / m) ** 0.9 * 1.04,
        a = (j / n) * TAU;
      p.push(r * cos(a), r >= 1 ? -0.03 : Y(min(r, 1), a), r * sin(a));
    }
  for (let i = 0; i < m; i++)
    for (let j = 0; j < n; j++) {
      const a = i * (n + 1) + j,
        b = a + n + 1;
      ix.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const q = new T.BufferGeometry();
  q.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  q.setIndex(ix);
  q.computeVertexNormals();
  const W = rock('wall', { flatShading: true });
  const c = new T.Mesh(q, W);
  c.castShadow = c.receiveShadow = true;
  g.add(c);
  const R = rng(23),
    L = [],
    N = low ? 700 : 1900;
  for (let i = 0; i < N; i++) {
    const r = sqrt01(R()) * 1.03,
      a = R() * TAU;
    L.push({ p: [r * cos(a), max(0, r < 1 ? Y(r, a) : 0), r * sin(a)], a: R() * 6, s: 0.35 + R() ** 3 * 1.9, h: 0.75, d: 0.9 + R() * 0.5 });
  }
  const st = many(new T.DodecahedronGeometry(0.75, 0), W, L, { cast: false });
  g.add(st);
  const O = new T.Object3D();
  let last = -1;
  g.position.set(PILE.x, 0, PILE.z);
  g.set = (k) => {
    g.visible = k > 0.0005;
    if (!g.visible || k === last) return;
    last = k;
    const s = Math.cbrt(k);
    c.scale.set(PILE.r * s, PILE.h * s, PILE.r * s);
    L.forEach((l, i) => {
      O.position.set(l.p[0] * PILE.r * s, l.p[1] * PILE.h * s + 0.1, l.p[2] * PILE.r * s);
      O.rotation.set(l.a, l.a * 2, 0);
      const z = l.s * min(1, s * 1.6);
      O.scale.set(z, z * l.h, z * l.d);
      O.updateMatrix();
      st.setMatrixAt(i, O.matrix);
    });
    st.instanceMatrix.needsUpdate = true;
  };
  g.up = (r, a, k) => {
    const s = Math.cbrt(k);
    return [PILE.x + r * cos(a) * PILE.r * s, Y(min(r, 0.999), a) * PILE.h * s, PILE.z + r * sin(a) * PILE.r * s];
  };
  return g;
}
const sqrt01 = (v) => Math.sqrt(v);
export { hillY, bend as bendZ };
