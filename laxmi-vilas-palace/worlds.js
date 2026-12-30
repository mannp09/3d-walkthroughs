// The three other worlds folded into the palace: a hall of scalloped arches, a street of little domes and balconies, a courtyard from Italy.
// Each is drawn four times life size on its own panel of the folded world; the street is split down the middle, one half on each closing flap.
import { T, sin, cos, PI, TAU, min, max, abs, hypot, mix, cl, rng, many, B, C, S, rb, floor, vc } from '../shared/kit.js';
import { join, mesh } from './fast.js';
import { bendy, bent, U } from './bend.js';
import { cusp, round, wall, trim, fill, dome, chhatri, winW, winS, jharokha, baluster, jali } from './shapes.js';
import { stone, paneM, HON, GRY, PALE, DOM } from './palace.js';
import { people, trees } from './site.js';
const Z = 4,
  mk = (mx) => (u, v, w) => [mx(u), v * Z, w * Z],
  PA = mk((u) => 202 + u * Z),
  PB = mk((u) => (u < 0 ? 404 + u * Z : -404 + u * Z)),
  PC = mk((u) => -202 + u * Z);
const pol = (c, key, frag, o = {}) =>
  bendy(new T.MeshStandardMaterial({ color: c, roughness: 0.4, side: T.DoubleSide, ...o }), {
    key,
    frag: `{vec2 p=vL.xz/4.;float a=0.;${frag}}if(length(vW.xz-vec2(${key === 'fB' ? 'sign(vW.x)*404.' : key === 'fA' ? '202.' : '-202.'},0.))>uWorld*300.)discard;`,
  });
const floorM = (x0, x1, m) => {
  const g = new T.PlaneGeometry(x1 - x0, 420, 4, 8);
  g.rotateX(-PI / 2);
  g.translate((x0 + x1) / 2, 0.3, -40);
  const q = new T.Mesh(g, m);
  q.receiveShadow = true;
  q.renderOrder = 5;
  return q;
};
export function worlds(low) {
  const R = rng(15),
    out = new T.Group(),
    A = (out.A = new T.Group()),
    F = (out.F = new T.Group()),
    Q = (out.Q = new T.Group()),
    put = (g, geo, m, L) => g.add(many(geo, m, L));
  const IV = bendy(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, side: T.DoubleSide }), {
      key: 'ivory',
      frag: `{vec3 c=diffuseColor.rgb;float v=abs(fb(vP*.9+fb(vP*.6)*3.)-.5);c*=mix(.88,1.,smoothstep(0.,.06,v))*(.92+.14*n3(vP*1.3));c*=1.-.16*ln(vP.y/1.3,.012);float f=abs(vN0.z),lum=dot(diffuseColor.rgb,vec3(.33));
  // small inlaid flowers above the arches
  if(f>.5&&lum>.7&&vP.y>3.2&&vP.y<6.6&&abs(vP.x)<2.62){vec2 g=vec2(vP.x,vP.y)/.52,i=floor(g),q=fract(g)-.5;float r=length(q),a=atan(q.y,q.x),k=mod(i.x+i.y,2.);vec3 col=k<.5?rgb(.72,.26,.20):rgb(.20,.42,.50);float d=r-.21-.09*cos(a*(k<.5?5.:8.));c=mix(c,col,(1.-smoothstep(-.02,.02,d))*.8);c=mix(c,rgb(.92,.74,.36),1.-smoothstep(.06,.09,r));}diffuseColor.rgb=c;}`,
    }),
    SN = stone(4, {}, false),
    PM = paneM(false);
  // the hall of scalloped arches: ivory stone, blue tile, row behind row
  {
    const c = 5.3,
      nx = 7,
      nz = 11,
      X = [],
      P = cusp(4.1, 6.1, { n: 11, d: 0.12, rise: 2.7 }),
      q = join([
        { g: wall(P, c, 7.6, 0.62), c: '#fff' },
        { g: trim(P, 0.34, 0.1, 22), at: [0, 0, 0.33], c: '#f3d9a6' },
        { g: trim(P, 0.34, 0.1, 22), at: [0, 0, -0.33], c: '#f3d9a6' },
        { g: B(c, 0.42, 0.7), at: [0, 7.05, 0], c: '#5fa0a8' },
        { g: B(c, 0.18, 1.0), at: [0, 7.5, 0], c: '#efe2c8' },
        { g: B(c, 0.12, 0.74), at: [0, 6.72, 0], c: '#d9a94e' },
        ...[-1, 1].flatMap((s) => [
          { g: C(0.17, 0.2, 3.1, 10), at: [s * 2.36, 1.75, 0.38], c: '#fff6e6' },
          { g: C(0.17, 0.2, 3.1, 10), at: [s * 2.36, 1.75, -0.38], c: '#fff6e6' },
          { g: B(0.62, 0.5, 1.24), at: [s * 2.36, 0.25, 0], c: '#e5d3b2' },
          { g: C(0.3, 0.3, 0.05, 8), at: [s * 2.26, 6.2, 0.33], r: [PI / 2, 0, 0], c: '#c8583e' },
          { g: C(0.16, 0.16, 0.07, 8), at: [s * 2.26, 6.2, 0.34], r: [PI / 2, 0, 0], c: '#f0dcae' },
        ]),
      ]);
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        X.push({ p: PA((i - 3) * c, 0, 12.6 - j * c), s: Z, c: ['#fdf3df', '#f6e8cd'][(i + j) % 2] });
        if (j < nz - 1 && i < nx - 1) X.push({ p: PA((i - 2.5) * c, 0, 12.6 - (j + 0.5) * c), s: Z, a: PI / 2, c: '#f3e4c8' });
      }
    put(A, q, IV, X);
    const CHH = [];
    for (let j = 0; j < 4; j++) for (const i of [-3.5, 3.5]) CHH.push({ p: PA(i * c, 7.55, 12.6 - j * 3 * c), s: Z * 1.7 });
    put(
      A,
      chhatri(8, low),
      IV,
      CHH.map((l) => ({ ...l, c: '#fdf0d8' })),
    );
    A.add(
      floorM(
        105,
        299,
        pol(
          '#fff',
          'fA',
          `vec2 q=p/2.65,f=fract(q)-.5,i=floor(q);float d=abs(f.x)+abs(f.y),s=max(abs(f.x),abs(f.y)),st=min(d,s*1.42);vec3 c=mix(rgb(.95,.90,.80),rgb(.86,.78,.64),step(.5,fract((i.x+i.y)*.5)));c=mix(c,rgb(.25,.47,.52),step(st,.3));c=mix(c,rgb(.93,.86,.70),step(st,.22));c=mix(c,rgb(.75,.36,.24),step(st,.10));c*=1.-.35*ln(q.x,.012);c*=1.-.35*ln(q.y,.012);diffuseColor.rgb=c*(.88+.2*fb(vL*.12));`,
          { roughness: 0.28 },
        ),
      ),
    );
    A.add(
      people(
        'sari',
        [
          [-3.4, 9, 1],
          [1.6, 4, 2.4],
          [6, 8.4, 0.3],
        ].map(([u, w, a]) => ({ p: PA(u, 0, w), a, s: Z })),
        true,
      ),
      people(
        'stand',
        [
          [-2.2, 8.6, 3.4],
          [7.2, 9.4, 2.6],
          [-8.6, 3, 0.6],
        ].map(([u, w, a]) => ({ p: PA(u, 0, w), a, s: Z })),
        true,
      ),
      people(
        'walk',
        [
          [2.8, -3, 1.6],
          [-1.2, -9, -1.5],
        ].map(([u, w, a]) => ({ p: PA(u, 0, w), a, s: Z })),
        true,
      ),
    );
  }
  // the street from Rajasthan and Gujarat: rose and honey fronts, balcony over balcony, a little dome on every corner
  {
    const so = [],
      JH = [],
      CH = [],
      W = [],
      MR = [],
      ROSE = ['#e6b496', '#efc9a2', '#dfb98c', '#f0d3a8', '#dba88e'],
      bl = (u0, u1, w0, w1, h, c) =>
        so.push(
          { g: B((u1 - u0) * Z, h * Z, (w1 - w0) * Z), c, at: PB((u0 + u1) / 2, h / 2, (w0 + w1) / 2) },
          { g: B((u1 - u0 + 0.5) * Z, 0.22 * Z, (w1 - w0 + 0.5) * Z), c: '#f0d7b0', at: PB((u0 + u1) / 2, h - 0.3, (w0 + w1) / 2) },
          { g: B((u1 - u0 + 0.24) * Z, 0.16 * Z, (w1 - w0 + 0.24) * Z), c: '#f0d7b0', at: PB((u0 + u1) / 2, 3.6, (w0 + w1) / 2) },
        );
    for (const s of [-1, 1])
      for (let k = 0; k < 6; k++) {
        const w1 = 13 - k * 7.6,
          h = [8.6, 11.4, 9.6, 13, 10.4, 12][k] + (s > 0 ? (k % 2 ? -1.6 : 1.8) : 0),
          d = 5.6 + (k % 2) * 0.9,
          u0 = s * (8.6 + (k % 3) * 0.7),
          u1 = s * 16.4,
          c = ROSE[(k * 2 + (s > 0 ? 1 : 0)) % 5],
          a = s > 0 ? -PI / 2 : PI / 2;
        bl(min(u0, u1), max(u0, u1), w1 - 7.4, w1, h, c);
        for (let f = 0; f < floor((h - 3.4) / 3.1); f++)
          for (let j = 0; j < 3; j++) {
            const y = 4.2 + f * 3.1,
              w = w1 - 1.4 - j * 2.3;
            (f + j + k) % 3 === 0 || (f === 1 && j === 1)
              ? JH.push({ p: PB(u0, y, w), a, s: Z * 2, c })
              : W.push({ p: PB(u0 - s * 0.02, y, w), a, s: Z * 1.15, c: '#f0d9b4' });
          }
        for (let j = 0; j < 3; j++) W.push({ p: PB(u0 - s * 0.02, 0.4, w1 - 1.4 - j * 2.3), a, s: Z * 1.5, c: '#f0d9b4' });
        if (k < 2)
          for (let j = 0; j < 2; j++)
            for (let f = 0; f < floor((h - 1) / 3.2); f++)
              (j + f) % 2
                ? W.push({ p: PB(u0 + s * (2 + j * 3.6), 1 + f * 3.2, w1 + 0.02), s: Z * 1.3, c: '#f0d9b4' })
                : JH.push({ p: PB(u0 + s * (2 + j * 3.6), 1.4 + f * 3.2, w1), s: Z * 2.1, c });
        CH.push(
          { p: PB(u0 + s * 1.5, h, w1 - 1.4), s: Z * 2, c },
          { p: PB(u0 + s * 1.5, h, w1 - 6), s: Z * 1.7, c },
          { p: PB(u0 + s * 5, h, w1 - 3.7), s: Z * 2.9, c },
        );
        for (let q = 0; q < 9; q++) MR.push({ p: PB(u0 + s * 0.1, h, w1 - 0.4 - q * 0.82), a, s: Z * 1.1, c });
      }
    // the tall front at the end of the street, tier over tier
    for (const s of [-1, 1])
      for (let f = 0; f < 6; f++) {
        const n = [6, 6, 5, 4, 3, 2][f],
          y = f * 2.9;
        bl(min(0, s * (n * 1.42)), max(0, s * n * 1.42), -32, -28.6 + -f * 0.25, y + 2.95, ['#e2a88f', '#ecc0a0'][f % 2]);
        for (let j = 0; j < n; j++) JH.push({ p: PB(s * (j + 0.5) * 1.38, y + 0.7, -28.5 - f * 0.25), s: Z * 1.28, c: '#f3d0b0' });
        CH.push({ p: PB(s * (n * 1.42 - 0.6), y + 2.95, -29.4), s: Z * 1.3, c: '#f6dcc0' });
      }
    const b = mesh(join(so), {});
    b.material = SN;
    F.add(b);
    put(F, jharokha(), SN, JH);
    put(F, chhatri(low ? 6 : 8, true), SN, CH);
    const w = winW(1.95);
    put(F, w.frame, SN, W);
    put(
      F,
      w.pane,
      PM,
      W.map((l) => ({ ...l, c: null })),
    );
    put(F, join([{ g: B(0.62, 0.5, 0.3) }, { g: new T.ConeGeometry(0.3, 0.45, 4), at: [0, 0.45, 0], r: [0, PI / 4, 0] }]), SN, MR);
    const fB = () =>
      pol(
        '#fff',
        'fB',
        `p.x=vL.x>0.?p.x-101.:p.x+101.;vec3 c=rgb(.80,.66,.50)*(.86+.24*fb(vL*.2));c*=1.-.25*ln(p.x/1.1+floor(p.y/.8)*.5,.03);c*=1.-.25*ln(p.y/.8,.04);float g=abs(abs(p.x)-4.6);c=mix(c,rgb(.93,.86,.74),step(g,.16));c=mix(c,rgb(.68,.32,.24),step(abs(abs(p.x)-5.1),.1));diffuseColor.rgb=c;`,
        { roughness: 0.8 },
      );
    F.add(floorM(305, 404, fB()), floorM(-404, -305, fB()));
    F.add(
      people(
        'sari',
        [
          [-3, 9, 1.4],
          [2.2, 6, -1.6],
          [3.2, 1, -1.8],
          [-1.4, -7, 1.5],
        ].map(([u, w, a]) => ({ p: PB(u, 0, w), a, s: Z })),
        true,
      ),
      people(
        'walk',
        [
          [-1.6, 5, 1.6],
          [4.4, 9.4, -2.4],
          [-4, -2, 1.4],
          [1.2, -13, -1.6],
        ].map(([u, w, a]) => ({ p: PB(u, 0, w), a, s: Z })),
        true,
      ),
    );
    // strings of small flags across the street are hung from each side, so they part when the street does
    const fl = [];
    for (let r = 0; r < 4; r++)
      for (const s of [-1, 1])
        for (let j = 1; j < 11; j++) {
          const u = s * j * 0.82;
          fl.push({
            p: PB(u, 8.2 - (1 - (j / 10.4) ** 2) * 1.5 + r * 0.5, 8 - r * 8),
            s: Z * 0.42,
            c: ['#d8432f', '#f0b429', '#f6efe0', '#2f7f86', '#c23f74'][(j + r) % 5],
          });
        }
    F.add(
      many(
        join([
          {
            g: (() => {
              const g = new T.BufferGeometry();
              g.setAttribute('position', new T.Float32BufferAttribute([-0.7, 0, 0, 0, -1.5, 0, 0.7, 0, 0], 3));
              g.setAttribute('normal', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
              return g;
            })(),
          },
        ]),
        bendy(vc({ side: T.DoubleSide })),
        fl,
      ),
    );
  }
  // the Italian courtyard: two storeys of round arches on three sides, tiled roofs, a fountain in the middle
  {
    const O = ['#e6b877', '#efc98f'],
      ar = [],
      up = [],
      so = [],
      SH = [],
      BL = [],
      PC1 = round(2.5, 4.3, { rise: 1.25 }),
      PC2 = round(2, 3, { rise: 1 }),
      g1 = join([
        { g: wall(PC1, 3.5, 5.2, 0.6), c: '#fff' },
        { g: trim(PC1, 0.22, 0.16), at: [0, 0, 0.34], c: '#fff8ea' },
        { g: C(0.2, 0.23, 2.7, 12), at: [-1.5, 1.5, 0.42], c: '#fffaf0' },
        { g: C(0.2, 0.23, 2.7, 12), at: [1.5, 1.5, 0.42], c: '#fffaf0' },
        { g: B(0.6, 0.24, 0.6), at: [-1.5, 2.95, 0.36], c: '#fffaf0' },
        { g: B(0.6, 0.24, 0.6), at: [1.5, 2.95, 0.36], c: '#fffaf0' },
        { g: B(3.5, 0.3, 1), at: [0, 5.2, 0.1], c: '#fff3dc' },
      ]),
      g2 = join([
        { g: wall(PC2, 3.5, 4.2, 0.5), c: '#fff' },
        { g: trim(PC2, 0.18, 0.14), at: [0, 0, 0.28], c: '#fff8ea' },
        { g: B(3.5, 0.26, 1.1), at: [0, 4.2, 0.16], c: '#fff3dc' },
        { g: B(2.5, 0.12, 0.2), at: [0, 0.95, 0.1], c: '#fff8ea' },
      ]);
    const side = (n, f, a) => {
      for (let i = 0; i < n; i++) {
        const [u, w] = f(i - (n - 1) / 2);
        ar.push({ p: PC(u, 0, w), a, s: Z, c: O[0] });
        up.push({ p: PC(u, 5.35, w), a, s: Z, c: O[1] });
        for (let k = 0; k < 5; k++) {
          const e = (k - 2) * 0.46;
          BL.push({ p: PC(u + e * cos(a) + 0.12 * sin(a), 5.4, w - e * sin(a) + 0.12 * cos(a)), s: Z * 1.1, c: '#fff8ea' });
        }
      }
    };
    side(7, (i) => [i * 3.5, -20], 0);
    side(9, (i) => [-12.3, -5.8 + i * 3.5], PI / 2);
    side(9, (i) => [12.3, -5.8 + i * 3.5], -PI / 2);
    const bx = (u, v, w, x, y, z, c) => so.push({ g: B(x * Z, y * Z, z * Z), c, at: PC(u, v, w) });
    bx(0, 5, -24.6, 33, 10, 3, '#d9a868');
    for (const s of [-1, 1]) bx(s * 16.4, 5, -5.8, 2.4, 10, 33, '#d9a868');
    bx(0, 5.2, -21.7, 25, 0.3, 3.4, '#efd9b0');
    for (const s of [-1, 1]) bx(s * 13.8, 5.2, -5.8, 3.2, 0.3, 32, '#efd9b0');
    const roof = (L, a, p, c = '#b9603f') => {
      const g = new T.CylinderGeometry(0.01, 3.1, 2.2, 4, 1);
      const s = [],
        k = new T.Shape(
          [
            [-3.3, 0],
            [3.3, 0],
            [0, 2.1],
          ].map((q) => new T.Vector2(...q)),
        );
      const e = new T.ExtrudeGeometry(k, { depth: L, bevelEnabled: false });
      e.translate(0, 0, -L / 2);
      so.push({ g: e, c, at: p, r: [0, a, 0], s: Z });
    };
    roof(34, PI / 2, PC(0, 9.9, -22.6));
    roof(33, 0, PC(-14.9, 9.9, -5.8));
    roof(33, 0, PC(14.9, 9.9, -5.8));
    const M = bendy(vc({ side: T.DoubleSide }), {
      key: 'plaster',
      frag: '{float y=vL.y/4.;vec3 c=diffuseColor.rgb;c*=.86+.26*fb(vL*.12);c*=1.-.18*smoothstep(.5,.8,n3(vec3(vL.x*.35,vL.y*.03,vL.z*.35)));if(vO.y>.2&&y>9.8)c*=.75+.45*step(.5,fract((abs(vO.x)>abs(vO.z)?vL.z:vL.x)/1.6));diffuseColor.rgb=c;}',
    });
    const b = mesh(join(so));
    b.material = M;
    Q.add(b);
    put(Q, g1, M, ar);
    put(Q, g2, M, up);
    put(Q, baluster(), M, BL);
    for (let i = -3; i <= 3; i++) SH.push({ p: PC(i * 3.5, 0.3, -23.05), s: Z * 1.35 }, { p: PC(i * 3.5, 5.7, -23.05), s: Z * 1.35 });
    for (const s of [-1, 1])
      for (let i = -4; i <= 4; i++)
        SH.push(
          { p: PC(s * 15.15, 0.3, -5.8 + i * 3.5), a: (-s * PI) / 2, s: Z * 1.35 },
          { p: PC(s * 15.15, 5.7, -5.8 + i * 3.5), a: (-s * PI) / 2, s: Z * 1.35 },
        );
    put(
      Q,
      join([
        { g: B(0.8, 1.7, 0.06), at: [0, 0.95, 0.03], c: '#5b4a3a' },
        { g: B(0.42, 1.7, 0.06), at: [-0.62, 0.95, 0.09], c: '#4f7f66' },
        { g: B(0.42, 1.7, 0.06), at: [0.62, 0.95, 0.09], c: '#4f7f66' },
        { g: B(1.9, 0.12, 0.2), at: [0, 1.9, 0.08], c: '#fff3dc' },
      ]),
      M,
      SH,
    );
    // the fountain: a wide basin, two bowls, falling water
    const La = (P, n = 40) =>
        new T.LatheGeometry(
          P.map((p) => new T.Vector2(...p)),
          n,
        ),
      ma = bendy(vc({ roughness: 0.35, side: T.DoubleSide }), {
        key: 'marble',
        frag: '{float v=abs(fb(vL*.35+fb(vL*.2)*3.)-.5);diffuseColor.rgb*=mix(.80,1.,smoothstep(0.,.09,v));}',
      }),
      fo = mesh(
        join([
          {
            g: La(
              [
                [4.1, 0],
                [4.25, 0.1],
                [4.1, 0.25],
                [4.0, 0.7],
                [4.3, 0.85],
                [4.3, 1],
                [3.7, 1],
                [3.6, 0.3],
              ],
              8,
            ),
            r: [0, PI / 8, 0],
            c: '#f3ece0',
          },
          {
            g: La([
              [0.9, 0.2],
              [0.8, 0.5],
              [0.35, 0.8],
              [0.3, 1.6],
              [0.5, 1.9],
              [1.9, 2.3],
              [2.15, 2.55],
              [2, 2.55],
              [0.3, 2.2],
            ]),
            c: '#f7f1e6',
          },
          {
            g: La([
              [0.3, 2.2],
              [0.22, 2.9],
              [0.32, 3.3],
              [1.1, 3.55],
              [1.25, 3.75],
              [1.1, 3.75],
              [0.2, 3.5],
            ]),
            c: '#f7f1e6',
          },
          {
            g: La([
              [0.2, 3.5],
              [0.12, 4],
              [0.3, 4.2],
              [0.2, 4.6],
              [0, 4.75],
            ]),
            c: '#f7f1e6',
          },
        ]),
      );
    fo.material = ma;
    fo.scale.setScalar(Z);
    fo.position.set(...PC(0, 0, -4));
    Q.add(fo);
    const wm = new T.MeshStandardMaterial({ color: '#bfe3ea', roughness: 0.08, transparent: true, opacity: 0.75, side: T.DoubleSide });
    bendy(wm, { key: 'water', frag: 'float w=n3(vec3(vL.x*.9,vL.y*1.1+uT*5.,vL.z*.9));diffuseColor.rgb*=.7+.6*w;diffuseColor.a*=.45+.7*w;' });
    const wt = new T.Mesh(
      join([
        { g: new T.CircleGeometry(3.8, 8), r: [-PI / 2, 0, 0], at: [0, 0.75, 0] },
        {
          g: La([
            [2.05, 2.56],
            [2.35, 2.3],
            [2.5, 1.7],
            [2.6, 0.75],
          ]),
        },
        {
          g: La([
            [1.15, 3.76],
            [1.4, 3.6],
            [1.52, 3.1],
            [1.58, 2.5],
          ]),
        },
        {
          g: La([
            [0.05, 4.75],
            [0.22, 5.3],
            [0.5, 5.35],
            [0.72, 4.8],
            [0.8, 3.8],
          ]),
        },
      ]),
      wm,
    );
    wt.scale.setScalar(Z);
    wt.position.copy(fo.position);
    Q.add(wt);
    // clipped trees in pots, tall cypresses
    const cy = [],
      po = [];
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++) {
        po.push({ p: PC(s * 7.4, 0, 6 - i * 5.4), s: Z, c: '#fff' });
        if (i < 4) cy.push({ p: PC(s * 9.6, 0, 3.4 - i * 5.4), s: Z * 0.95, h: 1 + 0.1 * (i % 2) });
      }
    const cyp = new T.SphereGeometry(1, 10, 10),
      cp = cyp.attributes.position;
    for (let i = 0; i < cp.count; i++) {
      const y = cp.getY(i),
        k = 0.62 * (1 - 0.55 * max(0, y));
      cp.setXYZ(i, cp.getX(i) * k, y * 2.9 + 3.2, cp.getZ(i) * k);
    }
    const lf = bendy(vc({ roughness: 1, side: T.DoubleSide }), { key: 'cyp', frag: '{float n=n3(vL*.9)*.6+n3(vL*2.2)*.4;diffuseColor.rgb*=.5+.9*n;}' });
    put(Q, join([{ g: cyp, c: '#4a6a35' }]), lf, cy);
    put(
      Q,
      join([
        {
          g: La(
            [
              [0.3, 0],
              [0.5, 0.1],
              [0.62, 0.7],
              [0.7, 0.75],
              [0.6, 0.8],
            ],
            14,
          ),
          c: '#c4714c',
        },
        { g: C(0.05, 0.06, 1, 6), c: '#6b4d35', at: [0, 1.2, 0] },
        { g: S(0.75, 14), c: '#6b8a3c', at: [0, 2.1, 0] },
        ...[
          [0.6, 2.2, 0.3],
          [-0.5, 2.4, 0.4],
          [0.1, 2.0, 0.72],
          [-0.2, 2.6, -0.5],
          [0.5, 2.6, -0.2],
          [-0.68, 2, 0],
        ].map((p) => ({ g: S(0.1, 8), c: '#f0a32c', at: p })),
      ]),
      lf,
      po,
    );
    Q.add(
      floorM(
        -299,
        -105,
        pol(
          '#fff',
          'fC',
          `p.x+=50.5;p.y+=4.;float r=length(p);vec2 i=floor(p/1.75);vec3 c=mix(rgb(.95,.91,.83),rgb(.72,.50,.38),mod(i.x+i.y,2.));float b=step(6.,r)*step(r,6.6)+step(max(abs(p.x),abs(p.y)-3.),9.9)*step(9.4,max(abs(p.x),abs(p.y)-3.));c=mix(c,rgb(.42,.52,.42),min(b,1.));if(r<6.){float a=atan(p.y,p.x);c=mix(rgb(.95,.91,.83),rgb(.78,.58,.42),step(.5,fract(a*16./6.2832+floor(r/1.4)*.5)));}c*=1.-.2*ln(p.x/1.75,.01);c*=1.-.2*ln(p.y/1.75,.01);diffuseColor.rgb=c*(.88+.2*fb(vL*.12));`,
          { roughness: 0.35 },
        ),
      ),
    );
    Q.add(
      people(
        'sari',
        [
          [-5.6, 3, 0.4],
          [6.6, -1, 2.8],
        ].map(([u, w, a]) => ({ p: PC(u, 0, w), a, s: Z })),
        true,
      ),
      people(
        'stand',
        [
          [-4.7, 2.4, 2.4],
          [5.4, -0.4, -0.4],
          [2.6, -13, 1.6],
        ].map(([u, w, a]) => ({ p: PC(u, 0, w), a, s: Z })),
        true,
      ),
    );
  }
  out.add(A, F, Q);
  bent(out);
  out.pop = (a, f, q) => {
    for (const [g, k] of [
      [A, a],
      [F, f],
      [Q, q],
    ]) {
      g.visible = k > 0.004;
      g.scale.y = max(0.004, k);
    }
  };
  return out;
}
