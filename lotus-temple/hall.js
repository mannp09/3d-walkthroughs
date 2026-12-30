// Under the petals: the nine glazed doors, the round hall, the ribs that cross into a star, the glass top, benches and people.
import { T, sin, cos, PI, TAU, D, min, max, abs, hypot, cl, mix, ease, out, pop, rng, paint, join, vc, B, C, S, many, floor, prism } from './kit.js';
import { clip, line, U, stone } from './petals.js';
export const FRONT = 200; // the hall faces this way; the main gate is on the other side
const cp = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.75, clippingPlanes: clip, ...o });
// the inside of the dome: radius at each height
const RH = line([
    [0, 16.9],
    [5, 16.8],
    [9, 16.2],
    [14, 14.1],
    [19, 10.8],
    [23, 7.2],
    [26, 4.1],
    [27.4, 2.3],
  ]),
  P = (a, h, k = 0) => new T.Vector3((RH(h) - k) * cos(a * D), h, (RH(h) - k) * sin(a * D)),
  TOP = 27.4;
const arch = (a) => {
  const x = abs((((a % 40) + 60) % 40) - 20) / 20;
  return x > 0.86 ? 0 : 7.3 * (1 - (x / 0.86) ** 2.3);
}; // openings centred at 20, 60, 100: the doors
function tube(f, n, w, d) {
  const p = [],
    q = [],
    ix = [];
  for (let i = 0; i <= n; i++) {
    const c = f(i / n),
      a = f(max(0, i / n - 0.01)),
      b = f(min(1, i / n + 0.01)),
      t = b.clone().sub(a).normalize(),
      r = new T.Vector3(c.x, 0, c.z).normalize();
    if (r.lengthSq() < 0.5) r.set(1, 0, 0);
    const s = new T.Vector3().crossVectors(t, r).normalize(),
      o = new T.Vector3().crossVectors(s, t).normalize();
    for (const [x, y] of [
      [-w, 0],
      [w, 0],
      [w, -d],
      [-w, -d],
    ]) {
      const v = c.clone().addScaledVector(s, x).addScaledVector(o, y);
      p.push(v.x, v.y, v.z);
    }
    if (i < n)
      for (let k = 0; k < 4; k++) {
        const A = i * 4 + k,
          Q = i * 4 + ((k + 1) % 4);
        ix.push(A, Q, A + 4, Q, Q + 4, A + 4);
      }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  const h = g.toNonIndexed();
  h.computeVertexNormals();
  return { g: h, n };
}
export const folk = (sit) => {
  const w = '#ffffff',
    sk = '#a56f4a',
    hr = '#1c1512';
  return join(
    sit
      ? [
          { g: S(0.16, 10), c: sk, at: [0, 1.28, 0] },
          { g: S(0.175, 10), c: hr, at: [-0.035, 1.33, 0], s: [1, 0.9, 1] },
          { g: C(0.19, 0.25, 0.62, 8), c: w, at: [0, 0.8, 0], s: [0.72, 1, 1] },
          { g: B(0.5, 0.17, 0.42), c: w, at: [0.2, 0.5, 0] },
          { g: B(0.13, 0.46, 0.15), c: w, at: [0.42, 0.25, -0.12] },
          { g: B(0.13, 0.46, 0.15), c: w, at: [0.42, 0.25, 0.12] },
          { g: B(0.24, 0.08, 0.13), c: '#4a2c1a', at: [0.48, 0.04, -0.12] },
          { g: B(0.24, 0.08, 0.13), c: '#4a2c1a', at: [0.48, 0.04, 0.12] },
          { g: C(0.055, 0.05, 0.42, 8), c: w, at: [0.02, 0.86, -0.25], r: [0.12, 0, 0.25] },
          { g: C(0.055, 0.05, 0.42, 8), c: w, at: [0.02, 0.86, 0.25], r: [-0.12, 0, 0.25] },
          { g: C(0.045, 0.04, 0.3, 8), c: sk, at: [0.2, 0.66, -0.19], r: [0, 0.5, 1.4] },
          { g: C(0.045, 0.04, 0.3, 8), c: sk, at: [0.2, 0.66, 0.19], r: [0, -0.5, 1.4] },
          { g: S(0.06, 8), c: sk, at: [0.33, 0.63, 0] },
        ]
      : [
          { g: S(0.16, 10), c: sk, at: [0, 1.62, 0] },
          { g: S(0.175, 10), c: hr, at: [-0.035, 1.67, 0], s: [1, 0.9, 1] },
          { g: C(0.19, 0.24, 0.6, 8), c: w, at: [0, 1.18, 0], s: [0.7, 1, 1] },
          { g: C(0.05, 0.045, 0.56, 6), c: w, at: [0, 1.14, -0.27], r: [0.12, 0, 0] },
          { g: C(0.05, 0.045, 0.56, 6), c: w, at: [0, 1.14, 0.27], r: [-0.12, 0, 0] },
          { g: C(0.2, 0.24, 0.86, 8), c: w, at: [0, 0.44, 0], s: [0.7, 1, 1] },
        ],
  );
};
export const CLOTH = ['#c2352b', '#e0a21f', '#1f6fb0', '#f2efe6', '#2c8a6b', '#d9628a', '#6a4aa0', '#e8743b', '#f2efe6', '#2b3a55', '#8fb4d9', '#b8402f'];
export function hall(low) {
  const g = new T.Group(),
    R = rng(23),
    con = cp('#cfc6b8', { side: T.DoubleSide, roughness: 0.9 });
  // floor, and a walkway ring a step higher
  const fl = new T.Mesh(new T.CircleGeometry(17.4, 72), cp('#ece8df', { roughness: 0.22, metalness: 0.05 }));
  fl.rotation.x = -PI / 2;
  fl.position.y = 0.03;
  fl.receiveShadow = true;
  const rg = new T.Mesh(new T.RingGeometry(17.4, 29, 72), cp('#e4ddd0', { roughness: 0.35 }));
  rg.rotation.x = -PI / 2;
  rg.position.y = 0.05;
  rg.receiveShadow = true;
  const floorG = new T.Group();
  floorG.add(fl, rg);
  g.add(floorG);
  // the dome's skin, open at the bottom where the arches are and at the top where the glass is
  const star = (a) => {
    const x = abs((((a % 40) + 60) % 40) - 20) / 20;
    return mix(24.4, 26.1, x);
  };
  const skin = (() => {
    const na = 216,
      nh = 30,
      p = [],
      ix = [],
      gg = [];
    for (const k of [0, -0.35])
      for (let j = 0; j <= nh; j++)
        for (let i = 0; i <= na; i++) {
          const a = (i / na) * 360,
            h = mix(arch(a), star(a), j / nh),
            v = P(a, h, k);
          p.push(v.x, v.y, v.z);
          gg.push(a * 0.3, h, h / 28, 0);
        }
    const o = (nh + 1) * (na + 1);
    for (let j = 0; j < nh; j++)
      for (let i = 0; i < na; i++) {
        const a = j * (na + 1) + i,
          b = a + 1,
          c = a + na + 1,
          d = c + 1;
        ix.push(a, b, c, b, d, c, a + o, c + o, b + o, b + o, c + o, d + o);
      }
    const e = (j, f) => {
      for (let i = 0; i < na; i++) {
        const a = j * (na + 1) + i;
        f ? ix.push(a, a + 1, a + o, a + 1, a + o + 1, a + o) : ix.push(a, a + o, a + 1, a + 1, a + o, a + o + 1);
      }
    };
    e(0, 1);
    e(nh, 0);
    const q = new T.BufferGeometry();
    q.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    q.setAttribute('aG', new T.Float32BufferAttribute(gg, 4));
    q.setIndex(ix);
    q.computeVertexNormals();
    return q;
  })();
  const SM = stone({ roughness: 0.95 }),
    dome = new T.Mesh(skin, SM);
  dome.castShadow = dome.receiveShadow = true;
  g.add(dome);
  // arches edged in marble
  const mb = cp('#f4f1ea', { roughness: 0.35 }),
    AR = [];
  for (let k = 0; k < 9; k++) {
    const { g: G } = tube(
      (s) => {
        const a = 20 + k * 40 + mix(-17.2, 17.2, s),
          h = arch(a);
        return P(a, h, 0.1).setY(h);
      },
      40,
      0.34,
      0.75,
    );
    const m = new T.Mesh(G, mb);
    m.castShadow = true;
    g.add(m);
    AR.push(m);
  }
  // ribs: from each arch two run up and cross their neighbours, meet in a zigzag, then straight lines run to the ring at the top
  const RB = [],
    rib = (f, n, t0, d, w = 0.24) => {
      const { g: G } = tube(f, n, w, 0.62),
        m = new T.Mesh(G, cp('#fbf8f1', { roughness: 0.7 }));
      m.castShadow = m.receiveShadow = true;
      g.add(m);
      RB.push({ m, n: n * 24, t0, d });
    };
  for (let k = 0; k < 9; k++)
    for (const s of [-1, 1])
      rib(
        (x) => {
          const a = 20 + k * 40 + s * 60 * x,
            h = mix(7.2, 18.2, sin((x * PI) / 2) ** 0.92);
          return P(a, h, 0.35);
        },
        44,
        29.35 + k * 0.035,
        1.1,
      );
  for (let k = 0; k < 18; k++) {
    const a = k * 20,
      odd = k % 2;
    rib((x) => P(a, mix(odd ? 18.1 : 15.3, 26.4, x), 0.3), 26, 30.2 + k * 0.02, 0.75, 0.2);
  }
  const ring = new T.Mesh(new T.TorusGeometry(1.5, 0.24, 10, 48), cp('#e6dfd2'));
  ring.rotation.x = PI / 2;
  ring.position.y = TOP - 0.5;
  g.add(ring);
  // the glass top: a nine-pointed star of light with a gold disc in the ring
  const gm = new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide, transparent: true, clippingPlanes: clip }),
    gs = (() => {
      const p = [],
        ix = [];
      for (let i = 0; i <= 90; i++) {
        const a = i * 4,
          h = star(a),
          v = P(a, h, 0),
          w = new T.Vector3(1.4 * cos(a * D), TOP - 0.35, 1.4 * sin(a * D));
        p.push(v.x, v.y, v.z, w.x, w.y, w.z);
        if (i < 90) {
          const k = i * 2;
          ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
      const q = new T.BufferGeometry();
      q.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      q.setIndex(ix);
      return q;
    })(),
    glassT = new T.Mesh(gs, gm);
  g.add(glassT);
  const gold = new T.Mesh(
    new T.CircleGeometry(1.3, 40),
    new T.MeshStandardMaterial({
      color: '#d8a53a',
      metalness: 0.85,
      roughness: 0.3,
      emissive: '#7a4c08',
      emissiveIntensity: 0.6,
      side: T.DoubleSide,
      clippingPlanes: clip,
    }),
  );
  gold.rotation.x = PI / 2;
  gold.position.y = TOP - 0.55;
  g.add(gold);
  const shaft = new T.Mesh(
    new T.CylinderGeometry(4.6, 8.8, 25, 48, 1, true),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      uniforms: { k: { value: 0 } },
      vertexShader:
        'varying vec2 q;varying vec3 n,e;void main(){q=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
      fragmentShader:
        'varying vec2 q;varying vec3 n,e;uniform float k;void main(){float f=pow(abs(dot(normalize(n),normalize(e))),1.6);gl_FragColor=vec4(vec3(1.,.95,.84),k*f*(.05+.20*pow(q.y,1.5))*(.8+.2*sin(q.x*113.)));}',
    }),
  );
  shaft.position.y = 12.6;
  g.add(shaft);
  // doors: a glass wall across each canopy, with dark mullions
  const DG = new T.MeshStandardMaterial({
      color: '#a9c3cf',
      roughness: 0.12,
      metalness: 0.2,
      transparent: true,
      opacity: 0.34,
      clippingPlanes: clip,
      side: T.DoubleSide,
      emissive: '#ffc477',
      emissiveIntensity: 0,
    }),
    DR = [];
  const hd = (x) => 5.45 * (1 - abs(x) ** 1.55);
  for (let k = 0; k < 9; k++) {
    const G = new T.Group(),
      p = [],
      ix = [],
      bars = [];
    for (let i = 0; i <= 40; i++) {
      const x = -1 + i / 20,
        a = x * 14.6 * D;
      p.push(27.2 * cos(a), 0, 27.2 * sin(a), 27.2 * cos(a), max(0.02, hd(x)), 27.2 * sin(a));
      if (i < 40) {
        const q = i * 2;
        ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
      }
      if (i % 4 === 0 && hd(x) > 0.4) bars.push({ g: B(0.1, hd(x), 0.1), c: '#3a3f45', at: [27.2 * cos(a), hd(x) / 2, 27.2 * sin(a)], r: [0, -a, 0] });
    }
    for (const h of [2.6]) {
      for (let i = -7; i < 7; i++) {
        const a = ((i + 0.5) / 10) * 14.6 * D;
        if (hd((i + 0.5) / 10) > h) bars.push({ g: B(0.09, 0.09, 0.72), c: '#3a3f45', at: [27.2 * cos(a), h, 27.2 * sin(a)], r: [0, -a, 0] });
      }
    }
    const q = new T.BufferGeometry();
    q.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    q.setIndex(ix);
    q.computeVertexNormals();
    const pane = new T.Mesh(q, DG),
      br = new T.Mesh(join(bars), vc({ clippingPlanes: clip, roughness: 0.5 }));
    pane.layers.enable(1);
    br.layers.enable(1);
    G.add(pane, br);
    G.rotation.y = -(20 + k * 40) * D;
    g.add(G);
    DR.push(G);
  }
  // benches in rows, facing the front
  const fr = FRONT * D,
    bench = join([
      { g: B(0.46, 0.07, 2.5), c: '#7a4426', at: [0, 0.44, 0] },
      { g: B(0.06, 0.5, 2.5), c: '#8a4f2e', at: [-0.24, 0.72, 0] },
      { g: B(0.42, 0.44, 0.07), c: '#5e331d', at: [0, 0.22, -1.1] },
      { g: B(0.42, 0.44, 0.07), c: '#5e331d', at: [0, 0.22, 1.1] },
    ]),
    BL = [],
    ST = [];
  const put = (x, z) => [x * cos(fr) - z * sin(fr), 0, x * sin(fr) + z * cos(fr)];
  for (let i = 0; i < 14; i++)
    for (let j = -5; j <= 4; j++) {
      const x = -11.6 + i * 1.45,
        z = (j + 0.5) * 2.75 + Math.sign(j + 0.5) * 0.7;
      if (hypot(x, z) > 13.8) continue;
      const q = put(x, z);
      BL.push({ p: [q[0], 0.03, q[2]], a: -fr, t: -9 });
      for (let s = 0; s < 4; s++) ST.push({ x: x - 0.02, z: z - 0.9 + s * 0.6 });
    }
  const be = many(bench, vc({ clippingPlanes: clip, roughness: 0.6 }), BL);
  g.add(be);
  // one person first, then everyone
  const me = { x: -11.6 + 6 * 1.45 - 0.02, z: 0.5 * 2.75 + 0.7 - 0.3 },
    free = ST.filter((s) => abs(s.x - me.x) > 0.2 || abs(s.z - me.z) > 0.9),
    SP = [];
  for (const s of free) {
    if (R() < (low ? 0.36 : 0.52)) {
      const q = put(s.x, s.z);
      SP.push({
        p: [q[0], 0.03, q[2]],
        a: -fr + (R() - 0.5) * 0.3,
        s: 0.92 + R() * 0.14,
        c: CLOTH[floor(R() * 12)],
        t: 38.15 + R() * 2.3 + 0.012 * hypot(s.x - me.x, s.z - me.z) * 3,
      });
    }
  }
  const mq = put(me.x, me.z),
    one = many(folk(true), vc({ clippingPlanes: clip }), [{ p: [mq[0], 0.03, mq[2]], a: -fr, s: 1, c: '#e0a21f', t: 34.2 }]),
    all = many(folk(true), vc({ clippingPlanes: clip }), SP);
  g.add(one, all);
  // a plain stand at the front, with flowers beside it
  const sq = put(11.9, 0),
    std = new T.Mesh(
      join([
        { g: B(0.5, 1.05, 0.7), c: '#efeae0', at: [0, 0.52, 0] },
        { g: C(0.22, 0.16, 0.5, 10), c: '#f4f1ea', at: [0, 0.25, 1.6] },
        { g: S(0.4, 10), c: '#c8443a', at: [0, 0.75, 1.6] },
        { g: C(0.22, 0.16, 0.5, 10), c: '#f4f1ea', at: [0, 0.25, -1.6] },
        { g: S(0.4, 10), c: '#e0a21f', at: [0, 0.75, -1.6] },
      ]),
      vc({ clippingPlanes: clip }),
    );
  std.position.set(...sq);
  std.rotation.y = -fr;
  std.castShadow = true;
  g.add(std);
  const lamp = new T.PointLight('#ffe9c8', 0, 60, 1.1);
  lamp.position.set(0, 17, 0);
  g.add(lamp);
  // where a camera can stand: x toward the front, z to the side
  g.loc = (x, z, y) => {
    const q = put(x, z);
    return [q[0], y, q[2]];
  };
  g.me = me;
  g.set = (t) => {
    const room = t > 20.6;
    g.visible = t > 15;
    floorG.visible = room;
    be.visible = t > 21 && (t < 24.2 || t > 28);
    be.scale.setScalar(1);
    const dm = t > 29.2;
    dome.visible = dm;
    const sk = ease(30.0, 31.6, t);
    dome.scale.set(1, 1, 1);
    SM.opacity = 1;
    dome.geometry.setDrawRange(0, Infinity);
    if (dm) {
      const k = floor(sk * 30) * 216 * 12;
      dome.geometry.setDrawRange(0, k >= 30 * 216 * 12 ? Infinity : k);
    }
    AR.forEach((m, k) => {
      m.visible = t > 28.2 && room;
    });
    RB.forEach((q) => {
      const k = out(q.t0, q.t0 + q.d, t);
      q.m.visible = k > 0;
      q.m.geometry.setDrawRange(0, floor((k * q.n) / 6) * 6);
    });
    const gl = ease(31.7, 33.0, t);
    ring.visible = gold.visible = t > 30.9;
    const rs = max(0.01, pop(30.95, t, 0.5));
    ring.scale.set(rs, rs, rs);
    gold.scale.setScalar(rs);
    glassT.visible = t > 31.0;
    gm.color.setRGB(
      mix(0.42, 1.15, gl) * mix(1, 0.32, U.dusk.value),
      mix(0.62, 1.42, gl) * mix(1, 0.34, U.dusk.value),
      mix(0.9, 1.75, gl) * mix(1, 0.45, U.dusk.value),
    );
    gm.opacity = mix(0.35, 1, gl);
    shaft.material.uniforms.k.value = gl * (t < 44.4 ? 1 : 0);
    shaft.visible = t > 31.6 && t < 44.4;
    DR.forEach((G, k) => {
      const s = pop(17.75 + k * 0.09, t, 0.4) * (k === 8 ? 1 - ease(28.25, 28.7, t) * (1 - ease(33, 34, t)) : 1);
      G.visible = s > 0;
      G.scale.set(1, max(0.01, s), 1);
    });
    DG.emissiveIntensity = max(U.dusk.value * 1.5, 0.9 * sin(PI * cl((t - 20.5) / 1.7)));
    DG.opacity = mix(0.34, 0.72, U.dusk.value);
    one.grow(t);
    all.grow(t);
    if (t > 42) all.visible = true;
    std.visible = t > 28;
    const ins = t > 28.3 && t < 41.1;
    lamp.intensity = ins ? 95 : t > 44.3 && t < 52.4 ? 120 : 0;
    g.lampOn = ins;
  };
  return g;
}
