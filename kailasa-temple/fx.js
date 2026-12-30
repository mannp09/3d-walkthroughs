// Small moving things: dust, chips, stones in the air, the rope hoists on the rim, the little tower of blocks, birds, and the bud of stone that breaks.
import { T, sin, cos, PI, TAU, min, max, abs, hypot, cl, mix, ease, pop, rng, rb, limb, mesh, many, C } from '../shared/kit.js';
import { Bag, poly } from './carve.js';
import { rock, U } from './rock.js';
const O = new T.Object3D();
export function dust(n) {
  const q = new T.InstancedBufferGeometry();
  q.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  q.setIndex([0, 1, 2, 0, 2, 3]);
  const A = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4),
    K = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2);
  A.setUsage(T.DynamicDrawUsage);
  K.setUsage(T.DynamicDrawUsage);
  q.setAttribute('a', A);
  q.setAttribute('k', K);
  q.instanceCount = n;
  const m = new T.Mesh(
    q,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { tN: U.tN, c: { value: new T.Color('#ddd2c0') } },
      vertexShader:
        'attribute vec4 a;attribute vec2 k;varying vec2 v;varying vec2 q;void main(){v=position.xy;q=k;vec4 p=viewMatrix*vec4(a.xyz,1.);p.xy+=position.xy*a.w;p.z+=a.w*.4;gl_Position=k.x<.004?vec4(2.,2.,2.,1.):projectionMatrix*p;}',
      fragmentShader:
        'uniform sampler2D tN;uniform vec3 c;varying vec2 v;varying vec2 q;void main(){float r=length(v),n=texture2D(tN,v*.16+q.y).a*.65+texture2D(tN,v*.36+q.y*3.).a*.35;float a=smoothstep(1.,.1,r)*smoothstep(.22,.72,n+.25*(1.-r))*q.x;gl_FragColor=vec4(c*(.82+.28*n+.10*v.y),a);\n#include <colorspace_fragment>\n}',
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 5;
  m.put = (i, x, y, z, s, o, e) => {
    A.setXYZW(i, x, y, z, s);
    K.setXY(i, o, e);
  };
  m.done = () => {
    A.needsUpdate = K.needsUpdate = true;
  };
  return m;
}
export function stones(n, r = 0.12) {
  const g = new T.TetrahedronGeometry(r, 1);
  g.scale(1, 0.7, 1.2);
  const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: '#8f897f', roughness: 0.95, flatShading: true }), n);
  m.frustumCulled = false;
  m.put = (i, x, y, z, s, a) => {
    O.position.set(x, y, z);
    O.rotation.set(a, a * 1.7, a * 0.6);
    O.scale.setScalar(max(1e-4, s));
    O.updateMatrix();
    m.setMatrixAt(i, O.matrix);
  };
  m.done = () => (m.instanceMatrix.needsUpdate = true);
  return m;
}
// a wooden frame on the edge, a rope, and a basket of stone going up. L: [x, height, z, which way is out over the drop]
export function hoists(L) {
  const g = new T.Group(),
    wood = '#8a6440',
    fr = [];
  for (const [x, y, z, s] of L)
    fr.push(
      { g: limb([x - 1.3, y - 0.3, z + s * 0.2], [x, y + 3.1, z - s * 1.2], 0.09), c: wood },
      { g: limb([x + 1.3, y - 0.3, z + s * 0.2], [x, y + 3.1, z - s * 1.2], 0.09), c: wood },
      { g: limb([x, y - 0.3, z + s * 2.4], [x, y + 3.1, z - s * 1.2], 0.09), c: wood },
      { g: limb([x - 0.75, y + 1.2, z - s * 0.4], [x + 0.75, y + 1.2, z - s * 0.4], 0.06), c: wood },
      { g: C(0.2, 0.2, 0.16, 12), c: '#5e452f', at: [x, y + 2.95, z - s * 1.2], r: [0, 0, PI / 2] },
    );
  const f = mesh(fr);
  g.add(f);
  const rope = many(
      new T.CylinderGeometry(0.035, 0.035, 1, 5).translate(0, 0.5, 0),
      new T.MeshStandardMaterial({ color: '#b79a68', roughness: 1 }),
      L.map((l) => ({ p: [l[0], 0, l[2]] })),
    ),
    bk = mesh([
      { g: new T.CylinderGeometry(0.62, 0.46, 0.6, 12), c: '#a5814a', at: [0, 0.3, 0] },
      { g: new T.DodecahedronGeometry(0.42, 0), c: '#87827a', at: [0.12, 0.62, 0.1] },
      { g: new T.DodecahedronGeometry(0.34, 0), c: '#98928a', at: [-0.24, 0.6, -0.12] },
      { g: limb([-0.55, 0.6, 0], [0, 1.35, 0], 0.025), c: '#b79a68' },
      { g: limb([0.55, 0.6, 0], [0, 1.35, 0], 0.025), c: '#b79a68' },
    ]).geometry,
    B = many(
      bk,
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
      L.map((l) => ({ p: [l[0], 0, l[2]] })),
    );
  g.add(rope, B);
  // k: how far down the ropes reach; the baskets go up and down
  g.set = (t, on, bot) => {
    g.visible = on > 0.01;
    L.forEach(([x, y, z, s], i) => {
      const top = y + 2.8,
        u = 0.5 - 0.5 * cos(t * 1.1 + i * 2.1),
        lo = mix(top - 2.6, bot, cl(on)),
        b = mix(lo, top - 2.2, u);
      O.rotation.set(0, 0, 0);
      O.position.set(x, b + 1.3, z - s * 1.4);
      O.scale.set(1, max(0.01, top - b - 1.3), 1);
      O.updateMatrix();
      rope.setMatrixAt(i, O.matrix);
      O.position.y = b;
      O.scale.setScalar(1);
      O.rotation.set(0, sin(t + i), 0);
      O.updateMatrix();
      B.setMatrixAt(i, O.matrix);
    });
    rope.instanceMatrix.needsUpdate = B.instanceMatrix.needsUpdate = true;
  };
  return g;
}
// a plain little tower that builds itself upward, one block on another
export function blocks(x, y, z, t0, t1) {
  const L = [],
    R = rng(3),
    N = 8;
  for (let c = 0; c < N; c++)
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + (c % 2 ? (PI / 4) * 0 : 0),
        o = c % 2 ? 1 : -1,
        dx = 0.42 * o,
        dz = 0.86,
        ca = cos(a),
        sa = sin(a);
      L.push({
        p: [x + dx * ca + dz * sa, y + c * 0.82, z - dx * sa + dz * ca],
        a: a + (R() - 0.5) * 0.03,
        k: mix(t0, t1, (c * 4 + i) / (N * 4)),
        c: ['#c9b18a', '#bda47e', '#d3bd98', '#b59b76'][(c * 3 + i * 7) % 4],
      });
    }
  L.push({ p: [x, y + N * 0.82, z], a: 0, k: t1 + 0.02, c: '#d3bd98', s: 1, w: 1.32, h: 0.55, d: 2.1 });
  const m = many(rb(1.76, 0.8, 0.86, 0.05, 0.035), rock('temple'), L);
  m.set = (t) => {
    m.visible = t > t0 - 0.05 && t < 8.4;
    if (!m.visible) return;
    L.forEach((l, i) => {
      const q = cl((t - l.k) / 0.3),
        e = 1 - (1 - q) ** 3;
      O.position.set(l.p[0], l.p[1] + (1 - e) * 3.2, l.p[2]);
      O.rotation.set(0, l.a, (1 - e) * 0.25);
      const s = q <= 0 ? 1e-4 : min(1, 0.4 + q * 2);
      O.scale.set(s * (l.w || 1), s * (l.h || 1), s * (l.d || 1));
      O.updateMatrix();
      m.setMatrixAt(i, O.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
}
export function birds(n) {
  const q = new T.BufferGeometry();
  q.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        0, 0, -0.12, 0.42, 0, 0, 0, 0, 0.12, -0.35, 0, 0, 0, 0, -0.12, 0, 0, 0.12, 0.1, 0, 0.05, -0.22, 0, 0.05, 0.02, 0, 0.62, -0.22, 0, 0.05, -0.2, 0, 0.6,
        0.02, 0, 0.62, 0.02, 0, 0.62, -0.2, 0, 0.6, -0.28, 0, 1.25, 0.1, 0, -0.05, 0.02, 0, -0.62, -0.22, 0, -0.05, -0.22, 0, -0.05, 0.02, 0, -0.62, -0.2, 0,
        -0.6, 0.02, 0, -0.62, -0.28, 0, -1.25, -0.2, 0, -0.6,
      ],
      3,
    ),
  );
  const m = new T.InstancedMesh(q, new T.MeshBasicMaterial({ color: '#4a3d38', side: T.DoubleSide }), n);
  m.material.onBeforeCompile = (s) => {
    s.uniforms.uT = U.t;
    s.vertexShader =
      'uniform float uT;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nfloat w=abs(position.z),f=sin(uT*7.+float(gl_InstanceID)*1.7)*(.35+.65*step(0.,sin(uT*.9+float(gl_InstanceID))));transformed.y+=f*w*.55+w*.12;',
      );
  };
  m.frustumCulled = false;
  m.set = (t, x, y, z, s) => {
    for (let i = 0; i < n; i++) {
      const a = t * 0.22 + i * 0.33 + (i % 3) * 0.9,
        r = 20 + (i % 5) * 5;
      O.position.set(x + r * cos(a), y + sin(t * 0.5 + i) * 1.5 + (i % 4) * 2.2, z + r * sin(a));
      O.rotation.set(0, -a - PI / 2, 0);
      O.scale.setScalar(s);
      O.updateMatrix();
      m.setMatrixAt(i, O.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
}
// the carved bud on a corner shrine: neck, ribs, tip. It cracks, leans and falls, and the stump stays pale
export function bud([x, y, z], t0, rest) {
  const M = rock('temple'),
    g = new T.Group(),
    s = 0.8,
    b = new Bag(),
    st = new Bag(),
    rib = (r, n, k) =>
      Array.from({ length: n * 2 }, (_, i) => {
        const a = (i * PI) / n,
          q = r * (i % 2 ? k : 1);
        return [q * cos(a), q * sin(a)];
      });
  st.ring(poly(0, 0, 0.3, 16), [
    [0, -0.1],
    [0.05, -0.04],
    [0.05, 0.06],
    [-0.04, 0.1],
    [-0.12, 0.16],
    [-0.1, 0.2],
  ]);
  st.ring(poly(0, 0, 0.17, 9), [
    [0, 0.18],
    [0.015, 0.235],
    [-0.01, 0.27],
  ]);
  b.ring(poly(0, 0, 0.17, 9), [
    [-0.03, -0.03],
    [0.0, 0.02],
    [0.1, 0.08],
    [0.1, 0.13],
    [0.02, 0.16],
  ]);
  for (const [y0, r, h, n] of [
    [0.15, 0.26, 0.3, 10],
    [0.24, 0.21, 0.36, 8],
  ])
    b.ring(rib(r, n, 0.86), [
      [-0.07, y0],
      [0, y0 + h * 0.22],
      [0.015, y0 + h * 0.45],
      [-0.05, y0 + h * 0.75],
      [-0.14, y0 + h],
    ]);
  b.ring(poly(0, 0, 0.1, 10), [
    [0, 0.5],
    [0.02, 0.6],
    [-0.02, 0.72],
    [-0.085, 0.9],
  ]);
  const S = new T.Mesh(st.geo(), M),
    B = new T.Mesh(b.geo(), M);
  S.castShadow = B.castShadow = S.receiveShadow = B.receiveShadow = true;
  const cut = new T.Mesh(new T.CircleGeometry(0.158, 9).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: '#efe0c4', roughness: 1, flatShading: true }));
  cut.position.y = 0.274;
  g.add(S, B, cut);
  // the crack runs down from the break
  const P = [
      [-0.13, 0.24, 0.12],
      [-0.2, 0.15, 0.19],
      [-0.29, 0.05, 0.2],
      [-0.27, -0.06, 0.27],
      [-0.36, -0.13, 0.31],
      [-0.4, -0.25, 0.42],
      [-0.52, -0.38, 0.42],
      [-0.52, -0.55, 0.52],
    ],
    p = [],
    ix = [];
  P.forEach((v, i) => {
    const w = 0.022 * (1 - i / 9);
    p.push(v[0] - w * 0.7, v[1], v[2] + w * 0.7, v[0] + w * 0.7, v[1] + w * 0.4, v[2] - w * 0.7);
    if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
  });
  const cg = new T.BufferGeometry();
  cg.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  cg.setIndex(ix);
  const cr = new T.Mesh(cg, new T.MeshBasicMaterial({ color: '#2a1d14', side: T.DoubleSide }));
  cr.scale.setScalar(1.03);
  g.add(cr);
  g.position.set(x, y - 0.3, z);
  g.scale.setScalar(s);
  g.set = (t) => {
    const k = t - t0;
    cr.visible = k > 0;
    cg.setDrawRange(0, Math.ceil(cl(k / 0.35) * 7) * 6);
    const a = ease(0.12, 0.75, k);
    let px = 0,
      py = 0.27,
      pz = 0,
      rz = a * 0.75,
      q = max(0, k - 0.6);
    const f = min(q, 0.86);
    px = -a * 0.05 - f * 1.9;
    pz = f * 0.75;
    py = 0.27 - 5.4 * f * f + f * 0.9;
    rz += f * 4.2;
    B.position.set(px, py, pz);
    B.rotation.set(f * 1.5, 0, rz);
    B.visible = k < 1.9;
  };
  return g;
}
