// The clean room, in metres: a long bay of machines, people in white suits, air falling from the ceiling, wafer carriers on rails, and one window onto the dusty world outside.
import { T, sin, cos, PI, TAU, D, min, max, abs, floor, cl, mix, ease, rng, join, rb, vc, B, C, many, forest } from '../shared/kit.js';
import { noisy, metal, matte, glow, boxes, bevel, flare, mat4, beamMat } from './look.js';
import { suits } from './bar.js';
import { w, ws, we } from '../shared/player.js';
const V3 = T.Vector3;
export const ZB = -48,
  ZY = -23,
  WZ = [-15.2, -9.2]; // the far wall, where the light turns yellow, the window
export function room(low) {
  const g = new T.Group(),
    R = rng(616),
    X = 3.3;
  // the floor: white tiles full of small holes, so the air can leave
  {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#dfe6ee';
    x.fillRect(0, 0, 256, 256);
    x.fillStyle = '#8795a8';
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 12; j++) {
        x.beginPath();
        x.arc(20 + i * 19.6, 20 + j * 19.6, 4.6, 0, 7);
        x.fill();
      }
    x.strokeStyle = '#aab6c4';
    x.lineWidth = 5;
    x.strokeRect(0, 0, 256, 256);
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(24, 100);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    const m = new T.Mesh(new T.PlaneGeometry(14.4, 60), new T.MeshStandardMaterial({ map: t, roughness: 0.22, metalness: 0.05 }));
    m.rotation.x = -PI / 2;
    m.position.set(0, 0, -20);
    m.receiveShadow = true;
    g.add(m);
  }
  // walls, ceiling frame and the bright filter panels
  const Q = [],
    P = [],
    TL = [],
    GW = [],
    LMP = [],
    yel = (z) => z < ZY;
  const wall = '#d5dee8';
  for (const s of [-1, 1])
    for (let z = 9; z > ZB; z -= 3) {
      const win = s > 0 && z - 1.5 < WZ[1] && z - 1.5 > WZ[0];
      if (win) continue;
      Q.push({ at: [s * (X + 3.6), 2.4, z - 1.5], size: [0.3, 4.8, 2.98], c: wall });
    }
  for (const z of WZ) Q.push({ at: [X + 1.85, 2.4, z + (z === WZ[0] ? -0.2 : 0.2)], size: [3.9, 4.8, 0.34], c: wall });
  Q.push({ at: [X + 0.1, 0.35, -12.2], size: [0.34, 0.7, 6.2], c: wall }, { at: [X + 0.1, 4.4, -12.2], size: [0.34, 0.9, 6.2], c: wall });
  for (const z of [-14.98, -13.15, -11.25, -9.42]) Q.push({ at: [X + 0.1, 2.4, z], size: [0.2, 3.6, 0.12], c: '#6d7d92' });
  Q.push({ at: [0, 2.4, ZB], size: [14.6, 4.8, 0.3], c: wall }, { at: [0, 2.4, 9.6], size: [14.6, 4.8, 0.3], c: wall });
  for (let z = 9; z > ZB; z -= 1.5)
    for (let i = -2; i <= 2; i++) {
      P.push({ at: [i * 1.36, 4.78, z - 0.75], size: [1.22, 0.06, 1.36], c: yel(z - 0.75) ? '#ffd34f' : '#ffffff' });
    }
  for (let z = 9; z > ZB; z -= 1.5) Q.push({ at: [0, 4.72, z], size: [14, 0.1, 0.1], c: '#b9c5d2' });
  for (let i = -2; i <= 3; i++) Q.push({ at: [(i - 0.5) * 1.36, 4.72, -19.5], size: [0.1, 0.1, 58], c: '#b9c5d2' });
  for (const s of [-1, 1]) Q.push({ at: [s * 5.1, 4.76, -19.5], size: [3.4, 0.12, 58], c: '#c6d0dc' });
  // a clear screen where the yellow room begins
  Q.push(
    { at: [0, 3.1, ZY], size: [6.6, 0.12, 0.12], c: '#6d7d92' },
    { at: [-1.5, 1.55, ZY], size: [0.09, 3.1, 0.09], c: '#6d7d92' },
    { at: [1.5, 1.55, ZY], size: [0.09, 3.1, 0.09], c: '#6d7d92' },
  );
  // the machines
  const T0 = (s, z, l, k) => {
      const x = s * (X + 1.5),
        f = s * (X + 0.06),
        y = yel(z),
        c = ['#eef2f6', '#e2e8ef', '#d6dfe8'][k % 3],
        h = 2.5 + 0.25 * (k % 3);
      TL.push(
        { at: [x, h / 2 + 0.08, z], size: [2.86, h, l - 0.16], c },
        { at: [x, 0.1, z], size: [2.9, 0.2, l - 0.1], c: '#4c5b70' },
        { at: [x + s * 0.2, h + 0.3, z], size: [2.1, 0.5, l * 0.7], c: '#b4c0ce' },
      );
      TL.push({ at: [f - s * 0.02, 1.75, z + l * 0.18], size: [0.1, 1.0, l * 0.42], c: '#26364c' });
      GW.push({ at: [f - s * 0.075, 1.75, z + l * 0.18], size: [0.03, 0.84, l * 0.42 - 0.14], c: y ? '#ffb52e' : k % 2 ? '#7fc6ff' : '#b9e2ff' });
      // the port where a carrier docks
      for (const o of k % 2 ? [-0.28, -0.06] : [-0.25]) {
        const zz = z + o * l;
        TL.push(
          { at: [f - s * 0.22, 0.92, zz], size: [0.5, 0.12, 0.5], c: '#8b9bb0' },
          { at: [f - s * 0.22, 0.45, zz], size: [0.34, 0.86, 0.34], c: '#c3cdd9' },
        );
        if (R() < 0.8) FP.push([f - s * 0.24, 0.98, zz]);
      }
      LMP.push(
        { at: [x - s * 0.9, h + 0.72, z + l * 0.36], size: [0.09, 0.16, 0.09], c: '#4dff9a' },
        { at: [x - s * 0.9, h + 0.89, z + l * 0.36], size: [0.09, 0.16, 0.09], c: k % 3 ? '#4a3a10' : '#ffc53d' },
      );
      TL.push({ at: [x - s * 0.9, h + 0.58, z + l * 0.36], size: [0.04, 0.4, 0.04], c: '#7d8ca0' });
      TL.push({ at: [f - s * 0.03, 1.35, z - l * 0.42], size: [0.06, 0.44, 0.36], c: '#1f2c40' });
      GW.push({ at: [f - s * 0.07, 1.35, z - l * 0.42], size: [0.02, 0.36, 0.28], c: '#8fd8ff' });
    },
    FP = [];
  let k = 0;
  for (const s of [-1, 1])
    for (let z = 7.4; z > ZB + 2; z -= 4) {
      k++;
      if (s > 0 && z < WZ[1] + 2.2 && z > WZ[0] - 2.2) continue;
      T0(s, z, 3.86, k + (s > 0 ? 1 : 0));
    }
  g.add(
    boxes(Q, bevel(new T.MeshStandardMaterial({ roughness: 0.5 }), 0.02, [1.5, 1.5, 1.5, 0.04])),
    boxes(TL, bevel(new T.MeshStandardMaterial({ roughness: 0.28, metalness: 0.12 }), 0.045, [1.2, 1.2, 1.2, 0.05])),
  );
  g.add(
    boxes(P, glow('#ffffff', 1.25), { cast: false, recv: false }),
    boxes(GW, glow('#ffffff', 1.05), { cast: false, recv: false }),
    boxes(LMP, glow('#ffffff', 1.4), { cast: false, recv: false }),
  );
  // wafer carriers: smoked amber boxes with the wafers just showing
  const foup = join([
      { g: rb(0.4, 0.34, 0.4, 0.06, 0.02), c: '#e8a24a' },
      { g: rb(0.43, 0.03, 0.43, 0.05, 0.01), c: '#5b4326', at: [0, 0.33, 0] },
      { g: rb(0.16, 0.05, 0.16, 0.02, 0.01), c: '#3a4454', at: [0, 0.36, 0] },
      ...Array.from({ length: 7 }, (_, i) => ({ g: rb(0.408, 0.012, 0.32, 0.02, 0.004), c: '#8c5c22', at: [0, 0.06 + i * 0.037, 0] })),
    ]),
    fm = vc({ roughness: 0.22, metalness: 0.1 });
  g.add(
    many(
      foup,
      fm,
      FP.map((p) => ({ p, a: 0 })),
    ),
  );
  // the rails and what rides them
  {
    const r = [];
    for (const s of [-1, 1]) for (const o of [-0.12, 0.12]) r.push({ at: [s * 1.75 + o, 4.28, -19.5], size: [0.07, 0.12, 58], c: '#c9d3de' });
    for (let z = 8; z > ZB; z -= 3)
      for (const s of [-1, 1])
        r.push({ at: [s * 1.75, 4.5, z], size: [0.4, 0.08, 0.08], c: '#9aa8b8' }, { at: [s * 1.75, 4.62, z], size: [0.06, 0.3, 0.06], c: '#9aa8b8' });
    g.add(boxes(r, bevel(new T.MeshStandardMaterial({ roughness: 0.3, metalness: 0.5 }), 0.02)));
  }
  const car = join([
      { g: rb(0.62, 0.26, 0.5, 0.08, 0.03), c: '#f3f6fa', at: [0, 0.62, 0] },
      { g: rb(0.5, 0.06, 0.46, 0.05, 0.02), c: '#3b8fe0', at: [0, 0.56, 0] },
      { g: B(0.05, 0.24, 0.05), c: '#9aa8b8', at: [0.2, 0.45, 0.17] },
      { g: B(0.05, 0.24, 0.05), c: '#9aa8b8', at: [-0.2, 0.45, -0.17] },
      { g: rb(0.44, 0.05, 0.44, 0.04, 0.015), c: '#5b6b80', at: [0, 0.36, 0] },
    ]),
    NC = 9,
    CL = [];
  for (let i = 0; i < NC; i++) CL.push({ p: [0, 0, 0], a: PI / 2 });
  const c1 = many(car, vc({ roughness: 0.35 }), CL),
    c2 = many(foup, fm, CL);
  g.add(c1, c2);
  // the glass, and the air outside with everything that floats in it
  const gl = new T.Mesh(
    new T.PlaneGeometry(5.6, 3.4),
    new T.MeshStandardMaterial({ color: '#cfe6ff', roughness: 0.03, transparent: true, opacity: 0.1, envMapIntensity: 1.4, depthWrite: false }),
  );
  gl.rotation.y = -PI / 2;
  gl.position.set(X + 0.08, 2.3, -12.2);
  gl.renderOrder = 7;
  g.add(gl);
  {
    const gr = new T.Mesh(new T.PlaneGeometry(400, 400), matte('#8c9a55', 0.95, {}, [0.6, 0.6, 0.6, 0.3]));
    gr.rotation.x = -PI / 2;
    gr.position.set(207, -0.1, -12);
    g.add(gr);
    const L = [];
    for (let i = 0; i < 34; i++) {
      const x = 20 + R() * 60,
        z = -12 + (R() - 0.5) * (x * 1.5);
      L.push({ p: [x, -0.2, z], s: 0.8 + R() * 0.8 });
    }
    g.add(forest(L));
    const pt = new T.Mesh(new T.PlaneGeometry(3, 60), matte('#c9b48a', 0.95, {}, [2, 2, 2, 0.2]));
    pt.rotation.x = -PI / 2;
    pt.position.set(11, -0.07, -12);
    g.add(pt);
  }
  const nm = low ? 900 : 2200,
    MO = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshBasicMaterial({ color: new T.Color('#ffe0a0').multiplyScalar(1.25) }), nm),
    md = [],
    cc = new T.Color();
  for (let i = 0; i < nm; i++) {
    md.push([X + 0.5 + R() ** 1.4 * 9, R() * 4.4, 0, R() * TAU, 0.007 + R() ** 3 * 0.034]);
    md[i][2] = -12.2 + (R() - 0.5) * (4.6 + max(0, md[i][0] - X - 6.5) * 4);
    MO.setColorAt(i, cc.set(['#ffffff', '#ffd9a0', '#c9a878', '#fff0cf'][i % 4]));
  }
  MO.frustumCulled = false;
  g.add(MO);
  {
    const hz = new T.Mesh(
      new T.PlaneGeometry(40, 14),
      new T.MeshBasicMaterial({ color: '#e8b070', transparent: true, opacity: 0.26, depthWrite: false, fog: false }),
    );
    hz.rotation.y = -PI / 2;
    hz.position.set(X + 14, 5, -12.2);
    hz.renderOrder = 2;
    g.add(hz);
  }
  // air falling: faint streaks, and the few specks it carries out through the floor
  const na = low ? 90 : 190,
    AM = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: 'varying float z,u;void main(){u=uv.y;vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}',
      fragmentShader: 'varying float z,u;void main(){gl_FragColor=vec4(vec3(.62,.80,1.)*.42*smoothstep(2.5,6.,z)*sin(u*3.1416),1.);}',
    }),
    AS = new T.InstancedMesh(new T.PlaneGeometry(0.012, 1), AM, na),
    ad = [];
  for (let i = 0; i < na; i++) ad.push([(R() * 2 - 1) * 3.1, 8 - R() * 44, R(), 0.5 + R() * 0.7, R() * PI]);
  AS.frustumCulled = false;
  AS.renderOrder = 6;
  g.add(AS);
  const ns = 36,
    SP = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), matte('#7d6a55', 0.9), ns),
    sd = [];
  for (let i = 0; i < ns; i++) sd.push([(R() * 2 - 1) * 2.4, 4 - R() * 12, R(), R() * 6]);
  SP.frustumCulled = false;
  g.add(SP);
  // people at work
  const wk = suits('walk', [
      { p: [0.9, 0, -12.5], a: PI / 2 },
      { p: [1.0, 0, -20], a: -PI / 2 },
      { p: [-1.1, 0, -31], a: PI / 2 },
    ]),
    rc = suits('reach', [
      { p: [-2.55, 0, -5.6], a: PI },
      { p: [2.5, 0, -3.4], a: 0 },
      { p: [-2.5, 0, -17.4], a: PI },
      { p: [2.5, 0, -27.4], a: 0 },
      { p: [-2.5, 0, -34], a: PI },
    ]),
    sd2 = suits('stand', [
      { p: [2.35, 0, -14.2], a: 0.35 },
      { p: [1.5, 0, -18.6], a: PI * 0.8 },
      { p: [0.5, 0, -36], a: PI / 2 },
    ]);
  g.add(wk, rc, sd2);
  const z0 = wk.L.map((l) => l.p[2]);
  g.set = (t) => {
    const u = t - w(10, 'so');
    wk.L.forEach((l, i) => {
      const d = i === 1 ? 1 : -1;
      l.p = [l.p[0], 0.02 * abs(sin(t * 6 + i)), z0[i] + d * u * 1.05];
    });
    wk.move();
    for (let i = 0; i < NC; i++) {
      const s = i % 2 ? 1 : -1,
        z = 6 - ((((i * 6.1 + u * (s > 0 ? 2.6 : -2.2)) % 54) + 54) % 54),
        p = { p: [s * 1.75, 3.46, z] };
      CL[i].p = p.p;
      c1.put(i);
      c2.put(i);
    }
    c1.instanceMatrix.needsUpdate = c2.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < na; i++) {
      const [x, z, p, v, a] = ad[i],
        y = 4.7 - ((t * 0.9 * v + p) % 1) * 4.7;
      mat4(AS, i, x, y, z, 1, 0.35 + 0.5 * v, 1, 0, 0, 0);
    }
    AS.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < ns; i++) {
      const [x, z, p, q] = sd[i],
        k = (t * 0.34 + p) % 1;
      mat4(SP, i, x + 0.1 * sin(k * 7 + q), 4.5 * (1 - k) ** 1.1 - 0.05, z, 0.004 + 0.005 * sin(q) ** 2);
    }
    SP.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < nm; i++) {
      const [x, y, z, a, s] = md[i];
      mat4(
        MO,
        i,
        x + 0.35 * sin(t * 0.5 + a),
        y + 0.22 * sin(t * 0.7 + a * 3),
        z + 0.4 * sin(t * 0.35 + a * 2) + ((0.25 * t) % 1) * 0.0,
        s,
        s * 0.8,
        s,
        a + t,
        a,
        0,
      );
    }
    MO.instanceMatrix.needsUpdate = true;
  };
  return g;
}
