// The sand: a small heap at sunset with a finished chip half buried in it, the thin stream that feeds it, the inside of one grain, and the hand at the end. In centimetres, more or less.
import { T, sin, cos, PI, TAU, D, min, max, abs, hypot, floor, cl, mix, ease, out, rng, join, rb, vc, S as Ball } from '../shared/kit.js';
import { noisy, metal, matte, NO, limbs, mat4, boxes, bevel, flare } from './look.js';
import { w, ws } from '../shared/player.js';
const V3 = T.Vector3,
  Q = new T.Quaternion(),
  E = new T.Euler(),
  M = new T.Matrix4();
// the finished chip: a dark green board, gold pads, tiny parts, and a brushed metal lid. About 4 across
export function chip() {
  const g = new T.Group(),
    L = [
      { g: rb(4.4, 0.2, 4.4, 0.12, 0.03), c: '#0f3a36' },
      { g: rb(4.42, 0.05, 4.42, 0.12, 0.01), c: '#caa24a', at: [0, 0.075, 0] },
    ];
  const base = new T.Mesh(join(L), noisy(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.25 }), [6, 6, 6, 0.1]));
  const lid = new T.Mesh(
    join([{ g: rb(3.72, 0.16, 3.72, 0.22, 0.05) }, { g: rb(3.16, 0.3, 3.16, 0.26, 0.07), at: [0, 0.06, 0] }]),
    metal('#c9d0d8', 0.27, {}, [1.2, 3, 46, 0.1]),
  );
  lid.position.y = 0.2;
  const pads = [],
    caps = [];
  for (let i = 0; i < 19; i++)
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const u = (i - 9) * 0.215;
      pads.push({ at: [a ? a * 2.05 : u, 0.205, b ? b * 2.05 : u], size: a ? [0.16, 0.02, 0.12] : [0.12, 0.02, 0.16], c: '#ffce6a' });
    }
  for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) pads.push({ at: [(i - 7) * 0.27, -0.005, (j - 7) * 0.27], size: [0.17, 0.02, 0.17], c: '#ffce6a' });
  const pd = boxes(pads, bevel(new T.MeshStandardMaterial({ metalness: 1, roughness: 0.25 }), 0.02));
  lid.castShadow = base.castShadow = lid.receiveShadow = base.receiveShadow = true;
  g.add(base, lid, pd);
  g.lid = lid;
  return g;
}
// how high the sand is at any spot
const smx = (a, b, k) => {
  const h = max(k - abs(a - b), 0) / k;
  return max(a, b) + h * h * k * 0.25;
};
const dune = (x, z) =>
  0.5 * sin(x * 0.21 + 1.1) * sin(z * 0.17 + 0.4) +
  0.16 * sin(x * 0.9 + z * 0.55 + sin(z * 0.4) * 1.3) +
  0.05 * sin(x * 2.1 - z * 1.3) +
  2.4 * (1 - 1 / (1 + (max(0, hypot(x, z) - 16) / 26) ** 2));
export const hgt = (x, z) => smx(dune(x, z) - 0.25, 4.1 - hypot(x + 1.6, z + 1.2) * 0.6, 1.6);
const PAL = ['#f4e2bd', '#e9cb95', '#fff3dc', '#d8a869', '#e2ba82', '#bb8a58', '#f6ead2', '#efd6a4', '#ffffff', '#94714f', '#e8c48c'];
const grain = (sd, few) => {
  const g = few ? new T.OctahedronGeometry(1.12, 0) : new T.IcosahedronGeometry(1, 0),
    p = g.attributes.position,
    R = rng(sd),
    J = {};
  for (let i = 0; i < p.count; i++) {
    const k = [p.getX(i), p.getY(i), p.getZ(i)].map((x) => x.toFixed(2)).join(),
      j = J[k] ?? (J[k] = (few ? 0.8 : 0.86) + R() * (few ? 0.4 : 0.28));
    p.setXYZ(i, p.getX(i) * j, p.getY(i) * j, p.getZ(i) * j);
  }
  g.computeVertexNormals();
  return g;
};
const CHIP = { p: [3.5, 0, 2.0], r: [1.02, -0.42, 0.2] };
export const HERO = new V3(5.35, 0, 4.1);
HERO.y = hgt(HERO.x, HERO.z) + 0.12;
export function sand(low) {
  const g = new T.Group(),
    R = rng(4211);
  // the ground, finer near the middle
  {
    const n = 170,
      p = [],
      ix = [],
      f = (u) => Math.sign(u) * (abs(u) * 9 + abs(u) ** 4 * 150);
    for (let j = 0; j <= n; j++)
      for (let i = 0; i <= n; i++) {
        const x = f((i / n) * 2 - 1),
          z = f((j / n) * 2 - 1);
        p.push(x, hgt(x, z) - 0.05, z);
      }
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const a = j * (n + 1) + i;
        ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2);
      }
    const q = new T.BufferGeometry();
    q.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    q.setIndex(ix);
    q.computeVertexNormals();
    const m = new T.Mesh(q, matte('#c79a62', 0.85, {}, [7, 7, 7, 0.34]));
    m.receiveShadow = true;
    g.add(m);
  }
  const C = chip();
  CHIP.p[1] = hgt(CHIP.p[0], CHIP.p[2]) + 0.55;
  C.position.set(...CHIP.p);
  C.rotation.set(...CHIP.r);
  C.updateMatrixWorld();
  g.add(C);
  g.chip = C;
  const inv = C.matrixWorld.clone().invert(),
    v = new V3();
  // the grains
  const N = low ? 22000 : 46000,
    mt = new T.MeshStandardMaterial({ roughness: 0.24, metalness: 0, flatShading: true }),
    G = [grain(3), grain(8), grain(15, 1)],
    L = [[], [], []];
  for (let i = 0; i < N; i++) {
    const far = R() < 0.34,
      r = far ? 8 + R() ** 1.5 * 22 : sqrtR(R) * 9.5,
      a = R() * TAU,
      x = r * cos(a) + 1,
      z = r * sin(a) + 1,
      s = (far ? 0.08 : 0.054) + R() ** 3 * (far ? 0.08 : 0.045),
      up = R(),
      y = hgt(x, z) + s * (up * 0.9 - 0.25);
    v.set(x, y, z).applyMatrix4(inv);
    if (abs(v.x) < 2.22 && abs(v.z) < 2.22 && v.y > -0.04 && v.y < 0.62) continue;
    L[r < 7.5 ? (i % 3 ? 1 : 0) : 2].push([x, y, z, s, 0.7 + 0.42 * up]);
  }
  // a few grains lie on the lid
  for (let i = 0; i < 420; i++) {
    const u = (R() * 2 - 1) * 1.55,
      k = 1.62 - R() ** 2 * (1.5 + 0.5 * sin(u * 2.2));
    v.set(u, 0.62, k).applyMatrix4(C.matrixWorld);
    if (v.y < hgt(v.x, v.z) - 0.1) continue;
    L[i % 3].push([v.x, v.y, v.z, 0.045 + R() * 0.045]);
  }
  L.forEach((l, k) => {
    const I = new T.InstancedMesh(G[k], mt, l.length),
      c = new T.Color();
    l.forEach(([x, y, z, s, b = 1], i) => {
      M.compose(v.set(x, y, z), Q.setFromEuler(E.set(R() * 6, R() * 6, R() * 6)), new V3(s * (0.8 + R() * 0.5), s * (0.7 + R() * 0.4), s * (0.8 + R() * 0.5)));
      I.setMatrixAt(i, M);
      I.setColorAt(i, c.set(PAL[floor(R() * PAL.length)]).multiplyScalar((0.88 + R() * 0.2) * b));
    });
    I.frustumCulled = false;
    I.receiveShadow = true;
    I.castShadow = false;
    g.add(I);
  });
  // the one grain we go into
  const H = new T.Mesh(
    grain(15),
    new T.MeshStandardMaterial({ color: '#ffe2ae', roughness: 0.06, metalness: 0, flatShading: true, emissive: '#ff9d45', emissiveIntensity: 0.25 }),
  );
  H.position.copy(HERO);
  H.scale.set(0.2, 0.18, 0.2);
  H.castShadow = true;
  g.add(H);
  g.hero = H;
  // the falling stream, and grains that tumble down the slope
  const n = low ? 520 : 1100,
    F = new T.InstancedMesh(G[0], mt, n),
    SL = new T.InstancedMesh(G[1], mt, 150),
    fa = [],
    sa = [];
  {
    const c = new T.Color();
    for (let i = 0; i < n; i++) {
      fa.push([R(), R() * TAU, R(), R() * 6, 0.04 + R() * 0.045]);
      F.setColorAt(i, c.set(PAL[floor(R() * PAL.length)]));
    }
    for (let i = 0; i < 150; i++) {
      sa.push([R(), R() * TAU, 0.6 + R() * 0.7, R() * 6, 0.045 + R() * 0.05]);
      SL.setColorAt(i, c.set(PAL[floor(R() * PAL.length)]));
    }
  }
  F.frustumCulled = SL.frustumCulled = false;
  g.add(F, SL);
  const TOP = 9.9,
    top = hgt(-1.6, -1.2);
  // the hand, held over the heap at the end
  const hand = new T.Group(),
    sk = noisy(new T.MeshStandardMaterial({ color: '#c08c6c', roughness: 0.55 }), [2.2, 2.2, 2.2, 0.09]),
    fin = [
      [-3.1, 7.2, 0.92],
      [-1.05, 8.2, 0.96],
      [1.0, 7.6, 0.92],
      [2.9, 6.0, 0.8],
    ].map(([z, l, r]) => {
      const y0 = 0.1 * z * z,
        fan = z * 0.045,
        P = [
          [-3.6, 0.15, z * 0.62, 1.5],
          [3.6, y0 - 0.1, z, r * 1.18],
        ];
      let a = 0.34,
        x = 3.6,
        y = y0 - 0.1,
        zz = z;
      for (const [k, da, q] of [
        [0.46, 0.3, 1.02],
        [0.3, 0.42, 0.92],
        [0.24, 0.3, 0.78],
      ]) {
        x += cos(a) * l * k;
        y += sin(a) * l * k;
        zz += fan * l * k - Math.sign(z) * 0.05 * l * k;
        P.push([x, y, zz, r * q]);
        a += da;
      }
      return P;
    });
  const arm = [
      [-24, -3.4, 0.4, 3.5],
      [-12, -1.6, 0.2, 2.9],
      [-5.6, -0.1, 0.1, 2.25],
      [-3.2, 0.05, 0, 1.7],
    ],
    th = [
      [-3.6, 0.2, -1.9, 1.75],
      [-0.4, 0.7, -3.9, 1.55],
      [2.6, 2.0, -5.0, 1.12],
      [5.0, 3.4, -4.5, 0.9],
    ];
  const hm = new T.Mesh(
    limbs(
      [
        ...fin,
        arm,
        th,
        [
          [-3, 0.0, -1.5, 1.5],
          [3, -0.15, -1.2, 1.35],
        ],
        [
          [-3, 0, 1.4, 1.5],
          [3, -0.1, 1.2, 1.3],
        ],
      ],
      { k: 0.95, h: low ? 0.36 : 0.27 },
    ),
    sk,
  );
  hm.castShadow = hm.receiveShadow = true;
  hand.add(hm);
  {
    const sl = new T.Mesh(
      limbs(
        [
          [
            [-26, -3.7, 0.4, 4.3],
            [-14.5, -1.95, 0.2, 3.75],
          ],
        ],
        { k: 0.3, h: 0.5 },
      ),
      matte('#2f4a66', 0.9, {}, [3, 3, 3, 0.2]),
    );
    sl.castShadow = true;
    hand.add(sl);
  }
  {
    const l = [],
      I = new T.InstancedMesh(G[2], mt, low ? 1600 : 3600),
      c = new T.Color();
    for (let i = 0; i < I.count; i++) {
      const a = R() * TAU,
        r = sqrtR(R),
        x = 1.6 + r * cos(a) * 4.6,
        z = 0.1 + r * sin(a) * 2.7,
        y = 0.75 + 1.75 * (1 - r * r) + 0.1 * z * z * 0.4 + 0.05 * (x - 1.6) * (x > 3 ? 1 : 0);
      mat4(I, i, x, y + R() * 0.1, z, 0.06 + R() * 0.06, 0.06 + R() * 0.05, 0.06 + R() * 0.06, R() * 6, R() * 6, R() * 6);
      I.setColorAt(i, c.set(PAL[floor(R() * PAL.length)]));
    }
    I.receiveShadow = true;
    const md = new T.Mesh(new T.SphereGeometry(1, 28, 12), matte('#c79a62', 0.85, {}, [7, 7, 7, 0.3]));
    md.scale.set(4.6, 1.72, 2.7);
    md.position.set(1.6, 0.72, 0.1);
    md.receiveShadow = true;
    hand.add(I, md);
  }
  g.add(hand);
  g.hand = hand;
  hand.position.set(-8.6, 10.9, -2.6);
  hand.rotation.set(0.16, -0.16, -0.13);
  g.set = (t) => {
    const end = t > 60;
    H.material.emissiveIntensity = end ? 0.1 : 0.12 + 1.5 * ease(3.2, 4.5, t);
    hand.visible = end;
    const T0 = 1.02;
    for (let i = 0; i < n; i++) {
      const [p, a, r, q, s] = fa[i],
        u = (t * 0.92 + p * 7) % 1,
        ti = u * T0,
        y = TOP - 0.5 * 22 * ti * ti - ti * 1.2,
        sp = (0.16 + 0.42 * u) * r ** 0.7;
      const x = -1.6 + cos(a) * sp,
        z = -1.2 + sin(a) * sp;
      y < top - 0.05 ? mat4(F, i, 0, -9, 0, 0) : mat4(F, i, x, y, z, s, s, s, q + t * 5, q * 2, t * 3);
    }
    F.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 150; i++) {
      const [p, a, v, q, s] = sa[i],
        u = (t * 0.42 * v + p) % 1,
        r = 0.3 + u * (4.4 + q * 0.2),
        x = -1.6 + cos(a) * r,
        z = -1.2 + sin(a) * r,
        k = s * sin(PI * min(1, u * 1.02)) ** 0.4;
      mat4(SL, i, x, hgt(x, z) + s + 0.07 * abs(sin(u * 40 + q)), z, k, k, k, u * 22, q, u * 9);
    }
    SL.instanceMatrix.needsUpdate = true;
  };
  return g;
}
const sqrtR = (R) => Math.sqrt(R());
// inside the grain: silicon (silver) held together by oxygen (red). The oxygen leaves, then the silicon melts
export function lattice(low) {
  const g = new T.Group(),
    a = 4.2,
    n = low ? [4, 3, 5] : [5, 4, 6],
    A = [],
    B = [],
    K = [],
    R = rng(77);
  const fcc = [
      [0, 0, 0],
      [0, 0.5, 0.5],
      [0.5, 0, 0.5],
      [0.5, 0.5, 0],
    ],
    nb = [
      [1, 1, 1],
      [1, -1, -1],
      [-1, 1, -1],
      [-1, -1, 1],
    ];
  for (let i = 0; i < n[0]; i++)
    for (let j = 0; j < n[1]; j++)
      for (let k = 0; k < n[2]; k++)
        for (const f of fcc) {
          const p = [(i + f[0] - n[0] / 2) * a, (j + f[1] - n[1] / 2) * a, -(k + f[2]) * a + 6];
          A.push(p);
          A.push(p.map((x) => x + a / 4));
          for (const d of nb) {
            B.push(p.map((x, q) => x + (d[q] * a) / 8));
            K.push([p, p.map((x, q) => x + (d[q] * a) / 4)]);
          }
        }
  const U = { out: { value: 0 }, heat: { value: 0 }, t: { value: 0 }, on: { value: 0 } },
    vs = `attribute vec3 rnd;varying vec3 n,v;varying float z,hh;uniform float out_,heat,t,kind;void main(){vec4 c=instanceMatrix*vec4(0,0,0,1);vec3 o=(instanceMatrix*vec4(position,0.)).xyz;
 if(kind>.5){o*=1.-smoothstep(.72,1.,out_);c.xyz+=normalize(c.xyz*vec3(1.,1.,.25)+rnd-.5)*out_*out_*17.;}else{o*=1.+heat*.55;c.xyz+=heat*(1.1*sin(t*vec3(3.1,2.7,3.7)+rnd*40.))+.05*sin(t*vec3(5.,6.,4.)+rnd*50.);c.y-=heat*heat*(2.+rnd.x*3.);}
 vec4 p=modelViewMatrix*vec4(c.xyz+o,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);z=-p.z;hh=rnd.z;gl_Position=projectionMatrix*p;}`,
    fs = `varying vec3 n,v;varying float z,hh;uniform float heat,on,kind,t;void main(){vec3 N=normalize(n),V=normalize(v),L=normalize(vec3(-.4,.8,.5)),H=normalize(L+V);float d=max(dot(N,L),0.),r=pow(1.-max(dot(N,V),0.),2.6),s=pow(max(dot(N,H),0.),60.);vec3 c=kind>.5?vec3(.86,.16,.10)*(.22+.8*d)+vec3(1.,.45,.3)*r*.8+s*.8:vec3(.42,.55,.74)*(.20+.95*d)+vec3(.55,.78,1.)*r*(.7+1.1*on)+s*1.6+vec3(.18,.30,.55)*on*.8;
 if(kind<.5)c=mix(mix(c,vec3(.80,.13,.02)*(.35+.8*d)+vec3(1.,.3,.05)*r*.5,smoothstep(.0,.35,heat*1.2-hh*.2)),mix(vec3(1.05,.20,.03),vec3(1.7,.62,.10),.35+.65*max(dot(N,V),0.)*(.6+.4*sin(t*4.+hh*30.))),smoothstep(.25,.95,heat*1.2-hh*.2));
 float f=1.-exp(-max(z-5.,0.)*.052);c=mix(c,mix(vec3(.30,.17,.09),vec3(1.1,.33,.05),heat),f);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
  const mk = (geo, L, kind) => {
    const I = new T.InstancedMesh(
        geo,
        new T.ShaderMaterial({ uniforms: { out_: U.out, heat: U.heat, t: U.t, on: U.on, kind: { value: kind } }, vertexShader: vs, fragmentShader: fs }),
        L.length,
      ),
      r = [];
    L.forEach((p, i) => {
      mat4(I, i, ...p, 1);
      r.push(R(), R(), R());
    });
    geo.setAttribute('rnd', new T.InstancedBufferAttribute(new Float32Array(r), 3));
    I.frustumCulled = false;
    g.add(I);
    return I;
  };
  const clear = (p) => {
    const u = cl((6 - p[2]) / 14),
      x = mix(0.3, 2.6, u),
      y = mix(1.2, -1.6, u);
    return p[2] < -9 || hypot(p[0] - x, p[1] - y) > 2.3;
  };
  mk(new T.SphereGeometry(0.5, low ? 14 : 18, low ? 9 : 11), A.filter(clear), 0);
  mk(new T.SphereGeometry(0.27, 12, 8), B.filter(clear), 1);
  const KK = K.filter(([p, q]) => clear(p) && clear(q));
  K.length = 0;
  K.push(...KK);
  // the bonds between them
  const bg = new T.CylinderGeometry(0.075, 0.075, 1, 5, 1, true),
    bm = new T.MeshBasicMaterial({ color: '#8fb0d8', transparent: true, opacity: 0.6 }),
    bi = new T.InstancedMesh(bg, bm, K.length),
    u = new V3(0, 1, 0),
    x = new V3(),
    y = new V3();
  K.forEach(([p, q], i) => {
    x.set(...p);
    y.set(...q).sub(x);
    const l = y.length();
    M.compose(x.addScaledVector(y, 0.5), Q.setFromUnitVectors(u, y.normalize()), new V3(1, l, 1));
    bi.setMatrixAt(i, M);
  });
  bi.frustumCulled = false;
  g.add(bi);
  const c0 = w(1, 'clean'),
    m0 = w(1, 'melt'),
    si = w(1, 'silicon');
  g.set = (t) => {
    U.t.value = t;
    U.out.value = ease(c0 - 0.08, c0 + 0.95, t);
    U.heat.value = ease(m0 - 0.05, m0 + 0.75, t);
    U.on.value = 0.25 + 0.75 * ease(si - 0.1, si + 0.35, t);
    bm.opacity = 0.6 * (1 - ease(c0, c0 + 0.5, t));
    bi.visible = bm.opacity > 0.01;
  };
  return g;
}
