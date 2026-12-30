// The player every film shares: the stage (camera, light, sky), the shots, the words on screen, the voice and the controls.
// const st=await stage({...}) gives the scene to fill; await run(st,{...}) plays it.
import { T, sin, cos, PI, D, min, max, abs, hypot, cl, mix, ease, sky } from './kit.js';
import { sounds } from './sound.js';
import { warm } from './warm.js';
// the words belong to the film, so they come from the folder of the page that is open
const { WORDS, LINES } = await import(new URL('words.js', document.baseURI));
const $ = (i) => document.getElementById(i),
  coarse = matchMedia('(pointer:coarse)').matches,
  low = coarse || (navigator.deviceMemory || 8) <= 4,
  nn = (s) => s.toLowerCase().replace(/[^a-z]/g, '');
// when a word is said: line, word, which time it comes up in that line. ws and we: when a line starts and ends
export const w = (l, s, k = 1) => {
    for (let i = LINES[l]; i < (LINES[l + 1] ?? WORDS.length); i++) if (nn(WORDS[i][0]) === nn(s) && !--k) return WORDS[i][1];
    throw Error(`no word ${s} in line ${l}`);
  },
  we = (l) => WORDS[(LINES[l + 1] ?? WORDS.length) - 1][2],
  ws = (l) => WORDS[LINES[l]][1];
export const VOICE = WORDS.at(-1)[2],
  END = Math.round((VOICE + 3.6) * 10) / 10;
// a shot starts at t; each key: [time, how much it follows the subject 0-1, camera [x,y,z], looks at [x,y,z], lens in degrees, how much further back a tall phone stands, how much a tall phone turns to the subject]
export const s = (t, ...K) => ({ t, K });
// how one place becomes the next. into(shot,{...}): the new shot opens over the old one, both still moving.
// d: seconds. kind 'slide': the pictures push past each other like a slider, dir 'left'|'right'|'up'|'down'. kind 'shape': the new place opens inside a shape that grows
// from a point, shape a T.Shape about 2 wide around 0,0 (or 'circle'), from [x,y,z] a place in the scene it grows out of (follows the old camera), spin: turns while it grows
export const into = (q, o) => Object.assign(q, { x: { d: 0.9, kind: 'shape', shape: 'circle', ...o } });
export async function stage({ fog = ['#e3e2d8', 260, 1900], floor = '#b7ad93', far = 5200, exposure = 1.02 } = {}) {
  const canvas = $('c'),
    ren = new T.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = T.PCFShadowMap;
  ren.toneMapping = T.NeutralToneMapping;
  ren.toneMappingExposure = exposure;
  ren.localClippingEnabled = true;
  const S = new T.Scene(),
    cam = new T.PerspectiveCamera(36, 1, 0.3, far);
  S.fog = new T.Fog(...fog);
  const SK = sky();
  S.add(SK);
  const hemi = new T.HemisphereLight('#e8f1fb', '#b9b09a', 1.2),
    sun = new T.DirectionalLight('#fff0d6', 2.9),
    SM = low ? 2048 : 4096;
  sun.castShadow = true;
  sun.shadow.mapSize.set(SM, SM);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.05;
  S.add(hemi, sun, sun.target);
  {
    const P = new T.PMREMGenerator(ren),
      e = new T.Scene(),
      k = sky();
    k.scale.setScalar(0.02);
    e.add(k);
    const f = new T.Mesh(new T.CircleGeometry(80, 24), new T.MeshBasicMaterial({ color: floor }));
    f.rotation.x = -PI / 2;
    f.position.y = -4;
    e.add(f);
    S.environment = P.fromScene(e, 0.03, 0.1, 400).texture;
  }
  S.environmentIntensity = 0.7;
  // anything painted on a canvas can use the page's own font, if it comes in time
  await Promise.race([Promise.resolve(document.fonts?.load?.('800 80px Manrope')).catch(() => {}), new Promise((r) => setTimeout(r, 2000))]);
  return { canvas, ren, S, cam, SK, hemi, sun, SM, low, SUN: new T.Vector3(0.45, 0.8, 0.4).normalize(), reach: [9, 95] };
}
// SH: the shots. TALL: shots that replace the one with the same start time on a phone held upright. build(t): set the scene for second t.
// follow(): the subject {x,y,z}. floor(t): the lowest the camera may go. E: sounds [time, 'w' air|'b' thud|'p' tap|'r' chirp|'h' hum, length]. rest: the second shown behind the title. pre: extra seconds to draw while loading (anything that first appears mid-shot, or it stalls there)
export async function run(st, { SH, TALL = [], build, follow = () => ({ x: 0, y: 0, z: 0 }), E = [], floor = () => 0.35, rest = 0.3, after = null, pre = [] }) {
  const { canvas, ren, S, cam, SK, sun, SM, SUN } = st;
  const flat = (k) => [k[1], ...k[2], ...k[3], k[4], k[5] ?? 1, k[6] || 0];
  [...SH, ...TALL].forEach((q) => {
    q.T = q.K.map((k) => k[0]);
    for (let i = 1; i < q.T.length; i++) if (q.T[i] <= q.T[i - 1]) console.warn('shot keys out of order', q.t, q.T);
    q.V = q.K.map(flat);
    q.M = q.V.map((v, i) =>
      v.map((x, j) => {
        const n = q.K.length;
        if (!i || i === n - 1) return 0;
        const h0 = q.T[i] - q.T[i - 1],
          h1 = q.T[i + 1] - q.T[i],
          a = (x - q.V[i - 1][j]) / h0,
          b = (q.V[i + 1][j] - x) / h1;
        return a * b <= 0 ? 0 : (3 * (h0 + h1)) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b);
      }),
    );
  });
  const shot = (t, Q) => {
    let q = SH[0];
    for (const x of SH) if (t >= x.t) q = x;
    if (Q) q = Q;
    if (cam.aspect < 0.8) q = TALL.find((x) => x.t === q.t) || q;
    let i = 0;
    const n = q.T.length;
    while (i < n - 2 && t > q.T[i + 1]) i++;
    const h = q.T[i + 1] - q.T[i],
      x = cl((t - q.T[i]) / h),
      x2 = x * x,
      x3 = x2 * x;
    return q.V[i].map(
      (v, j) => (2 * x3 - 3 * x2 + 1) * v + (x3 - 2 * x2 + x) * h * q.M[i][j] + (3 * x2 - 2 * x3) * q.V[i + 1][j] + (x3 - x2) * h * q.M[i + 1][j],
    );
  };
  const look = { az: 0, el: 0, zoom: 1 },
    R = { x: 0, y: 0, w: 1, h: 1 },
    tg = new T.Vector3(),
    off = new T.Vector3(),
    sph = new T.Spherical();
  function shoot(t, Q) {
    const A = cam.aspect,
      [f, x, y, z, a, b, c, fov, wd, pt] = shot(t, Q),
      hp = follow(t, Q);
    tg.set(a + f * hp.x, b + f * hp.y, c + f * hp.z);
    cam.position.set(x + f * hp.x, y + f * hp.y, z + f * hp.z);
    if (A < 1 && pt) tg.lerp(off.set(hp.x, hp.y, hp.z), pt);
    if (A < 1)
      cam.position
        .sub(tg)
        .multiplyScalar(wd ?? 1)
        .add(tg);
    if (look.az || look.el || look.zoom !== 1) {
      off.copy(cam.position).sub(tg);
      sph.setFromVector3(off);
      sph.theta += look.az;
      sph.phi = cl(sph.phi + look.el, 0.08, 3.0);
      sph.radius *= look.zoom;
      off.setFromSpherical(sph);
      cam.position.copy(tg).add(off);
      cam.position.y = max(floor(t, cam.position), cam.position.y);
    }
    const q = (fov * D) / 2;
    cam.fov = min(104, (2 * Math.atan(Math.tan(q) * (A < 1 ? 1 / A ** 0.62 : 1))) / D);
    const d = cam.position.distanceTo(tg);
    cam.near = d > 60 ? 1 : d > 25 ? 0.5 : d > 4 ? 0.08 : 0.02;
    cam.lookAt(tg);
    cam.updateProjectionMatrix();
    SK.position.copy(cam.position);
    const r = cl(d * 1.15, ...st.reach),
      k = sun.shadow.camera;
    if (abs(k.right - r) > r * 0.04) {
      k.left = k.bottom = -r;
      k.right = k.top = r;
      k.near = 1;
      k.far = max(520, r * 8);
      k.updateProjectionMatrix();
    }
    const e = ((2 * r) / SM) * 8;
    sun.target.position.set(Math.round(tg.x / e) * e, Math.round(tg.y / e) * e, Math.round(tg.z / e) * e);
    sun.position.copy(sun.target.position).addScaledVector(SUN, max(240, r * 3.5));
    sun.target.updateMatrixWorld();
  }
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
    dpr = min(devicePixelRatio || 1, st.low ? 1.5 : 2),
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
    dirty = true;
  }
  addEventListener('resize', size);
  // one picture of the scene, from shot Q, into the part of the canvas we are using
  const one = (t, Q) => {
    SK.material.uniforms.t.value = t;
    build(t, Q);
    shoot(t, Q);
    after?.(t, Q);
    ren.render(S, cam);
  };
  const MS = new T.Scene(),
    MC = new T.OrthographicCamera(-1, 1, 1, -1, -1, 1),
    MM = new T.MeshBasicMaterial({
      colorWrite: false,
      depthTest: false,
      depthWrite: false,
      side: T.DoubleSide,
      stencilWrite: true,
      stencilRef: 1,
      stencilFunc: T.AlwaysStencilFunc,
      stencilZPass: T.ReplaceStencilOp,
    }),
    mask = new T.Mesh(new T.CircleGeometry(1, 96), MM);
  MS.add(mask);
  mask.frustumCulled = false;
  const CG = mask.geometry,
    GG = new Map(),
    PV = new T.Vector3();
  function draw(t) {
    const W = innerWidth,
      H = innerHeight;
    const i = SH.findLastIndex((q) => t >= q.t),
      Q = SH[max(0, i)],
      P = SH[i - 1],
      X = Q.x,
      rx = R.x * W,
      ry = R.y * H,
      rw = R.w * W,
      rh = R.h * H;
    cam.aspect = rw / rh;
    ren.setScissorTest(true);
    const vp = (a, b, c, d) => {
        ren.setViewport(a, H - b - d, c, d);
      },
      sc = (a, b, c, d) => {
        const x0 = max(rx, a),
          y0 = max(ry, b),
          x1 = min(rx + rw, a + c),
          y1 = min(ry + rh, b + d);
        ren.setScissor(x0, H - y1, max(0, x1 - x0), max(0, y1 - y0));
        return x1 > x0 && y1 > y0;
      };
    const k = X && P ? cl((t - Q.t) / X.d) : 1;
    ren.autoClear = true;
    if (k >= 1) {
      vp(rx, ry, rw, rh);
      sc(rx, ry, rw, rh);
      one(t, Q);
      return;
    }
    const e = ease(0, 1, k);
    if (X.kind === 'slide') {
      const dx = { left: 1, right: -1 }[X.dir || 'left'] || 0,
        dy = { up: 1, down: -1 }[X.dir] || 0,
        ax = -dx * e * rw,
        ay = -dy * e * rh,
        bx = ax + dx * rw,
        by = ay + dy * rh;
      if (sc(rx + ax, ry + ay, rw, rh)) {
        vp(rx + ax, ry + ay, rw, rh);
        one(t, P);
      }
      ren.autoClear = false;
      if (sc(rx + bx, ry + by, rw, rh)) {
        ren.clear();
        vp(rx + bx, ry + by, rw, rh);
        one(t, Q);
      }
      ren.autoClear = true;
      return;
    }
    vp(rx, ry, rw, rh);
    sc(rx, ry, rw, rh);
    one(t, P);
    let px = 0,
      py = 0;
    if (X.from) {
      PV.set(...X.from).project(cam);
      if (PV.z < 1) {
        px = cl(PV.x, -1.2, 1.2) * (1 - e * 0.6);
        py = cl(PV.y, -1.2, 1.2) * (1 - e * 0.6);
      }
    }
    let g = CG;
    if (X.shape !== 'circle') {
      g = GG.get(X.shape);
      if (!g) {
        g = new T.ShapeGeometry(X.shape, 24);
        GG.set(X.shape, g);
      }
    }
    mask.geometry = g;
    const A = rw / rh,
      r = k ** (X.pow || 2.2) * (X.max || 3.4) * max(1, 1 / A);
    mask.position.set(px, py, 0);
    mask.rotation.z = (X.spin || 0) * (1 - e);
    mask.scale.set(r / A, r, 1);
    if (X.spin) {
      mask.matrixAutoUpdate = false;
      mask.matrix
        .makeRotationZ(mask.rotation.z)
        .premultiply(new T.Matrix4().makeScale(r / A, r, 1))
        .setPosition(px, py, 0);
    } else mask.matrixAutoUpdate = true;
    const b = ren.state.buffers.stencil,
      gl = ren.getContext();
    ren.autoClear = false;
    ren.clear(false, true, true);
    ren.render(MS, MC);
    b.setTest(true);
    b.setMask(0);
    b.setFunc(gl.EQUAL, 1, 255);
    b.setOp(gl.KEEP, gl.KEEP, gl.KEEP);
    b.setLocked(true);
    one(t, Q);
    b.setLocked(false);
    b.setMask(255);
    b.setTest(false);
    ren.autoClear = true;
  }
  E = E.slice().sort((a, b) => a[0] - b[0]);
  const A = $('voice'),
    FX = sounds(E);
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
    if (run && A.paused && t < VOICE - 0.1) A.play()?.catch(() => {});
    FX.jump(t);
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
      if (t < VOICE - 0.2 && !A.paused && !A.seeking && A.readyState > 2 && !A.ended) {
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
      } else if (on.snd) FX.tick(t);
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
        draw(calm ? rest : rest + 0.25 * sin(n / 1900));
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
    if (e.target.closest('button,dialog') && (e.key === ' ' || e.key === 'Enter')) return;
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
  $('tm').textContent = '0:00 / ' + mm(END);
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
    S,
    cam,
    CAP,
    look,
    END,
    VOICE,
    E,
    st,
  };
  await warm(ren, S, cam, [...SH.flatMap((q) => [0.2, 0.9].map((k) => mix(q.K[0][0], q.K.at(-1)[0], k))), ...pre], draw);
  draw(rest);
  ui();
  $('go').disabled = false;
  requestAnimationFrame(frame);
}
