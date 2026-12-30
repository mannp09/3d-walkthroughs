// The flower: 27 petals in three rings of nine. Each is one closed shell with a ridge down the middle, hinged at its foot so it can stand, lean and fall.
import { T, sin, cos, PI, D, min, max, abs, cl, mix, ease, out, pop } from './kit.js';
// a smooth line through a few points, never overshooting
export const line = (K) => {
  const n = K.length,
    x = K.map((k) => k[0]),
    v = K.map((k) => k[1]),
    m = v.map((_, i) => {
      if (!i) return (v[1] - v[0]) / (x[1] - x[0]);
      if (i === n - 1) return (v[i] - v[i - 1]) / (x[i] - x[i - 1]);
      const h0 = x[i] - x[i - 1],
        h1 = x[i + 1] - x[i],
        a = (v[i] - v[i - 1]) / h0,
        b = (v[i + 1] - v[i]) / h1;
      return a * b <= 0 ? 0 : (3 * (h0 + h1)) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b);
    });
  return (t) => {
    let i = 0;
    while (i < n - 2 && t > x[i + 1]) i++;
    const h = x[i + 1] - x[i],
      s = cl((t - x[i]) / h),
      s2 = s * s,
      s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * v[i] + (s3 - 2 * s2 + s) * h * m[i] + (3 * s2 - 2 * s3) * v[i + 1] + (s3 - s2) * h * m[i + 1];
  };
};
export const CUT = new T.Plane(new T.Vector3(1, 0, 0), 500),
  clip = [CUT];
export const U = { mar: { value: 0 }, lit: { value: 0 }, dusk: { value: 0 }, tm: { value: 0 }, sec: { value: 0 } };
// concrete first, then marble laid tile by tile. Where the building is cut open, the cut face shows as one flat colour
export const stone = (o = {}) => {
  const m = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.62, metalness: 0, side: T.DoubleSide, clippingPlanes: clip, ...o });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader =
      'attribute vec4 aG;varying vec4 vG;varying vec3 vP;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=aG;vP=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader =
      `varying vec4 vG;varying vec3 vP;uniform float mar,lit,dusk,sec;
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ln(float x,float w){float f=fwidth(x),d=abs(fract(x-.5)-.5);return mix(clamp((w+f*.5-d)/max(f,1e-5),0.,1.),w*2.,smoothstep(.3,.9,f));}
` +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
 vec2 g=vec2(vG.x/1.15,vG.y/1.05),ce=floor(g);float r=hh(ce+floor(vG.w*17.)),on=step(vG.z*.84+r*.16+.002,mar)*step(.5,vG.w);
 vec3 con=mix(vec3(.46,.435,.40),vec3(.52,.49,.45),hh(ce*vec2(.0,1.)+3.))*(1.-.05*ln(vG.y/1.05,.02));con*=.96+.08*hh(floor(vP.xz*.7)+floor(vP.y*.7));
 vec3 mb=mix(vec3(.93,.925,.905),vec3(.985,.982,.97),r)*(1.-.30*max(ln(g.x,.022),ln(g.y,.022)));
 float edge=smoothstep(.0,.05,mar-(vG.z*.84+r*.16));diffuseColor.rgb=mix(con,mix(vec3(1.05,1.02,.94),mb,edge),on);`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
 float an=fract(atan(vP.z,vP.x)/6.28318+.5),up=smoothstep(26.,0.,vP.y);float L=smoothstep(an-.12,an,lit*1.14);
 totalEmissiveRadiance+=diffuseColor.rgb*dusk*mix(vec3(.13,.15,.22),mix(vec3(.62,.58,.52),vec3(1.25,.98,.66),up)*(.42+.75*up),L);
 if(!gl_FrontFacing&&sec>.5){diffuseColor.rgb=vec3(.80,.36,.24);totalEmissiveRadiance=vec3(.16,.05,.03);}`,
        );
  };
  return m;
};
// one shell from a surface f(u,v) -> [radial, up, across]; the back is the same surface pushed in by th
function shell(f, nu, nv, th, h, { thin = () => 1, out = 1 } = {}) {
  const p = [],
    g = [],
    ix = [],
    P = (u, v) => new T.Vector3(...f(u, v)),
    e = 1e-3,
    N = (u, v) => {
      const u0 = cl(u, -0.998, 0.998),
        v0 = cl(v, 0.002, 0.996),
        a = P(u0 + e, v0).sub(P(u0 - e, v0)),
        b = P(u0, v0 + e).sub(P(u0, v0 - e));
      return a.cross(b).normalize();
    },
    W = 2 * nu + 1;
  // two columns at the ridge keep the crease sharp
  const us = [];
  for (let i = 0; i <= nu; i++) us.push(-1 + i / nu);
  for (let i = 0; i <= nu; i++) us.push(i / nu);
  const C = us.length;
  for (const s of [1, 0])
    for (let j = 0; j <= nv; j++) {
      const v = j / nv;
      let al = 0;
      for (let i = 0; i < C; i++) {
        const u = us[i],
          q = P(u, v),
          d = i <= nu ? -1e-3 : 1e-3,
          n = N(abs(u) < 1e-6 ? d * 2 : u, v);
        if (!s) q.addScaledVector(n, -th * thin(v));
        p.push(q.x, q.y, q.z);
        const m = P(0, v);
        g.push(Math.sign(u || d) * q.distanceTo(m), 0, q.y / h, s === out ? 1 : 0);
      }
    }
  // distance along the petal, for the tiles
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < C; i++) {
      let a = 0;
      for (let j = 0; j <= nv; j++) {
        const o = (k * (nv + 1) + j) * C + i;
        if (j) {
          const q = o - C;
          a += Math.hypot(p[o * 3] - p[q * 3], p[o * 3 + 1] - p[q * 3 + 1], p[o * 3 + 2] - p[q * 3 + 2]);
        }
        g[o * 4 + 1] = a;
      }
    }
  const id = (k, j, i) => (k * (nv + 1) + j) * C + i;
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < C - 1; i++) {
      if (i === nu) continue;
      const a = id(0, j, i),
        b = id(0, j, i + 1),
        c = id(0, j + 1, i),
        d = id(0, j + 1, i + 1);
      ix.push(a, b, c, b, d, c);
      const A = id(1, j, i),
        B = id(1, j, i + 1),
        E = id(1, j + 1, i),
        F = id(1, j + 1, i + 1);
      ix.push(A, E, B, B, E, F);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  geo.setIndex(ix);
  geo.computeVertexNormals();
  const n = [...geo.attributes.normal.array];
  // the rim, with its own flat normals
  const rim = (A, B) => {
    for (let k = 0; k < A.length - 1; k++) {
      const q = [A[k], A[k + 1], B[k], B[k + 1]].map((o) => new T.Vector3(p[o * 3], p[o * 3 + 1], p[o * 3 + 2])),
        nn = q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0]));
      if (nn.lengthSq() < 1e-9) nn.set(0, 1, 0);
      nn.normalize();
      const o = p.length / 3;
      q.forEach((z, m) => {
        p.push(z.x, z.y, z.z);
        n.push(nn.x, nn.y, nn.z);
        const src = [A[k], A[k + 1], B[k], B[k + 1]][m];
        g.push(0, g[src * 4 + 1], g[src * 4 + 2], 1);
      });
      ix.push(o, o + 2, o + 1, o + 1, o + 2, o + 3);
    }
  };
  const col = (k, i) => Array.from({ length: nv + 1 }, (_, j) => id(k, j, i)),
    row = (k, j) => Array.from({ length: C }, (_, i) => id(k, j, i));
  rim(col(0, C - 1), col(1, C - 1));
  rim(col(1, 0), col(0, 0));
  rim(row(0, 0).reverse(), row(1, 0).reverse());
  rim(row(0, nv), row(1, nv));
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  G.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  G.setAttribute('aG', new T.Float32BufferAttribute(g, 4));
  G.setIndex(ix);
  G.computeBoundingSphere();
  return G;
}
// the spine as [radius from the middle, height], and half the width at each height
const leaf = (R, W, H, R0, th, bow) => {
  const r = line(R),
    w = line(W);
  return shell(
    (u, v) => {
      const y = H * v,
        a = abs(u),
        k = w(y);
      return [r(y) - R0 - bow * k * (0.42 * a + 0.58 * a * a), y, u * k];
    },
    9,
    46,
    th,
    H,
    { thin: (v) => 1 - 0.72 * v, out: 0 },
  );
};
export const INNER = { R0: 17.6, H: 34.3 },
  OUTER = { R0: 27.4, H: 22.6 },
  DOOR = { R0: 28, H: 7.9 };
const GI = leaf(
  [
    [0, 17.6],
    [4, 18.9],
    [9, 19.1],
    [15, 17.4],
    [21, 14.4],
    [26, 10.8],
    [30.5, 6.6],
    [34.3, 1.9],
  ],
  [
    [0, 1.9],
    [3, 4.6],
    [8, 6.55],
    [13, 6.35],
    [19, 5.05],
    [25, 3.25],
    [30, 1.65],
    [33, 0.62],
    [34.3, 0.02],
  ],
  34.3,
  17.6,
  0.55,
  0.34,
);
const GO = leaf(
  [
    [0, 27.4],
    [3, 29.2],
    [7, 29.6],
    [11, 28.2],
    [15, 25.6],
    [19, 21.6],
    [22.6, 16.6],
  ],
  [
    [0, 2.9],
    [2.5, 7.2],
    [5.8, 9.55],
    [9.5, 8.75],
    [13, 6.75],
    [17, 4.0],
    [20.5, 1.6],
    [22.6, 0.02],
  ],
  22.6,
  27.4,
  0.5,
  0.42,
);
// the last nine open out: an arch that starts between two outer petals and flares to a point
const GD = (() => {
  const f = (u, v) => {
    const a = abs(u),
      h = mix(5.6, 7.9, v ** 1.4) * (1 - a ** 1.55),
      r = mix(-1.6, 9.4 * (1 - a) ** 0.86, v),
      R = 28 + r;
    const an = u * 15.6 * D;
    return [R * cos(an) - 28, max(0, h), R * sin(an)];
  };
  return shell(f, 12, 16, 0.4, 7.9);
})();
export function flower() {
  const g = new T.Group(),
    M = stone(),
    mk = (G, a, o) => {
      const h = new T.Group(),
        m = new T.Mesh(G, M);
      h.rotation.y = -a * D;
      m.position.x = o.R0;
      m.castShadow = m.receiveShadow = true;
      m.layers.enable(1);
      h.add(m);
      g.add(h);
      return m;
    };
  const I = [],
    O = [],
    E = [];
  for (let k = 0; k < 9; k++) {
    I.push(mk(GI, k * 40, INNER));
    O.push(mk(GO, k * 40, OUTER));
    E.push(mk(GD, k * 40 + 20, DOOR));
  }
  // lean: degrees outward from where the petal finally sits. up: 0 hidden to 1 full size
  const pose = (m, lean, up, y = 0) => {
    m.visible = up > 0.003;
    m.rotation.z = -lean * D;
    const s = max(0.003, up);
    m.scale.set(s, s, s);
    m.position.y = y;
  };
  g.set = (t) => {
    const open = 24 * ease(20.9, 22.3, t) * (1 - ease(22.9, 24.1, t));
    // the first petal: lies flat, stands on its point, leans, falls, gets back up
    const stand = 27,
      flat = 97;
    let l0;
    if (t < 1.15) l0 = flat;
    else if (t < 2.75) l0 = mix(flat, stand, ease(1.15, 2.35, t)) + 2.2 * sin((t - 2.3) * 9) * Math.exp(-(t - 2.3) * 4) * (t > 2.3);
    else if (t < 3.35) l0 = mix(stand, -6, ease(2.75, 3.4, t));
    else if (t < 4.62) {
      const x = cl((t - 3.35) / 0.72);
      l0 = mix(-6, -68, x ** 2.5) + (x >= 1 ? 5 * abs(sin((t - 4.07) * 10)) * Math.exp(-(t - 4.07) * 7) : 0);
    } else l0 = mix(-68, 30, ease(4.62, 5.7, t));
    const inn = ease(6.55, 9.2, t);
    if (t > 5.7) l0 = mix(30, 0, inn);
    I.forEach((m, k) => {
      if (!k) pose(m, l0 + open, 1);
      else pose(m, mix(30, 0, ease(6.55 + k * 0.05, 9.0 + k * 0.05, t)) + open, out(4.75 + k * 0.15, 5.75 + k * 0.15, t));
    });
    O.forEach((m, k) => pose(m, mix(38, 0, ease(12.15 + k * 0.05, 13.75 + k * 0.05, t)) + open * 1.7, out(9.95 + k * 0.15, 11.1 + k * 0.15, t)));
    // the canopies come up folded against the flower, then flip outward
    E.forEach((m, k) => {
      const f = ease(16.15 + k * 0.06, 17.5 + k * 0.06, t);
      pose(m, mix(-74, 0, f) - 3 * sin(PI * cl((t - 17.4 - k * 0.06) / 0.5)), out(15.2 + k * 0.07, 16.1 + k * 0.07, t));
      m.position.x = DOOR.R0 + 13 * (1 - ease(16.3 + k * 0.06, 17.5 + k * 0.06, t));
    });
    U.mar.value = ease(23.7, 28.0, t) * 1.02;
    U.tm.value = t;
  };
  g.I = I;
  g.O = O;
  g.E = E;
  g.M = M;
  return g;
}
