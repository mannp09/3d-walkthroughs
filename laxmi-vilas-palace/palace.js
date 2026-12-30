// Laxmi Vilas Palace, seen from its true front: left wing, slender tower, arcaded links, great dome, right wing. Metres, front facing +z, main dome over x 0.
import { T, sin, cos, PI, TAU, D, min, max, abs, hypot, mix, cl, rng, many, B, C, S, rb, floor, vc } from '../shared/kit.js';
import { join } from './fast.js';
import { bendy, bent, U } from './bend.js';
import { cusp, round, wall, trim, fill, dome, chhatri, winW, winS, jharokha, bengal, baluster } from './shapes.js';
export const HON = '#dfc39a',
  GRY = '#b59a78',
  PALE = '#ecd9b6',
  DOM = '#b3a08a',
  DRK = '#8f7a60';
// honey and grey-brown stone in fine courses, streaked by rain. s: how big the courses are
export const STONE = (
  s = 1,
) => `{vec3 nn=abs(normalize(vO)),q=vL*${(1 / s).toFixed(3)};float u=nn.x>nn.z?q.z:q.x,w=step(nn.y,.6),big=fb(q*.22),y=q.y,cid=floor(y/.5);vec3 c=diffuseColor.rgb;
 c=mix(c,c*vec3(.74,.69,.65),smoothstep(.35,.75,big)*.75);c*=.86+.28*n3(q*2.6);c*=1.+w*.2*(h31(vec3(cid,floor(u/1.1+cid*.5),3.))-.5);c*=1.-w*(.3*ln(y/.5,.045)+.14*ln(u/1.1+cid*.5,.025)+.16*ln(y/2.5,.05));
 c*=1.-w*.26*smoothstep(.55,.85,n3(vec3(u*1.3,y*.1,1.)));c*=mix(.78,1.,smoothstep(0.,2.5,y+big*2.));diffuseColor.rgb=c;}`;
export const stone = (s = 1, o = {}, rise = false) =>
  bendy(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: T.DoubleSide, ...o }), { frag: STONE(s), rise, key: 'stone' + s });
// window panes: dark by day, warm at night, a few always out
export const paneM = (rise = 'open') =>
  bendy(new T.MeshStandardMaterial({ color: '#2a2019', roughness: 0.35, metalness: 0.1, side: T.DoubleSide }), {
    rise,
    key: 'pane',
    glow: 'totalEmissiveRadiance+=vec3(1.,.55,.2)*uLit*step(.22,vR)*(.55+.75*vR)*(.75+.5*n3(vL*2.));',
  });
// the blocks it is built from: x0, x1, z0, z1, height
export const BLK = [
  [-80, -39, -16, 0, 15.5],
  [-65.8, -51.2, -16, 2.6, 20.5],
  [-80, -68, -50, -16, 14],
  [-52, -40, -50, -16, 14],
  [-80, -40, -60, -50, 14],
  [-39, -20.7, -14, -3.4, 16.4],
  [-20.7, 19.8, -30, 0, 27.5],
  [-7.6, 7.6, -30, 3.6, 31.5],
  [-13, 13, -60, -30, 19],
  [19.8, 40, -14, -3.4, 15.2],
  [40, 84, -18, 0, 19.5],
  [49.5, 66.5, -18, 2.4, 23],
  [42, 53, -52, -18, 15],
  [72, 84, -52, -18, 15],
  [42, 84, -62, -52, 15],
  [-32.9, -23.5, -15.4, -6, 24],
];
export function palace(low) {
  const g = new T.Group(),
    so = [],
    de = [],
    W1 = [],
    W2 = [],
    W3 = [],
    WS = [],
    DM = [],
    CH = [],
    JH = [],
    AR = [],
    AS = [],
    MR = [],
    BL = [],
    FN = [],
    R = rng(41);
  // a block with a foot, thin bands at each floor, a deep cornice. Cut into short lengths so it can bend
  const bx = (w, h, d) => new T.BoxGeometry(w, h, d, Math.ceil(w / 2.6), 1, Math.ceil(d / 6)),
    box = (x0, x1, z0, z1, h, y0 = 0, fl = 4.6, c = HON) => {
      const w = x1 - x0,
        d = z1 - z0,
        x = (x0 + x1) / 2,
        z = (z0 + z1) / 2;
      so.push({ g: bx(w, h, d), c, at: [x, y0 + h / 2, z] });
      if (!y0) so.push({ g: bx(w + 0.9, 1.1, d + 0.9), c: GRY, at: [x, 0.55, z] });
      for (let y = fl; y < h - 1.5; y += fl)
        de.push({ g: bx(w + 0.5, 0.22, d + 0.5), c: GRY, at: [x, y0 + y, z] }, { g: bx(w + 0.26, 0.5, d + 0.26), c: PALE, at: [x, y0 + y - 0.42, z] });
      de.push(
        { g: bx(w + 1.5, 0.28, d + 1.5), c: PALE, at: [x, y0 + h - 0.6, z] },
        { g: bx(w + 0.9, 0.3, d + 0.9), c: GRY, at: [x, y0 + h - 0.92, z] },
        { g: bx(w + 0.5, 0.9, 0.4), c: HON, at: [x, y0 + h + 0.2, z1] },
        { g: bx(w + 0.5, 0.9, 0.4), c: HON, at: [x, y0 + h + 0.2, z0] },
        { g: bx(0.4, 0.9, d), c: HON, at: [x0, y0 + h + 0.2, z] },
        { g: bx(0.4, 0.9, d), c: HON, at: [x1, y0 + h + 0.2, z] },
      );
      for (let a = x0 + 0.5; a < x1; a += 1.15) MR.push({ p: [a, y0 + h + 0.6, z1] }, { p: [a, y0 + h + 0.6, z0] });
    };
  for (const b of BLK.slice(0, 15)) box(...b);
  // rows of windows along a front, a side or a back
  const row = (L, x0, x1, z, y, n, s = 1.5, a = 0, o = {}) => {
    for (let i = 0; i < n; i++) {
      const u = x0 + ((x1 - x0) * (i + 0.5)) / n;
      L.push(a === 0 ? { p: [u, y, z], s, a, ...o } : abs(a) === PI ? { p: [u, y, z], s, a, ...o } : { p: [z, y, u], s, a, ...o });
    }
  };
  const chh = (x, z, y, s, k = 1) => CH.push({ p: [x, y, z], s: s * 0.8, h: k * 1.22 }),
    dm = (x, z, y, s, h = 1) => DM.push({ p: [x, y, z], s, h }),
    oct = (x, z, r, y0, y1) => {
      so.push({ g: new T.CylinderGeometry(r, r * 1.04, y1 - y0, 8, 1), c: HON, at: [x, (y0 + y1) / 2, z], r: [0, PI / 8, 0] });
      for (let y = y0 + 4.6; y <= y1 + 0.1; y += 4.6) de.push({ g: C(r * 1.12, r * 1.08, 0.3, 8), c: PALE, at: [x, y, z], r: [0, PI / 8, 0] });
      de.push({ g: C(r * 1.28, r * 1.02, 0.5, 8), c: GRY, at: [x, y1, z], r: [0, PI / 8, 0] });
      for (let y = y0 + 1.4; y < y1 - 3; y += 4.6)
        for (let k = 0; k < 3; k++) {
          const a = ((k - 1) * PI) / 4;
          W1.push({ p: [x + r * 0.95 * sin(a), y, z + r * 0.95 * cos(a)], a, s: 1.05 });
        }
    };
  // left wing
  oct(-77.6, -1.4, 2.3, 0, 17.4);
  chh(-77.6, -1.4, 17.4, 4.4);
  oct(-69.4, -5, 2.9, 14, 23.4);
  chh(-69.4, -5, 23.4, 5.6, 1.05);
  oct(-45.6, -5, 2.9, 14, 23);
  chh(-45.6, -5, 23, 5.4, 1.05);
  oct(-40, -0.8, 2.1, 0, 18.6);
  chh(-40, -0.8, 18.6, 4, 1);
  so.push({ g: C(5.6, 6, 4.2, 8), c: HON, at: [-58.5, 22.4, -6], r: [0, PI / 8, 0] }, { g: C(4.9, 5.1, 3.4, 16), c: PALE, at: [-58.5, 26, -6] });
  de.push({ g: C(6.3, 5.6, 0.5, 8), c: GRY, at: [-58.5, 24.5, -6], r: [0, PI / 8, 0] }, { g: C(5.7, 5, 0.4, 24), c: GRY, at: [-58.5, 27.7, -6] });
  dm(-58.5, -6, 27.6, 10.6, 0.92);
  for (const s of [-1, 1]) chh(-58.5 + s * 6.1, 1.4, 20.4, 3, 1);
  for (let k = 0; k < 12; k++) {
    const a = (k * TAU) / 12;
    W1.push({ p: [-58.5 + 4.98 * sin(a), 24.7, -6 + 4.98 * cos(a)], a, s: 1.3 });
  }
  for (const s of [-1, 0, 1]) W1.push({ p: [-58.5 + s * 2.2, 20.8, -0.42], s: 1.5 });
  row(W1, -78, -66.4, 0.02, 1.5, 5, 1.45);
  row(W2, -78, -66.4, 0.02, 6, 5, 1.55);
  row(W1, -78, -66.4, 0.02, 10.9, 6, 1.3);
  row(W1, -50.6, -42.4, 0.02, 1.5, 4, 1.45);
  row(W2, -50.6, -42.4, 0.02, 6, 4, 1.55);
  row(W1, -50.6, -42.4, 0.02, 10.9, 4, 1.3);
  de.push(
    { g: trim(cusp(8.6, 11.4, { n: 9 }), 1, 0.7), c: PALE, at: [-58.5, 8.4, 2.8] },
    { g: wall(cusp(8.6, 11.4, { n: 9 }), 14.6, 12.1, 0.5), c: HON, at: [-58.5, 8.4, 2.5] },
  );
  row(W3, -62.4, -54.6, 2.3, 10.4, 3, 2.1);
  row(W1, -62.4, -54.6, 2.4, 15.4, 3, 1.3);
  row(JH, -62.4, -54.6, 2.8, 9.2, 1, 4.2);
  de.push({ g: B(9, 0.5, 4), c: PALE, at: [-58.5, 6.3, 4.6] }, { g: B(9.4, 0.25, 4.6), c: GRY, at: [-58.5, 6.7, 4.6] });
  for (const x of [-62.4, -59.8, -57.2, -54.6]) de.push({ g: C(0.32, 0.4, 6, 10), c: PALE, at: [x, 3, 6] });
  // arcaded links: open arches on the ground, a carved gallery, an open gallery on the roof
  for (const [x0, x1, h] of [
    [-39, -20.7, 16.4],
    [19.8, 40, 15.2],
  ]) {
    const w = x1 - x0,
      n = Math.round(w / 3.05),
      u = w / n;
    for (let i = 0; i < n; i++) {
      const x = x0 + (i + 0.5) * u;
      AR.push({ p: [x, 0, -0.4], s: u / 3 });
      AS.push({ p: [x, h - 0.2, -1.2], s: u / 3 });
      W2.push({ p: [x - 0.72, 6.6, -0.18], s: 1.25 }, { p: [x + 0.72, 6.6, -0.18], s: 1.25 });
      W1.push({ p: [x, 11.4, -0.18], s: 1.7 });
      W3.push({ p: [x, 0.5, -3.35], s: 1.5 });
    }
    so.push({ g: bx(w, h - 5.4, 3.2), c: HON, at: [(x0 + x1) / 2, 5.4 + (h - 5.4) / 2, -1.8] });
    for (const y of [5.5, 10.4]) de.push({ g: bx(w, 0.3, 4.4), c: PALE, at: [(x0 + x1) / 2, y, -1.7] });
    de.push(
      { g: bx(w + 0.6, 0.34, 5.2), c: PALE, at: [(x0 + x1) / 2, h - 0.3, -1.7] },
      { g: bx(w, 0.5, 6.6), c: PALE, at: [(x0 + x1) / 2, h + 4.2, -4] },
      { g: bx(w + 0.6, 0.25, 7.6), c: GRY, at: [(x0 + x1) / 2, h + 4.5, -4] },
      { g: bx(w, 0.9, 0.3), c: HON, at: [(x0 + x1) / 2, h + 5, -1] },
    );
    so.push({ g: bx(w, 4.2, 2), c: DRK, at: [(x0 + x1) / 2, h + 2, -6.5] });
    for (let a = x0 + 0.6; a < x1; a += 1.15) MR.push({ p: [a, h + 5.4, -1] });
    for (let a = x0 + 0.4; a < x1; a += 0.62) BL.push({ p: [a, h, -0.2] });
    de.push({ g: bx(w, 0.14, 0.3), c: PALE, at: [(x0 + x1) / 2, h + 0.8, -0.2] });
  }
  chh(24.6, -9, 19.9, 6.4, 0.9);
  // the great tower, balcony over balcony, with the little lantern on top
  {
    const x = -28.2,
      z = -10.7,
      w = 8.2;
    so.push({ g: B(w, 28.4, w), c: HON, at: [x, 35.2, z] });
    const ring = (y, o = 1.15, h = 0.5) => {
      de.push({ g: B(w + o * 2, h, w + o * 2), c: PALE, at: [x, y, z] }, { g: B(w + o * 1.2, 0.7, w + o * 1.2), c: GRY, at: [x, y - 0.55, z] });
      for (let i = 0; i < 4; i++)
        for (let k = 0; k < 12; k++) {
          const a = (i * PI) / 2,
            u = ((k - 5.5) * (w + o * 2 - 0.4)) / 12,
            q = w / 2 + o - 0.15;
          BL.push({ p: [x + u * cos(a) + q * sin(a), y + h / 2, z - u * sin(a) + q * cos(a)], s: 1.1 });
        }
      for (let i = 0; i < 4; i++) {
        const a = (i * PI) / 2,
          q = w / 2 + o - 0.15;
        de.push({ g: B(w + o * 2, 0.14, 0.26), c: PALE, at: [x + q * sin(a), y + h / 2 + 0.86, z + q * cos(a)], r: [0, a, 0] });
      }
    };
    ring(28.6, 0.5);
    ring(33.4);
    ring(38.2);
    ring(43);
    ring(49.2, 1.3, 0.7);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) so.push({ g: C(0.62, 0.62, 27, 10), c: PALE, at: [x + (sx * w) / 2, 35.6, z + (sz * w) / 2] });
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2,
        P = (u, y, s, L) => L.push({ p: [x + u * cos(a) + (w / 2 + 0.02) * sin(a), y, z - u * sin(a) + (w / 2 + 0.02) * cos(a)], a, s });
      for (const u of [-1.5, 1.5]) P(u, 24.8, 1.6, W1);
      for (const u of [-1.2, 0, 1.2]) P(u, 29.6, 1.3, W1);
      P(0, 34, 3.2, W3);
      for (const u of [-2.9, 2.9]) P(u, 34.4, 1.2, W1);
      P(0, 38.7, 2.7, W3);
      for (const u of [-2.6, 2.6]) P(u, 39, 1.3, W1);
      for (const u of [-2.2, 0, 2.2]) P(u, 43.8, 1.9, W3);
      P(0, 39.4, 3.2, JH);
    }
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        de.push({ g: C(1.0, 0.5, 1.6, 8), c: GRY, at: [x + sx * 4.2, 48.4, z + sz * 4.2] });
        chh(x + sx * 4.2, z + sz * 4.2, 49.5, 2.1, 1.35);
      }
    so.push({ g: C(3, 3.3, 1.6, 8), c: HON, at: [x, 50.3, z] });
    chh(x, z, 51, 5, 1.12);
    g.lamp = new T.Vector3(x, 54.3, z);
    g.tower = [x, z];
  }
  // main block: half-round roofs and domed turrets each side of the tall arched bay, then drum and great dome
  for (const s of [-1, 1]) {
    const x = s * 13.9;
    de.push({ g: bengal(10.6, 5.6, 9), c: HON, at: [x, 27.4, -3.6] });
    DM.push({ p: [x, 31.8, -6], s: 7.4, h: 0.62 });
    row(W3, x - 3, x + 3, 1.4, 27.7, 3, 1.75);
    row(W1, x - 4.6, x + 4.6, 0.02, 1.4, 3, 1.9);
    row(W2, x - 4.8, x + 4.8, 0.02, 17.6, 6, 1.35);
    row(W1, x - 4.6, x + 4.6, 0.02, 22, 4, 1.6);
    de.push({ g: trim(cusp(5.8, 8.4, { n: 7 }), 0.8, 0.6), c: PALE, at: [x, 6.6, 0.2] });
    row(W3, x - 1.2, x + 1.2, 0.04, 8, 1, 3.2);
    de.push({ g: B(8.6, 0.3, 2), c: PALE, at: [x, 7.1, 0.8] }, { g: B(8.6, 0.3, 1.8), c: PALE, at: [x, 17.1, 0.7] });
    for (let u = -4.1; u < 4.2; u += 0.62) BL.push({ p: [x + u, 7.2, 1.6] }, { p: [x + u, 17.2, 1.4] });
    de.push({ g: B(8.6, 0.13, 0.26), c: PALE, at: [x, 8.03, 1.6] }, { g: B(8.6, 0.13, 0.26), c: PALE, at: [x, 18.03, 1.4] });
    oct(s * 19.4, -0.6, 1.75, 0, 28.4);
    chh(s * 19.4, -0.6, 28.4, 3.5, 1.12);
    oct(s * 8.3, 1.9, 1.35, 0, 31.6);
    chh(s * 8.3, 1.9, 31.6, 2.9, 1.1);
    for (let k = -3; k <= 3; k++) FN.push({ p: [x + 5.3 * sin(k * 0.42), 27.4 + 5.6 * cos(k * 0.42) ** 0.92, 0.6], s: 1.5 });
  }
  de.push(
    { g: wall(cusp(10.4, 21.6, { n: 11, d: 0.09 }), 15.4, 23, 1.6), c: HON, at: [0, 8.6, 4.2] },
    { g: trim(cusp(10.4, 21.6, { n: 11, d: 0.09 }), 1.1, 0.6), c: PALE, at: [0, 8.6, 5.2] },
    { g: bengal(15.6, 6.4, 8), c: HON, at: [0, 31.4, 1] },
  );
  for (const y of [8.7, 14.6, 20.6]) de.push({ g: B(10.2, 0.34, 2.2), c: PALE, at: [0, y, 4.4] }, { g: B(10.2, 0.14, 0.28), c: PALE, at: [0, y + 1, 5.35] });
  for (const y of [8.7, 14.6, 20.6]) for (let u = -4.8; u < 4.9; u += 0.6) BL.push({ p: [u, y + 0.17, 5.35] });
  row(W3, -4.7, 4.7, 3.66, 9.6, 3, 2.5);
  row(W3, -4.7, 4.7, 3.66, 15.5, 3, 2.4);
  row(W3, -4.7, 4.7, 3.66, 21.4, 3, 2.6);
  row(W1, -3.4, 3.4, 3.66, 26.4, 3, 1.3);
  row(W1, -4, 4, 5.1, 32.2, 5, 1.25);
  JH.push({ p: [0, 15, 5], s: 3.4 });
  for (let k = -5; k <= 5; k++) FN.push({ p: [7.8 * sin(k * 0.27), 31.4 + 6.4 * max(0, cos(k * 0.27)) ** 0.92, 4.9], s: 1.7 });
  de.push(
    { g: B(13.4, 0.6, 6.6), c: PALE, at: [0, 8, 8] },
    { g: B(14.2, 0.3, 7.4), c: GRY, at: [0, 8.4, 8] },
    { g: B(13.4, 0.8, 0.3), c: HON, at: [0, 8.9, 11.2] },
  );
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 3.3;
    AR.push({ p: [x, 0, 10.8], s: 1.1, h: 1.32 });
  }
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) AR.push({ p: [s * 6.4, 0, 6.2 + i * 3.1], a: PI / 2, s: 1.05, h: 1.38 });
  for (let a = -6.3; a < 6.4; a += 0.6) BL.push({ p: [a, 8.5, 11.2] });
  so.push({ g: C(8.4, 8.8, 3.2, 8), c: HON, at: [0, 33, -9], r: [0, PI / 8, 0] }, { g: C(6.4, 6.6, 5.6, 24), c: HON, at: [0, 37, -9] });
  de.push({ g: C(8.8, 8.4, 0.4, 8), c: GRY, at: [0, 34.8, -9], r: [0, PI / 8, 0] }, { g: C(7.9, 6.6, 0.9, 32), c: PALE, at: [0, 40.1, -9] });
  for (let k = 0; k < 16; k++) {
    const a = (k * TAU) / 16;
    W3.push({ p: [6.45 * sin(a), 35.3, -9 + 6.45 * cos(a)], a, s: 2.1 });
  }
  for (const s of [-1, 1]) for (const q of [-1, 1]) chh(s * 6.4, -9 + q * 6.4, 34.8, 3.1, 1.1);
  dm(0, -9, 40.2, 15.2, 0.93);
  g.big = [0, -9, 40.3];
  // right wing: the tall curved gable between two smaller ones, small domes and pointed spires
  de.push({ g: bengal(17.6, 8.2, 10), c: HON, at: [58, 23, -2.6] });
  for (const s of [-1, 1]) de.push({ g: bengal(11.4, 6.2, 10), c: HON, at: [58 + s * 13, 19.5, -5] });
  DM.push({ p: [58, 28.6, -8], s: 9, h: 0.55 }, { p: [45, 24, -9], s: 7.6, h: 0.6 }, { p: [71, 24, -9], s: 7.6, h: 0.6 });
  for (const [x, z, r, h, q] of [
    [38.6, -0.6, 1.7, 20.6, 3.4],
    [50.3, 1.7, 1.7, 26, 3.5],
    [65.7, 1.7, 1.7, 26, 3.5],
    [82.4, -0.6, 2, 21.2, 4],
  ]) {
    oct(x, z, r, 0, h);
    chh(x, z, h, q, 1.05);
  }
  for (const x of [41.6, 49, 67.2, 77.6])
    (de.push({ g: new T.ConeGeometry(1.35, 6, 8), c: DOM, at: [x, 24.2, -3] }, { g: C(1.5, 1.5, 1.8, 8), c: HON, at: [x, 20.4, -3] }),
      FN.push({ p: [x, 26.8, -3], s: 1.8 }));
  for (let k = -6; k <= 6; k++) FN.push({ p: [58 + 8.8 * sin(k * 0.24), 23 + 8.2 * max(0, cos(k * 0.24)) ** 0.92, 2], s: 1.9 });
  for (const s of [-1, 1])
    for (let k = -3; k <= 3; k++) FN.push({ p: [58 + s * 13 + 5.7 * sin(k * 0.42), 19.5 + 6.2 * max(0, cos(k * 0.42)) ** 0.92, -0.4], s: 1.5 });
  de.push(
    { g: trim(cusp(9.4, 11, { n: 9 }), 1, 0.6), c: PALE, at: [58, 16.6, 2.7] },
    { g: wall(cusp(9.4, 11, { n: 9 }), 17, 6.8, 0.5), c: HON, at: [58, 16.6, 2.5] },
  );
  row(W3, 54, 62, 2.44, 17, 2, 3);
  row(W1, 56, 60, 2.44, 23, 1, 2.2);
  row(W3, 54, 62, 2.44, 11.6, 3, 2.1);
  row(JH, 53, 63, 2.5, 11.6, 1, 4.6);
  for (const s of [-1, 1]) {
    const x = 58 + s * 13;
    row(W3, x - 3, x + 3, 0.04, 14.6, 3, 1.8);
    de.push({ g: trim(cusp(7.4, 8, { n: 7 }), 0.7, 0.5), c: PALE, at: [x, 14, 0.1] });
    row(W2, x - 4, x + 4, 0.02, 6, 4, 1.5);
    row(JH, x - 3, x + 3, 0.1, 9.8, 1, 3.6);
    row(W1, x - 4, x + 4, 0.02, 1.4, 3, 1.7);
  }
  row(W2, 51.4, 64.6, 2.44, 6.4, 6, 1.5);
  row(W1, 51.4, 56, 2.44, 1.4, 2, 1.7);
  de.push(
    { g: wall(cusp(4.6, 5.4, { n: 7 }), 7, 6.6, 3), c: HON, at: [61.6, 0, 4] },
    { g: bengal(7.4, 2.6, 4.4), c: HON, at: [61.6, 6.6, 3.4] },
    { g: fill(cusp(4.6, 5.4, { n: 7 })), c: '#2b2018', at: [61.6, 0, 2.75] },
  );
  row(W1, 74.5, 81, 0.02, 14.4, 3, 1.3);
  // sides and back, so it is whole from above
  for (const b of BLK.slice(0, 15)) {
    const [x0, x1, z0, z1, h] = b,
      n = max(2, Math.round((z1 - z0) / 3.6)),
      m = max(2, Math.round((x1 - x0) / 3.4));
    for (let y = 1.6; y < h - 3; y += 4.7) {
      row(WS, z0 + 0.8, z1 - 0.8, x0 - 0.02, y, n, 1.4, -PI / 2);
      row(WS, z0 + 0.8, z1 - 0.8, x1 + 0.02, y, n, 1.4, PI / 2);
      if (z0 < -29) row(WS, x0 + 0.8, x1 - 0.8, z0 - 0.02, y, m, 1.4, PI);
    }
  }
  // build it all: solid walls that rise from the plan, then the finer parts
  const M = stone(1, {}, true),
    MO = stone(1, {}, 'open'),
    add = (m, r) => {
      m.userData.rise = r;
      m.castShadow = m.receiveShadow = true;
      g.add(m);
      return m;
    };
  add(new T.Mesh(join(so), M), true);
  add(new T.Mesh(join(de), MO), 'open');
  const inst = (q, L, m = MO, c) => {
      L.forEach((l) => {
        l.c = l.c || c || [HON, PALE, '#dcb883'][floor(R() * 3)];
      });
      return add(many(q, m, L), 'open');
    },
    w1 = winW(1.95),
    w2 = winW(1.95, { n: 3 }),
    w3 = winW(2.1, { n: 7 }),
    PM = paneM();
  for (const [w, L] of [
    [w1, W1.concat(W2)],
    [w3, W3],
    [winS(), WS],
  ]) {
    inst(w.frame, L);
    const p = add(
      many(
        w.pane,
        PM,
        L.map((l) => ({ ...l, c: null })),
      ),
      'open',
    );
    p.castShadow = false;
  }
  inst(dome(low ? 26 : 40, 24), DM, MO, DOM);
  inst(chhatri(8, true), CH, MO, PALE);
  inst(jharokha(), JH);
  const ua = cusp(2.3, 4.7, { n: 7 });
  inst(
    join([
      { g: wall(ua, 3, 5.5, 0.7) },
      { g: trim(ua, 0.18, 0.12), at: [0, 0, 0.4], c: '#f6eedd' },
      { g: C(0.2, 0.24, 2.6, 8), at: [-1.32, 1.4, 0.42], c: '#f6eedd' },
      { g: C(0.2, 0.24, 2.6, 8), at: [1.32, 1.4, 0.42], c: '#f6eedd' },
    ]),
    AR,
  );
  const ub = cusp(2.2, 3.7, { n: 5 });
  inst(join([{ g: wall(ub, 3, 4.3, 0.5) }]), AS);
  inst(join([{ g: B(0.62, 0.5, 0.34) }, { g: new T.ConeGeometry(0.3, 0.45, 4), at: [0, 0.45, 0], r: [0, PI / 4, 0], s: [1.2, 1, 0.7] }]), MR, MO, HON);
  inst(baluster(), BL, MO, PALE);
  inst(
    join([
      { g: C(0.06, 0.16, 0.4, 6), at: [0, 0.1, 0] },
      { g: S(0.17, 7), at: [0, 0.4, 0] },
      { g: new T.ConeGeometry(0.09, 0.75, 6), at: [0, 0.85, 0] },
    ]),
    FN,
    MO,
    DOM,
  );
  for (const m of g.children) if (m.L === BL || m.L === FN || m.L === MR) m.castShadow = false;
  // the red light
  const RL = new T.MeshBasicMaterial({ color: '#ff2a1a', toneMapped: false }),
    b = new T.Mesh(S(0.62, 16), RL);
  b.position.copy(g.lamp);
  g.red = b;
  b.castShadow = false;
  g.add(b);
  RL.fog = false;
  bent(g);
  return g;
}
