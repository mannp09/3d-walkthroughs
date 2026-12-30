// The villagers: women in long skirts and veils, some with a pot on the head, men in turbans and white cloth. One draw call for each kind, two cloth colours each.
import { T, sin, cos, PI, TAU, min, max, floor, cl, mix, join, S as BALL, C } from '../shared/kit.js';
// a light rounded bar and ball, since there are hundreds of people
const S = (r, n = 10) => (n < 9 ? new T.IcosahedronGeometry(r, 1) : BALL(r, min(n, 11))),
  limb = (a, b, r, r2 = r) => {
    const A = new T.Vector3(...a),
      d = new T.Vector3(...b).sub(A),
      L = max(0.001, d.length()),
      g = new T.CapsuleGeometry(r, L, 1, 7),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = mix(r2 / r, 1, cl(0.5 - p.getY(i) / L));
      p.setX(i, p.getX(i) * k);
      p.setZ(i, p.getZ(i) * k);
    }
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()));
    g.translate(...A.addScaledVector(d, 0.5).toArray());
    return g;
  };
const lathe = (p, n = 14, a = 0, b = TAU) =>
  new T.LatheGeometry(
    p.map((q) => new T.Vector2(...q)),
    n,
    a,
    b,
  );
export const potG = lathe(
  [
    [0.001, 0],
    [0.09, 0.005],
    [0.165, 0.08],
    [0.18, 0.16],
    [0.13, 0.245],
    [0.075, 0.275],
    [0.085, 0.3],
    [0.11, 0.325],
    [0.1, 0.335],
    [0.07, 0.31],
  ],
  11,
);
// part: 0 first cloth, 1 second cloth, 2 as painted. sw: how it swings when walking [amount, height it hangs from]
function fig(L) {
  const g = join(L.map(({ g, c, at, r, s }) => ({ g, c, at, r, s }))),
    a = [],
    b = [];
  for (const p of L) {
    const n = p.g.index ? p.g.index.count : p.g.attributes.position.count,
      [q, h] = p.sw || [0, 1];
    for (let i = 0; i < n; i++) {
      a.push(p.k ?? 2);
      b.push(q, h);
    }
  }
  g.setAttribute('aK', new T.Float32BufferAttribute(a, 1));
  g.setAttribute('aS', new T.Float32BufferAttribute(b, 2));
  return g;
}
const SK = '#9a6544',
  arm = (e, h, z, sw, k, c = SK) => [
    { g: limb([0, 1.27 * k, z * 0.17], e, 0.048, 0.04), k: c === SK ? 0 : 2, c: c === SK ? '#fff' : c, sw },
    { g: limb(e, h, 0.038, 0.03), c: SK, sw },
    { g: S(0.04, 8), c: SK, at: h, sw },
  ];
const ARMS = {
  walk: [
    [0.02, 1.04, 0.24],
    [0.12, 0.82, 0.22],
    [-0.02, 1.04, -0.24],
    [0.06, 0.82, -0.22],
  ],
  pot: [
    [0.02, 1.04, 0.24],
    [0.1, 0.82, 0.22],
    [0.1, 1.5, -0.3],
    [0.05, 1.74, -0.14],
  ],
  reach: [
    [0.2, 1.45, 0.21],
    [0.27, 1.8, 0.17],
    [0.2, 1.45, -0.21],
    [0.27, 1.8, -0.17],
  ],
  pull: [
    [0.26, 1.1, 0.2],
    [0.48, 1.24, 0.05],
    [0.26, 1.02, -0.2],
    [0.46, 1.06, -0.04],
  ],
  dig: [
    [0.26, 1.02, 0.18],
    [0.5, 0.92, 0.06],
    [0.26, 1.05, -0.2],
    [0.44, 1.1, -0.04],
  ],
};
const arms = (p, up = 0) => {
  const [a, b, c, d] = ARMS[p].map((q) => [q[0], q[1] + up, q[2]]),
    w = p === 'walk' ? 0.5 : 0,
    k = (1.27 + up) / 1.27;
  return [...arm(a, b, 1, [w, 1.25 + up], k), ...arm(c, d, -1, [p === 'walk' ? -w : 0, 1.25 + up], k)];
};
const wHead = (y, x = 0) => [
  { g: S(0.1, 12), c: SK, at: [x + 0.02, y, 0], s: [1, 1.15, 0.92] },
  { g: new T.SphereGeometry(0.128, 12, 8, PI + 0.95, TAU - 1.9), k: 1, at: [x - 0.005, y + 0.02, 0], s: [1, 1.12, 1] },
  {
    g: lathe(
      [
        [0.118, y + 0.06],
        [0.14, y - 0.12],
        [0.2, y - 0.28],
        [0.215, y - 0.6],
        [0.205, y - 0.82],
      ],
      10,
      PI / 2 + 1.05,
      TAU - 2.1,
    ),
    k: 1,
    at: [x, 0, 0],
  },
];
const woman = (p) => [
  {
    g: lathe(
      [
        [0.305, 0.03],
        [0.275, 0.22],
        [0.225, 0.55],
        [0.17, 0.86],
        [0.135, 1.02],
      ],
      14,
    ),
    k: 0,
    sw: [0.1, 1.0],
  },
  {
    g: lathe(
      [
        [0.311, 0.025],
        [0.311, 0.085],
        [0.296, 0.12],
      ],
      14,
    ),
    c: '#e2b04a',
    sw: [0.1, 1.0],
  },
  { g: limb([0, 1.0, 0], [0, 1.27, 0], 0.13, 0.145), k: 1, s: [0.85, 1, 1.08] },
  { g: C(0.05, 0.05, 0.12, 8), c: SK, at: [0, 1.38, 0] },
  ...wHead(1.5),
  { g: S(0.055, 8), c: '#241712', sw: [0.35, 1.0], at: [0.12, 0.045, 0.1] },
  { g: S(0.055, 8), c: '#241712', sw: [-0.35, 1.0], at: [-0.05, 0.045, -0.1] },
  ...arms(p),
  ...(p === 'pot'
    ? [
        { g: potG, c: '#b9683a', at: [0, 1.67, 0], s: [1.05, 1.05, 1.05] },
        { g: C(0.1, 0.1, 0.05, 12), c: '#7d3a2a', at: [0, 1.655, 0] },
      ]
    : []),
];
const mHead = (y, x = 0) => [
  { g: S(0.098, 12), c: SK, at: [x + 0.02, y, 0], s: [1, 1.18, 0.92] },
  { g: new T.TorusGeometry(0.088, 0.05, 5, 11), k: 1, at: [x, y + 0.09, 0], r: [PI / 2, 0.1, 0] },
  { g: S(0.1, 10), k: 1, at: [x - 0.01, y + 0.115, 0], s: [1, 0.75, 1] },
  { g: S(0.05, 8), k: 1, at: [x - 0.13, y + 0.06, 0] },
];
const man = (p) => [
  ...[1, -1].flatMap((s) => [
    { g: limb([0, 0.92, s * 0.075], [0.02, 0.48, s * 0.09], 0.098, 0.07), c: '#efe6d2', sw: [s * -0.55, 0.92] },
    { g: limb([0.02, 0.48, s * 0.09], [0, 0.09, s * 0.095], 0.055, 0.038), c: SK, sw: [s * -0.55, 0.92] },
    { g: S(0.058, 8), c: '#5b3520', at: [0.05, 0.045, s * 0.095], s: [1.7, 0.7, 0.75], sw: [s * -0.55, 0.92] },
  ]),
  {
    g: lathe(
      [
        [0.205, 0.62],
        [0.185, 0.86],
        [0.158, 1.05],
        [0.182, 1.3],
        [0.15, 1.44],
        [0.055, 1.49],
      ],
      12,
    ),
    k: 0,
    s: [0.82, 1, 1.08],
    sw: [0.05, 1.2],
  },
  { g: C(0.158, 0.158, 0.05, 12), k: 1, at: [0, 1.05, 0], s: [0.86, 1, 1.1] },
  { g: C(0.046, 0.05, 0.12, 8), c: SK, at: [0, 1.52, 0] },
  ...mHead(1.65),
  ...arms(p, 0.13),
];
const sitArms = (s) => [
  { g: limb([0, 0.62, s * 0.16], [0.12, 0.4, s * 0.24], 0.048, 0.042), k: 0 },
  { g: limb([0.12, 0.4, s * 0.24], [0.3, 0.3, s * 0.1], 0.038, 0.032), c: SK },
];
const wSit = () => [
    {
      g: lathe(
        [
          [0.46, 0.02],
          [0.42, 0.13],
          [0.27, 0.24],
          [0.15, 0.36],
        ],
        18,
      ),
      k: 0,
      at: [0.1, 0, 0],
      s: [1.05, 1, 1.05],
    },
    {
      g: lathe(
        [
          [0.468, 0.015],
          [0.462, 0.06],
        ],
        18,
      ),
      c: '#e2b04a',
      at: [0.1, 0, 0],
      s: [1.05, 1, 1.05],
    },
    { g: limb([0, 0.32, 0], [0, 0.62, 0], 0.13, 0.145), k: 1 },
    ...wHead(0.84),
    ...sitArms(1),
    ...sitArms(-1),
  ],
  mSit = () => [
    ...[1, -1].flatMap((s) => [
      { g: limb([0, 0.13, s * 0.1], [0.26, 0.13, s * 0.36], 0.1, 0.075), c: '#efe6d2' },
      { g: limb([0.26, 0.13, s * 0.36], [0.34, 0.07, -s * 0.04], 0.07, 0.05), c: '#efe6d2' },
    ]),
    {
      g: lathe(
        [
          [0.22, 0.06],
          [0.21, 0.24],
          [0.175, 0.42],
          [0.185, 0.62],
          [0.15, 0.72],
          [0.05, 0.77],
        ],
        16,
      ),
      k: 0,
    },
    ...mHead(0.94),
    ...sitArms(1),
    ...sitArms(-1),
  ];
const wCrouch = () => [
  {
    g: lathe(
      [
        [0.4, 0.02],
        [0.37, 0.2],
        [0.24, 0.4],
        [0.15, 0.46],
      ],
      18,
    ),
    k: 0,
  },
  {
    g: lathe(
      [
        [0.408, 0.015],
        [0.402, 0.07],
      ],
      18,
    ),
    c: '#e2b04a',
  },
  { g: limb([0.02, 0.42, 0], [0.22, 0.68, 0], 0.13, 0.14), k: 1 },
  ...wHead(0.86, 0.3),
  { g: limb([0.24, 0.66, 0.16], [0.42, 0.42, 0.18], 0.045, 0.04), k: 0 },
  { g: limb([0.42, 0.42, 0.18], [0.62, 0.2, 0.1], 0.036, 0.03), c: SK },
  { g: limb([0.24, 0.66, -0.16], [0.42, 0.42, -0.18], 0.045, 0.04), k: 0 },
  { g: limb([0.42, 0.42, -0.18], [0.62, 0.2, -0.1], 0.036, 0.03), c: SK },
  { g: potG, c: '#b9683a', at: [0.76, 0.0, 0], r: [0, 0, -0.45] },
];
const digger = () => [
  ...man('dig'),
  { g: limb([0.3, 1.36, -0.1], [0.92, 0.54, 0.06], 0.022), c: '#7a5634' },
  { g: C(0.03, 0.012, 0.34, 6), c: '#5a5550', at: [0.9, 0.48, 0.06], r: [0, 0, 0.75] },
];
export const CLOTH = ['#c23a2f', '#dc8a2a', '#cf4a72', '#ecb53a', '#2f7f8a', '#8a3a62', '#4c8f5e', '#dc5f38', '#a83252', '#e9cf74', '#4766a0', '#f0e2c4'],
  PALE = ['#f1ead9', '#e9dcc0', '#f6f1e4', '#d9c7a3', '#eadfca', '#cfd6cf'];
const KIND = {
  walkW: () => woman('walk'),
  potW: () => woman('pot'),
  walkM: () => man('walk'),
  reachM: () => man('reach'),
  pullM: () => man('pull'),
  dig: digger,
  sitW: wSit,
  sitM: mSit,
  fill: wCrouch,
};
const MAT = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, side: T.DoubleSide });
MAT.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float aK;attribute vec2 aS,iP;attribute vec3 iA,iB;')
    .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb*=aK<.5?iA:aK<1.5?iB:vec3(1.);')
    .replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\ntransformed.x+=sin(iP.x)*iP.y*aS.x*max(0.,aS.y-position.y);transformed.y+=abs(cos(iP.x))*iP.y*.05;',
    );
};
const MX = new T.Matrix4(),
  Q = new T.Quaternion(),
  E = new T.Euler(0, 0, 0, 'YXZ'),
  PV = new T.Vector3(),
  SV = new T.Vector3(),
  K = new T.Color(),
  HEX = {};
const rgb = (c) => HEX[c] || (K.set(c), (HEX[c] = [K.r, K.g, K.b]));
// each frame: begin(), add people, end()
export function folk(size) {
  const g = new T.Group(),
    P = {};
  for (const k in KIND) {
    const n = size[k] || 40,
      q = fig(KIND[k]()),
      A = (m) => {
        const a = new T.InstancedBufferAttribute(new Float32Array(n * m), m);
        a.setUsage(T.DynamicDrawUsage);
        return a;
      };
    q.setAttribute('iP', A(2));
    q.setAttribute('iA', A(3));
    q.setAttribute('iB', A(3));
    const I = new T.InstancedMesh(q, MAT, n);
    I.frustumCulled = false;
    I.castShadow = I.receiveShadow = true;
    I.instanceMatrix.setUsage(T.DynamicDrawUsage);
    I.max = n;
    P[k] = I;
    g.add(I);
  }
  g.begin = () => {
    for (const k in P) P[k].count = 0;
  };
  // a: which way they face, id: which clothes, ph and amp: how the legs swing, lean: bend forward
  g.add1 = (kind, x, y, z, a, id, { ph = 0, amp = 0, s = 1, lean = 0, c1, c2 } = {}) => {
    const I = P[kind];
    if (I.count >= I.max || s < 0.01) return;
    const i = I.count++,
      r = ((id * 7919) % 1009) / 1009,
      r2 = ((id * 3571 + 97) % 1013) / 1013,
      h = (0.89 + r * 0.08) * s,
      w = kind.at(-1) === 'W' || kind === 'fill';
    E.set(0, a, -lean);
    I.setMatrixAt(i, MX.compose(PV.set(x, y, z), Q.setFromEuler(E), SV.set(h, h, h)));
    const q = I.geometry.attributes,
      A = rgb(c1 || (w ? CLOTH[floor(r * 12)] : PALE[floor(r * 6)])),
      B = rgb(c2 || CLOTH[floor(r2 * 12)]);
    q.iA.setXYZ(i, ...A);
    q.iB.setXYZ(i, ...B);
    q.iP.setXY(i, ph, amp);
  };
  g.end = () => {
    for (const k in P) {
      const I = P[k],
        q = I.geometry.attributes;
      I.visible = I.count > 0;
      if (!I.count) continue;
      I.instanceMatrix.needsUpdate = q.iA.needsUpdate = q.iB.needsUpdate = q.iP.needsUpdate = true;
    }
  };
  return g;
}
