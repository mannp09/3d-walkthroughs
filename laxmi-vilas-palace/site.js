// Everything around the palace: lawns, forecourt, low white wall with urns, gardens that go on for a long way (they are what curls up into the sky), trees, people, birds.
import { T, sin, cos, PI, TAU, min, max, abs, hypot, mix, cl, ease, rng, many, B, C, S, rb, limb, floor, vc } from '../shared/kit.js';
import { join, mesh } from './fast.js';
import { bendy, bent, U } from './bend.js';
import { person, SILK, SK } from './shapes.js';
import { BLK } from './palace.js';
const PM = [bendy(vc()), bendy(vc({ roughness: 0.65 }), { key: '0' }), bendy(vc())];
// trees with soft rounded crowns, speckled so the leaves catch the light
const blob = (r, d, sd) => {
  const g = new T.IcosahedronGeometry(r, d),
    p = g.attributes.position,
    q = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      k = 1 + 0.13 * sin((x * 2.3) / r + sd) * cos((z * 2.7) / r + sd * 2) + 0.09 * sin((y * 4) / r + sd * 3);
    q.setXYZ(i, x / r, y / r, z / r);
    p.setXYZ(i, x * k, y * k * 0.86, z * k);
  }
  return g;
};
export const LEAF = bendy(vc({ roughness: 1, side: T.DoubleSide }), {
  key: 'leaf',
  frag: `{float n=n3(vL*2.4)*.6+n3(vL*6.1)*.4,rim=abs(dot(normalize(vNormal),normalize(vViewPosition)));if(rim<.62*n3(vL*3.1+5.))discard;diffuseColor.rgb*=(.42+1.05*n)*mix(.62,1.1,smoothstep(-.6,.8,vO.y));}`,
});
const CR = [
    join([
      { g: blob(2.3, 2, 1), at: [0, 5.1, 0] },
      { g: blob(1.7, 2, 2), at: [1.6, 4.3, 0.5] },
      { g: blob(1.6, 2, 3), at: [-1.4, 4.2, -0.7] },
      { g: blob(1.4, 2, 4), at: [0.2, 6.8, 0.3] },
      { g: blob(1.2, 1, 5), at: [0.4, 4, 1.7] },
    ]),
    join([
      { g: blob(2.5, 1, 6), at: [0, 4.8, 0] },
      { g: blob(1.7, 1, 7), at: [1.1, 6.1, 0.5] },
      { g: blob(1.6, 1, 8), at: [-1.3, 5.7, -0.6] },
    ]),
  ],
  TK = join([{ g: C(0.2, 0.34, 3.8, 6), c: '#6f5540', at: [0, 1.9, 0] }]),
  BUSH = join([{ g: blob(1, 2, 3), at: [0, 0.6, 0] }]),
  TG = ['#6c8a3e', '#5a7a36', '#7f9748', '#4c6a30', '#8a9c4e', '#5f7f45'];
export const trees = (L, f) => {
  const R = rng(77);
  L.forEach((l) => {
    l.a = l.a ?? R() * 6;
    l.c = l.c || TG[floor(R() * 6)];
  });
  return [
    many(CR[f], LEAF, L),
    many(
      TK,
      PM[0],
      L.map((l) => ({ ...l, c: null })),
    ),
  ];
};
// a crowd in Indian dress. list: {p, a, c, k, s}
export function people(kind, L, lite = false) {
  const f = person(kind, lite),
    R = rng(L.length * 13 + kind.length * 77),
    g = new T.Group();
  L.forEach((l) => {
    l.c = l.c || SILK[floor(R() * SILK.length)];
    l.k = l.k || SK[floor(R() * 5)];
    l.s = (l.s || 1) * (0.95 + R() * 0.09);
  });
  g.add(
    ...[
      [f.cloth, (l) => l.c],
      [f.skin, (l) => l.k],
      [f.dark, (l) => l.w || null],
    ].map(([q, c], i) =>
      many(
        q,
        PM[i],
        L.map((l) => ({ ...l, c: c(l) })),
      ),
    ),
  );
  g.put = (i, p, a) =>
    g.children.forEach((m) => {
      const l = m.L[i];
      l.p = p;
      l.a = a;
      m.put(i);
      m.instanceMatrix.needsUpdate = true;
    });
  return g;
}
// the king's plan, drawn from the same blocks the palace is built from. Lines only
function plan() {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 1024;
  const x = c.getContext('2d'),
    k = 2048 / 200,
    X = (a) => (a + 100) * k,
    Y = (z) => (z + 72) * k,
    R = rng(9);
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 2048, 1024);
  x.lineCap = 'round';
  const ln = (a, b, c, d, w, o = 1) => {
      x.globalAlpha = o;
      x.lineWidth = w;
      x.beginPath();
      x.moveTo(X(a), Y(b));
      x.lineTo(X(c), Y(d));
      x.stroke();
      x.globalAlpha = 1;
    },
    cir = (a, b, r, w, o = 1, s = 0, e = TAU) => {
      x.globalAlpha = o;
      x.lineWidth = w;
      x.beginPath();
      x.arc(X(a), Y(b), r * k, s, e);
      x.stroke();
      x.globalAlpha = 1;
    };
  x.strokeStyle = '#000';
  x.setLineDash([26, 9, 4, 9]);
  ln(0, -70, 0, 26, 2, 0.5);
  ln(-98, -8, 98, -8, 2, 0.5);
  ln(58, -68, 58, 24, 2, 0.4);
  ln(-58.5, -66, -58.5, 24, 2, 0.4);
  x.setLineDash([]);
  for (const [a, b, z0, z1] of BLK) {
    x.lineWidth = 11;
    x.strokeRect(X(a), Y(z0), (b - a) * k, (z1 - z0) * k);
    const w = b - a,
      d = z1 - z0,
      n = max(1, Math.round(w / 7)),
      m = max(1, Math.round(d / 7));
    for (let i = 1; i < n; i++) ln(a + (w * i) / n, z0, a + (w * i) / n, z1, 4);
    for (let j = 1; j < m; j++) ln(a, z0 + (d * j) / m, b, z0 + (d * j) / m, 4);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (R() < 0.5) cir(a + (w * (i + 0.02)) / n, z0 + (d * (j + 0.5)) / m, 2, 2, 0.7, 0, PI / 2);
    x.fillStyle = '#fff';
    for (let i = 0; i < n; i++) {
      const u = X(a + (w * (i + 0.5)) / n);
      x.fillRect(u - 9, Y(z1) - 7, 18, 14);
      x.fillRect(u - 9, Y(z0) - 7, 18, 14);
    }
  }
  for (const [a, b, r] of [
    [0, -9, 7],
    [0, -9, 6],
    [-58.5, -6, 5.4],
    [-77.6, -1.4, 2.3],
    [-69.4, -5, 2.9],
    [-45.6, -5, 2.9],
    [-40, -0.8, 2.1],
    [-28.2, -10.7, 3],
    [19.4, -0.6, 1.8],
    [-19.4, -0.6, 1.8],
    [38.6, -0.6, 1.8],
    [82.4, -0.6, 2],
    [50.3, 1.7, 1.7],
    [65.7, 1.7, 1.7],
  ])
    cir(a, b, r, 5);
  x.fillStyle = '#000';
  for (let a = -38; a < 40; a += 3.05)
    if (abs(a) > 20.7) {
      x.beginPath();
      x.arc(X(a), Y(-0.4), 5, 0, TAU);
      x.fill();
    }
  for (let i = 0; i < 5; i++) {
    x.beginPath();
    x.arc(X((i - 2) * 3.3), Y(10.8), 6, 0, TAU);
    x.fill();
  }
  ln(-80, 20, 84, 20, 3, 0.7);
  for (const a of [-80, -39, -20.7, 19.8, 40, 84]) ln(a, 17.5, a, 22.5, 3, 0.7);
  ln(-92, -60, -92, 2, 3, 0.7);
  for (const z of [-60, -30, 0]) ln(-94, z, -90, z, 3, 0.7);
  const t = new T.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}
export function site(low) {
  const g = new T.Group(),
    R = rng(5),
    t = (g.garden = new T.Group()),
    front = (g.front = new T.Group());
  // the ground, cut fine where it folds
  const xs = new Set();
  for (let x = -404; x <= 404; x += 4) xs.add(x);
  for (const s of [-1, 1]) for (const x of [100, 100.5, 101, 101.5, 102, 302, 302.5, 303, 303.5, 304]) xs.add(s * x);
  const X = [...xs].sort((a, b) => a - b),
    Z = [];
  for (let z = -360; z <= 330; z += 15) Z.push(z);
  const p = [],
    n = [],
    ix = [];
  for (const z of Z)
    for (const x of X) {
      p.push(x, 0, z);
      n.push(0, 1, 0);
    }
  for (let j = 0; j < Z.length - 1; j++)
    for (let i = 0; i < X.length - 1; i++) {
      const a = j * X.length + i,
        b = a + X.length;
      ix.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  G.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  G.setIndex(ix);
  const GM = bendy(new T.MeshStandardMaterial({ color: '#fff', roughness: 0.95, side: T.DoubleSide }), {
    key: 'ground',
    uni: { uPl: { value: plan() } },
    head: `uniform sampler2D uPl;float bx(vec2 p,vec2 c,vec2 s){vec2 d=abs(p-c)-s;return max(d.x,d.y);}float on(float d){return 1.-smoothstep(-.15,.15,d);}`,
    frag: `{vec2 p=vW.xz;float a=abs(p.x),N=fb(vec3(p*.06,1.)),M=n3(vec3(p*.9,2.)),F=n3(vec3(p*4.,3.));vec3 gr=mix(rgb(.43,.50,.25),rgb(.61,.64,.36),N);gr*=.82+.3*M*.7+.12*F;vec3 path=rgb(.84,.73,.56)*(.88+.2*M),c=gr;
  if(a<100.&&p.y>-94.){float st=step(.5,fract((p.x+p.y*.35)/11.));c*=1.+.09*(st-.5)*step(4.,p.y);float ap=bx(p,vec2(2.,-29.),vec2(88.,41.));c=mix(c,path,on(ap-5.*step(0.,p.y)));float dr=abs(length((p-vec2(0.,14.))*vec2(1.,1.35))-34.)-3.2;c=mix(c,path,on(dr)*step(9.,p.y));c=mix(c,path,on(abs(p.x)-5.)*step(9.,p.y)*step(p.y,62.));
   vec3 q=rgb(.92,.85,.74)*(.86+.22*fb(vec3(p*.12,5.)))*(1.-.16*ln(p.x/6.,.012))*(1.-.16*ln(p.y/6.,.012));float cr=abs(n3(vec3(p*.22,8.))-.5);q*=1.-.2*(1.-smoothstep(0.,.012,cr));q=mix(q,q*vec3(.86,.83,.80),smoothstep(.5,.75,fb(vec3(p*.05,9.)))*.7);c=mix(c,q,step(62.,p.y)*step(p.y,212.));if(p.y>217.){c=gr*(.93+.14*step(.5,fract(p.x/9.+.25)));float e=abs(a-7.6)-1.5;c=mix(c,mix(rgb(.72,.22,.16),rgb(.88,.62,.18),step(.5,fract(p.y/13.)))*(.7+.5*F),smoothstep(.42,.58,n3(vec3(p*1.3,6.)))*on(e));c=mix(c,rgb(.16,.27,.11)*(.8+.4*F),on(abs(e-.3)-.35));c=mix(c,q,on(a-5.2));}}
  else{vec2 q=mod(p,54.)-27.;vec2 id=floor(p/54.);float r=length(q),k=h31(vec3(id,4.));float d=min(abs(q.x),abs(q.y))-1.9;d=min(d,abs(r-14.)-1.4);vec3 bed=k<.33?rgb(.72,.22,.16):k<.66?rgb(.86,.60,.16):rgb(.62,.28,.42);float fl=smoothstep(.45,.6,n3(vec3(p*1.3,6.)));if(r<11.5&&r>7.)c=mix(c,bed*(.7+.5*F),fl);c=mix(c,rgb(.16,.27,.11)*(.8+.4*F),on(abs(max(abs(q.x),abs(q.y))-22.)-.7));c=mix(c,path,on(d));if(r<6.)c=mix(rgb(.86,.79,.66),rgb(.16,.36,.40),on(r-5.));
   float rd=abs(a-202.)-3.;}
  c=mix(c,path,on(bx(p,vec2(0.,212.),vec2(420.,5.))));
  if(uPlan>0.&&a<99.8){float rr=length(p-vec2(0.,36.))+8.*(fb(vec3(p*.09,3.))-.5),m=1.-smoothstep(uPlan*150.-3.,uPlan*150.,rr);m*=step(-73.,p.y)*step(p.y,120.);vec3 pa=rgb(.93,.84,.66)*(.9+.14*fb(vec3(p*.15,7.)))*(1.-.05*ln(p.x/5.,.02))*(1.-.05*ln(p.y/5.,.02));vec2 uv=vec2((p.x+100.)/200.,1.-(p.y+72.)/100.);float ink=0.;if(uv.x>.005&&uv.x<.995&&uv.y>.005&&uv.y<.995)ink=1.-texture2D(uPl,uv).r;pa=mix(pa,rgb(.30,.17,.10),ink*.95);float e=m*(1.-m)*4.;c=mix(c,pa,m)+vec3(.9,.6,.25)*e*.5;}
  diffuseColor.rgb=c;}`,
  });
  const gd = new T.Mesh(G, GM);
  gd.receiveShadow = true;
  gd.renderOrder = 5;
  g.add(gd);
  g.ground = gd;
  // trees and hedges: thin near the palace, thick far out
  const near = [],
    ft = [],
    bu = [];
  const ok = (x, z) => !(abs(x) < 99 && z > -70 && z < 215);
  for (let i = 0; i < (low ? 420 : 760); i++) {
    const x = (R() * 2 - 1) * 398,
      z = -352 + R() * 560;
    if (!ok(x, z) || abs(abs(x) - 101) < 4 || abs(abs(x) - 303) < 4) continue;
    const q = (((x % 54) + 54) % 54) - 27,
      w = (((z % 54) + 54) % 54) - 27;
    if (hypot(q, w) < 17 || min(abs(q), abs(w)) < 5) continue;
    ft.push({ p: [x, -0.3, z], s: 1.3 + R() * 1.5, h: 0.9 + R() * 0.3, f: 1 });
  }
  for (let i = 0; i < 34; i++) {
    const s = i % 2 ? 1 : -1;
    near.push({ p: [s * (90 + R() * 8), -0.2, -66 + R() * 118], s: 1.2 + R() * 0.8 });
  }
  const back = [];
  for (let i = 0; i < 46; i++) back.push({ p: [-97 + i * 4.3 + R() * 2, -0.2, -72 - R() * 18], s: 1.8 + R() * 1.2 });
  for (let i = 0; i < 70; i++) {
    const x = (i - 34.5) * 2.6;
    if (abs(x) > 9 && abs(x) < 88)
      bu.push({ p: [x, 0, 6.6 + R() * 1.6 + (abs(x) < 15 ? 8 : 0)], s: 0.6 + R() * 0.5, c: ['#4f7a38', '#6f9a45', '#45703a'][i % 3] });
  }
  t.add(...trees(ft, 1));
  front.add(...trees(near, 0), ...trees(back, 1), many(BUSH, LEAF, bu));
  // round clipped bushes and palms on the lawn
  {
    const fr = [];
    for (let k = 0; k < 11; k++) {
      const a = (k * TAU) / 11,
        q = [];
      for (let i = 0; i <= 4; i++) {
        const u = i / 4;
        q.push([u * 2.6, 1.1 * sin(u * 2.6) - 0.55 * u * u * 1.6, 0.34 * sin(min(1, u * 1.3 + 0.12) * PI) * 0.8 + 0.03]);
      }
      const p = [],
        n = [];
      for (let i = 0; i < 4; i++) {
        const [a0, b0, c0] = q[i],
          [a1, b1, c1] = q[i + 1];
        for (const s of [-1, 1]) {
          const v = [
            [a0, b0, 0],
            [a1, b1, 0],
            [a1, b1 - 0.18 * c1 * 3, s * c1],
            [a0, b0, 0],
            [a1, b1 - 0.18 * c1 * 3, s * c1],
            [a0, b0 - 0.18 * c0 * 3, s * c0],
          ];
          for (const w of v) {
            p.push(...w);
            n.push(-0.3, 1, s * 0.3);
          }
        }
      }
      const G = new T.BufferGeometry();
      G.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      G.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
      fr.push({ g: G, at: [0, 5.6 + (k % 2) * 0.12, 0], r: [0, a, 0], c: k % 3 ? '#6d8f3c' : '#86a24a' });
    }
    const tr = [];
    for (let i = 0; i < 7; i++) tr.push({ g: C(0.17 + 0.02 * (i % 2), 0.2, 0.82, 8), c: i % 2 ? '#8d7354' : '#7c6448', at: [0, 0.4 + i * 0.8, 0] });
    const PL = [];
    for (const x of [-74, -52, -34, -15, 15, 33, 50, 73]) PL.push({ p: [x, 0, 24 + R() * 18], s: 1.25 + R() * 0.5, a: R() * 6 });
    const PF = [];
    for (let i = 0; i < 30; i++) {
      const s = i % 2 ? 1 : -1;
      PF.push({ p: [s * (118 + R() * 160), 0, -40 + R() * 230], s: 1.5 + R() * 0.7, a: R() * 6 });
    }
    const pg = join([...fr, ...tr]),
      pm = bendy(vc({ side: T.DoubleSide }));
    front.add(many(pg, pm, PL));
    t.add(many(pg, pm, PF));
  }
  // the low white wall with its urns, the lamps on the lawn
  {
    const L = [];
    for (let x = -98; x < 98; x += 7) {
      if (abs(x + 3.5) < 8) continue;
      L.push({ g: B(7, 1, 0.8), c: '#f3ede0', at: [x + 3.5, 0.5, 62] }, { g: B(7, 0.16, 1.1), c: '#fbf6ea', at: [x + 3.5, 1.05, 62] });
    }
    L.push({ g: B(2, 1.3, 1.3), c: '#f7f1e4', at: [-7.8, 0.65, 62] }, { g: B(2, 1.3, 1.3), c: '#f7f1e4', at: [7.8, 0.65, 62] });
    front.add(mesh(L));
    const ur = new T.LatheGeometry(
      [
        [0.05, 0],
        [0.42, 0],
        [0.4, 0.1],
        [0.16, 0.18],
        [0.12, 0.4],
        [0.3, 0.52],
        [0.56, 0.8],
        [0.6, 1.05],
        [0.72, 1.14],
        [0.62, 1.16],
        [0.5, 1.0],
        [0, 0.98],
      ].map((p) => new T.Vector2(...p)),
      18,
    );
    front.add(
      many(
        join([
          { g: ur, c: '#d8cbb4' },
          { g: B(1.2, 0.5, 1.2), at: [0, -0.24, 0], c: '#f3ede0' },
        ]),
        bendy(vc()),
        [-84, -56, -28, -7.8, 7.8, 28, 56, 84].map((x) => ({ p: [x, 1.45 + (abs(x) < 9 ? 0.1 : 0), 62], s: 1.25 })),
      ),
    );
    front.add(
      many(
        join([
          { g: C(0.07, 0.12, 7, 8), c: '#3b3a3a', at: [0, 3.5, 0] },
          { g: C(0.05, 0.05, 2.2, 6), c: '#3b3a3a', at: [0, 6.8, 0], r: [0, 0, PI / 2] },
          { g: C(0.16, 0.22, 0.4, 8), c: '#ffe9c0', at: [1.1, 6.6, 0] },
          { g: C(0.16, 0.22, 0.4, 8), c: '#ffe9c0', at: [-1.1, 6.6, 0] },
        ]),
        bendy(vc()),
        [-62, -24, 24, 62].map((x) => ({ p: [x, 0, 46] })),
      ),
    );
  }
  // small white houses out in the gardens
  {
    const H = [];
    for (let i = 0; i < 44; i++) {
      const s = i % 2 ? 1 : -1,
        x = s * (27 + 54 * floor(2 + R() * 5.4)),
        z = 54 * floor(-6 + R() * 9) + 27 - 54 + 13.5 * (R() < 0.5 ? 1 : -1);
      if (abs(x) < 110 || abs(abs(x) - 303) < 9) continue;
      H.push({ p: [x + 13.5 * (R() < 0.5 ? 1 : -1), 0, z], s: 1, a: R() < 0.5 ? 0 : PI / 2 });
    }
    t.add(
      many(
        join([
          { g: B(9, 4, 6.4), c: '#f2e6cf', at: [0, 2, 0] },
          { g: B(9.8, 0.3, 7.2), c: '#d9c39c', at: [0, 4.1, 0] },
          { g: new T.ConeGeometry(6.2, 2.6, 4), c: '#b5603f', at: [0, 5.4, 0], r: [0, PI / 4, 0], s: [1.05, 1, 0.76] },
          ...[-3, -1, 1, 3].flatMap((x) => [
            { g: B(0.9, 1.8, 0.1), c: '#4a3a2c', at: [x, 1.9, 3.22] },
            { g: B(0.9, 1.8, 0.1), c: '#4a3a2c', at: [x, 1.9, -3.22] },
          ]),
        ]),
        bendy(vc()),
        H,
      ),
    );
  }
  // people about the forecourt and the porch
  const P1 = [],
    P2 = [],
    P3 = [];
  for (let i = 0; i < (low ? 12 : 26); i++) {
    const x = (R() * 2 - 1) * 46,
      z = 66 + R() * 46;
    (i % 3 === 0 ? P1 : i % 3 === 1 ? P2 : P3).push({ p: [x, 0, z], a: R() * 6.28 });
  }
  for (let i = 0; i < 9; i++) (i % 2 ? P1 : P3).push({ p: [-7 + R() * 14, 0, 13 + R() * 6], a: R() * 6 });
  front.add(people('sari', P1, true), people('walk', P2, true), people('stand', P3, true));
  // birds
  const bg = (() => {
      const p = [
          0, 0, 0, 0.1, 0.02, 0.5, -0.12, 0, 0.02, 0, 0, 0, -0.12, 0, 0.02, 0.1, 0.02, -0.5, 0.1, 0.02, 0.5, -0.2, 0.1, 1.1, -0.12, 0, 0.02, 0.1, 0.02, -0.5,
          -0.12, 0, 0.02, -0.2, 0.1, -1.1,
        ],
        G = new T.BufferGeometry();
      G.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      G.computeVertexNormals();
      return G;
    })(),
    BN = 18,
    BI = new T.InstancedMesh(bg, bendy(new T.MeshStandardMaterial({ color: '#33302e', side: T.DoubleSide })), BN),
    O = new T.Object3D(),
    bs = [...Array(BN)].map(() => [R(), R(), R(), R()]);
  BI.castShadow = false;
  g.add(BI);
  g.birds = (t, on = 1) => {
    BI.visible = on > 0;
    if (on)
      bs.forEach((b, i) => {
        const a = t * (0.16 + 0.05 * b[3]) + i * 0.21 + b[0] * 0.7,
          r = 34 + b[1] * 26;
        O.position.set(-14 + r * cos(a) * 1.5, 52 + b[2] * 22 + 3 * sin(a * 2 + i), -14 + r * sin(a));
        O.rotation.set(0, -a - PI / 2, 0.35);
        O.scale.set(1.5, 1.5 * (1 + 3.4 * sin(t * (7 + b[0] * 3) + i * 2)), 1.5);
        O.updateMatrix();
        BI.setMatrixAt(i, O.matrix);
      });
    BI.instanceMatrix.needsUpdate = true;
  };
  g.add(t, front);
  bent(g);
  return g;
}
// the flat hazy land far away, which never bends. Painted into the distance only
export function land() {
  const m = new T.Mesh(new T.RingGeometry(300, 3600, 64, 6), new T.MeshStandardMaterial({ color: '#a9a878', roughness: 1 }));
  m.rotation.x = -PI / 2;
  m.position.y = -1.2;
  m.frustumCulled = false;
  return m;
}

// a deep blue night to stand behind the lit rooms, warm at the edge. k: how much of it shows
export function night() {
  const m = new T.Mesh(
    new T.SphereGeometry(3900, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      transparent: true,
      fog: false,
      uniforms: { k: { value: 1 } },
      vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform float k;float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(vec3(.10,.035,.04),vec3(.012,.016,.052),smoothstep(-.5,.3,y));c=mix(c,vec3(.003,.006,.024),smoothstep(.25,.9,y));vec3 q=v*190.,i=floor(q);float s=h(i),r=length(fract(q)-.5);c+=step(.988,s)*smoothstep(.34,.05,r)*(.3+.9*fract(s*531.))*smoothstep(-.35,.1,y);gl_FragColor=vec4(c,k);
 #include <colorspace_fragment>
 }`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = -1;
  m.set = (x) => {
    m.visible = x > 0.003;
    m.material.uniforms.k.value = x;
  };
  return m;
}
