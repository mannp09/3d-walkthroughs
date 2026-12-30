// The special light: tin beads, the laser, the burst, and the way its light bounces from mirror to mirror to the wafer. Everything sits in one dark vacuum tank, seen from its open side.
import { T, sin, cos, PI, TAU, D, min, max, abs, hypot, floor, cl, mix, ease, out, rng, join, rb, vc, B, C, S as Ball, limb } from '../shared/kit.js';
import { noisy, metal, matte, glow, NO, boxes, bevel, flare, beamMat, tube, mat4, waferMat, waferGeo } from './look.js';
import { w, ws, we } from '../shared/player.js';
const V3 = T.Vector3,
  lathe = (P, n = 64, a = 0, b = TAU) =>
    new T.LatheGeometry(
      P.map((p) => new T.Vector2(...p)),
      n,
      a,
      b,
    );
export const HIT = [-22, 4, 0],
  F1 = [-9, 3, 0],
  M1 = [0, -4.5, 0],
  RT = [7, 14, 0],
  M2 = [13, -3.5, 0],
  M3 = [19, 10.5, 0],
  WF = [26, -10, 0];
// how many beads have reached the laser by second t: slow at first, then quicker, never faster than about two and a half a second
const h0 = w(7, 'hits') + 0.06,
  h1 = w(7, 'fifty');
const TAB = (() => {
  const L = [0];
  let p = 0;
  for (let i = 1; i <= 1400; i++) {
    const t = h0 + i * 0.01;
    p += 0.01 * mix(1.12, 2.5, ease(h1 - 0.5, h1 + 1.0, t));
    L.push(p);
  }
  return L;
})();
export const beads = (t) => {
  if (t < h0) return (t - h0) * 1.12;
  const x = min(1399, (t - h0) * 100),
    i = floor(x);
  return mix(TAB[i], TAB[i + 1], x - i);
};
export const hits = (() => {
  const L = [];
  for (let i = 0; i <= 1400; i++) if (TAB[i] >= L.length) L.push(h0 + i * 0.01);
  return L;
})();
export const last = (t) => {
  let k = -1;
  for (let i = 0; i < hits.length && hits[i] <= t; i++) k = i;
  return k;
};
export function euv(low) {
  const g = new T.Group(),
    R = rng(1234);
  // the tank: ribs, back wall, pipes and small lamps
  const st = metal('#66707b', 0.42, { side: T.DoubleSide }, [0.12, 0.12, 0.12, 0.14]),
    bx = [],
    pv = [];
  for (let i = 0; i < 9; i++) {
    const x = -36 + i * 9.4;
    bx.push(
      { at: [x, 2, -13.5], size: [1.5, 46, 2.6], c: '#646d79' },
      { at: [x + 4.7, 2, -15], size: [7.6, 44, 1], c: i % 2 ? '#363d48' : '#3d4450' },
      { at: [x + 4.7, -20.4, -4], size: [8.9, 1.6, 24], c: '#3d4450' },
    );
    for (let j = 0; j < 5; j++) bx.push({ at: [x + 4.7, -14 + j * 9, -14.3], size: [6.4, 0.5, 0.8], c: '#515a66' });
  }
  for (let i = 0; i < 70; i++) {
    const x = -34 + R() * 76,
      y = -17 + R() * 36;
    pv.push({ at: [x, y, -14.2], size: [0.8 + R() * 3, 0.6 + R() * 2.4, 0.8 + R() * 1.2], c: ['#4e5663', '#717c89', '#3b424e', '#87919d'][floor(R() * 4)] });
  }
  g.add(boxes([...bx, ...pv], bevel(new T.MeshStandardMaterial({ roughness: 0.38, metalness: 0.6 }), 0.2, [0.2, 0.2, 0.2, 0.12])));
  {
    const L = [];
    for (let i = 0; i < 26; i++) L.push({ at: [-33 + R() * 74, -16 + R() * 34, -13.2], size: [0.22, 0.22, 0.2], c: R() < 0.7 ? '#6fd0ff' : '#ffb45e' });
    g.add(boxes(L, glow('#ffffff', 1.6), { cast: false }));
    const q = [];
    for (let i = 0; i < 7; i++) {
      const y = -15 + i * 5.1 + R() * 2,
        x = -36 + R() * 20,
        l = 18 + R() * 34;
      q.push({
        g: C(0.35 + R() * 0.3, 0.35 + R() * 0.3, l, 12),
        r: [0, 0, PI / 2],
        at: [x + l / 2, y, -12.6 - R()],
        c: ['#949da8', '#6f7985', '#b08a5a'][i % 3],
      });
    }
    const m = new T.Mesh(join(q), noisy(new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.75, roughness: 0.32 }), [0.6, 0.6, 0.6, 0.1]));
    m.castShadow = true;
    g.add(m);
  }
  // the collector: a deep bowl of polished rings around the burst, with a hole for the laser
  const CO = new T.Group();
  CO.position.set(-29.3, 4, 0);
  CO.rotation.z = -PI / 2;
  g.add(CO);
  {
    const P = [],
      P2 = [];
    for (let i = 0; i <= 30; i++) {
      const r = 1.5 + (i / 30) * 9.4,
        y = 0.06 * r * r;
      P.push([r, y]);
      P2.push([r + 0.1, y - 0.9]);
    }
    const U = { k: { value: 0 } },
      m = new T.MeshStandardMaterial({ color: '#d8def0', metalness: 1, roughness: 0.07, side: T.DoubleSide, envMapIntensity: 1.3 });
    m.onBeforeCompile = (s) => {
      s.uniforms.gk = U.k;
      s.vertexShader = 'varying vec3 lp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlp=position;');
      s.fragmentShader =
        'varying vec3 lp;uniform float gk;\n' +
        s.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\nfloat rr=length(lp.xz);totalEmissiveRadiance+=vec3(.62,.42,1.5)*gk*(.35+.65*exp(-abs(rr-4.5)*.35))*(.82+.18*sin(rr*16.));',
        );
    };
    const bowl = new T.Mesh(lathe(P, 96), m);
    bowl.receiveShadow = true;
    CO.add(bowl);
    CO.U = U;
    const bk = new T.Mesh(lathe([...P2, [11.7, 6.1], [11.7, 7.7], [10.9, 7.4]], 96), metal('#7f8894', 0.3, { side: T.DoubleSide }));
    bk.castShadow = true;
    CO.add(bk);
  }
  // the drop maker, the catcher below, and the laser pipe
  {
    const q = [
        { g: C(1.6, 1.6, 7, 28), c: '#b4bbc4', at: [HIT[0], 22, 0] },
        { g: C(0.32, 1.6, 2.4, 28), c: '#d9e3ee', at: [HIT[0], 17.3, 0] },
        { g: C(2, 2, 1, 28), c: '#818b97', at: [HIT[0], 20, 0] },
        { g: C(1.9, 1.1, 4, 28, 1), c: '#818b97', at: [HIT[0], -14, 0] },
        { g: C(2.2, 2.2, 0.8, 28), c: '#b4bbc4', at: [HIT[0], -12, 0] },
        { g: C(1.35, 1.35, 9, 28), r: [0, 0, PI / 2], c: '#9da6b1', at: [-36, 4, 0] },
        { g: C(1.9, 1.9, 1, 28), r: [0, 0, PI / 2], c: '#c5d1df', at: [-32.6, 4, 0] },
      ],
      m = new T.Mesh(join(q), noisy(new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.8, roughness: 0.26 }), [0.7, 0.7, 0.7, 0.1]));
    m.castShadow = true;
    g.add(m);
  }
  const LM = beamMat('#ff3a22', 1),
    las = tube([-40, 4, 0], [HIT[0], 4, 0], 0.34, 0.16, LM, 16);
  g.add(las);
  const lf = flare('#ff5a30', 3, 0);
  lf.position.set(...HIT);
  g.add(lf);
  // the beads
  const SP = 2.55,
    NB = 11,
    bm = new T.MeshStandardMaterial({ color: '#e6ecf4', metalness: 1, roughness: 0.08, envMapIntensity: 1.6 }),
    BD = new T.InstancedMesh(new T.SphereGeometry(0.42, 24, 16), bm, NB);
  BD.frustumCulled = false;
  g.add(BD);
  // the burst: a ragged ball of light, its glow, and sparks
  const PU = { k: { value: 0 }, t: { value: 0 }, s: { value: 0 } },
    pl = new T.Mesh(
      new T.IcosahedronGeometry(1, low ? 12 : 20),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        fog: false,
        uniforms: PU,
        vertexShader: `varying float d;varying vec3 n,v;uniform float t,s;${NO}\nvoid main(){d=n3(position*2.6+vec3(0.,t*5.,s))*.65+n3(position*6.+s)*.35;vec3 q=position*(.72+.75*d);n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(q,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`,
        fragmentShader: `varying float d;varying vec3 n,v;uniform float k;void main(){float f=pow(abs(dot(n,v)),1.4);vec3 c=mix(vec3(.55,.18,1.6),vec3(1.5,1.2,2.4),smoothstep(.35,.7,d));gl_FragColor=vec4(c*k*(.25+f*1.3),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
      }),
    );
  pl.position.set(...HIT);
  g.add(pl);
  const g1 = flare('#a27bff', 22, 0),
    g2 = flare('#ffffff', 5, 0),
    g3 = flare('#6a45ff', 70, 0);
  for (const f of [g1, g2, g3]) {
    f.position.set(...HIT);
    g.add(f);
  }
  const ns = low ? 70 : 130,
    SK = new T.InstancedMesh(
      new T.SphereGeometry(0.09, 6, 4),
      glow('#e2ccff', 2.4, { transparent: true, blending: T.AdditiveBlending, depthWrite: false }),
      ns,
    ),
    sd = [];
  for (let i = 0; i < ns; i++) {
    const a = R() * TAU,
      b = Math.acos(R() * 2 - 1);
    sd.push([sin(b) * cos(a), cos(b), sin(b) * sin(a), 0.4 + R() * 0.8]);
  }
  SK.frustumCulled = false;
  g.add(SK);
  // the light gathered by the bowl
  const BC = beamMat('#8a5cff', 0.4),
    gather = tube([-28.2, 4, 0], F1, 9.2, 0.35, BC, 64);
  g.add(gather);
  // a lens of glass, which stops this light dead
  const LE = new T.Group();
  {
    const P = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      P.push([4.2 * u, 1.3 * (1 - u * u) + 0.25]);
    }
    for (let i = 16; i >= 0; i--) {
      const u = i / 16;
      P.push([4.2 * u, -1.3 * (1 - u * u) - 0.25]);
    }
    const m = new T.Mesh(
      lathe(P, 64),
      new T.MeshStandardMaterial({
        color: '#c7dcf7',
        roughness: 0.02,
        transparent: true,
        opacity: 0.3,
        envMapIntensity: 3.4,
        depthWrite: false,
        side: T.DoubleSide,
        emissive: '#3a1c8a',
        emissiveIntensity: 0,
      }),
    );
    m.renderOrder = 4;
    LE.add(m);
    LE.gl = m;
    const r = new T.Mesh(
      lathe(
        [
          [4.1, -0.6],
          [4.8, -0.6],
          [4.8, 0.6],
          [4.1, 0.6],
          [4.1, -0.6],
        ],
        64,
      ),
      metal('#c6d2e0', 0.24, { side: T.DoubleSide }),
    );
    r.castShadow = true;
    LE.add(r);
    const h = new T.Mesh(
      C(0.4, 0.4, 24, 14)
        .rotateZ(PI / 2)
        .translate(16.6, 0, 0),
      metal('#a7b0b9', 0.3),
    );
    LE.add(h);
  }
  g.add(LE);
  const lg = flare('#8a5cff', 9, 0);
  g.add(lg);
  // the mirrors: thick curved blocks in frames, each turned so it throws the light at the next
  const PT = [F1, M1, RT, M2, M3, WF],
    mirror = (p, a, b, r, cv, tint) => {
      const q = new T.Group(),
        P = new V3(...p),
        u = new V3(...a).sub(P).normalize(),
        v = new V3(...b).sub(P).normalize(),
        n = u.add(v).normalize();
      q.position.copy(P);
      q.quaternion.setFromUnitVectors(new V3(0, 1, 0), n);
      const L = [];
      for (let i = 0; i <= 20; i++) {
        const x = (r * i) / 20;
        L.push([x, cv * x * x]);
      }
      const m = new T.Mesh(lathe(L, 72), new T.MeshStandardMaterial({ color: tint, metalness: 1, roughness: 0.05, side: T.DoubleSide, envMapIntensity: 1.5 }));
      m.receiveShadow = true;
      const e = cv * r * r,
        bk = new T.Mesh(
          lathe(
            [
              [r, e],
              [r + 0.45, e],
              [r + 0.45, -1.9],
              [r * 0.55, -2.6],
              [0, -2.6],
            ],
            72,
          ),
          noisy(new T.MeshStandardMaterial({ color: '#9ea7b2', metalness: 0.7, roughness: 0.3, side: T.DoubleSide }), [0.8, 0.8, 0.8, 0.1]),
        );
      bk.castShadow = true;
      const f = flare('#a884ff', r * 3.4, 0, true);
      f.position.set(0, 0.5, 0);
      q.add(m, bk, f);
      q.f = f;
      g.add(q);
      return q;
    };
  const MR = [mirror(M1, F1, RT, 3.7, 0.03, '#d8dbe7'), null, mirror(M2, RT, M3, 3.6, 0.03, '#e0d2ee'), mirror(M3, M2, WF, 3.4, 0.03, '#d8dfe9')];
  // the mask: a flat mirror with the pattern on it, held face down
  const MK = new T.Group();
  MK.position.set(...RT);
  {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const x = c.getContext('2d'),
      r = rng(88);
    x.fillStyle = '#e8eaf7';
    x.fillRect(0, 0, 256, 256);
    x.fillStyle = '#141a30';
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 7; j++) {
        const X = 12 + i * 26,
          Y = 14 + j * 33;
        if (r() < 0.5) for (let k = 0; k < 4; k++) x.fillRect(X + k * 6, Y, 3, 28);
        else for (let k = 0; k < 5; k++) x.fillRect(X, Y + k * 6, 22, 3);
      }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    const m = new T.Mesh(
      new T.PlaneGeometry(7.4, 7.4),
      new T.MeshStandardMaterial({ map: t, metalness: 0.7, roughness: 0.16, emissive: '#7a4dff', emissiveMap: t, emissiveIntensity: 0 }),
    );
    m.rotation.x = PI / 2;
    m.position.y = -0.02;
    MK.add(m);
    MK.m = m;
    MK.add(
      boxes(
        [
          { at: [0, 0.7, 0], size: [8.4, 1.3, 8.4], c: '#818b97' },
          { at: [0, 2.1, 0], size: [12, 1.5, 6], c: '#a2abb5' },
          { at: [-5.1, -0.05, 0], size: [0.8, 1.0, 8], c: '#d4dfeb' },
          { at: [5.1, -0.05, 0], size: [0.8, 1.0, 8], c: '#d4dfeb' },
          { at: [0, 6, -2], size: [2.4, 7, 2.4], c: '#818b97' },
        ],
        bevel(new T.MeshStandardMaterial({ roughness: 0.3, metalness: 0.7 }), 0.18),
      ),
    );
    const f = flare('#a884ff', 13, 0);
    f.position.y = -0.6;
    MK.add(f);
    MK.f = f;
  }
  g.add(MK);
  // arms that hold the mirrors
  {
    const q = [];
    for (const [p, y] of [
      [M1, -19],
      [M2, -19],
    ])
      q.push({ g: C(0.8, 1.1, abs(y - p[1]) - 3, 18), c: '#9ea7b2', at: [p[0] + 0.8, (y + p[1] - 3) / 2, -2] });
    q.push({ g: C(0.8, 0.8, 9, 18), c: '#9ea7b2', at: [M3[0] + 1.4, 17, -2] });
    const m = new T.Mesh(join(q), metal('#9ea7b2', 0.32));
    m.castShadow = true;
    g.add(m);
  }
  // the wafer waiting at the bottom
  const WM = waferMat();
  WM.U.uPat.value = 0;
  WM.U.uA.value = 0;
  WM.U.uB.value = 70;
  const wf = new T.Mesh(waferGeo(0.3), WM);
  wf.scale.setScalar(0.4);
  const W = new T.Group();
  W.position.set(WF[0], WF[1] - 0.12, WF[2]);
  W.add(wf);
  W.add(
    boxes(
      [
        { at: [0, -1.6, 0], size: [16, 2.8, 16], c: '#818b97' },
        { at: [0, -4, 0], size: [24, 2, 12], c: '#505965' },
      ],
      bevel(new T.MeshStandardMaterial({ roughness: 0.28, metalness: 0.7 }), 0.25),
    ),
  );
  g.add(W);
  g.wm = WM;
  const fw = flare('#b79cff', 10, 0, true);
  fw.position.set(WF[0], WF[1] + 0.4, 0);
  g.add(fw);
  // the beam, one length at a time
  const TT = [w(8, 'bounces') - 0.1, w(8, 'mirror') + 0.04, w(8, 'mirror') + 0.42, w(8, 'mirror', 2) + 0.08, w(8, 'down') + 0.12, w(8, 'wafer') + 0.02],
    rr = [0.35, 1.9, 1.7, 1.7, 1.45, 0.35],
    SG = [];
  for (let i = 0; i < 5; i++) {
    const m = beamMat('#9468ff', 0.75),
      q = tube(PT[i], PT[i + 1], rr[i], rr[i + 1], m, 32);
    SG.push(q);
    const c = tube(PT[i], PT[i + 1], rr[i] * 0.4, rr[i + 1] * 0.4, m, 20);
    g.add(q, c);
    q.c = c;
  }
  const first = tube(F1, [-4.4, -0.95, 0], 0.35, 1.35, beamMat('#9468ff', 0.8), 32);
  g.add(first);
  LE.position.set(-4.2, -1.15, 0);
  LE.rotation.z = -PI / 2 - 0.66;
  lg.position.copy(LE.position);
  const head = flare('#f0e6ff', 4.4, 0);
  g.add(head);
  g.TT = TT;
  // where the light has got to
  g.head = (t, v) => {
    let i = 0;
    while (i < 4 && t > TT[i + 1]) i++;
    const k = cl((t - TT[i]) / (TT[i + 1] - TT[i])),
      a = PT[i],
      b = PT[i + 1];
    v.x = mix(a[0], b[0], k);
    v.y = mix(a[1], b[1], k);
    v.z = 0;
    return v;
  };
  const HV = { x: 0, y: 0, z: 0 },
    tf = w(8, 'flash', 2),
    tg = w(8, 'pass'),
    go = w(8, 'glass') + 0.12;
  g.set = (t, A) => {
    const ph = beads(t),
      k = last(t),
      h = k < 0 ? 9 : t - hits[k],
      e = Math.exp(-h * 7.5),
      gl = k < 0 ? 0 : Math.exp(-h * 2.6),
      bz = ease(h1, h1 + 1.6, t);
    g.e = e;
    g.gl = gl;
    // beads fall toward the laser; the ones already hit are gone
    for (let i = 0; i < NB; i++) {
      const n = floor(ph) - 2 + i,
        y = HIT[1] + SP * (n - ph);
      const gone = n <= k || y > 16.2 || y < -12;
      gone && !(n < 0 && y > -12 && y < 16.2) ? mat4(BD, i, 0, -99, 0, 0) : mat4(BD, i, HIT[0], y, 0, 1, 1.06 - 0.0 * i, 1);
    }
    BD.instanceMatrix.needsUpdate = true;
    const near = k < 0 ? ease(h0 - 0.1, h0, t) : max(Math.exp(-h * 16), ease(0.12, 0, hits[k + 1] - t));
    LM.uniforms.k.value = (0.1 + 2.0 * near) * ease(h0 - 1.3, h0 - 0.8, t);
    LM.uniforms.t.value = t * 2;
    las.visible = t > h0 - 1.3;
    lf.set(0.9 * near * (t > h0 - 0.2 ? 1 : 0), 3.4);
    const s = k < 0 ? 0 : 0.5 + 2.5 * out(0, 0.42, h) + bz * 0.4;
    pl.visible = k >= 0;
    pl.scale.setScalar(max(0.01, s));
    PU.k.value = 1.5 * e + 0.35 * gl * (0.5 + bz);
    PU.t.value = t;
    PU.s.value = k * 7.3;
    g1.set(0.95 * e + 0.3 * gl + 0.16 * bz, 15 + 9 * (1 - e) * gl);
    g2.set(1.5 * e + 0.25 * bz, 5.4);
    g3.set(0.24 * e + 0.1 * gl + 0.09 * bz, 72);
    for (let i = 0; i < ns; i++) {
      const [x, y, z, v] = sd[(i + k * 17 + ns * 9) % ns],
        r = 1 + 7.5 * v * out(0, 0.8, h),
        q = k < 0 ? 0 : (1 - cl(h / 0.6)) * 0.9;
      mat4(SK, i, HIT[0] + x * r, HIT[1] + y * r - h * h * 2, z * r, q);
    }
    SK.instanceMatrix.needsUpdate = true;
    SK.visible = k >= 0 && h < 0.6;
    CO.U.k.value = 0.1 * bz + 0.5 * gl + 0.5 * e;
    const ga = ease(tf - 0.25, tf + 0.7, t);
    BC.uniforms.k.value = (0.2 + 0.22 * gl) * ga;
    BC.uniforms.lo.value = 0;
    BC.uniforms.hi.value = ga >= 1 ? 1.01 : ga;
    BC.uniforms.t.value = t;
    gather.visible = ga > 0.003;
    const f1 = ease(w(8, 'that') + 0.1, tg, t) * (1 - ease(go, go + 0.25, t));
    first.visible = f1 > 0.003;
    first.material.uniforms.hi.value = f1 >= 1 ? 1.01 : ease(w(8, 'that') + 0.1, tg, t) >= 1 ? 1.01 : f1;
    first.material.uniforms.k.value = (0.55 + 0.4 * gl) * (t > go ? f1 : 1);
    first.material.uniforms.t.value = t;
    const st = ease(tg - 0.1, tg + 0.3, t) * (1 - ease(go, go + 0.3, t));
    lg.set(0.55 * st, 9);
    LE.gl.material.emissiveIntensity = 2.2 * st;
    LE.gl.material.opacity = 0.3 + 0.35 * st;
    const up = ease(go - 0.05, TT[0] + 0.25, t);
    LE.position.set(-4.2 - up * 3, -1.15 + up * 30, -up * 7);
    lg.position.copy(LE.position);
    SG.forEach((q, i) => {
      const a = cl((t - TT[i]) / (TT[i + 1] - TT[i]));
      q.visible = q.c.visible = a > 0.001;
      const u = q.material.uniforms;
      u.hi.value = a >= 1 ? 1.01 : a;
      u.k.value = 0.52 + 0.25 * gl;
      u.t.value = t;
    });
    const fm = [TT[1], TT[2], TT[3], TT[4]].map((x) => (t < x ? 0 : 0.42 + 0.9 * Math.exp(-(t - x) * 3)));
    MR[0].f.set(fm[0]);
    MR[2].f.set(fm[2]);
    MR[3].f.set(fm[3]);
    MK.f.set(fm[1]);
    MK.m.material.emissiveIntensity = t < TT[2] ? 0.02 : 0.8 + 1.4 * Math.exp(-(t - TT[2]) * 3);
    const hw = t < TT[5] ? 0 : 0.5 + 1.0 * Math.exp(-(t - TT[5]) * 3);
    fw.set(hw * 0.8, 6.5);
    WM.U.uHot.value.set(0, 0);
    WM.U.uFl.value = t < TT[5] ? 0 : 0.5 + 1.3 * Math.exp(-(t - TT[5]) * 2.4);
    g.head(t, HV);
    head.position.set(HV.x, HV.y, 0.4);
    head.set(t > TT[0] && t < TT[5] ? 1 : 0);
  };
  return g;
}
