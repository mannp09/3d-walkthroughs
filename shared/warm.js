// builds every shader side by side in the background, then draws a frame of each scene, so the page never freezes while it loads
// (keep every lamp in the scene and dim it to nothing instead of hiding it: a new number of lamps means a new copy of every shader)
const nap = (ms) => new Promise((r) => setTimeout(r, ms)),
  frame = () => Promise.race([new Promise((r) => requestAnimationFrame(r)), nap(60)]);
export async function warm(ren, S, cam, times, draw, ms = 30000) {
  await frame();
  await nap(0);
  try {
    ren.compile(S, cam);
  } catch (e) {
    console.warn('warm', e);
  }
  const t0 = performance.now();
  while (performance.now() - t0 < ms && ren.info.programs.some((p) => p.isReady && !p.isReady())) await nap(30);
  for (const t of times) {
    draw(t);
    await nap(0);
  }
}
