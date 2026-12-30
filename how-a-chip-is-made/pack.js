// The last steps: a diamond blade cuts the wafer apart, one chip gets its board and lid, then goes to work in a car, a phone and a laptop. In centimetres, all along one long table.
import { T, sin, cos, PI, TAU, D, min, max, abs, hypot, floor, cl, mix, ease, out, pop, rng, join, rb, vc, B, C, S as Ball, limb } from '../shared/kit.js';
import { noisy, metal, matte, glow, NO, boxes, bevel, flare, mat4, waferMat, RW, FLD, ORDER, limbs, beamMat } from './look.js';
import { chip } from './sand.js';
import { w, ws, we } from '../shared/player.js';
const gau = (x) => Math.exp(-x * x),
  V3 = T.Vector3,
  lathe = (P, n = 96) =>
    new T.LatheGeometry(
      P.map((p) => new T.Vector2(...p)),
      n,
    );
export const BP = [31, 1.4, 0],
  CAR = [120, 22, 0],
  PH = [127, 31.5, 33],
  LP = [252, 18, 0],
  PS = 0.52,
  HC = ORDER.findIndex((o) => o.x === 1 && o.z === 1);
const tcut = w(11, 'diamond') - 0.62,
  tap = w(11, 'apart'),
  tea = w(11, 'each'),
  tba = w(11, 'base'),
  tl = w(11, 'lid') + 0.1,
  tgo = w(12, 'then') + 0.0,
  tc = w(12, 'work') + 0.13,
  tph = w(12, 'phone') + 0.04,
  tup = w(12, 'car') + 0.26,
  tw = w(12, 'watching') - 0.14;
export const TM = { tcut, tap, tea, tba, tl, tgo, tc, tph, tw };
// the blade: which line it is on, and how far along
const LN = 10,
  DUR = [0.42, 0.36, 0.3, 0.24, 0.19, 0.17, 0.16, 0.15, 0.15, 0.15],
  ST = DUR.reduce((a, d) => [...a, a.at(-1) + d], [0]);
const blade = (t, t0) => {
  const u = t - t0;
  let i = 0;
  while (i < LN - 1 && u > ST[i + 1]) i++;
  const k = cl((u - ST[i]) / DUR[i]);
  return { i, k, on: u > -0.5 && u < ST[LN] + 0.3, done: u >= ST[LN] };
};
export function pack(low) {
  const g = new T.Group(),
    R = rng(321);
  const fl = new T.Mesh(new T.PlaneGeometry(900, 500), matte('#262b33', 0.26, { metalness: 0.35 }, [0.03, 0.03, 0.03, 0.06]));
  fl.rotation.x = -PI / 2;
  fl.position.set(150, -9, 0);
  fl.receiveShadow = true;
  g.add(fl);
  // the ring, the blue tape that holds the pieces, and the table under it
  const saw = new T.Group();
  g.add(saw);
  {
    const m = new T.Mesh(
      lathe([
        [17.4, -0.3],
        [20.6, -0.3],
        [20.9, -0.1],
        [20.9, 0.5],
        [20.6, 0.7],
        [17.7, 0.7],
        [17.4, 0.5],
        [17.4, -0.3],
      ]),
      metal('#c6d2df', 0.24, {}, [0.5, 0.5, 0.5, 0.1]),
    );
    m.castShadow = m.receiveShadow = true;
    const tp = new T.Mesh(new T.CircleGeometry(17.8, 96), matte('#2c6fd0', 0.34, {}, [0.4, 0.4, 0.4, 0.07]));
    tp.rotation.x = -PI / 2;
    tp.position.y = -0.06;
    tp.receiveShadow = tp.castShadow = true;
    tp.material.side = T.DoubleSide;
    const bs = new T.Mesh(
      lathe([
        [0, -0.1],
        [19, -0.1],
        [19.4, -0.5],
        [19.4, -5],
        [24, -6],
        [24, -9],
        [0, -9],
      ]),
      matte('#47505c', 0.36, { metalness: 0.5 }, [0.2, 0.2, 0.2, 0.12]),
    );
    bs.receiveShadow = bs.castShadow = true;
    saw.add(m, tp, bs);
  }
  // the chips, still one wafer until the blade has passed
  const WM = waferMat();
  WM.U.uPat.value = 1;
  const dg = new T.BoxGeometry(2.5, 0.2, 2.5);
  dg.setAttribute('aO', new T.InstancedBufferAttribute(new Float32Array(ORDER.flatMap((o) => [o.x * FLD, o.z * FLD])), 2));
  dg.translate(0, 0.1, 0);
  const DI = new T.InstancedMesh(dg, WM, ORDER.length);
  DI.frustumCulled = false;
  DI.castShadow = DI.receiveShadow = true;
  g.add(DI);
  g.wm = WM;
  const RM = waferMat();
  RM.U.uCut = null;
  const rg = new T.CylinderGeometry(15, 15, 0.1, 96, 1);
  rg.translate(0, 0.05, 0);
  const RD = new T.Mesh(rg, RM);
  RD.receiveShadow = true;
  g.add(RD);
  RM.U.uCut = WM.U.uCut;
  const HM = waferMat();
  HM.U.uPat.value = 1;
  const hg = new T.BoxGeometry(2.44, 0.2, 2.44);
  hg.translate(0, 0.1, 0);
  const HD = new T.Mesh(hg, HM);
  HD.castShadow = true;
  const hd = new T.Group();
  hd.add(HD);
  g.add(hd);
  // two blades, one for each direction
  const mkB = () => {
      const b = new T.Group(),
        d = new T.Mesh(
          C(5.4, 5.4, 0.13, 96).rotateZ(PI / 2),
          noisy(new T.MeshStandardMaterial({ color: '#dfe8f4', metalness: 1, roughness: 0.16 }), [3, 0.6, 0.6, 0.3]),
        );
      d.castShadow = true;
      const k = new T.Mesh(
        join([
          { g: new T.TorusGeometry(5.3, 0.13, 8, 96), r: [0, PI / 2, 0], c: '#ffd98a' },
          { g: C(2.5, 2.5, 0.7, 40), r: [0, 0, PI / 2], c: '#818b97' },
          { g: C(1.0, 1.0, 1.2, 6), r: [0, 0, PI / 2], c: '#e2e9f1' },
        ]),
        noisy(new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.85, roughness: 0.25 }), [1, 1, 1, 0.1]),
      );
      const h = new T.Mesh(
        join([
          { g: C(3.1, 3.1, 13, 40), r: [0, 0, PI / 2], c: '#b8bfc7', at: [7.6, 0, 0] },
          { g: rb(11, 5, 7, 1, 0.3), c: '#67707b', at: [9, 2.2, 0] },
          { g: rb(7, 34, 6, 1, 0.3), c: '#58616c', at: [9.5, 6.5, 0] },
          { g: rb(1.6, 3.4, 11.6, 0.5, 0.2), c: '#919aa5', at: [0.5, 3.3, 0] },
          { g: limb([-1.2, 3.6, 5.0], [-1.2, -3.2, 5.4], 0.24), c: '#ffbf6e' },
          { g: limb([1.2, 3.6, 5.0], [1.2, -3.2, 5.4], 0.24), c: '#ffbf6e' },
        ]),
        noisy(new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.34 }), [0.4, 0.4, 0.4, 0.1]),
      );
      h.castShadow = true;
      const sp = new T.Group();
      sp.add(d, k);
      b.add(sp, h);
      b.sp = sp;
      const f = flare('#d8e9f7', 9, 0);
      f.position.set(0, -5, 0);
      b.add(f);
      b.f = f;
      g.add(b);
      return b;
    },
    B1 = mkB(),
    B2 = mkB();
  B1.rotation.y = PI;
  B2.rotation.y = PI / 2;
  const nd = low ? 80 : 160,
    DR = new T.InstancedMesh(
      new T.SphereGeometry(1, 8, 6),
      new T.MeshStandardMaterial({ color: '#d8e9f7', roughness: 0.05, metalness: 0.2, envMapIntensity: 2.4 }),
      nd,
    ),
    dd = [];
  for (let i = 0; i < nd; i++) dd.push([R(), R(), R(), R()]);
  DR.frustumCulled = false;
  g.add(DR);
  // the board and lid, on a small stand
  const CH = chip();
  g.add(CH);
  const st = new T.Mesh(
    join([
      { g: rb(9, 1, 9, 0.8, 0.2), c: '#5f6975', at: [0, -1.05, 0] },
      { g: rb(6, 7, 6, 0.6, 0.2), c: '#414954', at: [0, -8, 0] },
      { g: rb(5.2, 0.12, 5.2, 0.2, 0.03), c: '#a0a9b4', at: [0, -0.12, 0] },
    ]),
    noisy(new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.3 }), [0.6, 0.6, 0.6, 0.1]),
  );
  st.receiveShadow = st.castShadow = true;
  st.position.set(...BP);
  g.add(st);
  const LG = new T.Group();
  g.add(LG);
  LG.add(CH.lid);
  const bump = [];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) bump.push({ at: [(i - 4) * 0.26, 0.215, (j - 4) * 0.26], size: [0.1, 0.05, 0.1], c: '#ffd98a' });
  const BU = boxes(bump, bevel(new T.MeshStandardMaterial({ metalness: 1, roughness: 0.25 }), 0.03));
  CH.add(BU);
  // copies of the chip that go to the phone and the laptop
  const C2 = chip(),
    C3 = chip();
  g.add(C2, C3);
  const tr = [0, 1, 2].map(() => {
    const f = flare('#c1e1f7', 8, 0);
    g.add(f);
    return f;
  });
  // ---- the car: seat height, looking out over the wheel at an evening road
  const car = new T.Group();
  car.position.set(...CAR);
  g.add(car);
  const U = { on: { value: 0 }, t: { value: 0 } };
  {
    const lea = noisy(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }), [1.6, 1.6, 1.6, 0.1]),
      L = [],
      DK = '#2b313b',
      TAN = '#9a5f3c',
      CH_ = '#aeb8c4';
    // a beam between two points with a flat, rounded section: w across, d deep
    const beam = (p, q, w, d, c) => {
      const A = new V3(...p),
        v = new V3(...q).sub(A),
        n = v.length(),
        x = rb(w, n, d, min(w, d) * 0.45, 0.35);
      x.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), v.normalize()));
      x.translate(...p);
      L.push({ g: x, c });
    };
    // the dash: a soft dark top, a band of tan leather, a dark knee panel and a console, all the way down to the floor
    const roll = limbs(
        [
          [
            [-50, -1.4, -3, 6.6],
            [0, 0.6, -4, 7.2],
            [50, -1.4, -3, 6.6],
          ],
        ],
        { k: 3, h: 1.2 },
      ),
      band = limbs(
        [
          [
            [-50, -6.6, 2.2, 4.3],
            [0, -5.6, 1.8, 4.7],
            [50, -6.6, 2.2, 4.3],
          ],
        ],
        { k: 3, h: 1.0 },
      );
    L.push(
      { g: roll, c: DK },
      { g: band, c: TAN },
      { g: rb(104, 30, 12, 2, 0.6), c: '#20252d', at: [0, -41, -1] },
      { g: rb(104, 2, 24, 2, 0.6), c: '#232932', at: [0, 0.6, -14] },
      { g: rb(19, 20, 40, 3, 0.8), c: DK, at: [6, -34, 18] },
      { g: rb(15, 1.6, 36, 2.4, 0.5), c: TAN, at: [6, -14.6, 18] },
      { g: limb([6, -13, 8], [6, -8.4, 10], 1.0), c: CH_ },
      { g: Ball(1.9, 16), c: DK, at: [6, -7.6, 10.3] },
    );
    for (const x of [-44, -1.5, 14, 40]) {
      L.push({ g: rb(9.6, 3.6, 1.6, 0.9, 0.35), c: CH_, at: [x, -8.1, 6.0] }, { g: rb(8.6, 2.7, 1.8, 0.6, 0.3), c: '#10141b', at: [x, -7.65, 6.1] });
      for (let i = 0; i < 3; i++) L.push({ g: rb(8.2, 0.16, 0.5, 0.1, 0.05), c: '#6d7783', at: [x, -7.1 + i * 0.75, 7.0] });
    }
    // the frame of the windscreen, leaning back over the driver, and the two doors with their mirrors
    for (const s of [-1, 1]) {
      beam([s * 52, -1, -16], [s * 40.5, 31, 9], 5.2, 3.4, DK);
      L.push(
        { g: rb(5, 30, 86, 2, 0.8), c: '#262c35', at: [s * 53.5, -30, 33] },
        { g: rb(6.4, 2.2, 86, 1.6, 0.6), c: TAN, at: [s * 53, -1.6, 33] },
        { g: rb(7, 4, 34, 2, 0.8), c: DK, at: [s * 50, -14, 34] },
        { g: limb([s * 50, -9, 14], [s * 50, -9, 24], 0.7), c: CH_ },
        { g: limb([s * 55, 1, -6], [s * 61, 4, -5], 1.2), c: DK },
        { g: rb(11, 8, 4.4, 2.4, 1), c: '#1a2230', at: [s * 66, 2.6, -5] },
        { g: rb(9.6, 6.6, 0.5, 2, 0.2), c: '#46586f', at: [s * 66, 3.3, -2.7] },
      );
    }
    beam([-43, 31.4, 9.6], [43, 31.4, 9.6], 3.4, 5, DK);
    {
      const x = new T.Mesh(rb(92, 2.2, 110, 2, 0.6), matte('#1b2028', 1, { envMapIntensity: 0.6 }, [2, 2, 2, 0.03]));
      x.position.set(0, 31.8, 64);
      x.receiveShadow = true;
      car.add(x);
    }
    L.push(
      { g: rb(16, 4.6, 2.0, 1.4, 0.6), c: '#171b22', at: [2, 24.6, 8] },
      { g: rb(14.6, 3.5, 0.3, 1.1, 0.12), c: '#46586f', at: [2, 25.15, 9.1] },
      { g: limb([2, 29, 8], [2, 31.6, 9], 0.6), c: DK },
      { g: rb(24, 0.7, 9, 1.2, 0.3), c: '#39414d', at: [-23, 29.8, 14], r: [0.25, 0, 0] },
    );
    // the bonnet, out past the glass
    L.push({ g: rb(92, 3, 52, 12, 1.4), c: '#27486b', at: [0, -7.4, -46], r: [-0.05, 0, 0] });
    for (const s of [-1, 1]) L.push({ g: limb([s * 25, -4.8, -24], [s * 20, -6.4, -70], 2.0), c: '#27486b' });
    const m = new T.Mesh(join(L), lea);
    m.castShadow = m.receiveShadow = true;
    car.add(m);
    // a thin line of light along the dash
    const amb = new T.Mesh(rb(97, 0.42, 0.5, 0.2, 0.08), glow('#5fd0ff', 1));
    amb.position.set(0, -2.2, 7.0);
    car.add(amb);
    U.amb = amb.material;
    const wl = new T.Group();
    wl.position.set(-23, -1.5, 18);
    wl.rotation.x = -0.36;
    const tn = new T.Group();
    wl.add(tn);
    const wg = [
      { g: new T.TorusGeometry(12.6, 1.15, 16, 64), c: '#1d2027' },
      { g: rb(9.4, 3, 6.6, 2.2, 0.8), r: [PI / 2, 0, 0], c: '#2e333d', at: [0, 0, -1] },
      { g: new T.TorusGeometry(2.2, 0.16, 8, 32), c: CH_, at: [0, 0, 2.05] },
    ];
    for (const a of [PI, 0, -PI / 2]) wg.push({ g: limb([cos(a) * 4, sin(a) * 3, 0], [cos(a) * 12.2, sin(a) * 12.2, 0], 1.0), c: '#9ba2ad' });
    const wm = new T.Mesh(join(wg), noisy(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.15 }), [1, 1, 1, 0.08]));
    wm.castShadow = true;
    tn.add(wm);
    car.add(wl);
    U.wheel = tn;
    // the driver's two hands, wrapped round the rim, and their sleeves. Built once and mirrored
    {
      const an = 0.33,
        pt = (o, n, u) => {
          const r = 12.6 + o;
          return [cos(an) * r - sin(an) * u, sin(an) * r + cos(an) * u, n];
        },
        f = [];
      for (const [u, l] of [
        [2.7, 0.94],
        [0.95, 1],
        [-0.8, 0.98],
        [-2.5, 0.88],
      ])
        f.push([
          [...pt(3.0, 1.5, u * 0.9), 1.06],
          [...pt(2.5, -1.3 * l, u), 0.9],
          [...pt(0.1, -2.25 * l, u), 0.82],
          [...pt(-1.95, -1.0 * l, u), 0.74],
          [...pt(-2.05, 0.5 * l, u), 0.66],
        ]);
      f.push(
        [
          [...pt(3.6, 1.9, 2.0), 1.35],
          [...pt(3.7, 2.1, -2.4), 1.45],
        ],
        [
          [...pt(3.3, 2.3, -0.2), 1.6],
          [...pt(4.3, 4.6, -4.6), 1.45],
          [...pt(5.0, 9, -9), 1.7],
        ],
        [
          [...pt(3.4, 2.5, -0.6), 1.15],
          [...pt(1.5, 2.6, 2.0), 0.92],
          [...pt(-0.2, 2.1, 4.3), 0.74],
        ],
      );
      const hg = limbs(f, { k: 0.75, h: low ? 0.42 : 0.32, pad: 0.6 }),
        hl = hg.clone();
      {
        const p = hl.attributes.position,
          n = hl.attributes.normal,
          ix = hl.index.array.slice();
        for (let i = 0; i < p.count; i++) {
          p.setX(i, -p.getX(i));
          n.setX(i, -n.getX(i));
        }
        for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
        hl.setIndex(new T.BufferAttribute(ix, 1));
      }
      const sg = (q) =>
          limbs(
            [
              [
                [...pt(4.7, 7.4, -7.4), 2.35],
                [...pt(5.6, 15, -15), 2.9],
                [...pt(5, 30, -26), 3.8],
                [...pt(3, 60, -52), 4.8],
              ],
            ],
            { k: 0.3, h: 0.8 },
          ),
        s1 = sg(),
        s2 = s1.clone();
      {
        const p = s2.attributes.position,
          n = s2.attributes.normal,
          ix = s2.index.array.slice();
        for (let i = 0; i < p.count; i++) {
          p.setX(i, -p.getX(i));
          n.setX(i, -n.getX(i));
        }
        for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
        s2.setIndex(new T.BufferAttribute(ix, 1));
      }
      const sk = noisy(new T.MeshStandardMaterial({ color: '#8d5a3e', roughness: 0.5 }), [1.2, 1.2, 1.2, 0.08]),
        cl_ = matte('#d9dfe6', 0.85, {}, [1.4, 1.4, 1.4, 0.12]);
      for (const [q, m] of [
        [hg, sk],
        [hl, sk],
        [s1, cl_],
        [s2, cl_],
      ]) {
        const x = new T.Mesh(q, m);
        x.castShadow = x.receiveShadow = true;
        tn.add(x);
      }
    }
    // the two screens on the dash: a map with a route, and a speed ring
    const sm = (k) =>
      new T.ShaderMaterial({
        uniforms: { on: U.on, t: U.t, kind: { value: k } },
        vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec2 q;uniform float on,t,kind;float bx(vec2 p,vec2 b){vec2 d=abs(p)-b;return max(d.x,d.y);}void main(){vec3 c=vec3(.012,.02,.036);vec2 p=(q-.5)*vec2(kind>.5?2.2:1.35,1.);if(kind<.5){vec2 m=p*7.+vec2(t*.35,t*.6);vec2 f=abs(fract(m)-.5);float rd=smoothstep(.40,.46,max(f.x,f.y));vec3 k=mix(vec3(.06,.13,.24),vec3(.20,.34,.52),rd);float r=abs(p.x-.12*sin(p.y*5.+.6));k=mix(k,vec3(.2,1.1,1.5),smoothstep(.034,.022,r)*step(p.y,.18));k+=vec3(1.4,1.5,1.6)*smoothstep(.045,.035,length(p-vec2(.12*sin(-.1*5.+.6),-.1)));c=k;}else{float R=length(p-vec2(-.45,-.02)),a=atan(p.y+.02,p.x+.45);float g=smoothstep(.03,.015,abs(R-.33));float s=step(-a,2.3*(on*.6)+.6)*step(-2.6,a);c=vec3(.03,.06,.11)+g*mix(vec3(.1,.2,.32),vec3(.25,1.3,1.5),s);R=length(p-vec2(.45,-.02));a=atan(p.y+.02,p.x-.45);g=smoothstep(.03,.015,abs(R-.33));c+=g*vec3(1.2,.5,.2)*step(a,1.);for(int i=0;i<4;i++)c+=vec3(.5,.8,1.1)*step(bx(p-vec2(0.,.14-float(i)*.1),vec2(.13-.02*float(i),.02)),0.);}
   float e=smoothstep(.0,.04,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));gl_FragColor=vec4(mix(vec3(.012,.02,.036),c,on)*e,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
      });
    const f1 = new T.Mesh(rb(23, 1.4, 16, 1.2, 0.4).rotateX(PI / 2), matte('#0d1420', 0.2));
    f1.position.set(6, 8.6, 5.0);
    f1.rotation.x = -0.12;
    f1.castShadow = true;
    const s1 = new T.Mesh(new T.PlaneGeometry(21.4, 14.6), sm(0));
    s1.position.set(6, 8.75, 6.55);
    s1.rotation.x = -0.12;
    const f2 = new T.Mesh(rb(27, 1.2, 9.6, 1.6, 0.4).rotateX(PI / 2), matte('#0d1420', 0.2));
    f2.position.set(-23, 8.9, 2.4);
    f2.rotation.x = -0.12;
    const s2 = new T.Mesh(new T.PlaneGeometry(25.2, 8.2), sm(1));
    s2.position.set(-23, 9.0, 3.75);
    s2.rotation.x = -0.12;
    car.add(f1, s1, f2, s2);
    // the road ahead: lines sliding by, lamps, far lights
    U.city = { value: 0 };
    U.road = { value: 1 };
    const rdM = (k) =>
        new T.ShaderMaterial({
          uniforms: { t: U.t, city: U.city, road: U.road, kind: { value: k } },
          vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader: `varying vec3 p;uniform float t,city,road,kind;float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}void main(){if(kind>.5){vec3 c=vec3(0.);float a=0.;for(int i=0;i<2;i++){float k=float(i),w=i==0?34.:25.,x=p.x+k*11.,b=floor(x/w),f=fract(x/w),H=(i==0?34.:14.)+(i==0?86.:52.)*pow(h(vec2(b,k+3.)),1.6)*exp(-pow(p.x/330.,2.)),y=p.y+70.;float in_=step(y,H)*step(.03,f)*step(f,.97);vec3 q=mix(vec3(.050,.070,.115),vec3(.085,.10,.15),1.-k)*(1.+.5*y/120.);vec2 g=vec2(x/3.4,y/4.6),e=fract(g);float n=h(floor(g)+k*31.);float li=step(.74,n)*smoothstep(.12,.25,e.x)*smoothstep(.88,.75,e.x)*smoothstep(.2,.32,e.y)*smoothstep(.85,.72,e.y);q+=li*mix(vec3(1.,.66,.30),vec3(.62,.80,1.),step(.90,n))*(.25+1.35*pow(h(floor(g)+9.),2.));c=mix(c,q,in_);a=max(a,in_);}a*=city;if(a<.004)discard;gl_FragColor=vec4(c,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
return;}float z=p.y,x=p.x;float f=clamp((z+450.)/900.,0.,1.);vec3 c=mix(vec3(.05,.075,.12),vec3(.10,.12,.18),f);float w=fwidth(x)*.7+.8;float ln=smoothstep(w,0.,abs(abs(x)-30.))*step(.45,fract((z+t*190.)/70.));ln+=smoothstep(w,0.,abs(abs(x)-88.));c+=ln*vec3(.95,.90,.76)*(1.-f*.6)*road;c+=vec3(1.,.82,.5)*.35*exp(-pow((x+0.)/75.,2.))*exp(-f*5.);float a=smoothstep(0.,.10,f)*smoothstep(150.,98.,abs(x))*city;gl_FragColor=vec4(c,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
          transparent: true,
          depthWrite: false,
        }),
      rd = new T.Mesh(new T.PlaneGeometry(900, 900), rdM(0)),
      sl = new T.Mesh(new T.PlaneGeometry(1300, 190), rdM(1));
    rd.rotation.x = -PI / 2;
    rd.position.set(0, -30, -500);
    rd.renderOrder = -2;
    sl.position.set(0, 38, -560);
    sl.renderOrder = -3;
    car.add(rd, sl);
    const nl = low ? 16 : 28,
      LP2 = [];
    for (let i = 0; i < nl; i++) {
      const f = flare(i % 3 ? '#ffc27a' : '#ff7a5a', 1, 0);
      car.add(f);
      LP2.push([f, i % 2 ? 1 : -1, i / nl]);
    }
    car.lamps = LP2;
    {
      const f = flare('#ff8a4a', 620, 1);
      f.k0 = 0.42;
      f.position.set(20, -34, -600);
      f.scale.y = 230;
      car.add(f);
      car.sun = f;
    }
    car.by = [];
    for (let i = 0; i < 46; i++) {
      const f = flare(['#ffcf8f', '#c1dbf7', '#ff9b6e', '#e5ecf7'][i % 4], 6 + R() * 9, 1);
      f.k0 = 0.35 + R() * 0.4;
      f.position.set((R() * 2 - 1) * 330, -22 + R() ** 2 * 40, -420 - R() * 60);
      car.add(f);
      car.by.push(f);
    }
  }
  // ---- the phone: open, waiting for its chip, then its glass front closes and lights
  const ph = new T.Group();
  ph.position.set(...PH);
  ph.rotation.set(-0.26, -0.22, 0.0);
  ph.scale.setScalar(PS);
  g.add(ph);
  const FW = 13.4,
    FH = 27,
    scr = new T.ShaderMaterial({
      uniforms: { on: { value: 0 }, t: U.t },
      vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 q;uniform float on,t;float rr(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}void main(){vec2 p=(q-.5)*vec2(1.,2.06);float w=sin(p.x*3.+p.y*2.+t*.6)*.5+.5,w2=sin(p.y*3.4-p.x*2.2-t*.5)*.5+.5;vec3 c=mix(vec3(.10,.20,.72),vec3(1.0,.36,.42),w*.55+.45*(p.y*.5+.5));c=mix(c,vec3(1.1,.72,.35),w2*w2*.6*smoothstep(-.9,.4,-p.y));for(int i=0;i<4;i++)for(int j=0;j<3;j++){float d=rr(p-vec2((float(i)-1.5)*.225,.42-float(j)*.235),vec2(.082),.028);vec3 k=.62+.38*cos(6.28*(vec3(.0,.33,.6)+float(i)*.21+float(j)*.37));c=mix(c,k*1.05,smoothstep(.006,-.006,d));}float dk=rr(p-vec2(0.,-.86),vec2(.45,.115),.05);c=mix(c,c*.7+.3,smoothstep(.006,-.006,dk));for(int i=0;i<4;i++){float d=rr(p-vec2((float(i)-1.5)*.21,-.86),vec2(.075),.026);c=mix(c,.7+.3*cos(6.28*(vec3(.1,.4,.7)+float(i)*.29)),smoothstep(.006,-.006,d));}c=mix(c,vec3(.02),smoothstep(.006,-.006,rr(p-vec2(0.,.95),vec2(.13,.03),.03)));float b=mix(.0,1.,on);gl_FragColor=vec4(mix(vec3(.012,.018,.03),c*1.3,b),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
    });
  const rsh = (a, b, r) => {
      const s = new T.Shape(),
        x = a / 2,
        y = b / 2;
      s.moveTo(-x + r, -y);
      s.lineTo(x - r, -y);
      s.quadraticCurveTo(x, -y, x, -y + r);
      s.lineTo(x, y - r);
      s.quadraticCurveTo(x, y, x - r, y);
      s.lineTo(-x + r, y);
      s.quadraticCurveTo(-x, y, -x, y - r);
      s.lineTo(-x, -y + r);
      s.quadraticCurveTo(-x, -y, -x + r, -y);
      return s;
    },
    uvs = (q, a, b) => {
      const p = q.attributes.position,
        u = q.attributes.uv;
      for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / a + 0.5, p.getY(i) / b + 0.5);
      return q;
    };
  const front = new T.Group();
  {
    const bk = new T.Mesh(rb(FW, 1.5, FH, 2.1, 0.35).rotateX(PI / 2), metal('#bac3d0', 0.24, {}, [0.5, 0.5, 0.5, 0.06]));
    bk.position.z = -1.2;
    bk.castShadow = true;
    ph.add(bk);
    const In = [
      { at: [0, 0, 0.33], size: [12.2, 25.6, 0.12], c: '#101a2a' },
      { at: [1.3, -5.6, 0.62], size: [8.8, 13, 0.55], c: '#3c434e' },
      { at: [-4.9, -3.4, 0.55], size: [2.1, 17.4, 0.4], c: '#0f5a50' },
      { at: [0, 6.8, 0.5], size: [11.4, 8.6, 0.26], c: '#0f5a50' },
      { at: [-3.6, 10.9, 0.6], size: [3.6, 3.0, 0.5], c: '#8e97a3' },
      { at: [3.8, 10.9, 0.6], size: [2.4, 1.9, 0.4], c: '#c9a24e' },
      { at: [4.2, 4.3, 0.72], size: [2.0, 2.7, 0.4], c: '#2c323b' },
      { at: [-4.3, 4.5, 0.72], size: [1.9, 2.2, 0.4], c: '#2c323b' },
      { at: [1.3, -5.6, 0.92], size: [6.4, 2.2, 0.06], c: '#b9d1f7' },
    ];
    for (let i = 0; i < 34; i++)
      In.push({ at: [-5.2 + R() * 10.4, 3.2 + R() * 7, 0.68], size: [0.22 + R() * 0.3, 0.18 + R() * 0.2, 0.2], c: ['#d9b25e', '#c9d3de', '#8a6a4a'][i % 3] });
    In.push({ at: [0, 7, 0.66], size: [5, 5, 0.1], c: '#d9b25e' });
    ph.add(boxes(In, bevel(new T.MeshStandardMaterial({ roughness: 0.32, metalness: 0.4 }), 0.09, [1, 1, 1, 0.1])));
    {
      const o = rsh(FW, FH, 2.1);
      o.holes = [new T.Path(rsh(FW - 0.7, FH - 0.7, 1.8).getPoints(8))];
      const q = new T.ExtrudeGeometry(o, { depth: 0.7, bevelEnabled: false, curveSegments: 8 }),
        m = new T.Mesh(q, metal('#b4bcc8', 0.24));
      m.position.z = 0.24;
      ph.add(m);
    }
    const gls = new T.Mesh(rb(FW, 0.42, FH, 2.1, 0.14).rotateX(PI / 2), matte('#0a111c', 0.06, { metalness: 0.2, envMapIntensity: 1.5 }));
    gls.castShadow = true;
    const sc = new T.Mesh(uvs(new T.ShapeGeometry(rsh(12.5, 26.1, 1.8), 10), 12.5, 26.1), scr);
    sc.position.z = 0.45;
    front.add(gls, sc);
    ph.add(front);
  }
  // the hand that holds it
  {
    const sk = noisy(new T.MeshStandardMaterial({ color: '#b97a55', roughness: 0.5 }), [1.2, 1.2, 1.2, 0.08]),
      f = [];
    for (const [y, l] of [
      [3.6, 1],
      [-0.4, 1.06],
      [-4.3, 1],
      [-7.9, 0.9],
    ])
      f.push([
        [-1, y - 1.4, -5.2, 2.0],
        [5.4, y - 0.4, -4.6, 1.75],
        [8.9 * 1, y + 0.1, -2.0, 1.55],
        [8.4, y + 0.5, 1.2 * l, 1.35],
      ]);
    f.push(
      [
        [-3, -10, -5, 2.9],
        [-7.4, -5.6, -3.8, 2.3],
        [-8.9, -0.6, -1.2, 1.75],
        [-8.0, 3.2, 1.2, 1.5],
      ],
      [
        [0, -34, -9, 4.4],
        [-0.4, -16, -6.2, 4.1],
        [0, -9, -5.4, 3.6],
      ],
      [
        [-2, -7, -5.4, 3.2],
        [3, -6, -5.4, 3.0],
        [2, 1.4, -5.4, 2.3],
        [-2, 0, -5.4, 2.2],
      ],
    );
    const m = new T.Mesh(limbs(f, { k: 1.6, h: low ? 0.62 : 0.46 }), sk);
    m.castShadow = m.receiveShadow = true;
    ph.add(m);
    const sl = new T.Mesh(
      limbs(
        [
          [
            [0, -46, -11, 6.4],
            [-0.3, -23, -7.4, 5.7],
          ],
        ],
        { k: 0.3, h: 0.8 },
      ),
      matte('#33567a', 0.9, {}, [2, 2, 2, 0.16]),
    );
    sl.castShadow = true;
    ph.add(sl);
  }
  // ---- the laptop. Its screen shows the first second of this film
  const lap = new T.Group();
  lap.position.set(...LP);
  g.add(lap);
  const SW = 43,
    SH = 26.9,
    lid = new T.Group();
  lid.position.set(0, 1.1, -14);
  lid.rotation.x = -0.2;
  lap.add(lid);
  const lsm = new T.MeshBasicMaterial({ color: '#000000', fog: false });
  {
    const al = metal('#c2c8d0', 0.28, {}, [0.3, 0.3, 0.3, 0.05]),
      bs = new T.Mesh(rb(46, 1.5, 31, 1.8, 0.35), al);
    bs.position.set(0, -0.6, 1.4);
    bs.castShadow = bs.receiveShadow = true;
    lap.add(bs);
    const K = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) K.push({ at: [(c - 6.5) * 2.8, 1.0, -9 + r * 2.75], size: [2.4, 0.3, 2.35], c: '#272c34' });
    K.push(
      { at: [0, 1.0, 4.9], size: [15, 0.3, 2.2], c: '#272c34' },
      { at: [-13.2, 1.0, 4.9], size: [10.6, 0.3, 2.2], c: '#272c34' },
      { at: [13.2, 1.0, 4.9], size: [10.6, 0.3, 2.2], c: '#272c34' },
      { at: [0, 0.92, 11.4], size: [13, 0.08, 8], c: '#acb4be' },
    );
    lap.add(boxes(K, bevel(new T.MeshStandardMaterial({ roughness: 0.42, metalness: 0.15 }), 0.16)));
    const b = new T.Mesh(rb(46, 0.8, 30.4, 1.7, 0.25).rotateX(PI / 2), al);
    b.position.set(0, 15.4, -0.8);
    b.castShadow = true;
    const bz = new T.Mesh(uvs(new T.ShapeGeometry(rsh(45.2, 29.6, 1.5), 8), 1, 1), matte('#0a111c', 0.12));
    bz.position.set(0, 15.4, 0.02);
    const s = new T.Mesh(uvs(new T.ShapeGeometry(rsh(SW, SH, 0.7), 8), SW, SH), lsm);
    s.position.set(0, 15.6, 0.06);
    lid.add(b, bz, s);
    lap.screen = s;
  }
  const dk = new T.Mesh(rb(130, 3, 64, 3, 0.5), matte('#5a4334', 0.42, {}, [0.06, 0.5, 0.9, 0.24]));
  dk.position.set(0, -3.7, 4);
  dk.receiveShadow = true;
  lap.add(dk);
  {
    const m = new T.Mesh(
      join([
        { g: C(3.2, 2.7, 7.4, 32), c: '#e4e9ef', at: [31, 3, 2] },
        { g: new T.TorusGeometry(2.0, 0.45, 10, 24), c: '#e4e9ef', at: [34.4, 3.4, 2] },
        { g: C(2.9, 2.9, 0.2, 32), c: '#4a2c1c', at: [31, 6.55, 2] },
        { g: rb(13, 1.1, 18, 0.5, 0.15), c: '#c8553d', at: [-35, -0.7, 3], r: [0, 0.2, 0] },
        { g: rb(12.4, 0.9, 17.4, 0.3, 0.1), c: '#f1ece2', at: [-34.7, 0.35, 3], r: [0, 0.3, 0] },
      ]),
      vc({ roughness: 0.4 }),
    );
    m.castShadow = true;
    lap.add(m);
  }
  lap.add(
    ...[0].map(() => {
      const f = flare('#c1d5f7', 60, 0);
      f.position.set(0, 16, -24);
      lap.fl = f;
      return f;
    }),
  );
  g.screen = lsm;
  g.lap = lap;
  const V = new V3(),
    W = new V3(),
    cc = new T.Color();
  // where the chip is, once it has a lid
  g.at = (t, v) => {
    const a = ease(tgo - 0.1, tc - 0.12, t),
      x = mix(BP[0], CAR[0] + 25, a);
    v.set(x, a < 0.001 ? BP[1] : mix(BP[1], CAR[1] + 8.4, a) + 15 * sin(PI * a), mix(0, 5, a) + 10 * sin(PI * a));
    return v;
  };
  g.set = (t, A) => {
    U.t.value = t;
    // cutting
    const b1 = blade(t, tcut),
      b2 = blade(t, tcut + 0.62),
      put = (b, q, s) => {
        const lx = (4.5 - q.i) * FLD,
          dir = q.i % 2 ? 1 : -1,
          z = mix(19.5, -19.5, dir > 0 ? q.k : 1 - q.k),
          nx = (4.5 - min(q.i + 1, LN - 1)) * FLD,
          ho = 1 - ease(tcut - 0.55 + s * 0.62, tcut - 0.05 + s * 0.62, t) + ease(ST[LN] + tcut + s * 0.62, ST[LN] + tcut + s * 0.62 + 0.5, t),
          X = mix(lx, nx, ease(0.88, 1, q.k) * (q.done ? 0 : 1));
        b.visible = ho < 0.999;
        b.scale.setScalar(0.72);
        const y = 3.92 + ho * 12;
        b.position.set(s ? z : X, y + s * 0.01, (s ? X : z) - ho * 70);
        b.sp.rotation.x = t * 24;
        b.f.set(0.55 * (1 - cl(ho * 4)) * (q.done ? 0 : 1) * (abs(z) < 16 ? 1 : 0.2), 8 + 2 * sin(t * 31));
        return { lx, z, dir };
      };
    const p1 = put(B1, b1, 0),
      p2 = put(B2, b2, 1);
    WM.U.uCut.value.set(b1.done ? -99 : t < tcut ? 99 : p1.lx, p1.z, b2.done ? -99 : t < tcut + 0.62 ? 99 : p2.lx, p1.dir);
    DR.visible = t > tcut - 0.1 && t < tap + 0.5;
    if (DR.visible) {
      for (let i = 0; i < nd; i++) {
        const [a, b, c, d] = dd[i],
          s = i % 2,
          q = s ? p2 : p1,
          u = (t * (1.7 + a) + b) % 1,
          h = (s ? b2 : b1).done || t < tcut + s * 0.62 ? 0 : 1,
          o = q.dir * (1.5 + u * 11 * (1 + a)),
          y = 0.5 + u * (3.2 + 4 * d) - u * u * 7;
        const x0 = s ? q.z + o : q.lx + (c - 0.5) * 3.4 * u,
          z0 = s ? q.lx + (c - 0.5) * 3.4 * u : q.z + o;
        y > 0.1 && h ? mat4(DR, i, x0, y, z0, 0.05 + 0.1 * c * (1 - u * 0.5)) : mat4(DR, i, 0, -99, 0, 0);
      }
      DR.instanceMatrix.needsUpdate = true;
    }
    // apart
    RD.position.y = -0.5 * ease(tap - 0.05, tap + 0.05, t);
    const sp = 1 + 0.17 * ease(tap - 0.05, tap + 0.55, t),
      go = ease(tea - 0.1, tba + 0.02, t),
      ri = ease(tea - 0.15, tea + 0.4, t);
    for (let i = 0; i < ORDER.length; i++) {
      const o = ORDER[i],
        good = (i * 7) % 11 !== 3 && hypot(o.x, o.z) * FLD < 13,
        l = good && i !== HC ? ri * (1 - ease(tba + 0.2, tba + 1, t)) * (0.35 + 0.25 * sin(i * 1.9)) : 0;
      i === HC ? mat4(DI, i, 0, -99, 0, 0) : mat4(DI, i, o.x * FLD * sp, l * 1.4, o.z * FLD * sp, 0.985, 1, 0.985);
    }
    DI.instanceMatrix.needsUpdate = true;
    const h = ORDER[HC];
    HM.U.uPat.value = 1;
    hd.position.set(mix(h.x * FLD * sp, BP[0], go), mix(0, BP[1] + 0.24, ease(0.55, 1, go)) + 7.5 * sin(PI * cl(go)) ** 0.9, mix(h.z * FLD * sp, 0, go));
    hd.rotation.set(0.75 * sin(PI * go), 0, -0.25 * sin(PI * go));
    const bi = ease(tba - 1.0, tba - 0.3, t);
    st.position.y = BP[1] - (1 - bi) * 12;
    const onb = t < tgo - 0.1;
    const fly = ease(tgo - 0.1, tc - 0.12, t);
    g.at(t, V);
    CH.position.copy(V);
    if (t < tgo - 0.1) CH.position.set(BP[0], st.position.y, BP[2]);
    const sc = 1;
    CH.scale.setScalar(mix(1, 1.05, fly));
    CH.rotation.set(0.9 * sin(PI * fly), TAU * ease(0, 1, fly) * 0.5, -0.5 * sin(PI * fly));
    CH.visible = t > tba - 1.1 && t < tc + 0.5;
    const sk = ease(tc - 0.05, tc + 0.4, t);
    CH.position.y -= sk * 7;
    if (t > tba - 0.02) {
      hd.position.set(0, 0.24, 0).applyMatrix4(CH.matrixWorld.compose(CH.position, CH.quaternion, CH.scale));
      hd.rotation.copy(CH.rotation);
    }
    hd.visible = t < tl + 0.05;
    const ld = cl((t - (tl - 0.42)) / 0.42),
      ly = t < tl - 0.42 ? 22 : 22 * (1 - ld * ld);
    LG.position.copy(CH.position);
    LG.quaternion.copy(CH.quaternion);
    LG.scale.copy(CH.scale);
    LG.visible = t > tl - 0.75 && t < tc + 0.5;
    V.set(0, (t < tl ? ly : 0.18 * abs(sin((t - tl) * 26)) * Math.exp(-(t - tl) * 11)) * (t < tl - 0.42 ? 1 : 1), 0).applyQuaternion(LG.quaternion);
    LG.position.add(V);
    // to work
    const c1 = ease(tc - 0.02, tc + 0.22, t);
    U.on.value = c1;
    car.visible = t > tgo - 0.2;
    U.city.value = ease(tgo - 0.2, tgo + 0.8, t);
    U.road.value = 1 - ease(tw - 0.5, tw - 0.1, t);
    U.wheel.rotation.z = 0.1 * sin((t - tc) * 1.5) + 0.03 * sin(t * 4.1);
    U.amb.color.copy(cc.setRGB(0.1 + 0.35 * c1, 0.45 + 0.95 * c1, 0.75 + 1.5 * c1));
    car.sun.set(car.sun.k0 * U.city.value);
    for (const f of car.by) f.set(f.k0 * U.city.value);
    tr[0].position.copy(CH.position);
    tr[0].set(0.5 * sin(PI * cl(fly)) + 1.4 * gau((t - tc) * 5) * (t > tgo ? 1 : 0), 8 + 16 * gau((t - tc) * 5));
    if (car.visible)
      for (const [f, s, p] of car.lamps) {
        const u = (p + t * 0.42) % 1,
          z = -460 * (1 - u) ** 1.5 - 22;
        f.position.set(s * (118 - 10 * u), 26, z);
        f.set(0.6 * cl(u * 5) * cl((1 - u) * 5) * U.city.value * (1 - ease(tph + 0.2, tph + 0.5, t)), 20);
      }
    ph.visible = t > tup && t < tw + 0.9;
    const up = out(tup, tph + 0.02, t);
    ph.position.set(PH[0] + 5 * (1 - up), PH[1] - 31 * (1 - up) + 0.25 * sin(t * 2.1), PH[2] + 4 * (1 - up));
    ph.rotation.set(-0.26 - 0.5 * (1 - up), -0.22 + 0.1 * sin((t - tph) * 1.3), 0.12 * (1 - up));
    ph.updateMatrixWorld();
    const p = cl((t - (tph - 0.4)) / 0.4),
      pf = p * p;
    C2.visible = t > tph - 0.4 && t < tph + 0.9;
    C2.scale.setScalar(0.72 * PS);
    V.set(0, 7 + 9 * (1 - pf), 0.7 + 20 * (1 - pf)).applyMatrix4(ph.matrixWorld.compose(ph.position, ph.quaternion, ph.scale));
    C2.position.copy(V);
    C2.quaternion.copy(ph.quaternion);
    C2.rotateX(PI / 2 + (1 - pf) * 1.3);
    tr[1].position.copy(V);
    tr[1].set(t > tph - 0.4 ? 0.5 * p * (t < tph ? 1 : 0) + 1.2 * gau((t - tph) * 6) : 0, 8);
    const cz = ease(tph + 0.05, tph + 0.32, t);
    front.position.set(-19 * (1 - cz), 1.5 * (1 - cz), 0.92 + 7 * (1 - cz));
    front.rotation.set(0, 0.75 * (1 - cz), 0);
    scr.uniforms.on.value = ease(tph + 0.2, tph + 0.38, t);
    lap.visible = t > tph - 0.2;
    const q = cl((t - (tw - 0.6)) / 0.6),
      qf = q * q;
    C3.visible = t > tw - 0.6 && t < tw + 0.35;
    C3.position.set(LP[0] + 0, LP[1] + 1.0 + 30 * (1 - qf) - ease(tw, tw + 0.3, t) * 1.4, LP[2] - 2.4);
    C3.rotation.set((1 - qf) * 1.2, (1 - qf) * 2, 0);
    tr[2].position.copy(C3.position);
    tr[2].set(t > tw - 0.6 ? 0.5 * q * (t < tw ? 1 : 0) + 1.3 * gau((t - tw) * 6) : 0, 16);
    const so = ease(tw + 0.05, tw + 0.35, t);
    lsm.color.copy(cc.setRGB(so, so, so));
    lap.fl.set(0.3 * so, 80);
  };
  return g;
}
