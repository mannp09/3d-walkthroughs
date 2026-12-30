// Small sounds made in code: air when something big moves, a soft tap when something lands, a chirp when a tag is read, a low hum in the air.
export function sounds(E) {
  let x = null,
    out,
    noise,
    n = 0,
    last = 0;
  const make = () => {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    x = new C();
    out = x.createGain();
    out.gain.value = 0.5;
    out.connect(x.destination);
    noise = x.createBuffer(1, x.sampleRate * 2, x.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  };
  const hit = ([, k, d = 1]) => {
    const t = x.currentTime,
      g = x.createGain();
    g.connect(out);
    if (k === 'w' || k === 'h') {
      const s = x.createBufferSource(),
        f = x.createBiquadFilter(),
        h = k === 'h';
      s.buffer = noise;
      s.loop = true;
      f.type = h ? 'lowpass' : 'bandpass';
      f.Q.value = h ? 0.4 : 0.8;
      if (h) f.frequency.value = 260;
      else {
        f.frequency.setValueAtTime(180, t);
        f.frequency.exponentialRampToValueAtTime(900, t + d * 0.55);
        f.frequency.exponentialRampToValueAtTime(220, t + d);
      }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(h ? 0.2 : 0.15, t + d * (h ? 0.15 : 0.5));
      if (h) g.gain.setValueAtTime(0.2, t + d * 0.8);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      s.connect(f).connect(g);
      s.start(t);
      s.stop(t + d + 0.05);
    } else {
      const o = x.createOscillator(),
        b = k === 'b',
        r = k === 'r';
      o.type = r ? 'square' : 'sine';
      o.frequency.setValueAtTime(b ? 130 : r ? 1480 : 520 + Math.random() * 260, t);
      if (!r) o.frequency.exponentialRampToValueAtTime(b ? 46 : 300, t + (b ? 0.22 : 0.09));
      g.gain.setValueAtTime(b ? 0.34 : r ? 0.035 : 0.09, t);
      if (r) g.gain.setValueAtTime(0.035, t + 0.07);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (b ? 0.34 : 0.13));
      o.connect(g);
      o.start(t);
      o.stop(t + 0.4);
    }
  };
  return {
    wake() {
      try {
        if (!x) make();
        x?.resume?.()?.catch?.(() => {});
      } catch {}
    },
    hush() {
      x?.suspend?.()?.catch?.(() => {});
    },
    jump(t) {
      last = t;
      n = E.findIndex((e) => e[0] >= t);
      if (n < 0) n = E.length;
    },
    tick(t) {
      if (t < last) this.jump(t);
      last = t;
      while (n < E.length && E[n][0] <= t) {
        if (x && x.state === 'running' && t - E[n][0] < 0.2)
          try {
            hit(E[n]);
          } catch {}
        n++;
      }
    },
  };
}
