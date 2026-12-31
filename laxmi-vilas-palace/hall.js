// Two places joined by one door: the stair hall that builds itself out of desert stone, white marble and coloured glass, and behind it the Durbar Hall, whose floor turns up into a wall.
import { T, sin, cos, PI, TAU, min, max, abs, hypot, mix, cl, ease, rng, many, B, C, S, rb, limb, floor, vc } from '../shared/kit.js';
import { join, mesh } from './fast.js';
import { bendy, bent, U } from './bend.js';
import { cusp, round, wall, trim, fill, dome, jali, person, baluster, SILK, SK } from './shapes.js';
import { people } from './site.js';
import { STONE } from './palace.js';
import { fuse, fig, lite } from './rooms.js';
const La = (P, n = 28) =>
    new T.LatheGeometry(
      P.map((p) => new T.Vector2(...p)),
      n,
    ),
  GL = ['#d2202e', '#1f4fc4', '#f2a516', '#159a62', '#e2508a', '#f6e3a8'],
  inside = (P, x, y) => {
    let k = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const a = P[i],
        b = P[j];
      if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) k = !k;
    }
    return k;
  };
// the colour the window throws: each point looks back along the light to the glass it came through
const CAST = `vec3 gc(vec2 p){vec2 q=vec2(p.x+p.y,p.y-p.x)/.78;vec2 i=floor(q);float r=mod(abs(i.x+.5)+abs(i.y+.5)-1.,6.);vec3 c=r<1.?rgb(.90,.10,.16):r<2.?rgb(.10,.30,.88):r<3.?rgb(1.,.66,.10):r<4.?rgb(.06,.68,.40):r<5.?rgb(.95,.32,.55):rgb(1.,.92,.70);vec2 f=abs(fract(q)-.5);return c*(1.-smoothstep(.42,.5,max(f.x,f.y)));}`,
  THROW = `{float k=vW.z/.80;vec2 q=vW.xy-vec2(.22,-.92)*k;q.y-=9.;float a=length(vec2(q.x,max(q.y,0.)))-2.75;if(q.y>-3.&&a<0.&&vW.z>.05)totalEmissiveRadiance+=gc(q)*uGlass*1.25*smoothstep(0.,-.3,a)*smoothstep(-3.,-2.7,q.y)*max(.25,vO.y);}`;
export function stairs(low) {
  const g = new T.Group(),
    R = rng(31),
    WP = cusp(5.6, 6.4, { n: 11, d: 0.1 }),
    DP = cusp(2.9, 4.5, { n: 9, d: 0.11 }),
    sm = bendy(vc({ side: T.DoubleSide, roughness: 0.85 }), { key: 'gold', head: CAST, frag: STONE(0.7).replace('w*.2*', 'w*.1*'), glow: THROW }),
    MB = bendy(vc({ side: T.DoubleSide, roughness: 0.3 }), {
      key: 'carrara',
      head: CAST,
      frag: '{float v=abs(fb(vL*.7+fb(vL*.5)*3.)-.5);diffuseColor.rgb*=mix(.74,1.,smoothstep(0.,.08,v))*(.92+.1*n3(vL*3.));}',
      glow: THROW,
    });
  // ground: dunes to the left, polished floor in the middle, marble quarry to the right
  {
    const p = [],
      ix = [],
      c = [],
      nx = 150,
      nz = 40,
      K = new T.Color(),
      H = (x, z) =>
        x < -15 ? min(1, (-15 - x) / 14) * (2.4 + 2.6 * sin(x * 0.13 + z * 0.06) + 1.2 * sin(z * 0.17 - x * 0.05) + 0.5 * sin(x * 0.4 + z * 0.3)) : 0;
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const x = -95 + (190 * i) / nx,
          z = -44 + (94 * j) / nz;
        p.push(x, -3 + H(x, z), z);
        K.set(x < -13 ? '#e7bd78' : x > 14 ? '#e9e4da' : '#d8c3a0');
        c.push(K.r, K.g, K.b);
      }
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i,
          b = a + nx + 1;
        ix.push(a, b, a + 1, b, b + 1, a + 1);
      }
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    G.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    G.setIndex(ix);
    G.computeVertexNormals();
    const M = bendy(vc({ side: T.DoubleSide, roughness: 0.7 }), {
      key: 'sands',
      head: CAST,
      frag: `{vec3 c=diffuseColor.rgb;float a=vW.x;float rp=sin(vW.x*3.2+vW.z*1.6+4.*n3(vW*.3))*.5+.5;c*=a<-13.?.86+.14*rp+.14*fb(vW*.3):.86+.2*fb(vW*.5);if(abs(a)<13.5){vec2 q=vW.xz/1.6;c=mix(rgb(.93,.87,.76),rgb(.80,.62,.46),mod(floor(q.x)+floor(q.y),2.)*.8)*(.86+.2*fb(vW*.6));c*=1.-.3*ln(q.x,.012);c*=1.-.3*ln(q.y,.012);float d=smoothstep(8.5,13.,-a)*smoothstep(.35,.6,fb(vW*.5)+(-a-9.)*.12);c=mix(c,rgb(.90,.74,.47),d);}diffuseColor.rgb=c;}`,
      glow: THROW,
    });
    const m = new T.Mesh(G, M);
    m.receiveShadow = true;
    g.add(m);
    const Q = [];
    for (let k = 0; k < 6; k++)
      for (let j = 0; j < 7; j++) {
        const x0 = 22 + k * 9 + R() * 3,
          z = -42 + j * 14 + R() * 3,
          h = (k + 1) * 2.6 + R() * 1.6;
        Q.push({ g: new T.BoxGeometry(12, h, 13.4, 6, 1, 1), at: [x0 + 6, -3 + h / 2, z + 6], c: ['#f6f2ea', '#e9e5dd', '#ded9d0'][floor(R() * 3)] });
      }
    const q = mesh(Q);
    q.material = MB;
    g.add(q);
    // a line of camels crossing the dunes with stone on their backs, and people leading them
    const cm = join([
        { g: S(0.62, 12), at: [0, 1.75, 0], s: [1.35, 0.82, 0.72] },
        { g: S(0.4, 10), at: [-0.05, 2.3, 0], s: [1, 0.9, 0.7] },
        { g: limb([0.75, 1.75, 0], [1.3, 1.6, 0], 0.24, 0.17) },
        { g: limb([1.3, 1.6, 0], [1.52, 2.6, 0], 0.16, 0.12) },
        { g: limb([1.5, 2.62, 0], [1.95, 2.5, 0], 0.15, 0.1) },
        { g: limb([-0.82, 1.9, 0], [-1, 1.3, 0], 0.05, 0.03) },
        ...[
          [0.5, 0.2, 0.1],
          [0.5, -0.2, -0.2],
          [-0.55, 0.22, -0.12],
          [-0.55, -0.22, 0.18],
        ].flatMap(([x, z, d]) => [
          { g: limb([x, 1.5, z], [x + d * 0.6, 0.8, z], 0.14, 0.09) },
          { g: limb([x + d * 0.6, 0.8, z], [x + d, 0.06, z], 0.085, 0.07) },
        ]),
        { g: B(0.9, 0.08, 1.1), at: [-0.05, 2.42, 0], c: '#b5302c' },
        ...[-1, 1].map((s) => ({ g: rb(0.8, 0.55, 0.42, 0.05), at: [-0.05, 1.55, s * 0.72], c: '#f0c987' })),
      ]),
      L = [],
      W = [];
    g.H = H;
    for (let i = 0; i < 6; i++) {
      L.push({ p: [0, 0, 0], s: 1.25, c: ['#c99a63', '#b98650', '#d2a670'][i % 3] });
      W.push({ p: [0, 0, 0], c: SILK[(i * 3) % 10] });
    }
    const cam = many(cm, bendy(vc()), L),
      wk = people('walk', W);
    g.add(cam, wk);
    g.walk = (t) => {
      for (let i = 0; i < 6; i++) {
        const x = -46 + i * 5 + t * 0.75,
          z = -2 + 7 * sin(x * 0.05),
          a = -Math.atan(7 * 0.05 * cos(x * 0.05));
        L[i].p = [x, -3.05 + H(x, z) + 0.04 * sin(t * 5 + i), z];
        L[i].a = a;
        cam.put(i);
        const u = x + 3.1,
          w = -2 + 7 * sin(u * 0.05);
        wk.put(i, [u, -3 + H(u, w), w], a);
      }
      cam.instanceMatrix.needsUpdate = true;
    };
  }
  // every piece knows where it starts, where it belongs, and when it goes
  const kit = [],
    piece = (geo, m, L, cast = true) => {
      const I = new T.InstancedMesh(geo, m, L.length);
      I.castShadow = cast;
      I.receiveShadow = true;
      L.forEach((l, i) => I.setColorAt(i, new T.Color(l.c || '#fff')));
      g.add(I);
      kit.push({ I, L });
      return I;
    };
  const st = [],
    bw = 1.3,
    bh = 0.62;
  for (let r = 0; r < 27; r++)
    for (let c = -9; c <= 8; c++) {
      const x = (c + 0.5 + (r % 2) * 0.5) * bw,
        y = -3 + (r + 0.5) * bh;
      if (
        abs(x) > 11.4 ||
        [-0.5, 0, 0.5].some((d) => inside(WP, x + d, y - 6) || inside(WP, x + d, y - 6.3) || inside(WP, x + d, y - 5.7)) ||
        inside(DP, x, y) ||
        (abs(x) < 1.5 && y < 0)
      )
        continue;
      const u = (r / 27) * 0.62 + R() * 0.2;
      st.push({
        q: [x, y, -0.45],
        o: [-36 - R() * 34, 0, -14 + R() * 34],
        h: 3 + R() * 7,
        u,
        r: [R() * 2, R() * 3, R() * 2],
        c: ['#eec287', '#e2b172', '#f4cf9a', '#d9a566'][floor(R() * 4)],
        land: 1,
      });
    }
  piece(join([{ g: rb(1.27, 0.9, 0.6, 0.04, 0.03).translate(0, -0.45, 0), r: [PI / 2, 0, 0] }]), sm, st);
  const mr = [];
  for (let i = 0; i < 12; i++) {
    const h = 0.25 * (i + 1),
      w = 5.6 + (11 - i) * 0.16;
    mr.push({
      q: [0, -3 + h / 2, 8.5 - i * 0.58],
      sc: [w, h, 0.6],
      o: [34 + R() * 26, 3 + R() * 8, -6 + R() * 22],
      h: 2 + R() * 4,
      u: i * 0.055,
      r: [0, R() * 2, 0.6],
    });
  }
  mr.push({ q: [0, -1.5, 0.85], sc: [9, 3, 1.72], o: [50, 8, 2], h: 3, u: 0.6, r: [0, 1, 0] });
  piece(join([{ g: B(1, 1, 1) }, { g: B(1.03, 0.06, 1.05), at: [0, 0.47, 0.02] }]), MB, mr);
  const fr = join([
      { g: trim(WP, 0.62, 0.5, 26), at: [0, 6, 0.05] },
      { g: B(7.4, 0.4, 0.9), at: [0, 5.85, 0.1] },
      ...[-1, 1].flatMap((s) => [
        { g: C(0.2, 0.24, 4.4, 14), at: [s * 3.05, 8.2, 0.38] },
        { g: B(0.62, 0.3, 0.62), at: [s * 3.05, 10.5, 0.36] },
      ]),
    ]),
    dr = join([
      { g: trim(DP, 0.46, 0.5, 22), at: [0, 0, 0.05] },
      ...[-1, 1].flatMap((s) => [
        { g: C(0.2, 0.24, 2.9, 14), at: [s * 1.78, 1.5, 0.36] },
        { g: B(0.6, 0.26, 0.6), at: [s * 1.78, 3.05, 0.34] },
        { g: B(0.6, 0.3, 0.6), at: [s * 1.78, 0.15, 0.34] },
      ]),
    ]);
  piece(fr, MB, [{ q: [0, 0, 0], o: [46, 14, 6], h: 3, u: 0.25, r: [0, 1.6, 0.5] }]);
  piece(dr, MB, [{ q: [0, 0, 0], o: [40, 8, 12], h: 3, u: 0.42, r: [0, 1.2, -0.4] }]);
  const rail = (() => {
    const L = [];
    for (let i = 0; i < 12; i++) L.push({ g: baluster(), at: [0, -2.8 + i * 0.25, 8.5 - i * 0.58], s: [1.5, 1.16, 1.5] });
    L.push(
      { g: B(0.26, 0.16, 7.3), at: [0, -0.42, 5.2], r: [Math.atan(0.25 / 0.58), 0, 0] },
      {
        g: La(
          [
            [0.3, 0],
            [0.3, 0.2],
            [0.2, 0.3],
            [0.2, 1.1],
            [0.3, 1.2],
            [0.3, 1.35],
            [0.12, 1.4],
            [0.26, 1.65],
            [0.2, 1.9],
            [0, 2],
          ],
          14,
        ),
        at: [0, -3, 9.05],
      },
      { g: C(0.18, 0.2, 1.2, 10), at: [0, 0.6, 1.6] },
      { g: S(0.24, 12), at: [0, 1.35, 1.6] },
    );
    return join(L);
  })();
  piece(rail, MB, [
    { q: [-3.1, 0, 0], o: [52, 6, -8], h: 5, u: 0.5, r: [0, 2, 0] },
    { q: [3.1, 0, 0], o: [44, 4, 16], h: 3, u: 0.55, r: [0, -1.4, 0] },
  ]);
  // the glass: small panes that drift down out of the sky
  const gl = [],
    e = 0.78 / 1.4142;
  for (let a = -8; a <= 8; a++)
    for (let b = -8; b <= 8; b++) {
      const u = (a + 0.5) * 0.78,
        v = (b + 0.5) * 0.78,
        x = (u - v) / 2,
        y = (u + v) / 2 + 3;
      if (
        ![
          [0, 0],
          [0.42, 0],
          [-0.42, 0],
          [0, 0.42],
          [0, -0.42],
        ].some(([p, q]) => inside(WP, x + p, y + q))
      )
        continue;
      const r = (abs(a + 0.5) + abs(b + 0.5) - 1) % 6;
      gl.push({
        q: [x, y + 6, -0.3],
        o: [x * 3 + (R() - 0.5) * 12, 30 + R() * 24, 4 + R() * 18],
        h: 0,
        u: R() * 0.45,
        r: [R() * 7, R() * 7, R() * 5],
        c: GL[r],
      });
    }
  const dm = new T.CircleGeometry(0.365, 4),
    GM = bendy(vc({ side: T.DoubleSide, roughness: 0.08, transparent: true, opacity: 0.92 }), {
      key: 'pane2',
      glow: 'totalEmissiveRadiance+=diffuseColor.rgb*(.55+.75*uGlass);',
    });
  piece(join([{ g: dm }]), GM, gl, false).material.color.set('#fff');
  const lead = new T.Mesh(join([{ g: fill(WP, -0.42), at: [0, 6, 0], c: '#5b4028' }]), bendy(vc({ side: T.DoubleSide })));
  g.add(lead);
  // wooden doors that swing in when it is time to walk through
  const leaf = (s) => {
      const P = DP.filter((p) => p.x * s >= -0.001).map((p) => new T.Vector2(p.x - s * 1.45, p.y));
      P.push(new T.Vector2(-s * 1.45, 0));
      const G = new T.ExtrudeGeometry(new T.Shape(P), { depth: 0.14, bevelEnabled: false }),
        L = [{ g: G, c: '#7a4a28' }];
      for (let k = 0; k < 3; k++)
        for (let j = 0; j < 2; j++)
          L.push(
            { g: rb(0.46, 0.08, 1, 0.04, 0.02), r: [PI / 2, 0, 0], at: [-s * (0.38 + j * 0.6), 0.75 + k * 1.2, 0.14], c: '#94602f' },
            { g: S(0.07, 8), at: [-s * (0.38 + j * 0.6), 0.75 + k * 1.2, 0.24], c: '#d9a441' },
          );
      const m = new T.Mesh(join(L), bendy(vc({ side: T.DoubleSide })));
      m.castShadow = m.receiveShadow = true;
      m.position.set(s * 1.45, 0, -0.5);
      g.add(m);
      return m;
    },
    dl = leaf(-1),
    dr2 = leaf(1);
  // the room it stands in: plain stone sides and a wooden ceiling, which let the sun through so the hall stays bright
  {
    const L = [{ g: B(24, 0.3, 34), at: [0, 13.7, 16], c: '#6b3f22' }];
    for (let i = 0; i < 9; i++) L.push({ g: B(24, 0.6, 0.55), at: [0, 13.35, 1 + i * 3.6], c: '#8a5630' });
    for (let i = -3; i <= 3; i++) L.push({ g: B(0.45, 0.45, 34), at: [i * 3.4, 13.4, 16], c: '#7d4b29' });
    L.push({ g: B(24, 0.5, 0.7), at: [0, 13.1, 0.2], c: '#e2c48e' });
    const c = new T.Mesh(join(L), bendy(vc({ side: T.DoubleSide }), { key: 'ceil', glow: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.8,.55)*.55;' }));
    c.castShadow = false;
    g.add(c);
    const W = [];
    for (const s of [-1, 1])
      W.push(
        { g: B(0.5, 17, 34), at: [s * 11.1, 5.4, 16], c: '#dcae70' },
        { g: B(0.7, 0.5, 34), at: [s * 10.95, 12.6, 16], c: '#efd6a4' },
        { g: B(0.7, 1.2, 34), at: [s * 10.95, -2.4, 16], c: '#efd6a4' },
      );
    const w = new T.Mesh(join(W), sm);
    w.castShadow = false;
    g.add(w);
  }
  const O = new T.Object3D(),
    ST = [];
  // a,b,c: how far the stone, the marble and the glass have come, each 0 to 1. o: door
  g.set = (a, b, c, o) => {
    for (const { I, L } of kit) {
      const k = I.material === sm ? a : I.material === GM ? c : b;
      L.forEach((l, i) => {
        const x = cl((k - l.u * 0.72) / 0.28 + 0),
          e = ease(0, 1, x),
          lx = mix(l.o[0], l.q[0], e),
          lz = mix(l.o[2], l.q[2], e),
          y0 = l.land ? -3 + g.H(l.o[0], l.o[2]) + 0.3 : l.o[1];
        O.position.set(lx, mix(y0, l.q[1], e) + l.h * sin(PI * e), lz);
        const f = 1 - ease(0.3, 1, x);
        O.rotation.set(l.r[0] * f, l.r[1] * f, l.r[2] * f);
        O.scale.set(...(l.sc || [1, 1, 1]));
        O.updateMatrix();
        I.setMatrixAt(i, O.matrix);
      });
      I.instanceMatrix.needsUpdate = true;
    }
    lead.visible = c > 0.55;
    lead.scale.y = 1;
    const w = ease(0, 1, o) * 1.75;
    dl.rotation.y = w;
    dr2.rotation.y = -w;
    dl.visible = dr2.visible = b > 0.6;
  };
  bent(g);
  kit.forEach((k) => {
    if (k.I.material === GM) k.I.castShadow = false;
  });
  return g;
}

export function durbar(low) {
  const g = new T.Group(),
    W = 8.5,
    H = 11,
    n = 13,
    D = 6,
    R = rng(52),
    out = g;
  // the floor, one great mosaic: medallions, vines, borders, all laid in small stones
  const fg = new T.PlaneGeometry(W * 2 + 1, n * D + 1, 8, 90);
  fg.rotateX(-PI / 2);
  fg.translate(0, 0, -1 - (n * D) / 2);
  const FM = bendy(new T.MeshStandardMaterial({ color: '#fff', roughness: 0.3, envMapIntensity: 0.45, side: T.DoubleSide }), {
    key: 'mosaic',
    glow: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.74,.46)*.34*uLit;',
    frag: `{vec2 p=vL.xz;float ax=abs(p.x);vec3 cr=rgb(.94,.86,.70),oc=rgb(.80,.56,.27),te=rgb(.66,.30,.20),bl=rgb(.24,.38,.46),dk=rgb(.29,.20,.15),gn=rgb(.42,.49,.30),c=cr;
   #define ST(d) (1.-smoothstep(-.012,.012,d))
   if(ax<4.4){vec2 q=vec2(p.x,mod(p.y+4.4,8.8)-4.4);float r=length(q),a=atan(q.y,q.x);c=mix(cr,rgb(.90,.79,.58),step(.5,fract((q.x+q.y)*.8))*step(.5,fract((q.x-q.y)*.8)));
    float v=q.y>0.?1.:-1.;vec2 cv=vec2(ax-4.4,abs(q.y)-4.4);float rc=length(cv),ac=atan(cv.y,cv.x);c=mix(c,oc,ST(rc-2.3));c=mix(c,cr,ST(rc-2.12));c=mix(c,te,ST(rc-1.5-.28*cos(ac*12.)));c=mix(c,cr,ST(rc-1.1-.2*cos(ac*12.)));c=mix(c,bl,ST(rc-.7));c=mix(c,oc,ST(rc-.35));
    c=mix(c,dk,ST(r-3.72));c=mix(c,oc,ST(r-3.64));float vn=abs(r-3.25-.17*sin(a*14.))-.045;c=mix(c,cr,ST(r-3.5));c=mix(c,gn,ST(vn));vec2 lq=vec2(fract(a*14./6.2832)-.5,(r-3.25));float lf=length(lq*vec2(1.45,1.)-vec2(0.,.0))-.11;c=mix(c,te,ST(lf));c=mix(c,dk,ST(r-3.));c=mix(c,cr,ST(r-2.92));
    c=mix(c,bl,ST(r-1.9-.85*pow(abs(cos(a*4.)),1.4)));c=mix(c,cr,ST(r-1.78-.8*pow(abs(cos(a*4.)),1.6)));c=mix(c,te,ST(r-1.5-.6*pow(abs(cos(a*4.+1.5708)),1.4)));c=mix(c,oc,ST(r-1.38-.55*pow(abs(cos(a*4.+1.5708)),1.6)));c=mix(c,dk,ST(r-1.12));c=mix(c,cr,ST(r-1.04));c=mix(c,te,ST(r-.42-.5*abs(cos(a*8.))));c=mix(c,oc,ST(r-.4));c=mix(c,bl,ST(r-.2));}
   else if(ax<4.62)c=dk;else if(ax<5.02){float z=fract(p.y/.4)-.5;c=mix(te,cr,ST(abs(z)*.4+abs(ax-4.82)-.17));}else if(ax<5.14)c=dk;
   else if(ax<6.5){float s=sin(p.y*2.2),y=ax-5.82;c=mix(c,gn,ST(abs(y-.32*s)-.045));vec2 l=vec2(fract(p.y*2.2/3.14159)-.5,y+.32*sign(s)*.9);float rr=length(l*vec2(1.428,1.)),aa=atan(l.y,l.x);c=mix(c,te,ST(rr-.2-.07*cos(aa*6.)));c=mix(c,oc,ST(rr-.09));}
   else if(ax<6.62)c=dk;else if(ax<7.1){vec2 k=vec2(mod(p.y,.48),ax-6.62);float m=step(k.y,.07)+step(.41,k.y)+step(k.x,.07)*step(.12,k.y)+step(.2,k.x)*step(k.x,.27)*step(k.y,.34)+step(.2,k.x)*step(k.x,.41)*step(.17,k.y)*step(k.y,.24);c=mix(cr,bl,min(m,1.));}else if(ax<7.2)c=dk;else c=mix(cr,oc,ST(length(fract(p/.6)-.5)-.13));
   vec2 t=p/.085;float fw=1.-smoothstep(.3,.9,fwidth(t.x)+fwidth(t.y));c*=1.+.22*(h31(vec3(floor(t),1.))-.5)*fw;c*=1.-.35*fw*max(ln(t.x,.07),ln(t.y,.07));c*=.88+.2*fb(vL*.5);diffuseColor.rgb=c;}`,
  });
  const fl = new T.Mesh(fg, FM);
  fl.receiveShadow = true;
  fl.renderOrder = 5;
  g.add(fl);
  // one stretch of wall, 6 long, facing the room: arch with coloured glass, carved gold surround, balcony with a wooden screen
  const AP = cusp(2.7, 4.7, { n: 9, d: 0.11 }),
    CW = '#f3e6cc',
    OC = '#cf9a4c',
    WD = '#5c3620',
    WL = '#7a4a2a',
    wl = join([
      { g: wall(AP, D, H, 0.5), c: CW, at: [0, 0, -0.25] },
      { g: B(D, 0.5, 0.62), c: '#b98f5c', at: [0, -0.02, -0.25] },
      { g: B(D, 0.18, 0.3), c: OC, at: [0, 5.95, 0.06] },
      { g: B(D, 0.3, 0.5), c: CW, at: [0, 6.2, 0.1] },
      ...[-1, 1].flatMap((s) => [
        { g: B(0.44, 6.1, 0.2), c: '#f9f0dc', at: [s * 2.78, 3.05, 0.08] },
        { g: B(0.54, 0.4, 0.3), c: OC, at: [s * 2.74, 5.5, 0.1] },
        { g: B(0.54, 0.5, 0.3), c: OC, at: [s * 2.74, 0.3, 0.1] },
      ]),
      { g: B(D, 0.3, 0.3), c: OC, at: [0, 10.7, 0.1] },
    ]),
    oc = join([
      { g: wall(AP, 4.4, 5.5, 0.12), c: OC, at: [0, 0, 0.06] },
      { g: trim(AP, 0.2, 0.1, 20), c: '#f0cf8c', at: [0, 0, 0.16] },
      ...[-1, 1].flatMap((s) => [
        { g: C(0.11, 0.13, 2.9, 10), c: '#f9f0dc', at: [s * 1.52, 1.6, 0.24] },
        { g: B(0.34, 0.2, 0.34), c: '#f0cf8c', at: [s * 1.52, 3.1, 0.24] },
        { g: B(0.34, 0.2, 0.34), c: '#f0cf8c', at: [s * 1.52, 0.15, 0.24] },
      ]),
      { g: B(4.6, 0.16, 0.24), c: '#f0cf8c', at: [0, 5.5, 0.1] },
    ]),
    wd = join([
      { g: B(D, 0.22, 1.7), c: WD, at: [0, 6.42, 0.75] },
      { g: B(D, 0.34, 0.14), c: WL, at: [0, 6.55, 1.58] },
      ...[-2.4, -0.8, 0.8, 2.4].flatMap((x) => [
        { g: B(0.16, 0.7, 0.16), c: WL, at: [x, 6, 0.32] },
        { g: B(0.16, 0.16, 1.2), c: WL, at: [x, 6.22, 0.8] },
        { g: B(0.14, 0.14, 1.2), c: WD, at: [x, 5.95, 0.7], r: [-0.55, 0, 0] },
      ]),
      ...[-3, -1.5, 0, 1.5].map((x) => ({ g: B(0.14, 2.6, 0.14), c: WD, at: [x, 7.85, 1.5] })),
      { g: B(D, 0.16, 0.2), c: WL, at: [0, 7.75, 1.5] },
      { g: B(D, 0.2, 0.22), c: WL, at: [0, 9.05, 1.5] },
      ...[-2.25, -0.75, 0.75, 2.25].map((x) => ({ g: wall(cusp(1.16, 1.05, { n: 7, rise: 0.55 }), 1.36, 1.25, 0.08), c: WL, at: [x, 7.8, 1.5] })),
      { g: B(D, 0.1, 1.5), c: WD, at: [0, 9.28, 1.0], r: [0.16, 0, 0] },
    ]),
    gp = fill(AP, -0.12),
    sc = (() => {
      const L = [];
      for (const x of [-2.25, -0.75, 0.75, 2.25]) L.push({ g: new T.PlaneGeometry(1.36, 1.1), at: [x, 7.18, 1.5] });
      return join(L);
    })();
  const cr = bendy(vc({ side: T.DoubleSide, roughness: 0.85 }), {
      key: 'cream',
      frag: 'diffuseColor.rgb*=.84+.24*fb(vL*.7);diffuseColor.rgb*=mix(.62,1.,smoothstep(-.2,1.6,vL.y))*mix(1.,.62,smoothstep(9.2,11.,vL.y));',
      glow: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.72,.42)*.42*uLit*smoothstep(12.,5.,vL.y);',
    }),
    gd = bendy(vc({ side: T.DoubleSide, roughness: 0.42, metalness: 0.25 }), {
      key: 'carved',
      frag: '{vec2 q=vec2(vP.x,vP.y)*3.4;float a=sin(q.x*3.1416)*sin(q.y*3.1416),b=length(fract(q)-.5);float r=smoothstep(.05,.0,abs(b-.32))+smoothstep(.12,.06,b)+smoothstep(.06,0.,abs(abs(fract(q.x)-.5)-abs(fract(q.y)-.5)));diffuseColor.rgb*=mix(.52,1.25,clamp(r,0.,1.))*(.85+.25*fb(vP*2.));}',
      glow: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.72,.42)*.4*uLit;',
    }),
    wm = bendy(vc({ side: T.DoubleSide, roughness: 0.55 }), {
      key: 'teak',
      frag: 'diffuseColor.rgb*=.7+.6*n3(vec3(vP.x*1.2,vP.y*9.,vP.z*3.));',
      glow: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.66,.36)*.4*uLit;',
    }),
    pm = bendy(new T.MeshStandardMaterial({ color: '#fff', side: T.DoubleSide, roughness: 0.2 }), {
      key: 'stained',
      head: CAST,
      frag: 'diffuseColor.rgb=vec3(.02);',
      glow: `{vec2 p=vP.xy;vec3 c;if(p.y>2.75){vec2 q=p-vec2(0.,2.75);float r=length(q),a=atan(q.y,q.x),k=floor(a*9./3.14159),b=floor(r/.36);c=mod(k+b,4.)<1.?rgb(.88,.14,.18):mod(k+b,4.)<2.?rgb(.12,.34,.82):mod(k+b,4.)<3.?rgb(1.,.70,.18):rgb(.10,.62,.40);c*=step(.08,abs(fract(a*9./3.14159)-.0)*step(.04,fract(r/.36)));}else{vec2 f=abs(fract(vec2(p.x/.68+.5,p.y/.69))-.5);c=rgb(1.,.93,.78)*step(max(f.x,f.y),.44);}totalEmissiveRadiance+=c*(.55+.5*uLit);}`,
    }),
    jm = bendy(vc({ side: T.DoubleSide, roughness: 0.6 }), {
      key: 'screen',
      frag: '{vec2 q=vec2(vP.x,vP.y)/.17;vec2 f=abs(fract(q)-.5);if(min(max(f.x,f.y),(f.x+f.y)*.74)<.33)discard;diffuseColor.rgb=rgb(.46,.28,.17);}',
      glow: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.66,.36)*.5*uLit;',
    });
  const L = [];
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) L.push({ p: [s * W, 0, -1 - (i + 0.5) * D], a: (-s * PI) / 2 });
  L.push({ p: [-6, 0, -1.15], a: PI }, { p: [6, 0, -1.15], a: PI }, { p: [0, 0, -1.15], a: PI, mid: 1 });
  const inst = (G, m, c = true) => {
    const q = many(
      G,
      m,
      L.filter((l) => !(l.mid && m === pm)).map((l) => ({ ...l })),
    );
    q.castShadow = c;
    g.add(q);
    return q;
  };
  inst(wl, cr);
  inst(oc, gd);
  inst(wd, wm);
  inst(gp, pm, false);
  const scr = inst(sc, jm, false);
  // ceiling of dark carved wood
  const ce = join([
    { g: new T.BoxGeometry(W * 2, 0.2, D, 1, 1, 4), c: '#4a2c1a', at: [0, H + 0.1, 0] },
    ...[-2, 0, 2].map((z) => ({ g: B(W * 2, 0.45, 0.34), c: WL, at: [0, H - 0.2, z] })),
    ...[-6.4, -3.2, 0, 3.2, 6.4].map((x) => ({ g: B(0.3, 0.34, D), c: WD, at: [x, H - 0.15, 0] })),
    ...[-4.8, -1.6, 1.6, 4.8].flatMap((x) => [-2, 0].map((z) => ({ g: C(0.5, 0.62, 0.14, 8), c: '#c99a4c', at: [x, H - 0.06, z + 1] }))),
  ]);
  g.add(
    many(
      ce,
      wm,
      [...Array(n)].map((_, i) => ({ p: [0, 0, -1 - (i + 0.5) * D] })),
    ),
  );
  {
    const e = mesh([
      { g: wall(cusp(3, 5, { n: 9 }), W * 2, H, 0.5), c: CW, at: [0, 0, -1 - n * D] },
      { g: trim(cusp(3, 5, { n: 9 }), 0.4, 0.6), c: OC, at: [0, 0, -1 - n * D + 0.1] },
    ]);
    e.material = cr;
    g.add(e);
  }
  // chandeliers: tiers of glass and candles, each on its own long chain
  const ch = [
    { g: C(0.03, 0.03, 2.2, 6), c: '#8a6a30', at: [0, -1.1, 0] },
    {
      g: La(
        [
          [0, -3.9],
          [0.12, -3.8],
          [0.3, -3.45],
          [0.62, -3.3],
          [0.3, -3.1],
          [0.16, -2.7],
          [0.34, -2.45],
          [0.12, -2.2],
        ],
        16,
      ),
      c: '#ffe6b0',
    },
  ];
  for (const [r, y, m] of [
    [1.35, -3.05, 12],
    [0.8, -2.45, 8],
  ])
    for (let k = 0; k < m; k++) {
      const a = (k * TAU) / m,
        x = r * cos(a),
        z = r * sin(a);
      ch.push(
        { g: limb([0.15 * cos(a), y - 0.35, 0.15 * sin(a)], [x * 0.8, y - 0.3, z * 0.8], 0.025, 0.02), c: '#d9a441' },
        { g: C(0.1, 0.04, 0.1, 8), c: '#fff0cc', at: [x * 0.86, y - 0.16, z * 0.86] },
        { g: C(0.03, 0.03, 0.24, 6), c: '#fffaf0', at: [x * 0.86, y, z * 0.86] },
        { g: S(0.075, 8), c: '#ffffff', at: [x * 0.86, y + 0.18, z * 0.86], s: [1, 1.5, 1] },
        { g: S(0.05, 6), c: '#ffe9c0', at: [x * 0.7, y - 0.5, z * 0.7], s: [1, 2, 1] },
      );
    }
  g.add(
    many(
      join(ch),
      bendy(vc({ roughness: 0.2 }), {
        key: 'candle',
        glow: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.78,.48)*(diffuseColor.b>.9?3.:.75)*max(uLit,.2);',
      }),
      [0, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ p: [0, H, -8 - i * 8], s: 1.1 })),
      { cast: false },
    ),
  );
  // bronze urns on stands between the arches
  const ur = [];
  for (let i = 0; i <= n; i++) for (const s of [-1, 1]) ur.push({ p: [s * 7.75, 0, -1 - i * D + (i ? 0 : -0.8) - (i === n ? -0.8 : 0)] });
  g.add(
    many(
      join([
        { g: rb(0.7, 1, 0.7, 0.05), c: '#e9d9ba' },
        {
          g: La(
            [
              [0.12, 1],
              [0.2, 1.05],
              [0.1, 1.2],
              [0.3, 1.5],
              [0.26, 1.85],
              [0.16, 1.95],
              [0.24, 2.05],
            ],
            14,
          ),
          c: '#6d4a26',
        },
      ]),
      cr,
      ur,
    ),
  );
  // musicians on a carpet, listeners in rows, and the women of the family high up behind the screens
  lite(false);
  const M = (g.music = new T.Group()),
    mz = -5.4,
    car = new T.Mesh(
      join([
        { g: rb(6.4, 0.16, 4.2, 0.05), c: '#7e2a26' },
        { g: B(5.9, 0.02, 3.7), c: '#e0b25a', at: [0, 0.17, 0] },
        { g: B(5.6, 0.03, 3.4), c: '#8d302b', at: [0, 0.17, 0] },
      ]),
      bendy(vc()),
    );
  car.position.set(0, 0, mz);
  car.receiveShadow = true;
  M.add(car);
  const pl = fuse([
      ...fig('sit', '#efe3cc', [-1.7, 0.2, -0.4], -PI / 2),
      ...fig('sit', '#d98a1f', [0, 0.2, -0.8], -PI / 2),
      ...fig('sit', '#2f7a55', [1.7, 0.2, -0.4], -PI / 2),
      ...fig('sit', '#efe3cc', [0.2, 0.2, 0.9], -PI / 2),
      { g: C(0.17, 0.2, 0.3, 14), c: '#b98a50', at: [-1.95, 0.36, 0.18] },
      { g: C(0.15, 0.15, 0.02, 14), c: '#f6ecd8', at: [-1.95, 0.52, 0.18] },
      { g: C(0.13, 0.2, 0.32, 14), c: '#c9c2b6', at: [-1.5, 0.36, 0.22] },
      { g: C(0.13, 0.13, 0.02, 14), c: '#f6ecd8', at: [-1.5, 0.53, 0.22] },
      { g: S(0.24, 14), c: '#a8622c', at: [0.35, 0.42, -0.35] },
      { g: limb([0.35, 0.5, -0.35], [-0.75, 1.4, -0.55], 0.05, 0.04), c: '#7a4a2a' },
      { g: S(0.14, 10), c: '#a8622c', at: [-0.62, 1.26, -0.6] },
      { g: rb(0.62, 0.26, 0.34, 0.03), c: '#8a4a26', at: [1.7, 0.2, 0.15] },
      { g: B(0.6, 0.02, 0.16), c: '#fff6e6', at: [1.7, 0.47, 0.22] },
      { g: limb([0.2, 0.95, 1.15], [0.75, 0.98, 1.1], 0.022, 0.02), c: '#d9a441' },
    ]),
    pm2 = new T.Mesh(pl, bendy(vc()));
  pm2.position.set(0, 0, mz);
  pm2.castShadow = true;
  M.add(pm2);
  const au = [];
  for (const s of [-1, 1])
    for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) au.push({ p: [s * (4.7 + r * 1.2), 0, mz + 2.4 - k * 1.35 + r * 0.5], a: s > 0 ? PI : 0 });
  lite(true);
  M.add(people('sit', au, true));
  const wo = [];
  for (let i = 0; i < 5; i++)
    for (const s of [-1, 1])
      for (const u of [-2.1, -0.6, 1.2])
        wo.push({ p: [s * (W - 0.75), 6.55, -1 - (i + 0.5) * D + u + R() * 0.4], a: s > 0 ? PI + (R() - 0.5) * 0.5 : (R() - 0.5) * 0.5, s: 0.98 });
  for (const x of [-5.4, -3.6, -1.2, 0.8, 3.4, 5.6]) wo.push({ p: [x, 6.55, -1.75], a: PI / 2, s: 0.98 });
  g.add((g.women = people('sari', wo)));
  g.add(M);
  // the walkers, who never notice
  const wa = [
    [-0.9, 0],
    [0.8, 0.9],
    [-0.1, -2.2],
    [1.7, -3.4],
    [-1.8, -3.9],
  ].map(([x, z], i) => ({ x, z, p: [0, 0, 0], c: SILK[[0, 1, 3, 7, 4][i]] }));
  const w1 = people(
      'walk',
      wa.filter((_, i) => i % 2),
    ),
    w2 = people(
      'sari',
      wa.filter((_, i) => !(i % 2)),
    );
  g.add(w1, w2); // s: how far along the hall. r: how far the room has rolled. Whatever is lowest under them is what they stand on, so they step off the floor and onto the wall
  const HB = new T.Matrix4(),
    HR = new T.Matrix4(),
    HT = new T.Matrix4(),
    HY = new T.Matrix4().makeRotationY(PI / 2);
  g.go = (s, r = 0) => {
    const S = sin(r),
      K = cos(r);
    let a = 0,
      b = 0;
    wa.forEach((l, i) => {
      const x = mix(l.x, l.x * 0.8 - 2.3, S),
        fy = K > 1e-3 ? (-(x + 5.5 * S) * S) / K - 5.5 * K : -99,
        wy = S > 1e-3 ? -W * S + ((x - W * K) * K) / S : -99,
        y = 5.5 + max(fy, wy) + 0.03 * abs(sin(s * 9 + i));
      HB.makeTranslation(0, 5.5, 0)
        .multiply(HR.makeRotationZ(r))
        .multiply(HT.makeTranslation(x, y - 5.5, l.z - s))
        .multiply(HY);
      const q = i % 2 ? w1 : w2,
        j = i % 2 ? a++ : b++;
      for (const m of q.children) {
        m.setMatrixAt(j, HB);
        m.instanceMatrix.needsUpdate = true;
      }
    });
  };
  g.walkers = (x) => {
    w1.visible = w2.visible = x;
  };
  bent(g);
  return g;
}
