// The parts this palace is made of: scalloped arches, domes, little pavilions, windows, carved screens, balconies.
import { T, sin, cos, PI, TAU, min, max, abs, hypot, mix, cl, B, C, S as Sf, rb, limb as limbF, rng, floor } from '../shared/kit.js';
import { join, once } from './fast.js';
const V = (x, y) => new T.Vector2(x, y);
// lighter limbs and heads for people who are only ever seen small
let LITE = false;
const limb = (a, b, r = 0.05, r2 = r) => {
    if (!LITE) return limbF(a, b, r, r2);
    const A = new T.Vector3(...a),
      d = new T.Vector3(...b).sub(A),
      L = d.length(),
      g = new T.CylinderGeometry(r2, r, L + r * 0.9, 6, 1);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()));
    g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    return g;
  },
  S = (r, n) => Sf(r, LITE ? min(n, 8) : n);
// the scalloped arch, as a list of points from the left foot over the top to the right foot. n: scallops, d: how deep they bite, tip: the small point on top
export function cusp(w, h, { n = 9, d = 0.13, rise = w * 0.62, tip = 0.09, k = 4 } = {}) {
  const P = [V(-w / 2, 0)],
    sp = h - rise - tip * w;
  for (let i = 0; i <= n * k; i++) {
    const a = PI * (1 - i / (n * k)),
      f = 1 - d * (1 - abs(sin(n * a)) ** 0.7),
      q = 0.5 + 0.5 * cos((a - PI / 2) * 2);
    P.push(V((w / 2) * cos(a) * f, sp + rise * sin(a) * f + tip * w * max(0, 1 - abs(cos(a)) * 4) ** 1.5 * q));
  }
  P.push(V(w / 2, 0));
  return P;
}
// a plain round or pointed arch
export function round(w, h, { rise = w / 2, n = 14, pt = 0 } = {}) {
  const P = [V(-w / 2, 0)];
  for (let i = 0; i <= n; i++) {
    const a = PI * (1 - i / n);
    P.push(V((w / 2) * cos(a), h - rise + rise * sin(a) * (1 - pt * abs(cos(a)) * 0.5)));
  }
  P.push(V(w / 2, 0));
  return P;
}
const ext = (s, d, z = 0) => {
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 6 });
  g.translate(0, 0, z - d / 2);
  return g;
};
// a piece of wall W by H with that opening cut in it, d thick, centred on z
export const wall = (P, W, H, d = 0.6) => {
  const s = new T.Shape();
  s.moveTo(-W / 2, 0);
  s.lineTo(-W / 2, H);
  s.lineTo(W / 2, H);
  s.lineTo(W / 2, 0);
  for (let i = P.length - 1; i >= 0; i--) s.lineTo(P[i].x, P[i].y);
  return ext(s, d);
};
// the raised edge around an opening
export const trim = (P, t, d, rn = 16) => {
  const h = max(...P.map((p) => p.y)),
    w = P.at(-1).x * 2,
    s = new T.Shape(),
    o = [];
  const kx = (w + 2 * t) / w,
    ky = (h + t) / h;
  const R = round(w + 2 * t, h + t * 1.6, { rise: min(h * 0.9, w * 0.62 + t * 1.6), n: rn, pt: 0.12 });
  R.forEach((p, i) => (i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y)));
  for (let i = P.length - 1; i >= 0; i--) s.lineTo(P[i].x, P[i].y);
  return ext(s, d);
};
export const fill = (P, z = 0) => {
  const g = new T.ShapeGeometry(new T.Shape(P));
  g.translate(0, 0, z);
  return g;
};
export const shape = (P) => new T.Shape(P);
// the arch used to open one place inside another, about 2 wide around the middle
export const DOOR = (() => {
  const P = cusp(1.9, 2.5, { n: 9, d: 0.12 });
  return new T.Shape(P.map((p) => V(p.x, p.y - 1.2)));
})();
const lathe = (L, n) => {
  const g = new T.LatheGeometry(
    L.map((p) => V(...p)),
    n,
  );
  return g;
};
// a dome one across and about one high, standing on y 0, with a finial. rib: how many ribs
export function dome(n = 28, rib = 0, fin = 1, p = 1) {
  const L = [
      [0.54, 0],
      [0.56, 0.035],
      [0.53, 0.07],
      [0.485, 0.085],
    ],
    m = n > 24 ? 11 : 7;
  for (let i = 0; i <= m; i++) {
    const a = i / m,
      x = (a * PI) / 2;
    L.push([0.5 * cos(x) ** (0.78 * p) * (1 + 0.05 * sin(a * PI) * (1 - a)), 0.1 + 0.52 * sin(x) ** 0.95 + a ** 5 * 0.05]);
  }
  const g = lathe(L, n);
  if (rib) {
    const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        z = P.getZ(i),
        y = P.getY(i),
        r = hypot(x, z);
      if (y > 0.09 && r > 0.04) {
        const k = 1 + 0.028 * (abs(cos((Math.atan2(z, x) * rib) / 2)) - 0.6);
        P.setX(i, x * k);
        P.setZ(i, z * k);
      }
    }
    g.computeVertexNormals();
  }
  const top = 0.655,
    f = n > 24 ? 12 : 7,
    Q = [
      { g },
      { g: C(0.05, 0.13, 0.05, f), at: [0, top, 0] },
      { g: C(0.03, 0.03, 0.1, f), at: [0, top + 0.06, 0] },
      { g: S(0.055, f), at: [0, top + 0.12, 0] },
      { g: S(0.034, f), at: [0, top + 0.19, 0] },
      { g: new T.ConeGeometry(0.018, 0.16, f), at: [0, top + 0.29, 0] },
    ];
  return join(fin ? Q : Q.slice(0, 1));
}
// a pavilion on slender columns with a deep eave and a dome, one across; columns: how many. Standing on y 0, about 2 high
export const chhatri = once((n = 8, low = false) => {
  const L = [{ g: C(0.56, 0.6, 0.1, n), at: [0, 0.05, 0], c: '#ddd2c4' }],
    R = 0.44,
    H = 0.72;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) * TAU) / n,
      x = R * cos(a),
      z = R * sin(a);
    L.push(
      { g: C(0.035, 0.045, H, low ? 5 : 8), at: [x, 0.1 + H / 2, z] },
      { g: B(0.11, 0.05, 0.11), at: [x, 0.13, z], r: [0, -a, 0] },
      { g: B(0.12, 0.05, 0.12), at: [x, 0.1 + H - 0.02, z], r: [0, -a, 0] },
    );
    const b = ((i + 1) * TAU) / n,
      w = 2 * R * sin(PI / n),
      r = R * cos(PI / n),
      A = low ? round(w * 0.8, 0.36, { n: 6 }) : cusp(w * 0.8, 0.36, { n: 5, rise: w * 0.4, k: 2 });
    L.push({ g: wall(A, w, 0.42, 0.05), at: [r * cos(b), 0.42, r * sin(b)], r: [0, PI / 2 - b, 0] });
    if (!low) L.push({ g: B(w * 0.82, 0.09, 0.025), at: [r * cos(b), 0.16, r * sin(b)], r: [0, PI / 2 - b, 0], c: '#d9cdbd' });
  }
  L.push(
    { g: C(0.47, 0.74, 0.07, n * 2), at: [0, 0.865, 0], c: '#d2c4b2' },
    { g: C(0.5, 0.5, 0.1, n * 2), at: [0, 0.94, 0] },
    { g: dome(low ? 14 : 26, low ? 0 : 16), at: [0, 0.98, 0], c: '#b9ada2', s: 0.98 },
  );
  return join(L);
});
// an arched window one across: raised edge, sill, small eave. The pane is its own shape so it can be lit
export const winW = (h = 1.9, { n = 5 } = {}) => {
  const P = cusp(0.74, h - 0.24, { n, rise: 0.46, k: 2 });
  return {
    frame: join([
      { g: trim(P, 0.13, 0.24, 8), at: [0, 0.14, 0.1] },
      { g: B(1.06, 0.12, 0.4), at: [0, 0.06, 0.16] },
      { g: B(1.12, 0.07, 0.46), at: [0, h + 0.03, 0.2], r: [0.22, 0, 0], c: '#d2c4b2' },
      { g: B(0.05, h - 0.45, 0.05), at: [0, (h - 0.3) / 2 + 0.1, 0.05], c: '#8a7260' },
      { g: B(0.7, 0.05, 0.05), at: [0, h * 0.5, 0.05], c: '#8a7260' },
    ]),
    pane: (() => {
      const g = fill(P, 0.03);
      g.translate(0, 0.14, 0);
      return g;
    })(),
  };
};
// the same window for the far sides, much simpler
export const winS = (h = 1.95) => {
  const P = round(0.74, h - 0.24, { n: 4, rise: 0.4 });
  return {
    frame: join([
      { g: B(0.13, h - 0.1, 0.2), at: [-0.44, h / 2, 0.08] },
      { g: B(0.13, h - 0.1, 0.2), at: [0.44, h / 2, 0.08] },
      { g: B(1.1, 0.1, 0.4), at: [0, h, 0.16], c: '#d2c4b2' },
      { g: B(1.06, 0.12, 0.36), at: [0, 0.06, 0.14] },
    ]),
    pane: (() => {
      const g = fill(P, 0.03);
      g.translate(0, 0.14, 0);
      return g;
    })(),
  };
};
// a carved screen: a sheet with a star pattern of holes, w by h
export function jali(w, h, q = 0.36, t = 0.05, skip) {
  const s = new T.Shape([V(-w / 2, 0), V(w / 2, 0), V(w / 2, h), V(-w / 2, h)]),
    nx = max(1, floor(w / q)),
    ny = max(1, floor(h / q)),
    dx = w / nx,
    dy = h / ny,
    r = min(dx, dy) * 0.44;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const x = -w / 2 + (i + 0.5) * dx,
        y = (j + 0.5) * dy;
      if (skip?.(x, y)) continue;
      const H = new T.Path();
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4 + PI / 8,
          R = k % 2 ? r : r * 0.86;
        k ? H.lineTo(x + R * cos(a), y + R * sin(a)) : H.moveTo(x + R * cos(a), y + R * sin(a));
      }
      H.closePath();
      s.holes.push(H);
    }
  return ext(s, t);
}
// a covered balcony that hangs from a wall, one across, facing z
export const jharokha = once(() => {
  const P = cusp(0.34, 0.62, { n: 5, k: 2, rise: 0.19 }),
    L = [
      { g: C(0.5, 0.12, 0.36, 8), at: [0, -0.2, 0.14], c: '#d2c4b2' },
      { g: B(1.1, 0.08, 0.66), at: [0, 0.02, 0.24] },
      { g: B(1.0, 0.26, 0.05), at: [0, 0.18, 0.53], c: '#e6dac8' },
      { g: B(0.05, 0.26, 0.5), at: [-0.49, 0.18, 0.28] },
      { g: B(0.05, 0.26, 0.5), at: [0.49, 0.18, 0.28] },
    ];
  for (const x of [-0.34, 0, 0.34]) L.push({ g: wall(P, 0.34, 0.74, 0.06), at: [x, 0.3, 0.53] });
  for (const s of [-1, 1]) L.push({ g: wall(cusp(0.4, 0.62, { n: 5, k: 2, rise: 0.2 }), 0.5, 0.74, 0.06), at: [s * 0.49, 0.3, 0.28], r: [0, PI / 2, 0] });
  L.push(
    { g: B(1.34, 0.05, 0.86), at: [0, 1.06, 0.26], r: [0.09, 0, 0], c: '#d2c4b2' },
    { g: B(1.0, 0.1, 0.6), at: [0, 1.12, 0.24] },
    { g: dome(18, 0), at: [0, 1.16, 0.26], s: [0.74, 0.62, 0.6], c: '#b9ada2' },
  );
  return join(L);
});
// a half-round Bengal roof seen from the front: w across, h high, d deep, with a raised rim
export function bengal(w, h, d) {
  const o = [],
    i = [],
    n = 22;
  for (let k = 0; k <= n; k++) {
    const a = PI * (1 - k / n);
    o.push(V((w / 2) * cos(a), h * sin(a) ** 0.92));
    i.push(V((w / 2 - 0.55) * cos(a), (h - 0.55) * sin(a) ** 0.92));
  }
  const s = new T.Shape(o),
    r = new T.Shape([...o, ...i.reverse()]);
  return join([
    { g: ext(s, d, 0), c: '#e2c9a2' },
    { g: ext(r, 0.7, d / 2 + 0.2), c: '#efdcb8' },
    { g: ext(new T.Shape(o.map((p) => V(p.x * 1.05, p.y * 1.05))), 0.3, d / 2 - 0.3), c: '#b89c7a' },
  ]);
}
// one post of a balustrade, and a stretch of it
export const baluster = once(() =>
  join([
    {
      g: lathe(
        [
          [0.09, 0],
          [0.09, 0.08],
          [0.05, 0.12],
          [0.09, 0.34],
          [0.045, 0.6],
          [0.08, 0.66],
          [0.08, 0.74],
        ],
        7,
      ),
    },
  ]),
);
// people in Indian dress, facing +x, 1.7 high. what they wear takes the colour of each copy
export const person = once((kind, lite = false) => {
  LITE = lite;
  const q = person0(kind);
  LITE = false;
  return q;
});
function person0(kind) {
  const cloth = [],
    skin = [],
    dark = [],
    W = '#ffffff';
  if (kind === 'sari') {
    cloth.push(
      { g: C(0.17, 0.27, 0.95, 12), at: [0, 0.5, 0], s: [0.85, 1, 1] },
      { g: limb([0, 0.98, 0], [0, 1.36, 0], 0.15, 0.16), s: [0.76, 1, 1] },
      { g: limb([0.1, 1.0, 0.12], [-0.03, 1.42, -0.17], 0.07, 0.06) },
      { g: limb([-0.06, 1.36, -0.12], [-0.16, 0.74, -0.1], 0.085, 0.05), s: [1, 1, 1.25] },
    );
    skin.push(
      { g: S(0.125, 12), at: [0.03, 1.57, 0], s: [1, 1.1, 0.92] },
      { g: C(0.045, 0.055, 0.12, 8), at: [0, 1.44, 0] },
      { g: limb([0, 1.36, 0.2], [0.1, 1.1, 0.25], 0.045, 0.04) },
      { g: limb([0.1, 1.1, 0.25], [0.28, 1.12, 0.12], 0.038, 0.032) },
      { g: limb([0, 1.36, -0.2], [0.06, 1.08, -0.26], 0.045, 0.04) },
      { g: limb([0.06, 1.08, -0.26], [0.18, 0.9, -0.2], 0.038, 0.032) },
    );
    dark.push({ g: S(0.137, 12), c: '#1f1612', at: [-0.015, 1.6, 0] }, { g: S(0.075, 8), c: '#1f1612', at: [-0.15, 1.55, 0] });
  } else if (kind === 'sit') {
    cloth.push(
      { g: limb([0, 0.3, 0], [0.03, 0.72, 0], 0.17, 0.185), s: [0.76, 1, 1] },
      { g: limb([-0.02, 0.14, 0.08], [0.32, 0.14, 0.32], 0.12, 0.09) },
      { g: limb([-0.02, 0.14, -0.08], [0.32, 0.14, -0.32], 0.12, 0.09) },
      { g: limb([0.32, 0.12, 0.32], [0.36, 0.1, -0.05], 0.085, 0.06) },
      { g: limb([0.32, 0.12, -0.32], [0.42, 0.1, 0.05], 0.085, 0.06) },
      { g: limb([0.02, 0.74, 0.2], [0.12, 0.46, 0.29], 0.06, 0.05) },
      { g: limb([0.02, 0.74, -0.2], [0.12, 0.46, -0.29], 0.06, 0.05) },
    );
    skin.push(
      { g: S(0.125, 12), at: [0.05, 0.97, 0], s: [1, 1.1, 0.92] },
      { g: C(0.045, 0.055, 0.12, 8), at: [0.03, 0.83, 0] },
      { g: limb([0.12, 0.46, 0.29], [0.36, 0.42, 0.14], 0.04, 0.034) },
      { g: limb([0.12, 0.46, -0.29], [0.36, 0.42, -0.14], 0.04, 0.034) },
    );
    dark.push(
      { g: S(0.137, 12), c: '#1f1612', at: [0.01, 1.0, 0] },
      { g: new T.TorusGeometry(0.105, 0.05, LITE ? 4 : 7, LITE ? 8 : 14), c: '#c8443a', at: [0.03, 1.06, 0], r: [PI / 2, 0, 0] },
      { g: S(0.09, 8), c: '#c8443a', at: [0.03, 1.1, 0] },
    );
  } else {
    const wk = kind === 'walk';
    cloth.push(
      { g: limb([0, 0.96, 0], [0, 1.32, 0], 0.165, 0.185), s: [0.74, 1, 1] },
      { g: C(0.17, 0.235, 0.52, 12), at: [0, 0.76, 0], s: [0.8, 1, 1] },
      { g: limb([0, 1.36, 0.19], [wk ? -0.13 : 0.03, 1.1, 0.26], 0.058, 0.05) },
      { g: limb([0, 1.36, -0.19], [wk ? 0.13 : 0.03, 1.1, -0.26], 0.058, 0.05) },
    );
    const f = wk ? 0.24 : 0.03;
    dark.push(
      { g: limb([0, 0.62, -0.09], [f, 0.12, -0.1], 0.08, 0.055), c: '#efe6d4' },
      { g: limb([0, 0.62, 0.09], [-f, 0.12, 0.1], 0.08, 0.055), c: '#efe6d4' },
      { g: rb(0.26, 0.08, 0.1, 0.04), c: '#4a2c1a', at: [f + 0.05, 0, -0.1] },
      { g: rb(0.26, 0.08, 0.1, 0.04), c: '#4a2c1a', at: [-f + 0.05, 0, 0.1] },
      { g: S(0.137, 12), c: '#1f1612', at: [-0.015, 1.61, 0] },
    );
    skin.push(
      { g: S(0.125, 12), at: [0.03, 1.57, 0], s: [1, 1.1, 0.92] },
      { g: C(0.045, 0.055, 0.12, 8), at: [0, 1.44, 0] },
      { g: limb([wk ? -0.13 : 0.03, 1.1, 0.26], [wk ? -0.03 : 0.1, 0.86, 0.25], 0.042, 0.036) },
      { g: limb([wk ? 0.13 : 0.03, 1.1, -0.26], [wk ? 0.27 : 0.1, 0.88, -0.24], 0.042, 0.036) },
    );
    if (kind !== 'bare')
      dark.push(
        { g: new T.TorusGeometry(0.11, 0.055, LITE ? 4 : 7, LITE ? 8 : 14), c: '#ffffff', at: [0.01, 1.67, 0], r: [PI / 2, 0.12, 0] },
        { g: S(0.1, 8), c: '#ffffff', at: [0.0, 1.71, 0], s: [1, 0.8, 1] },
      );
  }
  return { cloth: join(cloth), skin: join(skin), dark: join(dark) };
}
export const SILK = ['#b5302c', '#d98a1f', '#1f6a78', '#7a2f62', '#2f7a55', '#e0b23c', '#c4573a', '#34508e', '#efe3cc', '#a8354f'],
  SK = ['#8a5a3c', '#a86f49', '#6f4630', '#96613f', '#b57d55'];
