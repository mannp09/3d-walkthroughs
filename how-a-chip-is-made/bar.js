// The bar: the furnace where one crystal is pulled out of melted silicon (in tenths of a metre), then the wire saw that cuts it, and the wafer that floats out (in centimetres).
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
  floor,
  cl,
  mix,
  ease,
  out,
  pop,
  rng,
  join,
  rb,
  vc,
  B,
  C,
  S as Ball,
  limb,
  folk,
  many,
} from '../shared/kit.js';
import { noisy, metal, matte, glow, NO, boxes, bevel, flare, beamMat, mat4, waferMat, waferGeo, RW, limbs } from './look.js';
import { w, ws, we } from '../shared/player.js';
const V3 = T.Vector3;
// a person in a white clean suit: hood, goggles, mask, gloves. One soft skin around a few sticks, so the cloth reads as cloth
const PS = {
    stand: {
      l: [
        [0.02, 0.03],
        [-0.02, -0.03],
      ],
      a: [
        [0.03, 1.12, 0.29, 0.12, 0.9, 0.27],
        [0, 1.12, -0.29, 0.08, 0.9, -0.28],
      ],
    },
    walk: {
      l: [
        [0.12, 0.3],
        [0.06, -0.3],
      ],
      a: [
        [-0.14, 1.13, 0.28, -0.08, 0.9, 0.29],
        [0.1, 1.12, -0.28, 0.26, 0.95, -0.25],
      ],
    },
    reach: {
      l: [
        [0.05, 0.08],
        [-0.03, -0.04],
      ],
      a: [
        [0.18, 1.18, 0.26, 0.46, 1.2, 0.17],
        [0.16, 1.14, -0.27, 0.42, 1.12, -0.14],
      ],
    },
  },
  PC = {};
// the suit's cloth: white whatever the lamps do, with a warm rim only on the side that faces the melt; seams, a zip, a hood hem and blue boots are drawn on
export function suitMat(c = '#f4f7fb', seams = 1, r = 0.72) {
  const U = { uMelt: { value: new V3(0, 2, 0) }, uK: { value: 0 }, uS: { value: seams } },
    m = matte(c, r, {}, [7, 7, 7, 0.05]),
    o = m.onBeforeCompile;
  m.U = U;
  m.onBeforeCompile = (s) => {
    o(s);
    Object.assign(s.uniforms, U);
    s.vertexShader =
      'varying vec3 vB,vWs;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=position;vWs=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader =
      'varying vec3 vB,vWs;uniform vec3 uMelt;uniform float uK,uS;float ln(float d,float r){float w=fwidth(d);return 1.-smoothstep(r,r+w+.002,abs(d));}\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
 if(uS>.5){float a=atan(vB.z,vB.x),bd=step(abs(vB.z),.23),q=max(ln(vB.z,.004)*step(0.,vB.x)*step(.98,vB.y)*step(vB.y,1.47),ln(vB.y-1.47-.025*cos(a*2.),.007));q=max(q,bd*max(ln(vB.y-.985,.010),ln(vB.y-1.31,.004)*step(abs(vB.z),.18)));q=max(q,max(ln(vB.y-.54,.004),ln(vB.y-.235,.012)));q=max(q,ln(vB.x-.0,.003)*step(vB.y,.95)*step(.25,vB.y));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.17,.36),1.-smoothstep(.222,.226,vB.y));diffuseColor.rgb*=1.-.55*q;}`,
        )
        .replace(
          '#include <opaque_fragment>',
          `{vec3 K=vec3(.25,.55,.2),dc=diffuseColor.rgb;float Y=dot(outgoingLight,K)/max(dot(dc,K),.02);vec3 wl=normalize(uMelt-vWs),nw=inverseTransformDirection(normal,viewMatrix);float fr=1.-abs(dot(normal,normalize(vViewPosition))),fa=dot(nw,wl);
 vec3 cl_=dc*vec3(.93,.98,1.05)*(.15+.15*(nw.y+1.)+.60*min(Y,1.1))*(.80+.36*n3(vB*vec3(11.,19.,11.)))+vec3(1.,.40,.10)*smoothstep(.05,.8,fa)*smoothstep(.35,.95,fr)*.95;outgoingLight=mix(outgoingLight,cl_,uK);}
 #include <opaque_fragment>`,
        );
  };
  m.customProgramCacheKey = () => 'suit';
  return m;
}
// a small heat gun: it reads how hot the melt is from a safe step away
const heatGun = () =>
  join([
    { g: rb(0.05, 0.15, 0.045, 0.02, 0.01), c: '#20262e', at: [0.545, 1.09, 0.15], r: [0, 0, -0.2] },
    { g: rb(0.27, 0.085, 0.075, 0.03, 0.015), c: '#ffc02e', at: [0.6, 1.225, 0.15] },
    { g: C(0.036, 0.042, 0.07, 20), c: '#20262e', at: [0.76, 1.268, 0.15], r: [0, 0, PI / 2] },
    { g: rb(0.012, 0.07, 0.07, 0.02, 0.004), c: '#20262e', at: [0.462, 1.232, 0.15] },
  ]);
function body(k, sh) {
  const key = k + (sh ? 1 : 0);
  if (PC[key]) return PC[key];
  const o = PS[k],
    L = [
      [
        [0, 0.96, 0, 0.165],
        [0.01, 1.2, 0, 0.175],
        [-0.01, 1.4, 0, 0.15],
      ],
      [
        [-0.01, 1.4, -0.17, 0.085],
        [-0.01, 1.4, 0.17, 0.085],
      ],
      [
        [0, 1.42, 0, 0.1],
        [0.01, 1.6, 0, 0.115],
      ],
      [
        [0.0, 1.66, 0, 0.138],
        [0.015, 1.715, 0, 0.14],
      ],
    ],
    G = [];
  o.l.forEach(([kx, fx], i) => {
    const z = i ? 0.095 : -0.095;
    L.push(
      [
        [0, 0.94, z, 0.115],
        [kx, 0.52, z * 1.05, 0.092],
        [fx, 0.12, z * 1.05, 0.078],
      ],
      [
        [fx - 0.05, 0.065, z * 1.05, 0.062],
        [fx + 0.13, 0.05, z * 1.1, 0.052],
      ],
    );
  });
  o.a.forEach(([ex, ey, ez, hx, hy, hz]) => {
    const s = Math.sign(ez);
    L.push([
      [-0.01, 1.38, s * 0.19, 0.082],
      [ex, ey, ez, 0.07],
      [mix(ex, hx, 0.86), mix(ey, hy, 0.86), mix(ez, hz, 0.86), 0.056],
    ]);
    G.push([
      [mix(ex, hx, 0.86), mix(ey, hy, 0.86), mix(ez, hz, 0.86), 0.047],
      [hx, hy, hz, 0.043],
      [hx + 0.07, hy - 0.02, hz - s * 0.01, 0.03],
    ]);
  });
  return (PC[key] = {
    suit: limbs(L, { k: 0.075, h: 0.036, pad: 0.12 }),
    glove: limbs(G, { k: 0.03, h: 0.026, pad: 0.1 }),
    face: sh
      ? join([
          { g: Ball(0.12, 16), c: '#c08f6e', at: [0.04, 1.7, 0], s: [1, 0.8, 0.95] },
          { g: new T.SphereGeometry(0.176, 32, 16, PI - 1.12, 2.24, 0.98, 1.28), c: '#1d4468', at: [0.012, 1.69, 0] },
          { g: new T.TorusGeometry(0.15, 0.013, 8, 40), r: [0, PI / 2, 0], s: [0.9, 1.02, 1], c: '#3f7fb5', at: [0.095, 1.685, 0] },
        ])
      : join([
          { g: Ball(0.118, 16), c: '#c08f6e', at: [0.046, 1.705, 0], s: [1, 0.72, 0.95] },
          { g: rb(0.075, 0.075, 0.225, 0.03, 0.02), at: [0.128, 1.675, 0], c: '#1d2733' },
          { g: Ball(0.09, 14), c: '#dbe6ee', at: [0.085, 1.625, 0], s: [0.95, 0.62, 1.05] },
        ]),
  });
}
export function suits(pose, L, { shield = false, melt = 0 } = {}) {
  const b = body(pose, shield),
    g = new T.Group(),
    sm = suitMat(),
    gm = suitMat(shield ? '#2f7dbd' : '#7fb4dc', 0, 0.5);
  sm.U.uK.value = gm.U.uK.value = melt;
  const list = L.map((l) => ({ ...l, h: l.h || 1, c: null })),
    M = [many(b.suit, sm, list), many(b.glove, gm, list), many(b.face, vc({ roughness: 0.22 }), list)];
  g.add(...M);
  g.L = list;
  g.M = M;
  g.move = () =>
    M.forEach((m) => {
      list.forEach((_, i) => m.put(i));
      m.instanceMatrix.needsUpdate = true;
    });
  return g;
}
const lathe = (P, n = 64, a = 0, b = TAU) =>
  new T.LatheGeometry(
    P.map((p) => new T.Vector2(...p)),
    n,
    a,
    b,
  );
export function furnace(low) {
  const g = new T.Group(),
    R = rng(31),
    t0 = w(1, 'dip'),
    tp = w(1, 'pull'),
    te = w(1, 'bar') + 0.35;
  // floor and the dark hall behind, with other furnaces glowing in their windows
  const fl = new T.Mesh(new T.PlaneGeometry(400, 400), matte('#3c434e', 0.32, { metalness: 0.25 }, [0.35, 0.35, 0.35, 0.16]));
  fl.rotation.x = -PI / 2;
  fl.position.y = -10;
  fl.receiveShadow = true;
  g.add(fl);
  // the vessel, with its near side cut away so we can look in. Steel outside, dark felt inside, bright cut edges
  const op = 2.35,
    A0 = op / 2,
    A1 = TAU - op,
    cut = [],
    V = (P, m) => {
      const q = new T.Mesh(lathe(P, 72, A0, A1), m);
      q.castShadow = q.receiveShadow = true;
      g.add(q);
      return q;
    },
    steel = metal('#a2aab4', 0.34, { side: T.DoubleSide }, [0.5, 3, 0.5, 0.12]),
    felt = matte('#3a3330', 0.95, { side: T.DoubleSide }, [2, 2, 2, 0.3]);
  V(
    [
      [7.4, -6.6],
      [7.4, 5.6],
      [7.25, 6.2],
      [4.6, 8.6],
      [3.4, 9.2],
      [3.3, 9.6],
      [3.3, 31],
    ],
    steel,
  );
  V(
    [
      [0, -6.4],
      [6.5, -6.4],
      [6.5, 5.2],
      [4.2, 7.4],
      [2.9, 8.4],
      [2.9, 31],
    ],
    felt,
  );
  for (const [r, y, h] of [
    [7.9, -6.8, 0.5],
    [7.9, 5.4, 0.55],
    [3.9, 9.3, 0.6],
    [3.9, 19, 0.6],
    [3.9, 30.4, 0.7],
  ])
    V(
      [
        [r - 1, y],
        [r, y],
        [r, y + h],
        [r - 1, y + h],
        [r - 1, y],
      ],
      metal('#c2c8d0', 0.28, { side: T.DoubleSide }),
    );
  // the cut faces
  {
    const rim = (P) => {
      const s = new T.Shape(P.map((p) => new T.Vector2(...p)));
      for (const a of [A0, A0 + A1]) {
        const m = new T.Mesh(new T.ShapeGeometry(s), matte('#8a7f74', 0.5, { side: T.DoubleSide }, [1, 1, 1, 0.08]));
        m.rotation.y = a - PI / 2;
        g.add(m);
      }
    };
    rim([
      [6.5, -6.6],
      [7.4, -6.6],
      [7.4, 5.6],
      [7.25, 6.2],
      [4.6, 8.6],
      [3.4, 9.2],
      [3.3, 9.6],
      [3.3, 31],
      [2.9, 31],
      [2.9, 8.4],
      [4.2, 7.4],
      [6.5, 5.2],
    ]);
  }
  // the heater: graphite fingers around the crucible
  const ht = [];
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * TAU;
    ht.push({ at: [cos(a) * 5.55, -1.4, sin(a) * 5.55], size: [0.32, 6.2, 0.7], r: [0, -a, 0], c: '#ffffff' });
  }
  const HM = bevel(new T.MeshStandardMaterial({ color: '#4a2a1c', roughness: 0.8, emissive: '#ff3c06', emissiveIntensity: 0.5 }), 0.06);
  const HT = boxes(
    ht.filter((b) => Math.atan2(b.at[2], b.at[0]) < 0.35 || Math.atan2(b.at[2], b.at[0]) > 2.8),
    HM,
  );
  g.add(HT);
  // the crucible and what holds it
  const cr = new T.Mesh(
    lathe(
      [
        [0, -4.2],
        [2.6, -4.1],
        [4.1, -3.2],
        [4.75, -1.4],
        [4.8, 1.2],
        [4.35, 1.2],
        [4.3, -1.3],
        [3.7, -2.8],
        [2.4, -3.6],
        [0, -3.7],
      ],
      72,
    ),
    new T.MeshStandardMaterial({ color: '#8a6a58', roughness: 0.3, emissive: '#ff4a08', emissiveIntensity: 0.16, side: T.DoubleSide }),
  );
  g.add(cr);
  g.add(new T.Mesh(C(0.7, 0.9, 3, 24).translate(0, -5.6, 0), metal('#949ba3', 0.35)));
  // the melted silicon
  const U = { t: { value: 0 }, r: { value: 0.1 }, hit: { value: 9 } },
    ml = new T.Mesh(
      new T.CircleGeometry(4.36, 72),
      new T.ShaderMaterial({
        uniforms: U,
        vertexShader:
          'varying vec2 p;varying vec3 v;void main(){p=position.xy;vec4 q=modelViewMatrix*vec4(position,1.);v=(inverse(viewMatrix)*vec4(normalize(q.xyz),0.)).xyz;gl_Position=projectionMatrix*q;}',
        fragmentShader: `varying vec2 p;varying vec3 v;uniform float t,r,hit;${NO}
 void main(){float R=length(p),a=atan(p.y,p.x);vec2 q=p*mat2(cos(t*.25+R*.12),sin(t*.25+R*.12),-sin(t*.25+R*.12),cos(t*.25+R*.12));float f=n3(vec3(q*1.1,t*.35)),f2=n3(vec3(q*2.7+f*2.4,t*.5+4.)),ce=smoothstep(.42,.62,f2)*smoothstep(.75,.55,f2);
 vec3 c=mix(vec3(1.25,.30,.045),vec3(1.9,.72,.13),f*.6+f2*.5);c=mix(c,vec3(.72,.13,.025),ce*.55);
 c+=vec3(1.4,.75,.25)*exp(-abs(R-r-.05)*6.)*.9+vec3(1.,.42,.1)*smoothstep(3.3,4.36,R)*.8;
 float w=exp(-abs(R-r-hit*3.2)*3.)*exp(-hit*2.2)*step(0.,hit);c+=vec3(1.6,.9,.35)*w;
 // the studio lights glint on it
 vec3 n=normalize(vec3(.05*(f2-.5),1.,.05*(f-.5))),k=reflect(normalize(v),n);c+=vec3(.55,.62,.75)*smoothstep(.02,.0,abs(k.x*.8+k.z*.3+.18+.05*(f-.5))-.05)*.5;gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
      }),
    );
  ml.rotation.x = -PI / 2;
  g.add(ml);
  // the bar itself: a thin neck, a cone that opens out, then one even width. Hidden below the surface of the melt
  const clip = [new T.Plane(new V3(0, 1, 0), 0.02)],
    Lg = 22,
    P = [
      [0, 0],
      [0.12, 0],
      [0.12, -0.5],
      [0.09, -0.7],
      [0.1, -1.0],
    ];
  for (let i = 1; i <= 16; i++) {
    const u = i / 16;
    P.push([0.1 + 1.4 * (sin((u - 0.5) * PI) * 0.5 + 0.5), -1.0 - 1.55 * u]);
  }
  for (let i = 1; i <= 60; i++) P.push([1.5 + 0.012 * sin(i * 2.1) + 0.008 * sin(i * 0.7), -2.55 - ((Lg - 2.55) * i) / 60]);
  P.reverse();
  const bm = metal('#b0b5bc', 0.2, { clippingPlanes: clip, envMapIntensity: 1.25 }, [1.2, 9, 1.2, 0.09]),
    uH = { value: 1 };
  const ob = bm.onBeforeCompile;
  bm.onBeforeCompile = (s) => {
    ob(s);
    s.vertexShader =
      'varying float wy;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nwy=(modelMatrix*vec4(transformed,1.)).y;');
    s.fragmentShader =
      'varying float wy;\n' +
      s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\nfloat hq=exp(-max(wy,0.)*.62);totalEmissiveRadiance+=vec3(1.9,.42,.05)*hq*hq+vec3(.5,.07,.01)*hq;',
      );
  };
  bm.customProgramCacheKey = () => 'bar';
  const bar = new T.Mesh(lathe(P, 64), bm);
  bar.castShadow = true;
  g.add(bar);
  const seed = new T.Mesh(
    join([
      { g: C(0.09, 0.09, 1.7, 10), at: [0, 0.85, 0], c: '#e8f0fa' },
      { g: C(0.3, 0.2, 0.5, 16), at: [0, 1.9, 0], c: '#888f97' },
      { g: C(0.34, 0.34, 1.1, 16), at: [0, 2.7, 0], c: '#b2b8c0' },
      { g: C(0.08, 0.08, 40, 8), at: [0, 23, 0], c: '#b2b8c0' },
    ]),
    vc({ metalness: 0.85, roughness: 0.25, emissive: '#ff7a2a', emissiveIntensity: 0.06 }),
  );
  seed.castShadow = true;
  g.add(seed);
  // pipes, bolts, legs and a control desk
  const kit = [{ g: rb(17, 0.6, 17, 0.6, 0.1), c: '#565f6b', at: [0, -10, 0] }];
  for (const a of [0.35, 1.25, 2, 2.8, 3.9, 5.5]) kit.push({ g: C(0.55, 0.55, 3, 14), c: '#7d8691', at: [cos(a) * 6.4, -8.1, sin(a) * 6.4] });
  for (let i = 0; i < 26; i++) {
    const a = A0 + 0.12 + ((A1 - 0.24) * i) / 25;
    for (const [r, y] of [
      [7.9, 5.95],
      [3.9, 9.9],
    ])
      kit.push({ g: C(0.13, 0.13, 0.22, 6), c: '#dbe4ee', at: [sin(a) * (r - 0.35), y + 0.05, cos(a) * (r - 0.35)] });
  }
  for (const [x, z, h] of [
    [-9.2, -3, 40],
    [-10.4, -3.4, 40],
    [9.6, -4.6, 40],
  ])
    kit.push({ g: C(0.34, 0.34, h, 14), c: '#959ea8', at: [x, h / 2 - 10, z] });
  kit.push({ g: limb([7, 2, -3.4], [9.6, 2, -4.6], 0.34), c: '#959ea8' }, { g: limb([-7, 3.4, -1.6], [-9.2, 3.4, -3], 0.34), c: '#959ea8' });
  const km = new T.Mesh(join(kit), noisy(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.6 }), [0.8, 0.8, 0.8, 0.12]));
  km.castShadow = km.receiveShadow = true;
  g.add(km);
  {
    const d = [
        { g: rb(2.2, 9.2, 4.4, 0.2, 0.1), c: '#dfe6ee', at: [14.6, -10, -3.2] },
        { g: rb(1.8, 2.8, 4.2, 0.2, 0.1), c: '#343a44', at: [14.4, -0.6, -3.2], r: [0, 0, 0.25] },
      ],
      m = new T.Mesh(join(d), vc({ roughness: 0.4 }));
    m.castShadow = true;
    g.add(m);
    const sc = new T.Mesh(new T.PlaneGeometry(3.6, 2.1), glow('#b9dbf7', 0.9));
    sc.position.set(13.2, 0.95, -3.2);
    sc.rotation.set(0, -PI / 2, 0);
    sc.rotateX(-0.25);
    g.add(sc);
    const ln = [];
    for (let i = 0; i < 14; i++)
      ln.push({ at: [13.16 - 0.0 * i, 0.35 + 0.28 * sin(i * 0.8) + 0.5, -4.7 + i * 0.23], size: [0.04, 0.3 + 0.5 * abs(sin(i * 1.7)), 0.12], c: '#ffffff' });
    g.add(boxes(ln, glow('#0f3352'), { cast: false }));
  }
  // more furnaces down the hall
  {
    const q = [],
      W = [];
    for (const [x, z] of [
      [-24, -26],
      [-46, -30],
      [24, -28],
      [47, -26],
      [0, -46],
      [-26, -58],
      [28, -60],
    ]) {
      q.push(
        { g: C(6.8, 6.8, 13, 32), at: [x, -3.2, z] },
        { g: C(3, 6.6, 3.4, 32), at: [x, 5, z] },
        { g: C(3, 3, 34, 24), at: [x, 22, z] },
        { g: C(7.5, 7.5, 0.6, 32), at: [x, 3.2, z] },
        { g: C(3.6, 3.6, 0.6, 24), at: [x, 9, z] },
      );
      W.push([x, z]);
    }
    const m = new T.Mesh(join(q), metal('#707985', 0.38, {}, [0.3, 1, 0.3, 0.14]));
    g.add(m);
    const o = many(
      new T.CircleGeometry(1.05, 24),
      glow('#ff8a3a', 2.2),
      W.map(([x, z]) => ({ p: [x * 0.985, -0.4, z + 6.95], a: 0 })),
      { cast: false, recv: false },
    );
    g.add(o);
    W.forEach(([x, z]) => {
      const f = flare('#ff6a20', 13, 0.42);
      f.position.set(x * 0.985, -0.4, z + 7.6);
      g.add(f);
    });
  }
  // someone watching it grow
  const p1 = suits('reach', [{ p: [0, 0, 0], a: PI * 0.885 }], { shield: true, melt: 0.92 });
  p1.position.set(13.0, -10, 4.8);
  p1.scale.setScalar(10);
  {
    const q = new T.Mesh(heatGun(), vc({ roughness: 0.35 }));
    q.castShadow = true;
    q.rotation.y = PI * 0.885;
    const d = new T.Mesh(new T.PlaneGeometry(0.052, 0.052), glow('#8fe6ff', 1.3));
    d.position.set(0.4545, 1.268, 0.15);
    d.rotation.y = -PI / 2;
    q.add(d);
    p1.add(q);
  }
  g.add(p1);
  const p2 = suits('walk', [{ p: [0, 0, 0], a: 0.3 }], { shield: true, melt: 0.85 });
  p2.position.set(-19, -10, -13);
  p2.scale.setScalar(10);
  g.add(p2);
  const F1 = flare('#ff6a1e', 22, 0.5, true),
    F2 = flare('#ffd0a0', 5, 0, true);
  F1.position.set(0, 0.8, 0);
  F2.position.set(0, 0.2, 0);
  g.add(F1, F2);
  // how far the bar has been pulled at any second
  g.len = (t) => (t < tp ? 0.0 : 0.35 * ease(tp, tp + 0.5, t) + 1.2 * ease(tp + 0.2, ws(1) + 6.4, t) * 1 + 13.2 * ease(tp + 0.55, te, t));
  g.set = (t) => {
    const L = g.len(t),
      dip = mix(9, 0, ease(t0 - 0.95, t0 + 0.28, t)),
      y = t < t0 + 0.28 ? dip : L;
    bar.visible = t > tp - 0.05;
    bar.position.y = y;
    seed.position.y = y - 0.02;
    bar.rotation.y = seed.rotation.y = t * 1.3;
    U.t.value = t;
    U.hit.value = t < t0 + 0.2 ? -1 : t - t0 - 0.2;
    U.r.value = L < 1 ? 0.14 : L < 2.6 ? 0.1 + 1.4 * (sin((cl((L - 1) / 1.55) - 0.5) * PI) * 0.5 + 0.5) : 1.5;
    F2.set(1.1 * Math.exp(-max(0, t - t0 - 0.2) * 2.4) * (t > t0 + 0.15 ? 1 : 0), 6);
    F1.set(0.2 + 0.03 * sin(t * 5), 20);
    p2.position.x = -19 + (t - 8) * 2.6;
    HM.emissiveIntensity = 0.5 + 0.05 * sin(t * 3);
  };
  g.bar = bar;
  return g;
}
// ---- the wire saw
export const N = 34,
  TH = 2.6,
  X0 = (-N * TH) / 2;
export function saw(low) {
  const g = new T.Group(),
    ts = w(2, 'slice'),
    tb = w(2, 'like'),
    tq = w(2, 'polish');
  // the slices: one round shape, many times. Dark lines show where the wires have been
  const u = { y: { value: 0 }, k: { value: 0 } },
    sm = metal('#b2b7be', 0.24, {}, [0.12, 0.12, 0.12, 0.1]),
    o = sm.onBeforeCompile;
  sm.onBeforeCompile = (s) => {
    o(s);
    Object.assign(s.uniforms, { ky: u.y, kk: u.k });
    s.vertexShader =
      'varying vec3 wq;varying float ex;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwq=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;ex=position.x;');
    s.fragmentShader =
      'varying vec3 wq;varying float ex;uniform float ky,kk;\n' +
      s.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\n{float cut=max(kk,step(wq.y,ky));float e=smoothstep(.40,.47,abs(ex)/1.);diffuseColor.rgb*=1.-.0*cut;if(abs(ex)>.36)diffuseColor.rgb*=mix(1.,.12,cut*(1.-kk));float face=step(.495,abs(ex));roughnessFactor=mix(roughnessFactor,.62,face);}',
      );
  };
  sm.customProgramCacheKey = () => 'slice';
  const sg = new T.CylinderGeometry(RW, RW, 1, 96, 1);
  sg.rotateZ(PI / 2);
  const SL = new T.InstancedMesh(sg, sm, N);
  SL.castShadow = SL.receiveShadow = true;
  SL.frustumCulled = false;
  g.add(SL);
  // the holder above, the two rollers and the web of fine wire
  const top = boxes(
    [
      { at: [0, RW + 2.0, 0], size: [N * TH, 4, 13], c: '#8a6a4a' },
      { at: [0, RW + 6.4, 0], size: [N * TH + 6, 5, 16], c: '#acb4be' },
      { at: [0, RW + 30, 0], size: [14, 44, 12], c: '#808994' },
    ],
    bevel(new T.MeshStandardMaterial({ roughness: 0.38, metalness: 0.55 }), 0.5, [0.2, 0.2, 0.2, 0.1]),
  );
  g.add(top);
  const WY = -RW - 4,
    web = new T.Group();
  g.add(web);
  {
    const rl = new T.Mesh(
      join(
        [-1, 1].flatMap((s) => [
          { g: C(5, 5, N * TH + 10, 40), r: [0, 0, PI / 2], at: [0, -5, s * 27], c: '#d8a24c' },
          { g: C(5.6, 5.6, 3, 40), r: [0, 0, PI / 2], at: [(N * TH) / 2 + 6, -5, s * 27], c: '#9da5af' },
          { g: C(5.6, 5.6, 3, 40), r: [0, 0, PI / 2], at: [(-N * TH) / 2 - 6, -5, s * 27], c: '#9da5af' },
        ]),
      ),
      noisy(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.7 }), [3, 0.3, 0.3, 0.12]),
    );
    rl.castShadow = rl.receiveShadow = true;
    const W = [];
    for (let i = 0; i <= N; i++)
      W.push({ at: [X0 + i * TH, 0, 0], size: [0.14, 0.14, 54], c: '#f4f8ff' }, { at: [X0 + i * TH, -10, 0], size: [0.12, 0.12, 54], c: '#ccd2d9' });
    const wm = boxes(W, bevel(new T.MeshStandardMaterial({ metalness: 1, roughness: 0.2, emissive: '#b6cae1', emissiveIntensity: 0.35 }), 0.06), {
      cast: false,
    });
    web.add(rl, wm);
    web.position.y = WY;
  }
  {
    const fr = [];
    for (const s of [-1, 1])
      fr.push(
        { at: [s * ((N * TH) / 2 + 11), -24, 0], size: [6, 56, 74], c: '#636c78' },
        { at: [s * ((N * TH) / 2 + 11), 7, s * 0], size: [7, 5, 76], c: '#b4bbc4' },
      );
    fr.push({ at: [0, -52, 0], size: [170, 6, 110], c: '#444c57' });
    g.add((g.frame = boxes(fr, bevel(new T.MeshStandardMaterial({ roughness: 0.4, metalness: 0.5 }), 0.7, [0.12, 0.12, 0.12, 0.12]))));
  }
  // cooling mist where wire meets bar
  const mist = [];
  for (let i = 0; i < 8; i++) {
    const f = flare('#c9ddf7', 16, 0);
    f.position.set((i - 3.5) * 11, WY + 1, RW * 0.7);
    g.add(f);
    mist.push(f);
  }
  g.set = (t) => {
    const dn = ease(ts - 0.75, ts + 0.72, t),
      y = mix(8, WY - RW + 1.2 - 0, dn) * 1;
    g.y = y;
    u.y.value = t < tb ? WY : -99;
    u.k.value = t < tb - 0.12 ? 0 : cl((t - tb + 0.12) / 0.2);
    const lift = ease(tb - 0.2, tb + 0.45, t),
      Y = y + lift * (RW + 26);
    top.position.y = t < tb - 0.2 ? y : y + ease(tb - 0.2, tb + 0.7, t) * 75;
    web.position.y = WY - ease(tb - 0.3, tb + 0.45, t) * 24;
    for (let i = 0; i < N; i++) {
      const k = N - 1 - i,
        f = ease(tb - 0.12 + k * 0.012, tb + 0.55 + k * 0.016, t);
      const s = X0 + (i + 0.5) * TH,
        sp = (N - 1 - i) * 1.75 * f,
        lean = f * (0.52 - (0.35 * k) / N);
      mat4(SL, i, s - sp + N * 0.4 * f, Y - (1 - cos(lean)) * RW * 0.2, 0, TH * mix(1.0, 0.34, f), 1, 1, 0, 0, lean);
    }
    SL.instanceMatrix.needsUpdate = true;
    mist.forEach((f, i) => f.set(0.17 * dn * (1 - ease(tb - 0.3, tb, t)) * (1 + 0.4 * sin(t * 9 + i * 2)), 14 + 3 * sin(t * 7 + i)));
    SL.visible = top.visible = web.visible = g.frame.visible = t < w(3, 'now') + 1.4;
  };
  // where the last slice leaves from
  g.from = () => [X0 + (N - 0.5) * TH + N * 0.4 + 3, WY + 27, 0];
  return g;
}
// a one-foot ruler: 12 big marks, numbered, and the small ones between
export function ruler() {
  const g = new T.Group(),
    W = 30.48,
    c = document.createElement('canvas');
  c.width = 2048;
  c.height = 256;
  const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#f3d9a2');
  gr.addColorStop(1, '#dcb678');
  x.fillStyle = gr;
  x.fillRect(0, 0, 2048, 256);
  const R = rng(5);
  for (let i = 0; i < 220; i++) {
    x.fillStyle = `rgba(120,76,30,${0.03 + R() * 0.06})`;
    x.fillRect(R() * 2048 - 200, R() * 256, 300 + R() * 900, 1 + R() * 2);
  }
  x.fillStyle = '#3a2a1a';
  x.font = '800 92px Manrope,system-ui,sans-serif';
  x.textAlign = 'center';
  for (let i = 0; i <= 96; i++) {
    const p = (i / 96) * 2048,
      h = i % 8 ? (i % 4 ? (i % 2 ? 28 : 44) : 62) : 92;
    x.fillRect(cl(p - 3, 0, 2042), 0, i % 8 ? 4 : 7, h);
  }
  for (let i = 1; i <= 12; i++) x.fillText(i, (i / 12) * 2048 - 54, 196);
  const tx = new T.CanvasTexture(c);
  tx.colorSpace = T.SRGBColorSpace;
  tx.anisotropy = 8;
  const m = new T.Mesh(
    new T.BoxGeometry(W, 3.8, 0.35),
    [0, 0, 0, 0, 1, 0].map((k) => (k ? new T.MeshStandardMaterial({ map: tx, roughness: 0.45 }) : matte('#d9b074', 0.5))),
  );
  m.castShadow = true;
  g.add(m);
  return g;
}
