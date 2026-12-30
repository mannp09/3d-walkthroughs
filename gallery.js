// A card's clip plays only while the pointer or the keyboard is on it. On a phone, or if less motion is asked for, the still picture stays.
const hover = matchMedia('(hover: hover) and (pointer: fine)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;

if (hover && !calm) {
  for (const card of document.querySelectorAll('.card')) {
    let clip = null;
    const start = () => {
      if (!clip) {
        clip = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, tabIndex: -1, src: `${card.getAttribute('href')}clip.mp4` });
        clip.setAttribute('aria-hidden', 'true');
        clip.addEventListener('playing', () => clip.classList.add('on'));
        card.querySelector('.shot').append(clip);
      }
      clip.play().catch(() => {});
    };
    const stop = () => {
      if (!clip) return;
      clip.pause();
      clip.classList.remove('on');
      setTimeout(() => clip.paused && (clip.currentTime = 0), 350);
    };
    card.addEventListener('pointerenter', start);
    card.addEventListener('pointerleave', stop);
    card.addEventListener('focus', start);
    card.addEventListener('blur', stop);
  }
}
