// Small sounds made in code: air when something big slides, a soft tap when something lands.
const E = [
  [1.2, 'w', 1.2],
  [2.85, 'w', 1.1],
  [4.07, 'b'],
  [4.65, 'w', 0.9],
  [5.1, 'p'],
  [5.25, 'p'],
  [5.4, 'p'],
  [5.55, 'p'],
  [5.7, 'p'],
  [5.85, 'p'],
  [6.0, 'p'],
  [6.15, 'p'],
  [6.7, 'w', 2.2],
  [10.2, 'p'],
  [10.35, 'p'],
  [10.5, 'p'],
  [10.65, 'p'],
  [10.8, 'p'],
  [10.95, 'p'],
  [11.1, 'p'],
  [11.25, 'p'],
  [11.4, 'p'],
  [12.2, 'w', 1.6],
  [15.0, 'w', 0.9],
  [16.25, 'w', 1.3],
  [17.45, 'b'],
  [17.8, 'p'],
  [17.89, 'p'],
  [17.98, 'p'],
  [18.07, 'p'],
  [18.16, 'p'],
  [18.25, 'p'],
  [18.34, 'p'],
  [18.43, 'p'],
  [18.52, 'p'],
  [20.9, 'w', 1.3],
  [23.0, 'w', 1.1],
  [24.1, 'b'],
  [24.3, 'p'],
  [24.72, 'p'],
  [25.14, 'p'],
  [25.56, 'p'],
  [25.98, 'p'],
  [26.4, 'p'],
  [26.82, 'p'],
  [27.24, 'p'],
  [27.66, 'p'],
  [28.3, 'w', 1.2],
  [29.4, 'w', 1],
  [30.25, 'w', 0.8],
  [31.0, 'b'],
  [31.8, 'w', 1.3],
  [34.25, 'p'],
  [38.2, 'p'],
  [38.37, 'p'],
  [38.54, 'p'],
  [38.71, 'p'],
  [38.88, 'p'],
  [39.05, 'p'],
  [39.22, 'p'],
  [39.39, 'p'],
  [39.56, 'p'],
  [39.73, 'p'],
  [39.9, 'p'],
  [40.07, 'p'],
  [41.1, 'w', 1.2],
  [41.75, 'b'],
  [42.45, 'p'],
  [42.54, 'p'],
  [42.63, 'p'],
  [42.72, 'p'],
  [42.81, 'p'],
  [42.9, 'p'],
  [42.99, 'p'],
  [43.08, 'p'],
  [43.17, 'p'],
  [44.6, 'w', 1.3],
  [46.2, 'w', 2],
  [49.3, 'w', 2.2],
  [51.8, 'w', 1],
  [53.0, 'w', 1.8],
  [55.2, 'w', 1.8],
  [55.9, 'p'],
  [56.1, 'p'],
  [56.35, 'p'],
  [56.6, 'p'],
  [57.6, 'w', 2],
  [60.8, 'w', 1.9],
];
export function sounds() {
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
    if (k === 'w') {
      const s = x.createBufferSource(),
        f = x.createBiquadFilter();
      s.buffer = noise;
      s.loop = true;
      f.type = 'bandpass';
      f.Q.value = 0.8;
      f.frequency.setValueAtTime(180, t);
      f.frequency.exponentialRampToValueAtTime(900, t + d * 0.55);
      f.frequency.exponentialRampToValueAtTime(220, t + d);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.17, t + d * 0.5);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      s.connect(f).connect(g);
      s.start(t);
      s.stop(t + d + 0.05);
    } else {
      const o = x.createOscillator(),
        b = k === 'b';
      o.type = 'sine';
      o.frequency.setValueAtTime(b ? 130 : 520 + Math.random() * 260, t);
      o.frequency.exponentialRampToValueAtTime(b ? 46 : 300, t + (b ? 0.22 : 0.09));
      g.gain.setValueAtTime(b ? 0.34 : 0.09, t);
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
