// Shared helpers: easing, one facade material drawn in code, and the solid shapes everything is built from.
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
// glass, floors, frames and wood fins, in metres, sharp at any distance. aF: across, up, side length, kind
const head = 'attribute vec4 aF;varying vec4 vF;',
  GL = `varying vec4 vF;
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ln(float x,float p,float w){float f=fwidth(x)/p,d=abs(fract(x/p-.5)-.5),h=w/p*.5;return mix(clamp((h+f*.5-d)/max(f,1e-5),0.,1.),h*2.,smoothstep(.35,1.1,f));}`;
export const glass = (() => {
  const m = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3, metalness: 0.25, side: T.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = head + '\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=aF;');
    s.fragmentShader =
      GL +
      '\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
 float u=vF.x,v=vF.y,k=vF.w,ed=min(u,vF.z-u),fw=max(fwidth(u),fwidth(v));vec2 cell=vec2(floor(u/2.1),floor(v/4.2));float r=hh(cell+floor(k)*7.),r2=hh(cell*1.7+3.),far=smoothstep(.8,3.,fw);
 vec3 lo=vec3(.085,.165,.30),hi=vec3(.36,.52,.70),c=mix(lo,hi,mix(.18+.55*r*r,.36,far));c=mix(c,vec3(.56,.68,.80),smoothstep(46.,86.,v)*.42);float fl=ln(v,4.2,.34),mu=ln(u,2.1,.12);
 if(k<.5){c=mix(c,vec3(.05,.09,.16),mu*.75);c=mix(c,vec3(.62,.71,.80),fl*.55);float st=abs(u-vF.z*.54);c=mix(c,vec3(.60,.40,.22),(1.-smoothstep(1.1,1.1+fw,st))*(.72+.28*r));}
 else if(k<1.5){vec3 b=mix(vec3(.30,.40,.50),vec3(.47,.55,.62),mix(r,.5,far));float w=ln(u,3.2,1.05);c=mix(b,mix(vec3(.55,.40,.25),vec3(.72,.55,.36),mix(r2,.5,far)),w*step(.32,hh(vec2(floor(u/3.2+.5),floor(v/12.6))))*(1.-far)+w*far*.6);c=mix(c,vec3(.80,.84,.88),fl*.38);}
 else if(k<2.5){c=mix(c,vec3(.10,.15,.22),mu*.6);c=mix(c,vec3(.72,.78,.84),fl*.6);}
 else{vec3 g=mix(vec3(.20,.36,.52),vec3(.42,.60,.76),mix(r,.5,far));c=mix(g,vec3(.86,.89,.92),ln(u,2.1,.16));c=mix(c,vec3(.70,.52,.33),ln(u+1.05,6.3,.22));}
 c=mix(vec3(.93,.95,.97),c,smoothstep(.34,.34+fw,ed));diffuseColor.rgb=c;`,
      );
  };
  return m;
})();
// push a flat outline (list of [x,z]) up from y0 to y1. Group 0 is the wall in glass, group 1 the lid
export function prism(P, y0, y1, { kind = 3, wall = glass, top = paint('#f3efe4'), hole = null, under = false } = {}) {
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
export const person = (() => {
  const c = '#15181d';
  return join([
    { g: S(0.17, 10), c, at: [0, 1.68, 0] },
    { g: C(0.2, 0.25, 0.62, 8), c, at: [0, 1.2, 0], s: [1, 1, 0.62] },
    { g: C(0.055, 0.05, 0.62, 6), c, at: [-0.29, 1.16, 0], r: [0, 0, -0.12] },
    { g: C(0.055, 0.05, 0.62, 6), c, at: [0.29, 1.16, 0], r: [0, 0, 0.12] },
    { g: C(0.09, 0.07, 0.92, 7), c, at: [-0.11, 0.46, 0.1], r: [0.2, 0, 0] },
    { g: C(0.09, 0.07, 0.92, 7), c, at: [0.11, 0.46, -0.1], r: [-0.2, 0, 0] },
  ]);
})();
