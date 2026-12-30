// If the film cannot start, say so instead of waiting forever.
addEventListener(
  'error',
  (e) => {
    if (e.target.id !== 'voice' && !document.body.classList.contains('ready'))
      document.getElementById('msg').textContent = 'This browser could not start the 3D view.';
  },
  true,
);
