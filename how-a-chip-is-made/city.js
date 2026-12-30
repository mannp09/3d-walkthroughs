// Inside the chip: a street between rows of tiny switches, walls of copper wire rising floor after floor, and one speck of dust the size of a hill.
import { T, sin, cos, PI, TAU, D, min, max, abs, hypot, floor, cl, mix, ease, out, rng, join, rb, vc } from '../shared/kit.js';
import { noisy, metal, matte, glow, NO, boxes, bevel, flare, mat4 } from './look.js';
import { w, ws, we } from '../shared/player.js';
const V3 = T.Vector3;
// height, thickness, width and spacing of each floor of wires. Fine at the bottom, broad at the top
export const FLR = [
  [4.6, 0.8, 0.7, 1.9],
  [7.2, 0.9, 0.8, 2.1],
  [10.0, 1.0, 0.9, 2.4],
  [13.2, 1.2, 1.1, 2.9],
  [17, 1.5, 1.4, 3.6],
  [21.6, 1.9, 1.8, 4.6],
  [27.2, 2.4, 2.4, 6.0],
  [34, 3.2, 3.2, 7.8],
];
export const TOPY = 37.2,
  HOLE = [-3, TOPY, -34];
export function city(low) {
  const g = new T.Group(),
    R = rng(2024),
    X = low ? 30 : 40,
    Z0 = 16,
    Z1 = low ? -84 : -110,
    AV = 6.2;
  // the ground, then the switches: long fins with gates wrapped over them
  g.add(
    boxes(
      [{ at: [0, -1, -46], size: [X * 2 + 20, 2, 140], c: '#343940' }],
      bevel(new T.MeshStandardMaterial({ roughness: 0.28, metalness: 0.4 }), 0.1, [0.5, 0.5, 0.5, 0.12]),
    ),
  );
  const F = [],
    G = [],
    K = [],
    CN = [];
  for (const s0 of [-1, 1])
    for (let x0 = 2.95; x0 < X; x0 += 5.2) {
      const x = s0 * x0;
      for (const d of [-1.35, -0.45, 0.45, 1.35]) F.push({ at: [x + d, 0.6, (Z0 + Z1) / 2], size: [0.34, 1.2, Z0 - Z1], c: '#9ba2af' });
      for (let z = Z0 - 2; z > Z1; z -= 3.1) {
        if (abs(x) > 18 && z < -60 && low) continue;
        const j = R();
        if (j < 0.05) continue;
        G.push({ at: [x, 1.02, z], size: [4.1, 2.04, 1.05], c: j < 0.5 ? '#555b65' : '#656b75' });
        K.push({ at: [x, 2.12, z], size: [3.5, 0.16, 0.62], ph: R(), x, z });
        if (j < 0.75) CN.push({ at: [x + (j < 0.4 ? -0.9 : 0.9), 1.75, z - 1.55], size: [0.8, 1.5, 0.62], c: '#ffc27a' });
      }
    }
  const GM = (o) => new T.MeshStandardMaterial({ roughness: 0.24, metalness: 0.55, ...o });
  g.add(
    boxes(F, bevel(GM({ color: '#ffffff' }), 0.09, [0.8, 0.8, 0.8, 0.1]), { cast: !low }),
    boxes(G, bevel(GM(), 0.16, [0.9, 0.9, 0.9, 0.12])),
    boxes(CN, bevel(new T.MeshStandardMaterial({ metalness: 1, roughness: 0.3 }), 0.12, [1.4, 1.4, 1.4, 0.12])),
  );
  // each switch lights up when it is on. The pulses run down the street
  const n = K.length,
    kg = boxes(
      K.map((k) => ({ ...k, c: '#ffffff' })),
      (() => {
        const m = new T.MeshBasicMaterial({ color: '#ffffff' });
        m.onBeforeCompile = (s) => {
          s.uniforms.t = g.T = { value: 0 };
          s.vertexShader =
            'attribute vec3 aK;varying float on;uniform float t;\n' +
            s.vertexShader.replace(
              '#include <begin_vertex>',
              '#include <begin_vertex>\nfloat u=fract(aK.x+t*(.55+.35*fract(aK.x*7.)));on=smoothstep(.0,.06,u)*(1.-smoothstep(.38,.5,u));',
            );
          s.fragmentShader =
            'varying float on;\n' +
            s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(vec3(.03,.06,.10),vec3(.16,.85,1.5),on);');
        };
        return m;
      })(),
      { cast: false, recv: false },
    );
  kg.geometry = kg.geometry.clone();
  kg.geometry.setAttribute('aK', new T.InstancedBufferAttribute(new Float32Array(K.flatMap((k) => [k.ph, 0, 0])), 3));
  g.add(kg);
  // pools of light on the street under the live switches
  // the wires. Odd floors run along the street, even floors run across it, stopping at its edge
  const W = [],
    V = [],
    cu = ['#f59a62', '#ffae78', '#ea8a54', '#ffba8c'];
  FLR.forEach(([y, h, wd, p], f) => {
    const al = f % 2 === 0;
    if (al) {
      for (const s of [-1, 1])
        for (let x = AV + wd / 2 + 0.3; x < X; x += p) {
          let z = Z0 - R() * 3;
          while (z > Z1) {
            const l = min(z - Z1, (16 + R() * 46) * (1 + f * 0.12));
            W.push({ at: [s * x, y + h / 2, z - l / 2], size: [wd, h, l], c: cu[floor(R() * 4)] });
            z -= l + wd * 1.1;
          }
        }
    } else
      for (const s of [-1, 1])
        for (let z = Z0 - wd; z > Z1; z -= p) {
          if (R() < 0.07) continue;
          const a = AV + (R() < 0.7 ? 0 : p * R() * 1.6),
            b = X - R() * 4;
          W.push({ at: [(s * (a + b)) / 2, y + h / 2, z], size: [b - a, h, wd], c: cu[floor(R() * 4)] });
        }
    // a few bridges, far down the street
    if (!al && f > 0)
      for (const z of [-62 - f * 4, -86 - f * 2]) {
        W.push({ at: [0, y + h / 2, z], size: [AV * 2 + 4, h, wd], c: cu[f % 4] });
      }
    // posts between floors
    const y0 = f ? FLR[f - 1][0] + FLR[f - 1][1] : 3.2,
      nv = floor((low ? 90 : 170) / (1 + f * 0.45));
    for (let i = 0; i < nv; i++) {
      const s = R() < 0.5 ? -1 : 1,
        x = AV + wd / 2 + 0.3 + floor(R() * 5) * p,
        z = Z0 - 1 - floor((R() * (Z0 - Z1 - 6)) / p) * p;
      V.push({ at: [s * x, (y0 + y) / 2, z], size: [wd * 0.72, y - y0 + 0.1, wd * 0.72], c: '#f4b98a' });
    }
  });
  const CU = bevel(new T.MeshStandardMaterial({ metalness: 1, roughness: 0.27, emissive: '#7a2c10', emissiveIntensity: 0.14 }), 0.2, [0.5, 0.5, 0.5, 0.12]);
  const wm = boxes(W, CU, { cast: !low }),
    vm = boxes(V, CU);
  g.add(wm, vm);
  // dark plates of glass between floors, so the walls do not read as empty
  const PL = [];
  FLR.forEach(([y, h], f) => {
    const y0 = f ? FLR[f - 1][0] + FLR[f - 1][1] : 3.0;
    for (const s of [-1, 1])
      PL.push({ at: [(s * (X + AV + 5)) / 2, (y0 + y) / 2, (Z0 + Z1) / 2], size: [X - AV - 5, max(0.3, (y - y0) * 0.55), Z0 - Z1 - 1], c: '#1a2a46' });
  });
  g.add(boxes(PL, bevel(new T.MeshStandardMaterial({ roughness: 0.4, metalness: 0.3 }), 0.1, [0.3, 0.3, 0.3, 0.1]), { cast: false }));
  // light racing along the lowest wires
  const np = low ? 50 : 120,
    PG = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), glow('#ffd9a0', 2.4, { transparent: true, blending: T.AdditiveBlending, depthWrite: false }), np),
    pd = [];
  for (let i = 0; i < np; i++) {
    const f = (i % 3) * 2,
      [y, h, wd, p] = FLR[f],
      s = i % 2 ? 1 : -1;
    pd.push([s * (AV + wd / 2 + 0.3 + (i % 3 ? 0 : p)), y + h + 0.03, wd, R(), 0.1 + R() * 0.16]);
  }
  PG.frustumCulled = false;
  g.add(PG);
  // the speck: a ragged clump of fibres and crumbs
  const DU = new T.Group();
  {
    const q = new T.IcosahedronGeometry(1, low ? 16 : 28),
      p = q.attributes.position,
      v = new V3(),
      h = (x, y, z) =>
        sin(x * 3.1 + 1) * sin(y * 2.7 + 2) * sin(z * 3.3 + 0.5) * 0.24 +
        sin(x * 7.3 + y * 3) * sin(z * 6.1 + y * 5.2) * 0.12 +
        sin(x * 15 + z * 4) * sin(y * 14 + x * 3) * 0.06 +
        sin(x * 27 + y * 9) * sin(z * 25 - x * 8) * 0.035 +
        abs(sin(x * 4.6 + z * 5.5 + y * 2)) * -0.16;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const k = 1 + h(v.x, v.y, v.z);
      p.setXYZ(i, v.x * k * 1.22, v.y * k * 0.9, v.z * k);
    }
    q.computeVertexNormals();
    {
      const n = q.attributes.normal,
        J = {};
      for (let i = 0; i < p.count; i++) {
        const k = [p.getX(i), p.getY(i), p.getZ(i)].map((x) => x.toFixed(3)).join(),
          o = J[k] || (J[k] = [0, 0, 0]);
        o[0] += n.getX(i);
        o[1] += n.getY(i);
        o[2] += n.getZ(i);
      }
      for (let i = 0; i < p.count; i++) {
        const o = J[[p.getX(i), p.getY(i), p.getZ(i)].map((x) => x.toFixed(3)).join()],
          l = hypot(...o) || 1;
        n.setXYZ(i, o[0] / l, o[1] / l, o[2] / l);
      }
    }
    const m = new T.Mesh(q, matte('#a58d74', 0.96, {}, [2.6, 2.6, 2.6, 0.42]));
    m.castShadow = m.receiveShadow = true;
    DU.add(m);
    const L = [];
    for (let i = 0; i < 64; i++) {
      const a = R() * TAU,
        b = R() * PI,
        P = [];
      let x = cos(a) * sin(b) * 0.8,
        y = cos(b) * 0.7,
        z = sin(a) * sin(b) * 0.8,
        dx = x,
        dy = y,
        dz = z;
      for (let k = 0; k < 7; k++) {
        P.push(new V3(x, y, z));
        x += dx * 0.18;
        y += dy * 0.18;
        z += dz * 0.18;
        dx = dx * 0.88 + (R() - 0.5) * 0.9;
        dy = dy * 0.88 + (R() - 0.5) * 0.9;
        dz = dz * 0.88 + (R() - 0.5) * 0.9;
      }
      const t = new T.TubeGeometry(new T.CatmullRomCurve3(P), 30, 0.006 + R() ** 2 * 0.018, 5);
      t.deleteAttribute('uv');
      L.push({ g: t, c: ['#c9b59a', '#8e7a64', '#d8cbb8'][i % 3] });
    }
    const f = new T.Mesh(join(L), vc({ roughness: 0.9 }));
    f.castShadow = true;
    DU.add(f);
  }
  DU.scale.setScalar(15);
  g.add(DU);
  const nc = low ? 50 : 110,
    CR = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), matte('#a58d74', 0.95, { flatShading: true }, [1, 1, 1, 0.2]), nc),
    cd = [];
  for (let i = 0; i < nc; i++) cd.push([R() * TAU, 0.4 + R(), R(), R() * 6]);
  CR.castShadow = true;
  CR.frustumCulled = false;
  g.add(CR);
  const td = w(10, 'speck'),
    tl = w(10, 'could') - 0.12;
  g.set = (t) => {
    if (g.T) g.T.value = t;
    pd.forEach(([x, y, wd, p, v], i) => {
      const u = (p + t * v) % 1;
      mat4(PG, i, x, y, mix(Z0, Z1, u), wd * 0.4, 0.05, 2.4);
    });
    PG.instanceMatrix.needsUpdate = true;
    const f = cl((t - td + 0.55) / (tl - td + 0.55)),
      y = mix(TOPY + 84, TOPY + 10.6, f * f * 0.6 + f * 0.4),
      b = t > tl ? 0.9 * abs(sin((t - tl) * 7)) * Math.exp(-(t - tl) * 4.5) : 0;
    DU.visible = t > td - 0.6;
    DU.position.set(HOLE[0] + (1 - f) * 7, y + b, HOLE[2]);
    DU.rotation.set(f * 1.3 + 0.03 * (t - tl) * (t > tl ? 1 : 0), f * 0.9, f * 0.5);
    for (let i = 0; i < nc; i++) {
      const [a, v, s, q] = cd[i],
        u = t - tl;
      if (u < 0) {
        mat4(CR, i, 0, -99, 0, 0);
        continue;
      }
      const d = 9 + v * 13 * out(0, 1.1, u),
        yy = TOPY + 0.3 + max(0, v * 13 * u - 20 * u * u);
      mat4(CR, i, HOLE[0] + cos(a) * d, yy, HOLE[2] + sin(a) * d, 0.25 + s * s * 1.1, 0.25 + s * s * 0.8, 0.25 + s * s, q + min(u, 0.8) * 6, q, 0);
    }
    CR.instanceMatrix.needsUpdate = true;
    CR.visible = t > tl;
  };
  return g;
}
