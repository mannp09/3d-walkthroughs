// Smaller sets: the cut-open corridors with the elevator, the bulbs and the telephone; four plain grey palaces; the family's window; the king and his plan; the spinning top; and the dust.
import { T, sin, cos, PI, TAU, D, min, max, abs, hypot, mix, cl, ease, pop, rng, many, B, C, S, rb, limb, floor, vc, solo } from '../shared/kit.js';
import { join, mesh } from './fast.js';
import { bendy, bent, U } from './bend.js';
import { cusp, round, wall, trim, fill, dome, person, baluster, SILK, SK } from './shapes.js';
import { people } from './site.js';
import { stone, STONE } from './palace.js';
import { fuse, fig, lite } from './rooms.js';
const La = (P, n = 24) =>
    new T.LatheGeometry(
      P.map((p) => new T.Vector2(...p)),
      n,
    ),
  V = (x, y, z) => new T.Vector3(x, y, z);
export function surprises(low) {
  const g = new T.Group(),
    uB = { value: 0 },
    uR = { value: 0 },
    F = 4.6,
    X = 10.2,
    L = [],
    FL = [
      ['#5f8f8a', '#a87a4a'],
      ['#c9785c', '#8f6238'],
      ['#d9b06a', '#7d5636'],
    ],
    O = new T.Object3D(),
    R = rng(17);
  // three corridors one over another; all the right way up here
  for (let f = 0; f < 3; f++) {
    const inv = false,
      y0 = f * F,
      fy = (h) => (inv ? y0 + F - h : y0 + h),
      q = (o) => L.push({ ...o, at: [o.at[0], fy(o.at[1]), o.at[2]], r: inv ? [(o.r?.[0] || 0) + PI, o.r?.[1] || 0, o.r?.[2] || 0] : o.r });
    L.push({ g: B(X * 2, F, 0.3), c: FL[f][0], at: [0, y0 + F / 2, -3.6] }, { g: B(X * 2, 0.3, 3.6), c: '#efe0c2', at: [0, y0, -1.8] });
    q({ g: B(X * 2, 0.06, 3.5), c: FL[f][1], at: [0, 0.18, -1.8] });
    q({ g: B(X * 2 - 0.6, 0.03, 1.5), c: '#8d302b', at: [0, 0.22, -1.5] });
    q({ g: B(X * 2 - 0.6, 0.035, 1.2), c: '#e2b765', at: [0, 0.22, -1.5] });
    q({ g: B(X * 2 - 0.6, 0.04, 1.05), c: '#8d302b', at: [0, 0.22, -1.5] });
    q({ g: B(X * 2, 1.15, 0.08), c: '#7a4a2a', at: [0, 0.75, -3.42] });
    q({ g: B(X * 2, 0.1, 0.16), c: '#e2c48e', at: [0, 1.36, -3.4] });
    q({ g: B(X * 2, 0.22, 0.3), c: '#f6ead0', at: [0, F - 0.4, -3.35] });
    for (let i = -3; i <= 3; i++) {
      const x = i * 3;
      if (f === 0 && i === 1) continue;
      const k = (i + f + 9) % 3;
      if (k === 0) {
        q({ g: trim(cusp(1.5, 3, { n: 9 }), 0.24, 0.2), c: '#f3ddb0', at: [x, 0.18, -3.36] });
        q({ g: fill(cusp(1.5, 3, { n: 9 })), c: '#6b3f26', at: [x, 0.18, -3.33] });
        q({ g: S(0.06, 8), c: '#d9a441', at: [x + 0.4, 1.5, -3.28] });
        q({ g: B(0.04, 2.7, 0.03), c: '#4a2a18', at: [x, 1.5, -3.31] });
      } else if (k === 1) {
        q({ g: B(1.6, 1.15, 0.1), c: '#c99a3e', at: [x, 2.35, -3.4] });
        q({ g: B(1.34, 0.9, 0.11), c: ['#7fa0a8', '#d9b98a', '#8f9f6a'][(i + 4) % 3], at: [x, 2.35, -3.39] });
        q({ g: rb(1.7, 0.5, 0.6, 0.08), c: '#7a2f3c', at: [x, 0.2, -2.95] });
      } else {
        q({ g: C(0.05, 0.06, 1.1, 8), c: '#7a4a2a', at: [x, 0.75, -2.9] });
        q({ g: C(0.38, 0.38, 0.06, 16), c: '#94602f', at: [x, 1.3, -2.9] });
        q({
          g: La(
            [
              [0.02, 1.33],
              [0.14, 1.35],
              [0.24, 1.6],
              [0.12, 1.85],
              [0.16, 1.95],
            ],
            14,
          ),
          c: '#2f7f86',
          at: [x, 0, -2.9],
        });
        q({ g: S(0.26, 10), c: '#c23f74', at: [x, 2.15, -2.9] });
        q({ g: S(0.2, 10), c: '#f0b429', at: [x + 0.18, 2.05, -2.8] });
      }
    }
  }
  L.push({ g: B(X * 2 + 0.4, 0.5, 3.9), c: '#e2c48e', at: [0, 3 * F + 0.05, -1.8] });
  // the ends, and stone all round, with the lift's track cut through it
  for (const s of [-1, 1]) L.push({ g: B(0.3, 3 * F, 3.6), c: '#efe0c2', at: [s * (X - 0.05), 1.5 * F, -1.8] });
  const HM = bendy(vc({ side: T.DoubleSide, roughness: 0.75 }), {
    key: 'house',
    uni: { uB },
    head: 'uniform float uB;',
    frag: 'diffuseColor.rgb*=.84+.28*fb(vP*1.9);if(vN0.z>.5&&vP.z<-3.43&&abs(vP.x)<10.2){vec2 q=vec2(vP.x,vP.y)/.5;q.x+=.5*mod(floor(q.y),2.);q=fract(q)-.5;float r=length(q),a=atan(q.y,q.x);diffuseColor.rgb*=1.+.16*(1.-smoothstep(-.02,.02,r-.24-.07*cos(a*6.)))-.1*(1.-smoothstep(.07,.1,r));}',
    glow: `{float f=clamp(floor(vP.y/4.6),0.,2.),x=vP.x,b=floor(x/3.+.5),bx=b*3.,ord=abs(f-1.)<.5?-b:b,on=smoothstep(0.,.35,uB-(f*2.2+(ord+3.)*.32));vec3 L=vec3(bx,f*4.6+3.1,-1.7)-vP;float d=length(L);if(abs(vP.x)<10.2&&vP.y>-.1&&vP.y<13.9)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.70,.36)*(.09+on*(.16+3.*(.35+.65*abs(dot(normalize(L),vN0)))/(1.+d*d*.6)));}`,
  });
  const h = mesh(L);
  h.material = HM;
  g.add(h);
  const bl = [];
  for (let f = 0; f < 3; f++) for (let b = -3; b <= 3; b++) bl.push({ p: [b * 3, f * F + 3.1, -1.7], f, b });
  const bg = join([
      { g: S(0.25, 14), at: [0, 0, 0] },
      { g: C(0.06, 0.09, 0.16, 8), at: [0, 0.2, 0], c: '#c99a3e' },
      { g: C(0.015, 0.015, 1.3, 5), at: [0, 0.9, 0], c: '#3a2a1c' },
    ]),
    bm = bendy(vc({ roughness: 0.3 }), {
      key: 'bulb',
      uni: { uB },
      head: 'uniform float uB;',
      glow: '{float f=clamp(floor(vL.y/4.6),0.,2.),b=floor(vL.x/3.+.5),ord=abs(f-1.)<.5?-b:b;totalEmissiveRadiance+=vec3(1.,.72,.36)*3.2*smoothstep(0.,.35,uB-(f*2.2+(ord+3.)*.32))*step(length(vP),.27);}',
    }),
    BI = new T.InstancedMesh(bg, bm, bl.length);
  bl.forEach((l, i) => {
    O.position.set(...l.p);
    O.rotation.set(0, 0, 0);
    O.scale.set(1, 1, 1);
    O.updateMatrix();
    BI.setMatrixAt(i, O.matrix);
  });
  g.add(BI);
  // a soft halo round each bulb, so the row can be seen racing along even on a small screen
  const ha = new T.InstancedMesh(
    new T.CircleGeometry(1.5, 24),
    bendy(new T.MeshBasicMaterial({ color: '#ffc074', transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }), {
      key: 'halo',
      uni: { uB },
      head: 'uniform float uB;',
      frag: '{float f=clamp(floor(vL.y/4.6),0.,2.),b=floor(vL.x/3.+.5),ord=abs(f-1.)<.5?-b:b,q=uB-(f*2.2+(ord+3.)*.32);diffuseColor.a=smoothstep(0.,.3,q)*(.34+.5*exp(-max(q,0.)*1.4))*pow(max(0.,1.-length(vP)/1.5),2.);}',
    }),
    bl.length,
  );
  bl.forEach((l, i) => {
    O.position.set(l.p[0], l.p[1], l.p[2] + 0.3);
    O.rotation.set(0, 0, 0);
    O.updateMatrix();
    ha.setMatrixAt(i, O.matrix);
  });
  ha.castShadow = false;
  g.add(ha);
  {
    const P = [],
      Q = [],
      W = [];
    P.push({ p: [-5.4, 0.2, -1.3], a: 0.4 }, { p: [1.4, 2 * F + 0.2, -1.4], a: PI - 0.3 }, { p: [-6.8, 2 * F + 0.2, -1.2], a: 0 });
    Q.push({ p: [-2.4, 0.2, -1.6], a: PI }, { p: [7.7, 2 * F + 0.2, -1.5], a: PI });
    g.add(people('sari', P), people('stand', Q));
    const I = new T.Group();
    I.add(
      people('sari', [
        { p: [-3.4, 0, 1.4], a: 0.4 },
        { p: [5.4, 0, 1.5], a: PI },
      ]),
      people('walk', [
        { p: [1.2, 0, 1.3], a: 0 },
        { p: [-7.4, 0, 1.6], a: 0.2 },
      ]),
    );
    I.rotation.x = PI;
    I.position.y = F * 2 - 0.2;
    g.add(I);
  }
  // the stairs: one flight a floor, back and forth, a step at a time. g.climb(k): how much of it is there, 0 to 1
  {
    const N = 20,
      sx = 0.43,
      sy = F / N,
      st = join([
        { g: B(sx + 0.05, 0.07, 1.3), at: [0, sy - 0.03, 0], c: '#f7efe0' },
        { g: B(sx, sy, 1.24), at: [0, sy / 2 - 0.05, 0], c: '#e6d8bf' },
        { g: B(sx + 0.07, 0.03, 0.74), at: [0, sy + 0.015, 0], c: '#a3202c' },
        { g: B(0.03, sy, 0.74), at: [-sx / 2 - 0.03, sy / 2, 0], c: '#a3202c' },
        { g: B(sx + 0.02, 0.3, 0.1), at: [0, -0.16, 0.6], c: '#d9c49c' },
        { g: C(0.035, 0.05, 0.8, 8), at: [0, sy + 0.4, 0.58], c: '#e2b04a' },
      ]),
      rl = join([{ g: B(Math.hypot(sx, sy) + 0.03, 0.09, 0.12), at: [0, sy + 0.82, 0.58], r: [0, 0, Math.atan(sy / sx)], c: '#7a3f22' }]),
      nw = join([
        { g: C(0.12, 0.15, 1.3, 12), at: [0, 0.65, 0.58], c: '#f3e6cb' },
        { g: S(0.2, 14), at: [0, 1.4, 0.58], c: '#e2b04a' },
      ]);
    const mt = bendy(vc({ roughness: 0.45 }), {
        key: 'steps',
        uni: { uB },
        head: 'uniform float uB;',
        glow: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.82,.6)*(.2+.22*smoothstep(1.,6.,uB));',
      }),
      Q = [];
    for (let f = 0; f < 3; f++) {
      const d = f % 2 ? -1 : 1;
      for (let i = 0; i < N; i++) Q.push([d * (-N / 2 + i + 0.5) * sx + 0.2, f * F + 0.16 + i * sy, d]);
    }
    const A = [st, rl].map((q) => {
        const m = new T.InstancedMesh(q, mt, Q.length);
        m.castShadow = m.receiveShadow = true;
        m.frustumCulled = false;
        g.add(m);
        return m;
      }),
      PO = [];
    for (let f = 0; f < 3; f++) {
      const d = f % 2 ? -1 : 1;
      PO.push([d * (-N / 2 - 0.15) * sx + 0.2, f * F + 0.16, (f * N) / 60], [d * (N / 2 + 0.3) * sx + 0.2, (f + 1) * F + 0.16, ((f + 1) * N) / 60]);
    }
    const pm = new T.InstancedMesh(nw, mt, PO.length);
    pm.castShadow = true;
    pm.frustumCulled = false;
    g.add(pm);
    g.climb = (k) => {
      Q.forEach((q, i) => {
        const e = ease(0, 1, cl(k * 66 - i, 0, 6) / 6);
        O.position.set(q[0], q[1] - (1 - e) * 0.9, 0.75);
        O.rotation.set(0, 0, 0);
        O.scale.set(q[2], max(e, 0.001), max(e, 0.001));
        O.updateMatrix();
        for (const m of A) m.setMatrixAt(i, O.matrix);
      });
      PO.forEach((q, i) => {
        const e = max(0.001, ease(0, 0.05, k - q[2] * 0.92));
        O.position.set(q[0], q[1], 0.75);
        O.scale.set(e, e, e);
        O.updateMatrix();
        pm.setMatrixAt(i, O.matrix);
      });
      for (const m of [...A, pm]) m.instanceMatrix.needsUpdate = true;
    };
  }
  // outer stone frame
  {
    const s = [],
      N = X + 3.4,
      T0 = 3 * F + 3.9;
    s.push(
      { g: B(5, T0 + 3, 5), c: '#dcc39a', at: [-N - 2.5, T0 / 2, -2.2] },
      { g: B(5, T0 + 3, 5), c: '#dcc39a', at: [N + 2.5, T0 / 2, -2.2] },
      { g: B(N * 2 + 10, 3, 5), c: '#dcc39a', at: [0, T0 + 1.5, -2.2] },
      { g: B(N * 2 + 10, 3, 5), c: '#c9ae86', at: [0, -1.65, -2.2] },
      { g: B(N * 2, T0 + 1, 0.4), c: '#a98c68', at: [0, T0 / 2, -4.1] },
      { g: B(N * 2 + 11, 0.5, 5.8), c: '#efdcb8', at: [0, T0 + 3.2, -2.2] },
    );
    for (const k of [-1, 1]) s.push({ g: B(0.35, T0 + 0.4, 0.35), c: '#efdcb8', at: [k * N, T0 / 2, 0.2] });
    s.push({ g: B(N * 2, 0.35, 0.35), c: '#efdcb8', at: [0, T0 + 0.1, 0.2] });
    const m = mesh(s);
    m.material = stone(1);
    g.add(m);
  }
  // rails that go up, along and over
  const ex = X + 1.7,
    yt = 3 * F + 2,
    rl = [];
  for (const s of [-1, 1]) for (const u of [-1.1, 1.1]) rl.push({ g: B(0.12, yt + 1.4, 0.12), c: '#4a4038', at: [s * ex + u, yt / 2 - 0.1, -3.2] });
  for (const u of [-1.3, 1.55]) rl.push({ g: B(ex * 2 + 2.4, 0.12, 0.12), c: '#4a4038', at: [0, yt + u, -3.2] });
  for (const s of [-1, 1])
    rl.push(
      { g: new T.TorusGeometry(0.62, 0.1, 8, 24), c: '#d9a441', at: [s * ex, yt + 0.1, -3.4] },
      { g: C(0.12, 0.12, 0.4, 10), c: '#4a4038', at: [s * ex, yt + 0.1, -3.4], r: [PI / 2, 0, 0] },
    );
  g.add(mesh(rl));
  // the car: brass cage, a man at the lever, a lady going up
  const cr = [
    { g: B(2.1, 0.16, 2), c: '#6b3f26', at: [0, -1.45, 0] },
    { g: B(2.2, 0.2, 2.1), c: '#d9a441', at: [0, 1.42, 0] },
    { g: dome(20, 12, 1), c: '#d9a441', at: [0, 1.5, 0], s: [1.7, 0.6, 1.6] },
    { g: B(2, 0.9, 0.06), c: '#7a2f3c', at: [0, -0.9, -0.96] },
  ];
  for (const x of [-1, 1]) for (const z of [-0.95, 0.95]) cr.push({ g: C(0.06, 0.06, 2.9, 8), c: '#e2b04a', at: [x, 0, z] });
  for (let i = -4; i <= 4; i++) cr.push({ g: C(0.02, 0.02, 2.8, 5), c: '#e2b04a', at: [i * 0.21, 0, -0.95] });
  for (const s of [-1, 1]) for (let i = -3; i <= 3; i++) cr.push({ g: C(0.02, 0.02, 2.8, 5), c: '#e2b04a', at: [s, 0, i * 0.25] });
  for (const y of [-0.7, 1]) cr.push({ g: B(2.05, 0.05, 0.05), c: '#e2b04a', at: [0, y, 0.95] });
  const car = new T.Mesh(
    fuse([
      ...cr,
      ...fig('stand', '#a8312c', [-0.5, -1.37, -0.1], -PI / 2 + 0.3, 1.18),
      ...fig('sari', '#1f7a78', [0.45, -1.37, 0.1], -PI / 2 - 0.2, 1.18),
      { g: S(0.13, 10), c: '#fffbe8', at: [0, 1.1, 0] },
    ]),
    bendy(vc({ roughness: 0.45, metalness: 0.1 }), {
      key: 'car',
      glow: '{vec3 q=vec3(0.,1.1,0.)-vP;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.74,.42)*(.3+1.5/(1.+dot(q,q)*1.));if(length(q)<.14)totalEmissiveRadiance+=vec3(2.);}',
    }),
  );
  car.castShadow = true;
  g.car = car;
  g.add(car);
  // the telephone of 1890: a wooden box, two bells, a crank, a horn to talk into
  const ph = (g.phone = new T.Group()),
    PX = 3.1,
    wood = bendy(vc({ roughness: 0.5 }), {
      key: 'phone',
      uni: { uB },
      head: 'uniform float uB;',
      frag: 'diffuseColor.rgb*=.78+.5*n3(vec3(vP.x*3.,vP.y*22.,vP.z*3.));',
      glow: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.74,.44)*.42*smoothstep(1.,2.,uB);',
    }),
    br = bendy(vc({ roughness: 0.3, metalness: 0.35, side: T.DoubleSide }), {
      key: 'brass',
      glow: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.7,.35)*.16;',
    });
  {
    const a = new T.Mesh(
      join([
        { g: rb(0.62, 0.2, 1.02, 0.03), c: '#7d4824', r: [PI / 2, 0, 0], at: [0, 0, 0] },
        { g: rb(0.74, 0.05, 1.16, 0.04), c: '#5e341a', r: [PI / 2, 0, 0], at: [0, 0, -0.02] },
        { g: rb(0.5, 0.09, 0.42, 0.03), c: '#8d532a', r: [PI / 2, 0, 0], at: [0, -0.2, 0.2] },
        { g: B(0.82, 0.05, 0.38), c: '#5e341a', at: [0, 0.6, 0.1] },
        { g: C(0.02, 0.02, 0.2, 8), c: '#8a6428', at: [-0.19, 0.68, 0.12] },
        { g: C(0.02, 0.02, 0.2, 8), c: '#8a6428', at: [0.19, 0.68, 0.12] },
        { g: B(0.76, 0.05, 0.42), c: '#6b3c1e', at: [0, -0.6, 0.16], r: [0.25, 0, 0] },
        { g: C(0.045, 0.06, 0.36, 12), c: '#241a14', at: [-0.47, 0.05, 0.1] },
        { g: C(0.095, 0.05, 0.12, 16), c: '#241a14', at: [-0.47, -0.17, 0.1] },
      ]),
      wood,
    );
    a.castShadow = true;
    ph.add(a);
    const horn = La(
      [
        [0.03, 0],
        [0.035, 0.12],
        [0.06, 0.2],
        [0.12, 0.27],
        [0.13, 0.28],
      ],
      18,
    );
    const b = new T.Mesh(
      join([
        { g: horn, r: [PI / 2, 0, 0], at: [0, 0.16, 0.1], c: '#d9a441' },
        { g: C(0.035, 0.035, 0.18, 10), r: [0, 0, PI / 2], at: [0.4, -0.02, 0.1], c: '#d9a441' },
        { g: B(0.03, 0.2, 0.05), at: [0.5, -0.08, 0.1], c: '#d9a441' },
        { g: S(0.045, 10), at: [0.54, -0.18, 0.1], c: '#5e341a' },
        { g: C(0.02, 0.02, 0.2, 8), r: [0, 0, PI / 2], at: [-0.38, 0.2, 0.1], c: '#d9a441' },
        { g: new T.TorusGeometry(0.05, 0.012, 8, 16), at: [-0.47, 0.24, 0.1], c: '#d9a441' },
      ]),
      br,
    );
    b.castShadow = true;
    ph.add(b);
    const bell = join([
      {
        g: La(
          [
            [0.0, 0.09],
            [0.06, 0.085],
            [0.115, 0.05],
            [0.135, 0],
            [0.12, 0],
          ],
          22,
        ),
        r: [PI / 2, 0, 0],
        c: '#f0bf55',
      },
      { g: S(0.025, 8), at: [0, 0, 0.1], c: '#8a6428' },
    ]);
    ph.bells = [-1, 1].map((s) => {
      const m = new T.Mesh(bell, br);
      m.position.set(s * 0.19, 0.7, 0.12);
      m.rotation.x = -PI / 2;
      m.scale.setScalar(1.2);
      m.castShadow = true;
      ph.add(m);
      return m;
    });
    ph.clap = new T.Mesh(
      join([
        { g: C(0.01, 0.01, 0.16, 6), at: [0, -0.08, 0], c: '#d9a441' },
        { g: S(0.03, 10), c: '#d9a441' },
      ]),
      br,
    );
    ph.clap.position.set(0, 0.86, 0.12);
    ph.add(ph.clap);
    const cd = new T.CatmullRomCurve3([V(-0.47, -0.22, 0.1), V(-0.5, -0.62, 0.16), V(-0.3, -0.86, 0.14), V(-0.08, -0.7, 0.08), V(-0.05, -0.5, 0.05)]);
    ph.add(new T.Mesh(join([{ g: new T.TubeGeometry(cd, 24, 0.014, 6), c: '#3a2418' }]), bendy(vc())));
    const pl = new T.Mesh(join([{ g: trim(cusp(1.5, 2.3, { n: 9 }), 0.2, 0.1), c: '#f3ddb0', at: [0, -1.25, -0.12] }]), HM);
    ph.add(pl);
    pl.visible = false;
    ph.arcs = [...Array(6)].map((_, i) => {
      const m = new T.Mesh(
        new T.TorusGeometry(0.3, 0.012, 6, 24, 1.1),
        bendy(new T.MeshBasicMaterial({ color: '#fff1c9', transparent: true, opacity: 0 }), { key: 'arc', frag: ' ' }),
      );
      m.castShadow = false;
      m.userData.s = i % 2 ? 1 : -1;
      m.userData.k = i >> 1;
      m.position.set((i % 2 ? 1 : -1) * 0.19, 0.78, 0.14);
      m.rotation.z = i % 2 ? 0.1 : PI - 0.1 - 1.1;
      ph.add(m);
      return m;
    });
  }
  ph.position.set(PX, 2.05, -3.2);
  ph.scale.setScalar(1.12);
  g.add(ph);
  // p: how far round the car has gone, 0 to 3. b: bulbs. r: seconds into the ring
  g.set = (p, b, r) => {
    const y0 = 1.6,
      a = cl(p),
      c = cl(p - 1),
      d = cl(p - 2);
    let x = -ex,
      y = mix(y0, yt, a),
      ro = 0;
    if (p > 1) {
      x = mix(-ex, ex, c);
      y = yt;
      ro = -PI * ease(0.5, 1, c);
    }
    if (p > 2) {
      x = ex;
      y = mix(yt, y0, d);
      ro = -PI;
    }
    car.position.set(x, y + 0.1, -1.6);
    car.rotation.z = ro;
    uB.value = b;
    const on = r > 0 ? 1 : 0,
      sh = on * sin(r * 70) * 0.9;
    ph.clap.rotation.z = on * sin(r * 46) * 0.6;
    ph.bells.forEach((m, i) => (m.position.x = (i ? 1 : -1) * 0.19 + on * sin(r * 61 + i) * 0.006));
    ph.rotation.z = on * sin(r * 52) * 0.012;
    ph.arcs.forEach((m) => {
      const u = r * 1.5 - m.userData.k * 0.33,
        f = u < 0 ? 0 : u % 1;
      m.scale.setScalar(0.5 + f * 1.9);
      m.material.opacity = r > 0 && u > 0 ? 0.85 * sin(PI * f) : 0;
      m.visible = m.material.opacity > 0.01;
    });
  };
  bent(g);
  ph.arcs.forEach((m) => (m.material.transparent = true));
  return g;
}
// four plain grey palaces, nobody's in particular
export function greys() {
  const g = new T.Group(),
    W = 37,
    D0 = 46,
    H = 14,
    L = [],
    c = '#b9bcbe',
    c2 = '#cdd0d1',
    c3 = '#9a9ea2';
  L.push(
    { g: B(W, H, 13), c, at: [0, H / 2, D0 / 2 - 6.5] },
    { g: B(W, H, 10), c, at: [0, H / 2, -D0 / 2 + 5] },
    { g: B(9, H, D0), c, at: [-W / 2 + 4.5, H / 2, 0] },
    { g: B(9, H, D0), c, at: [W / 2 - 4.5, H / 2, 0] },
    { g: B(W + 0.8, 0.6, D0 + 0.8), c: c3, at: [0, 0.3, 0] },
  );
  for (const y of [4.6, H - 0.4])
    L.push(
      { g: B(W + 0.8, 0.4, 13.8), c: c2, at: [0, y, D0 / 2 - 6.5] },
      { g: B(9.8, 0.4, D0 + 0.8), c: c2, at: [-W / 2 + 4.5, y, 0] },
      { g: B(9.8, 0.4, D0 + 0.8), c: c2, at: [W / 2 - 4.5, y, 0] },
      { g: B(W + 0.8, 0.4, 10.8), c: c2, at: [0, y, -D0 / 2 + 5] },
    );
  L.push({ g: B(12, H, 2), c, at: [0, H / 2, D0 / 2 + 0.6] });
  for (let i = 0; i < 5; i++) L.push({ g: C(0.42, 0.5, 8.4, 12), c: c2, at: [-5 + i * 2.5, 8.9, D0 / 2 + 2.2] });
  {
    const s = new T.Shape(
        [
          [-6.6, 0],
          [6.6, 0],
          [0, 2.7],
        ].map((p) => new T.Vector2(...p)),
      ),
      e = new T.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false });
    L.push(
      { g: e, c: c2, at: [0, H, D0 / 2 - 0.2] },
      { g: B(13, 0.5, 3), c: c2, at: [0, 13.6, D0 / 2 + 1.6] },
      { g: B(12, 0.4, 3), c: c2, at: [0, 4.6, D0 / 2 + 1.6] },
    );
  }
  const w = (x, y, z, r) => L.push({ g: B(1.15, 2, 0.12), c: '#5b636b', at: [x, y, z], r: [0, r, 0] });
  for (const y of [2.4, 7, 11]) {
    for (let i = 0; i < 11; i++) {
      const x = -W / 2 + 1.9 + i * 3.3;
      if (abs(x) > 6.4) w(x, y, D0 / 2 + 0.04, 0);
      else w(x, y, D0 / 2 + 1.64, 0);
      w(x, y, -D0 / 2 - 0.04, 0);
    }
    for (let i = 0; i < 13; i++) {
      const z = -D0 / 2 + 2 + i * 3.5;
      w(-W / 2 - 0.04, y, z, PI / 2);
      w(W / 2 + 0.04, y, z, PI / 2);
    }
  }
  const G = join(L),
    M = bendy(vc({ roughness: 0.9 }), { key: 'plain' }),
    X = [-60.5, -19.5, 21.5, 62.5];
  g.set = (t, T0) => {
    X.forEach((x, i) => {
      const k = ease(T0[i] - 0.75, T0[i], t),
        b = k >= 1 ? 0.5 * sin(min(1, (t - T0[i]) / 0.22) * PI) * 0.8 : 0,
        o = [
          [-190, 34, 40],
          [-40, 60, 190],
          [40, 60, 190],
          [190, 34, 40],
        ][i];
      g.children[i].position.set(mix(o[0], x, k), mix(0, 0.4, k) + 26 * (1 - k) * k * 4 + b, mix(o[2], -33, k));
      g.children[i].rotation.y = (1 - k) * (i < 2 ? -1 : 1) * 1.2;
      g.children[i].visible = k > 0;
    });
  };
  for (let i = 0; i < 4; i++) {
    const m = new T.Mesh(G, M);
    m.castShadow = m.receiveShadow = true;
    m.scale.set(1.06, 1, 1.12);
    g.add(m);
  }
  bent(g);
  return g;
}
// one lit window at night, a family having dinner. The room has a door at the back
export function home() {
  lite(false);
  const g = new T.Group(),
    P = cusp(3.1, 3.9, { n: 11, d: 0.11 }),
    s = [];
  s.push(
    { g: wall(P, 16, 15, 0.7), c: '#e4cba0', at: [0, 0, -0.35] },
    { g: B(16, 12, 0.7), c: '#dcc198', at: [0, -6, -0.35] },
    { g: trim(P, 0.42, 0.4, 26), c: '#f2dfba', at: [0, 0, 0.1] },
    { g: B(5.6, 0.3, 1.9), c: '#f2dfba', at: [0, -0.18, 0.8] },
    { g: B(5.9, 0.2, 2.1), c: '#c9ad82', at: [0, -0.42, 0.85] },
    { g: B(5.5, 0.14, 0.2), c: '#f2dfba', at: [0, 0.86, 1.62] },
    { g: B(6.2, 0.16, 1.5), c: '#d2b88e', at: [0, 4.75, 0.6], r: [0.22, 0, 0] },
  );
  for (const x of [-2.3, -0.8, 0.8, 2.3]) s.push({ g: C(0.2, 0.05, 0.9, 8), c: '#d2b88e', at: [x, -0.9, 0.5] });
  for (const x of [-1, 1])
    s.push(
      { g: C(0.13, 0.15, 2.3, 12), c: '#f2dfba', at: [x * 1.76, 1.25, 0.34] },
      { g: B(0.34, 0.2, 0.3), c: '#f2dfba', at: [x * 1.76, 2.45, 0.34] },
      { g: B(0.36, 0.2, 0.32), c: '#f2dfba', at: [x * 1.76, 0.1, 0.34] },
    );
  for (const x of [-5.8, 5.8])
    s.push({ g: trim(cusp(1.7, 2.9, { n: 7 }), 0.26, 0.3), c: '#f2dfba', at: [x, 0.2, 0.1] }, { g: B(2.6, 0.2, 0.6), c: '#f2dfba', at: [x, 0.12, 0.2] });
  const m = mesh(s);
  m.material = stone(0.7);
  g.add(m);
  const dk = mesh([-5.8, 5.8].map((x) => ({ g: fill(cusp(1.7, 2.9, { n: 7 }), 0.04), c: '#2b2536', at: [x, 0.2, 0] })));
  g.add(dk);
  const ba = [];
  for (let i = -10; i <= 10; i++) ba.push({ p: [i * 0.26, -0.02, 1.62], s: 1.15 });
  const bb = many(join([{ g: baluster(), c: '#f2dfba' }]), m.material, ba);
  g.add(bb);
  const Q = cusp(1.7, 3.1, { n: 9 }),
    W = 7,
    H = 4.7,
    Z = 5.6,
    r = [
      { g: B(W, 0.1, Z), c: '#a8703e', at: [0, -0.05, -Z / 2 - 0.7] },
      { g: B(W, 0.1, Z), c: '#f3e4c6', at: [0, H, -Z / 2 - 0.7] },
      { g: B(0.1, H, Z), c: '#cf8a66', at: [-W / 2, H / 2, -Z / 2 - 0.7] },
      { g: B(0.1, H, Z), c: '#cf8a66', at: [W / 2, H / 2, -Z / 2 - 0.7] },
      { g: wall(Q, W, H, 0.2), c: '#d99a74', at: [0, 0, -Z - 0.7] },
      { g: B(W, 0.34, 0.1), c: '#f0d29a', at: [0, 3.75, -Z - 0.55] },
      { g: B(2.5, 0.9, 0.08), c: '#8a4a34', at: [-2.25, 0.45, -Z - 0.57] },
      { g: B(2.5, 0.9, 0.08), c: '#8a4a34', at: [2.25, 0.45, -Z - 0.57] },
      { g: B(0.08, 0.9, Z), c: '#8a4a34', at: [-W / 2 + 0.08, 0.45, -Z / 2 - 0.7] },
      { g: B(0.08, 0.9, Z), c: '#8a4a34', at: [W / 2 - 0.08, 0.45, -Z / 2 - 0.7] },
      { g: trim(Q, 0.22, 0.2), c: '#f0d29a', at: [0, 0, -Z - 0.55] },
      { g: B(3.9, 0.03, 2.9), c: '#7a2f3c', at: [0, 0.02, -3.1] },
      { g: B(3.6, 0.035, 2.6), c: '#e2b765', at: [0, 0.02, -3.1] },
      { g: B(3.4, 0.04, 2.4), c: '#8d302b', at: [0, 0.02, -3.1] },
      { g: rb(2.6, 0.09, 1.15, 0.1), c: '#6b3c1e', at: [0, 0.86, -3.1] },
      ...[-1.1, 1.1].flatMap((x) => [-0.4, 0.4].map((z) => ({ g: C(0.05, 0.07, 0.86, 8), c: '#6b3c1e', at: [x, 0.43, -3.1 + z] }))),
      { g: C(0.012, 0.012, 1.5, 5), c: '#5a4326', at: [0, H - 0.75, -3.1] },
      { g: C(0.12, 0.44, 0.32, 18), c: '#e2a83e', at: [0, 3.1, -3.1] },
      { g: S(0.17, 12), c: '#fffbe6', at: [0, 2.92, -3.1] },
    ];
  for (const x of [-2.35, 2.35])
    r.push(
      { g: B(1.1, 0.9, 0.08), c: '#c99a3e', at: [x, 2.5, -Z - 0.55] },
      { g: B(0.9, 0.7, 0.09), c: x < 0 ? '#7fa0a8' : '#dcc08e', at: [x, 2.5, -Z - 0.54] },
    );
  for (const [x, z] of [
    [-0.8, -2.85],
    [0, -2.8],
    [0.8, -2.85],
    [-0.8, -3.35],
    [0.8, -3.35],
  ])
    r.push(
      { g: C(0.2, 0.17, 0.03, 18), c: '#e9d9a8', at: [x, 0.97, z] },
      { g: C(0.06, 0.05, 0.05, 10), c: '#c8583e', at: [x - 0.06, 1, z] },
      { g: C(0.05, 0.05, 0.05, 10), c: '#e0a92f', at: [x + 0.07, 1, z + 0.04] },
      { g: S(0.06, 8), c: '#fffaf0', at: [x, 1, z - 0.08], s: [1, 0.6, 1] },
    );
  r.push({
    g: La(
      [
        [0.02, 0.95],
        [0.14, 0.96],
        [0.17, 1.06],
        [0.08, 1.2],
        [0.1, 1.26],
      ],
      14,
    ),
    c: '#d9a441',
    at: [0, 0, -3.15],
  });
  const seat = (k, c, x, z, a, sc, h) => [
    { g: B(0.52, 0.07, 0.52), c: '#7a4a2a', at: [x, h - 0.06, z] },
    { g: C(0.05, 0.05, h, 6), c: '#7a4a2a', at: [x, h / 2, z] },
    ...fig(k, c, [x, h - 0.05, z], a, sc),
  ];
  r.push(
    ...seat('sit', '#efe3cc', -1.75, -3.1, 0, 1, 0.56),
    ...seat('sit', '#2f7a55', 1.75, -3.1, PI, 1, 0.56),
    ...seat('sit', '#d98a1f', -0.75, -4.1, -PI / 2, 0.98, 0.56),
    ...seat('sit', '#b5302c', 0.1, -4.12, -PI / 2, 0.72, 0.7),
    ...seat('sit', '#7a2f62', 0.85, -4.1, -PI / 2, 0.98, 0.56),
    ...fig('sari', '#c2495a', [-2.4, 0.0, -4.4], -0.8),
  );
  const rm = new T.Mesh(
    fuse(r),
    bendy(vc({ side: T.DoubleSide, roughness: 0.8 }), {
      key: 'supper',
      frag: 'diffuseColor.rgb*=.86+.24*fb(vP*2.);',
      glow: '{vec3 q=vec3(0.,2.9,-3.1)-vP;float d=length(q);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.70,.38)*(.14+2.6*(.35+.65*abs(dot(normalize(q),vN0)))/(1.+d*d*.45));if(d<.2)totalEmissiveRadiance+=vec3(2.,1.7,1.1);}',
    }),
  );
  rm.receiveShadow = true;
  g.add(rm);
  bent(g);
  return g;
}
// the young king, his architects, and the paper they are looking at
export function court() {
  lite(false);
  const g = new T.Group(),
    k = new T.Mesh(
      fuse([
        ...fig('stand', '#f0c25a', [0, 0.22, 0], PI / 2, 1.06),
        { g: rb(2.2, 0.12, 1.5, 0.1), c: '#7a2f3c', at: [0, 0, 0] },
        { g: rb(1.9, 0.1, 1.2, 0.1), c: '#c99a3e', at: [0, 0.12, 0] },
        { g: new T.ConeGeometry(0.05, 0.34, 8), c: '#fffaf0', at: [0, 2.2, -0.1], r: [-0.2, 0, 0] },
        { g: S(0.045, 8), c: '#d2202e', at: [0, 2.05, -0.14] },
        { g: new T.TorusGeometry(0.13, 0.018, 6, 18), c: '#fff6e0', at: [0, 1.62, -0.03], r: [1.2, 0, 0] },
        { g: C(0.19, 0.2, 0.08, 12), c: '#b5302c', at: [0, 1.22, 0], s: [1, 1, 0.9] },
        ...fig('stand', '#34508e', [1.7, 0, 0.3], PI / 2 + 0.35),
        ...fig('stand', '#efe3cc', [-1.6, 0, 0.4], PI / 2 - 0.3),
        ...fig('sari', '#1f7a78', [-2.5, 0, 1.1], PI / 2 - 0.4),
        { g: C(0.05, 0.05, 1.1, 10), c: '#fff6e0', at: [1.95, 1.05, -0.05], r: [0.2, 0, 1.2] },
      ]),
      bendy(vc()),
    );
  k.castShadow = true;
  g.add(k);
  bent(g);
  return g;
}
// a wooden top, painted in bands, spinning on its iron point
export function lattu() {
  const g = new T.Group(),
    t = (g.top = new T.Mesh(
      join([
        {
          g: La(
            [
              [0, 0.06],
              [0.035, 0.09],
              [0.07, 0.16],
              [0.17, 0.3],
              [0.25, 0.43],
              [0.285, 0.54],
              [0.27, 0.63],
              [0.2, 0.7],
              [0.11, 0.735],
              [0.075, 0.76],
              [0.07, 0.84],
              [0.095, 0.87],
              [0.09, 0.92],
              [0, 0.935],
            ],
            48,
          ),
        },
        { g: C(0.018, 0.004, 0.09, 10), at: [0, 0.045, 0], c: '#5a5a5e' },
      ]),
      bendy(vc({ roughness: 0.28 }), {
        key: 'lattu',
        frag: `if(vP.y>.09){float y=vP.y,a=atan(vP.z,vP.x);vec3 c=rgb(.80,.52,.28)*(.8+.4*n3(vec3(vP.x*4.,vP.y*30.,vP.z*4.)));c=mix(c,rgb(.78,.13,.12),step(.24,y)*step(y,.36));c=mix(c,rgb(.96,.74,.16),step(.36,y)*step(y,.44));c=mix(c,rgb(.10,.42,.36),step(.44,y)*step(y,.585));c=mix(c,rgb(.97,.92,.80),step(length(vec2(fract(a*10./6.2832)-.5,(y-.512)*8.)),.26));c=mix(c,rgb(.96,.74,.16),step(.585,y)*step(y,.64));c=mix(c,rgb(.78,.13,.12),step(.64,y)*step(y,.71));c=mix(c,rgb(.10,.42,.36),step(.85,y));c*=1.-.5*smoothstep(.012,0.,abs(abs(y-.40)-.04))-.5*smoothstep(.01,0.,abs(y-.585));diffuseColor.rgb=c;}`,
      }),
    ));
  t.castShadow = t.receiveShadow = true;
  g.add(t);
  // w: how far it leans. The point stays where it is
  g.set = (t0, lean) => {
    t.rotation.set(0, 0, 0);
    g.rotation.set(lean * cos(t0 * 5.2), 0, lean * sin(t0 * 5.2));
    t.rotation.y = -t0 * 31;
  };
  bent(g);
  return g;
}
// dust that rises where something very heavy has just settled. list: [second it lands, how strong]
export function dust(ev, low) {
  const N = low ? 80 : 150,
    R = rng(3),
    p = [],
    r = [];
  for (let i = 0; i < N; i++) {
    const e = i % 4,
      s = e < 2 ? (e ? 1 : -1) * (92 + R() * 6) : (R() * 2 - 1) * 92;
    p.push(s, 1, e < 2 ? -50 + R() * 110 : 52 + R() * 14);
    r.push(R(), R(), R(), R());
  }
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  G.setAttribute('q', new T.Float32BufferAttribute(r, 4));
  const M = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { k: { value: 0 }, a: { value: 0 }, h: { value: 800 } },
      vertexShader:
        'attribute vec4 q;uniform float k,a,h;varying float o;void main(){float s=1.-exp(-k*2.2);vec3 v=position;v.x*=1.-.12*s*q.x;v.y+=s*(3.+13.*q.y);v.z+=s*(q.z-.5)*22.;o=a*(.35+.65*q.w)*smoothstep(0.,.1,k)*exp(-k*2.7);vec4 m=viewMatrix*vec4(v,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(190.,h*(6.+12.*s*q.w)/-m.z)*step(22.,-m.z);}',
      fragmentShader:
        'varying float o;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.93,.83,.66,o*.34*pow(max(0.,1.-d),1.6));\n#include <colorspace_fragment>\n}',
    }),
    m = new T.Points(G, M);
  m.frustumCulled = false;
  m.renderOrder = 5;
  m.set = (t, h) => {
    let b = null;
    for (const e of ev) if (t >= e[0] && t < e[0] + 2.4) b = e;
    m.visible = !!b;
    if (b) {
      M.uniforms.k.value = t - b[0];
      M.uniforms.a.value = b[1];
      M.uniforms.h.value = h;
    }
  };
  return m;
}
