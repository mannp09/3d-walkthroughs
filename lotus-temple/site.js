// Everything around the flower: sky, lawns, the terrace, nine pools, the air moving through, paths, gardens, trees, a train and the people.
import {
  T,
  sin,
  cos,
  PI,
  TAU,
  D,
  min,
  max,
  abs,
  hypot,
  atan2,
  cl,
  mix,
  ease,
  out,
  pop,
  rng,
  paint,
  prism,
  join,
  vc,
  B,
  C,
  S,
  many,
  forest,
  GREENS,
  floor,
} from './kit.js';
import { clip, U, line } from './petals.js';
import { folk, CLOTH, FRONT } from './hall.js';
export const GATE = (FRONT + 180) % 360;
const pol = (r, a) => [r * cos(a * D), r * sin(a * D)],
  V2 = (p) => new T.Vector2(p[0], -p[1]);
const flat = (pts, y, mat, holes = []) => {
  const s = new T.Shape(pts.map(V2));
  holes.forEach((h) => s.holes.push(new T.Path(h.map(V2))));
  const g = new T.ShapeGeometry(s, 1);
  g.rotateX(-PI / 2);
  const m = new T.Mesh(g, mat);
  m.position.y = y;
  m.receiveShadow = true;
  return m;
};
const ribbon = (pts, w, y, mat, close) => {
  const p = [],
    ix = [],
    n = pts.length;
  pts.forEach((a, i) => {
    const b = pts[close ? (i + 1) % n : min(n - 1, i + 1)],
      z = pts[close ? (i + n - 1) % n : max(0, i - 1)],
      d1 = [a[0] - z[0], a[1] - z[1]],
      d2 = [b[0] - a[0], b[1] - a[1]],
      l1 = hypot(...d1) || 1,
      l2 = hypot(...d2) || 1,
      dx = d1[0] / l1 + d2[0] / l2,
      dz = d1[1] / l1 + d2[1] / l2,
      l = hypot(dx, dz) || 1,
      nx = -dz / l,
      nz = dx / l,
      k = 1 / max(0.5, abs((nx * -d2[1]) / l2 + (nz * d2[0]) / l2) || 1),
      h = (w / 2) * k;
    p.push(a[0] + nx * h, y, a[1] + nz * h, a[0] - nx * h, y, a[1] - nz * h);
  });
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const k = i * 2,
      q = ((i + 1) % n) * 2;
    ix.push(k, q, k + 1, k + 1, q, q + 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  const m = new T.Mesh(g, mat);
  m.receiveShadow = true;
  m.n = ix.length;
  return m;
};
const wall = (pts, y0, y1, mat) => {
  const p = [],
    ix = [];
  pts.forEach((a, i) => {
    p.push(a[0], y0, a[1], a[0], y1, a[1]);
    if (i < pts.length - 1) {
      const k = i * 2;
      ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  const m = new T.Mesh(g, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
};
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
  s.layers.enable(1);
  return s;
};
// pools sit under the outer petals, walkways under the doors
const POOL = (k, g = 0) => {
  const a = k * 40,
    o = [],
    c = pol(53.5, a),
    r = 14.2 - g;
  for (let i = 0; i <= 28; i++) {
    const b = a + 90 + (i / 28) * 180;
    o.push([c[0] + r * cos(b * D), c[1] + r * sin(b * D)]);
  }
  const e = [
    [60.5, -13.8],
    [66.5, -9],
    [69.4, 0],
    [66.5, 9],
    [60.5, 13.8],
  ].map(([q, w]) => pol(q - g, a + w * (1 - g * 0.012)));
  return [...o, ...e];
};
export function site(low) {
  const g = new T.Group(),
    R = rng(31),
    anim = [],
    P = (c, o) => paint(c, o);
  const grass = P('#8fb35c', { roughness: 1 }),
    stoneR = new T.MeshStandardMaterial({ color: '#c9745a', roughness: 0.85, clippingPlanes: clip });
  stoneR.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 wp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader =
      'varying vec3 wp;float hq(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\nvec2 q=wp.xz/1.4;vec2 f=abs(fract(q)-.5);float w=max(fwidth(q.x),fwidth(q.y));float l=smoothstep(.5-.03-w,.5,max(f.x,f.y))*(1.-smoothstep(.2,.8,w));diffuseColor.rgb*=.9+.2*mix(hq(floor(q)),.5,smoothstep(.3,1.2,w));diffuseColor.rgb*=1.-.35*l;',
      );
  };
  const ring = (r, n = 96) => Array.from({ length: n }, (_, i) => pol(r, (i / n) * 360));
  // the lawn shades from a bright garden to dry country at the edge
  const lm = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1 });
  lm.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 wp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;');
    s.uniforms.gd = GD;
    s.fragmentShader =
      'varying vec3 wp;uniform float gd;float hq(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float nq(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hq(i),hq(i+vec2(1,0)),f.x),mix(hq(i+vec2(0,1)),hq(i+vec2(1,1)),f.x),f.y);}\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\nfloat r=length(wp.xz),n1=nq(wp.xz*.03)*.6+nq(wp.xz*.13)*.4;vec3 dry=mix(vec3(.60,.60,.38),vec3(.52,.58,.33),n1),gr=mix(vec3(.30,.47,.17),vec3(.40,.57,.22),n1);float sw=.5+.5*sin((wp.x*.94+wp.z*.34)*.72);gr*=1.+.05*sw;float k=1.-smoothstep(gd-12.,gd+6.,r+n1*14.);diffuseColor.rgb=mix(dry,gr,k)*(.94+.10*nq(wp.xz*1.7));',
      );
  };
  const GD = { value: 0 };
  g.add(flat(ring(3600, 64), -1.2, lm, [ring(69, 96)]));
  const patch = flat(ring(69.2, 96), -1.2, lm);
  g.add(patch);
  // the terrace: a round plate first, then one with nine pools cut out of it
  const slab = prism(ring(38, 108), -1.3, -0.02, {
    wall: new T.MeshStandardMaterial({ color: '#e9ddc9', roughness: 0.8, clippingPlanes: clip }),
    top: new T.MeshStandardMaterial({ color: '#c9745a', roughness: 0.85, clippingPlanes: clip }),
    under: true,
  });
  g.add(slab);
  const edge = [];
  for (let k = 0; k < 9; k++) {
    edge.push(pol(75.5, k * 40 - 20 + 3), pol(72.5, k * 40), pol(75.5, k * 40 + 20 - 3));
  }
  const PO = Array.from({ length: 9 }, (_, k) => POOL(k)),
    plate = flat(edge, 0, stoneR, PO),
    pw = wall([...edge, edge[0]], -1.4, 0, P('#e9ddc9', { side: T.DoubleSide, clippingPlanes: clip }));
  const TE = new T.Group();
  TE.add(plate, pw);
  const lip = P('#f1ebdf', { side: T.DoubleSide, roughness: 0.6, clippingPlanes: clip }),
    dark = P('#4a3d36', { side: T.DoubleSide, roughness: 1, clippingPlanes: clip }),
    PW = new T.Group();
  PO.forEach((Q, k) => {
    const q = [...Q, Q[0]],
      inner = Q.slice(0, 29);
    PW.add(
      wall(inner, -0.95, 0.62, lip),
      ribbon(inner, 0.5, 0.62, lip),
      wall(inner, -5.4, -2.0, lip),
      wall(Q.slice(28).concat([Q[0]]), -5.4, 0.02, lip),
      flat(Q, -5.2, P('#6fb0bd', { roughness: 0.9, clippingPlanes: clip })),
    );
    const back = inner.map((p) => {
      const c = pol(53.5, k * 40),
        dx = p[0] - c[0],
        dz = p[1] - c[1],
        l = hypot(dx, dz);
      return [p[0] + (dx / l) * 2.4, p[1] + (dz / l) * 2.4];
    });
    PW.add(wall(back, -2.6, -0.4, dark));
  });
  TE.add(PW);
  g.add(TE);
  // the rooms below, only seen when the building is cut open
  const cm = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.9, clippingPlanes: clip, side: T.DoubleSide, ...o }),
    BS = new T.Group();
  BS.add(flat(ring(38, 90), -5.6, cm('#d8cbb6')));
  for (let k = 0; k < 9; k++) {
    const p = [];
    for (let i = 0; i <= 12; i++) p.push(pol(38, k * 40 + 20 - 7.5 + (i / 12) * 15));
    BS.add(wall(p, -5.6, -1.3, cm('#cbbda6')));
    for (const r of [16.8, 28]) {
      const m = new T.Mesh(new T.CylinderGeometry(0.7, 0.7, 4.3, 14), cm('#e6dac6'));
      const c = pol(r, k * 40);
      m.position.set(c[0], -3.45, c[1]);
      BS.add(m);
    }
  }
  // the ground beside the pools, cut clean
  {
    const em = new T.MeshStandardMaterial({ color: '#a8714f', roughness: 1, side: T.DoubleSide }),
      wt = new T.MeshBasicMaterial({ color: '#58b9d6', side: T.DoubleSide }),
      Q = (r0, r1, y0, y1, m, z = 0) => {
        for (const s of [1, -1]) {
          const c = pol(1, GATE + 90 * s),
            p = [
              [r0, y0],
              [r1, y0],
              [r1, y1],
              [r0, y1],
            ].flatMap(([r, y]) => [c[0] * r + cos(GATE * D) * z, y, c[1] * r + sin(GATE * D) * z]),
            G = new T.BufferGeometry();
          G.setAttribute('position', new T.Float32BufferAttribute(p, 3));
          G.setIndex([0, 1, 2, 0, 2, 3]);
          G.computeVertexNormals();
          BS.add(new T.Mesh(G, m));
        }
      };
    Q(38, 41.9, -9, -3.7, em);
    Q(41.9, 66, -9, -5.4, em);
    Q(66, 76, -9, -0.03, em);
    Q(0, 38, -9, -5.6, em);
    Q(41.9, 66, -5.4, -2.1, wt, 0.02);
    Q(38, 41.9, -1.1, -0.03, em);
  }
  const pit = flat(ring(69.4, 96), -9.02, new T.MeshStandardMaterial({ color: '#c79a72', roughness: 1 }));
  pit.receiveShadow = false;
  {
    const q = ring(69.4, 96),
      pwl = wall([...q, q[0]], -9.02, -1.18, new T.MeshStandardMaterial({ color: '#b07f58', roughness: 1, side: T.DoubleSide }));
    pwl.castShadow = false;
    BS.add(pit, pwl);
  }
  g.add(BS);
  // water that mirrors the flower
  const W = { t: { value: 0 }, mir: { value: null }, mm: { value: new T.Matrix4() }, on: { value: 0 }, dusk: U.dusk },
    wm = new T.MeshStandardMaterial({ color: '#2f8fa3', roughness: 0.08, metalness: 0.1, clippingPlanes: clip });
  wm.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { t: W.t, mir: W.mir, mm: W.mm, mon: W.on, dusk: W.dusk });
    s.vertexShader =
      'varying vec3 wp;varying vec4 mq;uniform mat4 mm;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 W4=modelMatrix*vec4(position,1.);wp=W4.xyz;mq=mm*W4;');
    s.fragmentShader =
      'varying vec3 wp;varying vec4 mq;uniform float t,mon,dusk;uniform sampler2D mir;vec2 rip(vec2 q){return vec2(sin(q.x*2.1+t*1.3+sin(q.y*1.7))+.6*sin(q.x*5.+q.y*3.4-t*1.9),cos(q.y*2.5-t*1.1+sin(q.x*1.3))+.6*cos(q.y*5.6-q.x*2.7+t*1.6));}\n' +
      s.fragmentShader
        .replace(
          '#include <normal_fragment_maps>',
          'vec2 rp=rip(wp.xz*.9)*.018*(1.-smoothstep(60.,240.,length(wp-cameraPosition)));normal=normalize(normal+(viewMatrix*vec4(rp.x,0.,rp.y,0.)).xyz);',
        )
        .replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\nvec3 vd=normalize(cameraPosition-wp);float fr=mix(.30,.92,pow(1.-clamp(vd.y,0.,1.),2.2));vec2 mu=mq.xy/mq.w+rp*.55;vec3 rf=texture2D(mir,mu).rgb;diffuseColor.rgb*=mix(1.,.25,mon*fr)*mix(1.,.35,dusk);totalEmissiveRadiance+=rf*fr*mon;',
        );
  };
  const WA = PO.map((_, k) => {
    const m = flat(POOL(k, 0.02), -2.1, wm);
    m.castShadow = false;
    g.add(m);
    return m;
  });
  g.water = { W, WA, y: -2.1 };
  // the way the air moves: over the water, in below, up through the hall, out at the top. Drawn as moving dashes in the plane of the cut
  const am = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { t: { value: 0 }, a: { value: 0 }, b: { value: 0 }, o: { value: 0 } },
      vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 q;uniform float t,a,b,o;void main(){float s=q.x;float on=smoothstep(b,b-.03,s);float d=fract(s*13.-t*1.5);float bar=smoothstep(0.,.1,d)*(1.-smoothstep(.62,.72,d));float w=1.-smoothstep(.55,.95,abs(q.y-.5)*2.*(1.+.55*smoothstep(.0,.62,d)));vec3 c=mix(vec3(.16,.66,1.),vec3(1.,.55,.30),smoothstep(.42,.92,s));gl_FragColor=vec4(c,on*o*(.24+.76*bar)*w);}',
    }),
    AIR = [];
  const cut = GATE + 90;
  for (const s of [1, -1])
    for (const [k, off] of [
      [0, 0],
      [1, 1.6],
      [2, -1.6],
    ]) {
      const L = [
          [74, 1.9 + k * 1.5],
          [62, 1.2 + k * 0.7],
          [50, -0.4],
          [42.5, -1.5],
          [37, -2.7 - k * 0.3],
          [27, -3.4 - k * 0.3],
          [16 - k * 2.6, -3.0],
          [13 - k * 3.4, 0.8],
          [12.6 - k * 3.7, 9],
          [10 - k * 2.9, 17],
          [4.8 - k * 1.4, 24],
          [2.6 - k * 0.8, 31],
          [3.2 + k * 1.6, 41],
          [6 + k * 4, 49],
        ].map(([r, y]) => new T.Vector3(s * r, y, off)),
        c = new T.CatmullRomCurve3(L),
        n = 140,
        p = [],
        uv = [],
        ix = [];
      for (let i = 0; i <= n; i++) {
        const q = c.getPoint(i / n),
          tn = c.getTangent(i / n),
          nx = -tn.y,
          ny = tn.x,
          l = hypot(nx, ny) || 1,
          h = 0.62;
        for (const e of [-1, 1]) {
          p.push(q.x + (nx / l) * h * e, q.y + (ny / l) * h * e, q.z);
          uv.push(i / n, (e + 1) / 2);
        }
        if (i < n) {
          const j = i * 2;
          ix.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
        }
      }
      const G = new T.BufferGeometry();
      G.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      G.setIndex(ix);
      const m = new T.Mesh(G, am);
      m.renderOrder = 5;
      AIR.push(m);
    }
  const AG = new T.Group();
  AIR.forEach((m) => AG.add(m));
  AG.rotation.y = -cut * D;
  g.add(AG);
  // paths: a long walk to the gate, nine short ones out to a loop, and corners beyond
  const pv = P('#d98f73', { roughness: 0.95 }),
    pe = P('#efe4cf', { roughness: 0.95 }),
    PT = [],
    path = (pts, w, t0, d, close) => {
      const a = ribbon(pts, w + 1.4, -1.1, pe, close),
        b = ribbon(pts, w, -1.06, pv, close);
      g.add(a, b);
      PT.push({ a, b, t0, d });
    };
  const seg = (a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => [mix(a[0], b[0], i / n), mix(a[1], b[1], i / n)]);
  path(seg(pol(73, GATE), pol(430, GATE), 60), 13, 53.0, 2.6);
  for (let k = 0; k < 9; k++) {
    const a = k * 40 + 20;
    if (abs(((((a - GATE) % 360) + 540) % 360) - 180) > 170) continue;
    if (k * 40 + 20 === GATE) continue;
    path(seg(pol(74, a), pol(112, a)), 5, 53.0 + k * 0.05, 1);
  }
  const loop = [];
  for (let k = 0; k < 9; k++) {
    const A = pol(112, k * 40 + 20),
      Bq = pol(126, k * 40 + 40),
      Cq = pol(112, k * 40 + 60);
    loop.push(...seg(A, Bq, 8).slice(0, -1), ...seg(Bq, Cq, 8).slice(0, -1));
  }
  path([...loop, loop[0]], 5, 53.8, 2.2);
  for (let k = 0; k < 9; k++) {
    const a = k * 40 + 40;
    path([...seg(pol(126, a), pol(182, a), 14)], 4.4, 54.6 + k * 0.04, 1.3);
  }
  const lp2 = [];
  for (let k = 0; k < 9; k++) lp2.push(...seg(pol(182, k * 40 + 40), pol(182, k * 40 + 80), 18).slice(0, -1));
  path([...lp2, lp2[0]], 4.4, 55.2, 2);
  // hedges, round bushes and beds along the walk
  const ga = (r, s) => {
      const c = pol(r, GATE),
        n = pol(s, GATE + 90);
      return [c[0] + n[0], -1.2, c[1] + n[1]];
    },
    HB = [],
    HG = [],
    FL = [];
  for (let i = 0; i < 46; i++)
    for (const s of [-1, 1]) {
      const r = 88 + i * 7.2,
        t = 55.3 + i * 0.03;
      HB.push({ p: ga(r, s * 11.5), s: 1.5, c: GREENS[4], t });
      if (i % 2 === 0) HB.push({ p: ga(r + 3.6, s * 19), s: 2.1, c: GREENS[2], t: t + 0.1 });
    }
  for (let i = 0; i < 22; i++)
    for (const s of [-1, 1]) HG.push({ p: ga(92 + i * 15, s * 15.2).map((v, j) => (j === 1 ? -0.7 : v)), a: -GATE * D, s: 1, t: 55.4 + i * 0.05 });
  for (let i = 0; i < (low ? 260 : 620); i++) {
    const s = R() < 0.5 ? -1 : 1,
      r = 90 + R() * 330;
    FL.push({
      p: ga(r, s * (8.3 + R() * 1.9)),
      s: 0.32 + R() * 0.25,
      c: ['#e2574c', '#f2b632', '#f4efe6', '#d95f92'][floor(R() * 4)],
      t: 55.5 + ((r - 90) / 330) * 1.1,
    });
  }
  const bs = new T.IcosahedronGeometry(1, 2);
  bs.translate(0, 0.75, 0);
  const hb = many(bs, new T.MeshStandardMaterial({ roughness: 1 }), HB),
    hg = many(B(12, 1.1, 1.5), P('#55803a', { roughness: 1 }), HG),
    fw = many(bs, new T.MeshStandardMaterial({ roughness: 0.9 }), FL, { cast: false });
  g.add(hb, hg, fw);
  // trees: rows by the walk, groves in the garden, a dense belt, then the haze of the city
  const T1 = [],
    T2 = [],
    near = (x, z) => {
      const r = hypot(x, z),
        da = abs(((((atan2(z, x) / D - GATE) % 360) + 540) % 360) - 180) * D,
        off = r * sin(min(da, PI / 2));
      return da < PI / 2 && off < 26;
    };
  for (let i = 0; i < 34; i++) for (const s of [-1, 1]) T1.push({ p: ga(92 + i * 10, s * 27.5), s: 0.95 + R() * 0.3, t: 55.6 + i * 0.03 });
  for (let i = 0; i < (low ? 170 : 360); i++) {
    const a = R() * 360,
      r = 132 + R() * 70,
      [x, z] = pol(r, a);
    if (near(x, z) || abs((((a % 40) + 40) % 40) - 0) < 2 || abs(r - 182) < 5) continue;
    T1.push({ p: [x, -1.2, z], s: 0.8 + R() * 0.8, t: 55.7 + R() * 1.1 });
  }
  for (let i = 0; i < (low ? 1100 : 2600); i++) {
    const a = R() * 360,
      r = 236 + R() ** 1.6 * 760,
      [x, z] = pol(r, a);
    if (near(x, z) && r < 440) continue;
    T2.push({ p: [x, -1.3, z], s: 1.5 + R() * 1.7 });
  }
  const f1 = forest(T1),
    f2 = forest(T2, true);
  g.add(f1, f2);
  const BL = [];
  for (let i = 0; i < (low ? 420 : 900); i++) {
    const a = R() * 360,
      r = 980 + R() * 1500,
      [x, z] = pol(r, a),
      h = 10 + R() * R() * 52;
    BL.push({
      p: [x, h / 2 - 1, z],
      w: 22 + R() * 34,
      h,
      d: 20 + R() * 30,
      c: ['#d9cdb9', '#e4dbca', '#cfc0ab', '#d8d3c8', '#c9b8a4', '#dfe1df'][floor(R() * 6)],
    });
  }
  g.add(many(B(1, 1, 1), new T.MeshStandardMaterial({ roughness: 0.95 }), BL, { cast: false }));
  // the metro line runs past behind the trees
  const va = GATE + 128,
    vc0 = pol(520, va),
    dir = pol(1, va + 90),
    vp = (s) => [vc0[0] + dir[0] * s, vc0[1] + dir[1] * s],
    rail = ribbon(seg(vp(-1700), vp(1700), 4), 11, 13, P('#d9d3c6'));
  rail.castShadow = true;
  const pier = [];
  for (let i = -46; i <= 46; i++) {
    const p = vp(i * 34);
    pier.push({ p: [p[0], 5.5, p[1]] });
  }
  const tr = new T.Mesh(
    join(
      [0, 1, 2, 3, 4, 5].flatMap((i) => [
        { g: B(22, 3.8, 3.2), c: '#dfe3e6', at: [i * 23 - 57, 2.2, 0] },
        { g: B(20, 1.1, 3.26), c: '#26323d', at: [i * 23 - 57, 2.8, 0] },
        { g: B(22, 0.4, 3.28), c: '#7a3fa0', at: [i * 23 - 57, 1.2, 0] },
      ]),
    ),
    vc({ roughness: 0.4 }),
  );
  tr.rotation.y = -(va + 90) * D;
  g.add(rail, many(C(1.5, 1.8, 14, 10), P('#cfc8ba'), pier), tr);
  anim.push((t) => {
    const s = mix(-1300, 1300, ((t + 9) % 34) / 34),
      p = vp(s);
    tr.position.set(p[0], 13.2, p[1]);
  });
  // people: first a few at one door, then lines from every side, then a crowd on the long walk
  const N = low ? 190 : 380,
    PL = Array.from({ length: N }, (_, i) => {
      const main = i % 5 < 3 && i >= 40,
        k = i < 40 ? 4 + ((i % 3) - 1) : floor(R() * 9),
        a = main ? GATE : k * 40 + 20;
      return {
        p: [0, 0, 0],
        a: 0,
        s: 0.95 + R() * 0.16,
        c: CLOTH[floor(R() * 12)],
        an: a,
        r0: main ? 34 + R() * 250 : 32 + R() * 78,
        off: (R() - 0.5) * (main ? 9.5 : 4.4),
        v: (R() < 0.72 ? -1 : 1) * (1 + R() * 0.5),
        t: i < 40 ? 18.1 + R() * 1.4 : main ? 55.8 + R() * 2.2 : 42.6 + R() * 2,
        far: main ? 284 : 78,
        m: main,
      };
    });
  const pp = many(folk(false), vc({ roughness: 0.9 }), PL);
  g.add(pp);
  const O = new T.Object3D();
  anim.push((t) => {
    pp.visible = t > 18;
    if (!pp.visible) return;
    PL.forEach((q, i) => {
      const k = pop(q.t, t);
      const L = q.far;
      let r = ((((q.r0 - 30 + q.v * (t - 18) * 1.25) % L) + L) % L) + 30;
      const w = pol(1, q.an),
        n = pol(1, q.an + 90),
        x = w[0] * r + n[0] * q.off,
        z = w[1] * r + n[1] * q.off,
        ins = t > 28.3 && t < 41.1;
      O.position.set(x, r > 75 ? -1.05 : r > 74 ? -0.5 : 0.02, z);
      O.position.y += abs(sin(t * 5.2 * abs(q.v) + i)) * 0.05;
      O.rotation.set(0, -(q.an + (q.v < 0 ? 180 : 0)) * D, 0);
      const s = max(1e-4, q.s * k * (q.i ? 0 : 1) * (r < 33.5 ? cl((r - 30) / 3.5) : 1) * (t > 44.6 && t < 52.3 ? 0 : 1));
      O.scale.set(s, s, s);
      O.updateMatrix();
      pp.setMatrixAt(i, O.matrix);
    });
    pp.instanceMatrix.needsUpdate = true;
  });
  // birds
  const bd = (() => {
      const q = new T.BufferGeometry();
      q.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, -0.35, 0.25, 1.1, 0.35, 0.05, 0.15, 0, 0, 0, 0.35, 0.05, -0.15, -0.35, 0.25, -1.1], 3));
      q.computeVertexNormals();
      return q;
    })(),
    BD = many(
      bd,
      new T.MeshBasicMaterial({ color: '#2d3642', side: T.DoubleSide }),
      Array.from({ length: 22 }, () => ({ p: [0, 0, 0], s: 1.4 + R() * 0.7 })),
      { cast: false },
    ),
    BB = BD.L.map(() => [R() * 26, R() * 14, R() * 30, R() * 6]);
  g.add(BD);
  anim.push((t) => {
    BD.visible = t < 8 || t > 52;
    const e = t < 9 ? t * 9 - 60 : t < 29 ? (t - 20) * 10 - 70 : (t - 52) * 9 - 60;
    BB.forEach((b, i) => {
      O.position.set(b[0] * 2 + e, 58 + b[1] + sin(t + b[3]) * 1.5, -34 + b[2] * 1.4);
      O.rotation.set(sin(t * 9 + b[3]) * 0.5, 0, 0);
      O.scale.setScalar(BD.L[i].s * 1.3);
      O.updateMatrix();
      BD.setMatrixAt(i, O.matrix);
    });
    BD.instanceMatrix.needsUpdate = true;
  });
  g.set = (t) => {
    const sl = ease(15.0, 16.1, t),
      te = ease(41.0, 41.6, t),
      dg = ease(41.4, 42.0, t);
    slab.visible = sl > 0;
    slab.scale.set(max(0.01, sl), 1, max(0.01, sl));
    TE.visible = te > 0;
    const q = mix(0.5, 1, te);
    TE.scale.set(q, 1, q);
    plate.position.y = 0;
    PW.visible = dg > 0;
    PW.scale.set(1, max(0.01, dg), 1);
    patch.position.y = mix(-1.2, -6.2, dg);
    BS.visible = t > 44.4 && t < 52.6;
    patch.visible = !BS.visible;
    WA.forEach((m, k) => {
      const f = out(41.8 + k * 0.13, 42.6 + k * 0.13, t);
      m.visible = f > 0;
      m.position.y = mix(-5.1, -2.1, f);
    });
    W.t.value = t;
    GD.value = mix(0, 232, ease(54.9, 57.2, t));
    const o = ease(44.9, 45.6, t) * (1 - ease(52.1, 52.6, t));
    AG.visible = o > 0;
    am.uniforms.t.value = t;
    am.uniforms.o.value = o;
    am.uniforms.b.value = line([
      [45.2, 0.02],
      [46.3, 0.27],
      [47.8, 0.34],
      [49.0, 0.52],
      [50.4, 0.82],
      [51.3, 1.05],
    ])(t);
    PT.forEach((q) => {
      const k = ease(q.t0, q.t0 + q.d, t);
      for (const m of [q.a, q.b]) {
        m.visible = k > 0;
        m.geometry.setDrawRange(0, floor((k * m.n) / 6) * 6);
      }
    });
    for (const m of [hb, hg, fw, f1]) m.grow(t);
    anim.forEach((f) => f(t));
  };
  return g;
}
