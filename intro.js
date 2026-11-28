// Opening animation: the modules fade in and settle from a slightly smaller scale,
// one after another in a random order. Each module starts while the previous one
// is still finishing, so they overlap. Runs before the first paint (not deferred).
// To remove it, delete this file and its <script> tag in index.html.
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const START = 300;     // short pause on the blank page before the first module
  const DURATION = 1600; // how long one module takes to fade in
  const STEP = 150;     // next module starts this long after the previous one (less than DURATION = overlap)

  const page = document.querySelector('.page');
  const $ = (s) => [...page.querySelectorAll(s)];
  // The header pills and theme dot come in together as one module
  const modules = [$('.pill, .theme-toggle'), $('.bio'), $('.contact'), $('.showreel'), $('.projects'), $('.viewer')];

  // Random order
  for (let i = modules.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [modules[i], modules[j]] = [modules[j], modules[i]];
  }

  modules.forEach((boxes, i) => {
    const scale = (0.965 + Math.random() * 0.02).toFixed(3); // 0.965–0.985
    boxes.forEach((box) => {
      box.style.setProperty('--intro-delay', `${START + i * STEP}ms`);
      box.style.setProperty('--intro-scale', scale);
    });
  });
  page.style.setProperty('--intro-dur', `${DURATION}ms`);
  page.classList.add('is-intro');

  // Drop the class once everything has landed so hover transforms behave normally
  setTimeout(() => page.classList.remove('is-intro'), START + (modules.length - 1) * STEP + DURATION + 100);
})();
