// The timeline: what moves when, where the camera is, the light, the words on screen, and the player around it.
import { T, sin, cos, PI, D, min, max, abs, hypot, atan2, cl, mix, ease, out, at } from './kit.js';
import { flower, CUT, U } from './petals.js';
import { hall, FRONT } from './hall.js';
import { site, sky, GATE } from './site.js';
import { WORDS } from './words.js';
import { sounds } from './sound.js';
import { warm } from '../shared/warm.js';
const $ = (i) => document.getElementById(i),
  END = 69,
  coarse = matchMedia('(pointer:coarse)').matches,
  low = coarse || (navigator.deviceMemory || 8) <= 4;
// the pictures were timed to one reading; this lines them up with the words as spoken now: [heard at, drawn at]
const SY = [
    [0, 0],
    [10.08, 10.08],
    [15.68, 15.26],
    [20.95, 20.54],
    [24.2, 23.78],
    [28.45, 28.24],
    [34.32, 34.11],
    [41.26, 41.15],
    [44.34, 44.3],
    [52.25, 52.2],
    [58.34, 57.8],
    [61.32, 60.8],
    [69, 68.4],
  ],
  vis = (t) => {
    let i = 0;
    while (i < SY.length - 2 && t > SY[i + 1][0]) i++;
    const [a, b] = SY[i],
      [c, d] = SY[i + 1];
    return b + ((t - a) / (c - a)) * (d - b);
  };
const canvas = $('c'),
  ren = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
ren.shadowMap.enabled = true;
ren.shadowMap.type = T.PCFShadowMap;
ren.toneMapping = T.NeutralToneMapping;
ren.localClippingEnabled = true;
const S = new T.Scene(),
  cam = new T.PerspectiveCamera(36, 1, 0.3, 5200),
  FOG = [new T.Color('#e3e2d8'), new T.Color('#c98a78')];
S.fog = new T.Fog('#e3e2d8', 420, 2600);
const SK = sky();
S.add(SK);
const HE = [
    [new T.Color('#e4eefb'), new T.Color('#b9b09a')],
    [new T.Color('#7a86c4'), new T.Color('#5a4a4a')],
  ],
  hemi = new T.HemisphereLight('#e4eefb', '#b9b09a', 1.25),
  SC = [new T.Color('#fff0d6'), new T.Color('#ff9a62')],
  sun = new T.DirectionalLight('#fff0d6', 3.1);
sun.castShadow = true;
const SM = low ? 2048 : 4096;
sun.shadow.mapSize.set(SM, SM);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.12;
S.add(hemi, sun, sun.target);
hemi.layers.enable(1);
sun.layers.enable(1);
const S0 = at(1, GATE - 52, 0.86).normalize(),
  S1 = at(1, GATE - 74, 0.36).normalize(),
  SUN = S0.clone();
{
  const P = new T.PMREMGenerator(ren),
    e = new T.Scene(),
    k = sky();
  k.layers.set(0);
  k.scale.setScalar(0.02);
  e.add(k);
  const f = new T.Mesh(new T.CircleGeometry(80, 24), new T.MeshBasicMaterial({ color: '#b7ad93' }));
  f.rotation.x = -PI / 2;
  f.position.y = -4;
  e.add(f);
  S.environment = P.fromScene(e, 0.03, 0.1, 400).texture;
}
const FL = flower(),
  HA = hall(low),
  SI = site(low);
S.add(FL, HA, SI);
HA.updateMatrixWorld(true);
HA.traverse((o) => {
  if (o.isPointLight) HA.lamp = o;
});
S.attach(HA.lamp);
const GD = [cos(GATE * D), sin(GATE * D)];
CUT.normal.set(-GD[0], 0, -GD[1]);
// how much of the evening has come
function build(t) {
  const du = ease(57.0, 59.3, t);
  U.dusk.value = du;
  U.lit.value = ease(58.55, 60.3, t);
  CUT.constant = mix(90, 0.02, ease(44.55, 45.9, t) * (1 - ease(52.05, 52.8, t)));
  U.sec.value = CUT.constant < 80 ? 1 : 0;
  FL.set(t);
  HA.set(t);
  SI.set(t);
  const ins = HA.lampOn ? 1 : 0;
  hemi.color.lerpColors(HE[0][0], HE[1][0], du);
  hemi.groundColor.lerpColors(HE[0][1], HE[1][1], du);
  hemi.intensity = mix(ins ? 0.72 : 1.25, 0.85, du);
  sun.color.lerpColors(SC[0], SC[1], du);
  sun.intensity = mix(3.1, 1.05, du);
  S.environmentIntensity = mix(ins ? 0.34 : 0.72, 0.36, du);
  S.fog.color.lerpColors(FOG[0], FOG[1], du);
  ren.toneMappingExposure = ins ? 0.98 : 1.02;
  SUN.lerpVectors(S0, S1, du).normalize();
  SK.material.uniforms.t.value = t;
  SK.material.uniforms.dusk.value = du;
}
// camera: time, bearing, distance from the middle, height, then the point it looks at, then lens. X() takes a plain position instead
const pl = (r, a, y) => at(r, a, y).toArray(),
  L = (x, z, y) => HA.loc(x, z, y),
  me = HA.me;
let pb = 0;
const X = (t, p, q, f) => {
    let a = atan2(p[2], p[0]) / D;
    while (a - pb > 180) a -= 360;
    while (a - pb < -180) a += 360;
    pb = a;
    return [t, a, hypot(p[0], p[2]), p[1], q, f];
  },
  Q = (...k) => {
    pb = k[1];
    return k;
  };
const K = [
  Q(0, 58, 92, 17, [32, 7, 2], 36),
  Q(1.2, 61, 92, 17, [30, 9, 2], 36),
  Q(2.5, 67, 94, 15, [18, 15, 0], 38),
  Q(3.4, 72, 96, 15, [8, 14, 0], 38),
  Q(4.4, 78, 104, 24, [2, 9, 0], 38),
  Q(5.9, 90, 128, 62, [0, 13, 0], 36),
  Q(7.6, 104, 122, 66, [0, 14, 0], 36),
  Q(9.3, 118, 96, 34, [0, 17, 0], 37),
  Q(11, 134, 112, 42, [0, 12, 0], 38),
  Q(12.6, 150, 104, 26, [0, 11, 0], 38),
  Q(14.0, 160, 70, 6, [0, 12, 0], 46),
  Q(14.9, 166, 84, 12, [0, 11, 0], 44),
  Q(16.2, 174, 108, 30, [0, 9, 0], 38),
  Q(17.4, 178, 84, 10, [0, 9, 0], 40),
  Q(18.7, 184, 56, 2.6, pl(22, 180, 5.2), 46),
  Q(20.1, 190, 52, 2.6, pl(16, 188, 5.6), 50),
  Q(21.3, 214, 58, 6, [0, 6, 0], 50),
  Q(22.3, 228, 20, 100, [0, 2, 0], 38),
  Q(23.2, 240, 30, 92, [0, 3, 0], 38),
  Q(24.3, 250, 58, 8, pl(24, 250, 9.5), 42),
  Q(25.9, 258, 56, 14, pl(21, 258, 14), 44),
  Q(27.4, 308, 114, 24, [0, 15, 0], 37),
  Q(28.2, 336, 84, 6, [0, 9, 0], 42),
  Q(28.8, 341.5, 44, 1.9, [0, 5, 0], 50),
  Q(29.3, 341.5, 20, 1.8, [0, 9, 0], 60),
  Q(30.1, 343, 12.5, 2, [-1.5, 18, 0.5], 70),
  Q(31.3, 349, 7, 2, [-1, 25, 0.4], 70),
  Q(32.4, 358, 4.5, 2.6, [-0.6, 26, 0.3], 60),
  Q(33.6, 368, 4.6, 3.2, [-0.7, 26, 0.2], 58),
  X(34.35, L(me.x + 4.7, me.z - 2.4, 2.7), L(me.x, me.z, 1.15), 42),
  X(35.6, L(me.x + 3.3, me.z - 1.5, 2.15), L(me.x, me.z, 1.0), 40),
  X(37.2, L(me.x + 3.9, me.z - 1.3, 2.4), L(me.x - 0.3, me.z, 1.1), 44),
  X(38.6, L(me.x + 9.2, me.z - 2.6, 4.2), L(me.x - 3, me.z - 0.4, 2.2), 56),
  X(40.4, L(11.4, -1.6, 6.6), L(-5, 0, 3.2), 60),
  X(41.1, L(10.6, -1.4, 7.6), L(-4, 0, 3), 60),
  Q(41.101, pb + 4, 30, 150, [0, 0, 0], 42),
  Q(42.1, pb + 14, 22, 128, [0, 0, 0], 42),
  Q(42.9, pb + 44, 62, 112, [0, 1, 0], 40),
  Q(43.7, pb + 78, 100, 34, [0, 6, 0], 40),
  Q(44.35, pb + 86, 97, 11, [0, 9, 0], 42),
];
{
  let g = GATE;
  while (g < pb - 180) g += 360;
  while (g > pb + 180) g -= 360;
  pb = g;
  K.push(
    Q(45.5, g + 4, 110, 15, [0, 14.5, 0], 40),
    Q(48, g, 106, 13, [0, 14, 0], 40),
    Q(51.4, g - 5, 110, 13, [0, 17, 0], 40),
    Q(52.4, g - 2, 150, 60, [0, 9, 0], 40),
    Q(54.2, g + 8, 190, 196, pl(26, GATE, 0), 40),
    Q(56.2, g + 12, 330, 228, pl(80, GATE, 0), 40),
    Q(57.6, g + 8, 330, 120, pl(60, GATE, 4), 38),
    Q(59.1, g + 1, 178, 22, [0, 14, 0], 36),
    Q(61, g - 1, 164, 19, [0, 14.5, 0], 36),
    Q(64.6, g - 3, 150, 16, [0, 14.5, 0], 36),
    Q(68.4, g - 5, 146, 15, [0, 14.5, 0], 36),
  );
}
// smooth curves through the keys that never overshoot
const cols = K[0]
    .slice(1, 4)
    .map((_, j) => K.map((k) => k[j + 1]))
    .concat(
      [0, 1, 2].map((j) => K.map((k) => k[4][j])),
      [K.map((k) => k[5])],
    ),
  TT = K.map((k) => k[0]),
  SL = cols.map((v) =>
    v.map((_, i) => {
      if (!i || i === v.length - 1) return 0;
      const h0 = TT[i] - TT[i - 1],
        h1 = TT[i + 1] - TT[i],
        a = (v[i] - v[i - 1]) / h0,
        b = (v[i + 1] - v[i]) / h1;
      return a * b <= 0 ? 0 : (3 * (h0 + h1)) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b);
    }),
  );
const val = (j, t) => {
  let i = 0;
  while (i < TT.length - 2 && t > TT[i + 1]) i++;
  const h = TT[i + 1] - TT[i],
    x = cl((t - TT[i]) / h),
    v = cols[j],
    m = SL[j],
    x2 = x * x,
    x3 = x2 * x;
  return (2 * x3 - 3 * x2 + 1) * v[i] + (x3 - 2 * x2 + x) * h * m[i] + (3 * x2 - 2 * x3) * v[i + 1] + (x3 - x2) * h * m[i + 1];
};
const look = { az: 0, el: 0, zoom: 1 },
  tg = new T.Vector3(),
  off = new T.Vector3(),
  sph = new T.Spherical(),
  VC = new T.PerspectiveCamera();
let RT = null;
const wat = SI.water,
  BM = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
VC.layers.set(1);
function shoot(t) {
  const A = cam.aspect,
    wd = A < 1 ? 1 + 0.5 * ease(4.4, 5.9, t) * (1 - ease(9.3, 10, t)) + 0.25 * ease(52.4, 54, t) * (1 - ease(58, 60, t)) : 1,
    sec = ease(44.6, 45.6, t) * (1 - ease(51.6, 52.4, t)),
    a = val(0, t),
    r = val(1, t) * wd * mix(1, max(1, (A < 1 ? 41 : 70) / (108 * Math.tan(20 * D) * (A < 1 ? A ** 0.14 : A))), sec);
  cam.position.copy(at(r, a, val(2, t) * wd));
  tg.set(val(3, t), val(4, t), val(5, t));
  if (A < 1) {
    const k = 17 * sec;
    cam.position.x -= GD[1] * k;
    cam.position.z += GD[0] * k;
    tg.x -= GD[1] * k;
    tg.z += GD[0] * k;
  }
  if (look.az || look.el || look.zoom !== 1) {
    off.copy(cam.position).sub(tg);
    sph.setFromVector3(off);
    sph.theta += look.az;
    sph.phi = cl(sph.phi + look.el, 0.08, 3.0);
    sph.radius *= look.zoom;
    off.setFromSpherical(sph);
    cam.position.copy(tg).add(off);
    cam.position.y = max(1.1, cam.position.y);
  }
  const f = (val(6, t) * D) / 2;
  cam.fov = min(112, (2 * Math.atan(Math.tan(f) * (A < 1 ? 1 / A ** 0.86 : 1))) / D);
  const far = hypot(cam.position.x, cam.position.z) > 40 || cam.position.y > 40;
  cam.near = far ? 1 : 0.12;
  cam.lookAt(tg);
  cam.updateProjectionMatrix();
  SK.position.set(cam.position.x, 0, cam.position.z);
  const d = cam.position.distanceTo(tg),
    s = t > 28.6 && t < 41.1 ? 44 : cl(d * 0.95, 46, 300);
  const c = sun.shadow.camera;
  if (abs(c.right - s) > s * 0.05) {
    c.left = c.bottom = -s;
    c.right = c.top = s;
    c.near = 10;
    c.far = 1300;
    c.updateProjectionMatrix();
  }
  sun.target.position.set(cl(tg.x, -60, 60), 8, cl(tg.z, -60, 60));
  if (d < 130) sun.target.position.set(0, 8, 0);
  sun.position.copy(sun.target.position).addScaledVector(SUN, 600);
  sun.target.updateMatrixWorld();
}
// the pools: the same view taken from under the water, drawn small, then laid back on top
const mirror = (t) => {
  const on = t > 42.3 && cam.position.y > -1 && (hypot(cam.position.x, cam.position.z) > 38 || cam.position.y > 40);
  wat.W.on.value = on ? 1 : 0;
  if (!on) return;
  const w = max(256, Math.round(innerWidth * (low ? 0.4 : 0.6))),
    h = max(256, Math.round(innerHeight * (low ? 0.4 : 0.6)));
  if (!RT) RT = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: low ? 0 : 2 });
  else if (RT.width !== w || RT.height !== h) RT.setSize(w, h);
  VC.position.set(cam.position.x, 2 * wat.y - cam.position.y, cam.position.z);
  off.copy(tg);
  off.y = 2 * wat.y - tg.y;
  VC.fov = cam.fov;
  VC.aspect = cam.aspect;
  VC.near = 1;
  VC.far = 5000;
  VC.updateProjectionMatrix();
  VC.lookAt(off);
  VC.updateMatrixWorld();
  wat.W.mm.value.copy(BM).multiply(VC.projectionMatrix).multiply(VC.matrixWorldInverse);
  wat.W.mir.value = null;
  const sh = ren.shadowMap.autoUpdate;
  ren.shadowMap.autoUpdate = false;
  SK.position.y = -cam.position.y * 0;
  ren.setRenderTarget(RT);
  ren.clear();
  ren.render(S, VC);
  ren.setRenderTarget(null);
  ren.shadowMap.autoUpdate = sh;
  wat.W.mir.value = RT.texture;
};
// words, one to three at a time
const CAP = [];
{
  let g = [];
  const push = () => {
    if (g.length)
      CAP.push({
        t: g[0][1],
        e: g.at(-1)[2],
        r: g.at(-1)[0],
        s: g
          .map((w) => w[0])
          .join(' ')
          .replace(/[,.]$/, ''),
      });
    g = [];
  };
  for (const w of WORDS) {
    const n = g.map((x) => x[0]).join(' ').length + w[0].length,
      q = g.length && w[1] - g[0][1] < 0.5 && n < 20;
    if (g.length && ((!q && (g.length >= 3 || n > 15)) || w[1] - g.at(-1)[2] > 0.32)) push();
    g.push(w);
    if (/[.,]$/.test(w[0])) push();
  }
  push();
  for (let i = CAP.length - 1; i > 0; i--) {
    const c = CAP[i],
      p = CAP[i - 1],
      d = (CAP[i + 1]?.t ?? 99) - c.t;
    if (
      (min(d, c.e - c.t + 0.3) < 0.4 && c.t - p.e < 0.2 && (p.s + c.s).length < 22 && !/[,.]$/.test(p.r)) ||
      (!/ /.test(c.s) && c.s.length < 4 && (p.s + c.s).length < 22 && c.t - p.e < 0.2 && !/[,.]$/.test(p.r))
    ) {
      p.s += ' ' + c.s;
      p.e = c.e;
      CAP.splice(i, 1);
    }
  }
  CAP.forEach((c, i) => (c.e = min(CAP[i + 1]?.t ?? 99, c.e + 0.5)));
}
let capN = -1;
const caption = (t) => {
  const i = on.cc ? CAP.findIndex((c) => t >= c.t - 0.04 && t < c.e) : -1;
  if (i === capN) return;
  capN = i;
  const e = $('cap');
  e.textContent = i < 0 ? '' : CAP[i].s;
  e.style.setProperty('--k', i < 0 ? 1 : min(1, 15 / CAP[i].s.length));
  e.classList.remove('in');
  if (i >= 0) {
    void e.offsetWidth;
    e.classList.add('in');
  }
};
const on = { cc: true, snd: true };
let fixed = 0,
  tries = 0,
  t = 0,
  run = false,
  started = false,
  ended = false,
  dirty = true,
  dpr = min(devicePixelRatio || 1, low ? 1.5 : 2),
  slow = 0,
  last = 0;
const full = dpr,
  sharp = () => {
    if (dpr !== full) {
      dpr = full;
      slow = 0;
      size();
    }
  };
function size() {
  const w = innerWidth,
    h = innerHeight;
  ren.setPixelRatio(dpr);
  ren.setSize(w, h, false);
  cam.aspect = w / h;
  dirty = true;
}
addEventListener('resize', size);
function draw(h) {
  const x = vis(h);
  build(x);
  shoot(x);
  mirror(x);
  ren.render(S, cam);
}
const A = $('voice'),
  FX = sounds();
// hold the whole voice track in memory so moving around the film never waits on the network
fetch('voice.mp3')
  .then((r) => (r.ok ? r.blob() : 0))
  .then((b) => {
    if (!b || started) return;
    const u = URL.createObjectURL(b);
    A.addEventListener('error', () => {
      if (A.src !== u) return;
      A.src = 'voice.mp3';
      if (run) A.play()?.catch(() => {});
    });
    A.src = u;
  })
  .catch(() => {});
const mm = (s) => `${(s / 60) | 0}:${String((s % 60) | 0).padStart(2, '0')}`;
function bar() {
  const p = (t / END) * 100;
  $('seek').value = t;
  $('seek').style.setProperty('--p', p + '%');
  $('seek').setAttribute('aria-valuetext', mm(t) + ' of ' + mm(END));
  $('tm').textContent = mm(t) + ' / ' + mm(END);
}
const label = (b, s) => {
  $(b).setAttribute('aria-label', s);
  $(b).title = s;
};
function ui() {
  document.body.className = `ready ${started ? 'started' : ''} ${run ? 'run' : 'hold'} ${ended ? 'ended' : ''}`;
  label('pp', run ? 'Pause' : ended ? 'Play Again' : 'Play');
  label('snd', on.snd ? 'Sound Off' : 'Sound On');
  $('snd').setAttribute('aria-pressed', on.snd);
  $('snd').classList.toggle('off', !on.snd);
  $('cc').setAttribute('aria-pressed', on.cc);
  $('cc').classList.toggle('off', !on.cc);
  label('cc', on.cc ? 'Words Off' : 'Words On');
}
function play() {
  if (ended || t >= END - 0.05) {
    t = 0;
    ended = false;
  }
  started = true;
  run = true;
  look.az = look.el = 0;
  look.zoom = 1;
  last = 0;
  FX.wake();
  A.muted = !on.snd;
  try {
    A.currentTime = min(t, A.duration || 1e3);
  } catch {}
  A.play()?.catch(() => {});
  ui();
  quiet();
}
function pause() {
  run = false;
  sharp();
  A.pause();
  FX.hush();
  dirty = true;
  ui();
}
function seek(x) {
  tries = 0;
  t = cl(x, 0, END);
  ended = false;
  try {
    A.currentTime = min(t, A.duration || 1e3);
  } catch {}
  if (run && A.paused && t < 65.4) A.play()?.catch(() => {});
  FX.jump(vis(t));
  capN = -2;
  look.az = look.el = 0;
  look.zoom = 1;
  dirty = true;
  bar();
  ui();
}
function frame(n) {
  requestAnimationFrame(frame);
  if (document.hidden) {
    last = 0;
    return;
  }
  const dt = last ? min(0.1, (n - last) / 1000) : 0;
  last = n;
  if (run) {
    t += dt;
    if (t < 65.3 && !A.paused && !A.seeking && A.readyState > 2 && !A.ended) {
      const d = A.currentTime - t;
      if (abs(d) < 1.2) t += abs(d) > 0.25 ? d : d * 0.06;
      else if (n - fixed > 1500 && tries < 4) {
        fixed = n;
        tries++;
        A.currentTime = t;
      } else if (tries > 3) A.muted = true;
    }
    if (t >= END) {
      t = END;
      ended = true;
      run = false;
      A.pause();
      sharp();
      ui();
    } else if (on.snd) FX.tick(vis(t));
    caption(t);
    bar();
    draw(t);
    if (dt > 0.03) slow += 1;
    else slow = max(0, slow - 0.5);
    if (slow > 24 && dpr > 0.8) {
      dpr = max(0.75, dpr * 0.82);
      slow = 0;
      size();
    }
  } else if (!started) {
    if (!calm || dirty) {
      draw(2.4 + (calm ? 0 : 0.18 * sin(n / 1700)));
      dirty = false;
    }
  } else if (dirty) {
    caption(ended ? -1 : t);
    bar();
    draw(t);
    dirty = false;
  }
}
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let qt;
function quiet() {
  document.body.classList.remove('quiet');
  clearTimeout(qt);
  if (run) qt = setTimeout(() => run && !document.querySelector('.bar :focus-visible') && document.body.classList.add('quiet'), 2200);
}
$('go').onclick = play;
$('pp').onclick = () => (run ? pause() : play());
$('again').onclick = play;
$('snd').onclick = () => {
  on.snd = !on.snd;
  A.muted = !on.snd;
  if (!on.snd) FX.hush();
  ui();
};
$('cc').onclick = () => {
  on.cc = !on.cc;
  capN = -2;
  caption(t);
  ui();
};
$('seek').oninput = (e) => seek(+e.target.value);
$('full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()?.catch(() => {}));
if (!document.documentElement.requestFullscreen) $('full').hidden = true;
addEventListener('keydown', (e) => {
  if ($('go').disabled) return;
  if (e.target.closest('button') && (e.key === ' ' || e.key === 'Enter')) return;
  if (e.key === ' ' || e.key === 'k') {
    e.preventDefault();
    run ? pause() : play();
  } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && started && e.target.id !== 'seek') {
    seek(t + (e.key === 'ArrowRight' ? 3 : -3));
  }
  quiet();
});
addEventListener('pointermove', quiet);
// tap to pause; when it is still, drag to look around and pinch or scroll to come closer
const PT = new Map();
let moved = 0,
  gap = 0;
canvas.onpointerdown = (e) => {
  PT.set(e.pointerId, [e.clientX, e.clientY]);
  moved = 0;
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  const p = PT.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p[0],
    dy = e.clientY - p[1];
  moved += abs(dx) + abs(dy);
  PT.set(e.pointerId, [e.clientX, e.clientY]);
  if (run || !started) return;
  if (PT.size === 2) {
    const [a, b] = [...PT.values()],
      g = hypot(a[0] - b[0], a[1] - b[1]);
    if (gap) look.zoom = cl((look.zoom * gap) / g, 0.35, 1.8);
    gap = g;
  } else {
    look.az -= dx * 0.005;
    look.el = cl(look.el - dy * 0.004, -1.2, 0.5);
  }
  dirty = true;
};
canvas.onpointerup = canvas.onpointercancel = (e) => {
  const k = PT.delete(e.pointerId);
  gap = 0;
  if (k && e.type === 'pointerup' && moved < 8 && started) {
    if (run) pause();
    else if (!ended) play();
  }
};
canvas.addEventListener(
  'wheel',
  (e) => {
    if (run || !started) return;
    e.preventDefault();
    look.zoom = cl(look.zoom * (1 + e.deltaY * 0.0008), 0.35, 1.8);
    dirty = true;
  },
  { passive: false },
);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && run) pause();
});
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  pause();
  $('msg').textContent = 'The 3D view stopped. Reload the page to start it again.';
});
$('seek').max = END;
size();
window.__film = {
  seek(x) {
    started = true;
    run = false;
    t = x;
    capN = -2;
    caption(x);
    bar();
    draw(x);
    ui();
  },
  get t() {
    return t;
  },
  get run() {
    return run;
  },
  get dpr() {
    return dpr;
  },
  ren,
  K,
  CAP,
  look,
};
build(2.4);
shoot(2.4);
await warm(ren, S, cam, [3, 8, 13, 17, 22, 26, 31, 36, 40, 43, 47, 56, 62], draw);
draw(2.4);
ui();
$('go').disabled = false;
requestAnimationFrame(frame);
