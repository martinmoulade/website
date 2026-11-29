// Opening animation: the modules fade in and settle from a slightly smaller scale, one after
// another, each starting while the previous one is still finishing. Runs before the first
// paint (not deferred). To remove it, delete this file and its <script> tag in index.html.
//
// Desktop and tablet: the modules come in in a random order.
// Mobile: the modules on screen come in from top to bottom; the ones further down stay hidden
// and fade in as they're scrolled into view.
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Timing comes from the motion tokens in styles.css
  const token = (name) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  const START = token('--intro-pause');  // short pause on the blank page before the first module
  const DURATION = token('--dur-reveal'); // how long one module takes to fade in
  const STEP = token('--stagger');       // next module starts this long after the previous one

  const page = document.querySelector('.page');
  const $ = (s) => [...page.querySelectorAll(s)];
  const mobile = window.matchMedia('(max-width: 699px)').matches;

  let modules;
  if (mobile) {
    // One column: every box is its own module, in the order they sit on the page
    const boxes = $('.pill, .theme-toggle, .bio, .contact, .showreel, .projects, .viewer')
      .filter((el) => getComputedStyle(el).display !== 'none')
      .map((el) => ({ el, top: el.getBoundingClientRect().top }))
      .sort((a, b) => a.top - b.top);
    const fold = window.innerHeight;
    modules = boxes.filter((b) => b.top < fold).map((b) => [b.el]);
    revealOnScroll(boxes.filter((b) => b.top >= fold).map((b) => b.el));
  } else {
    // The header pills and theme dot come in together as one module
    modules = [$('.pill, .theme-toggle'), $('.bio'), $('.contact'), $('.showreel'), $('.projects'), $('.viewer')];
    // Random order
    for (let i = modules.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [modules[i], modules[j]] = [modules[j], modules[i]];
    }
  }

  modules.forEach((boxes, i) => {
    const scale = (0.965 + Math.random() * 0.02).toFixed(3); // 0.965–0.985
    boxes.forEach((box) => {
      box.style.setProperty('--intro-delay', `${START + i * STEP}ms`);
      box.style.setProperty('--intro-scale', scale);
    });
  });
  page.classList.add('is-intro');

  // Drop the class once everything has landed so hover transforms behave normally
  setTimeout(() => page.classList.remove('is-intro'), START + (modules.length - 1) * STEP + DURATION + 100);

  // Mobile: modules below the fold wait hidden, then fade in once they enter the screen
  function revealOnScroll(els) {
    if (!els.length || !('IntersectionObserver' in window)) return;
    els.forEach((el) => el.classList.add('reveal-wait'));
    const io = new IntersectionObserver((entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        io.unobserve(target);
        target.classList.replace('reveal-wait', 'is-revealing');
        // Once played, drop the animation entirely (a finished-but-held animation keeps the module
        // on its own layer, which made its text shift during the light/dark fade). The class
        // stays, so the module never picks up the opening animation again.
        target.addEventListener('animationend', () => target.classList.replace('is-revealing', 'is-revealed'), { once: true });
      });
    }, { threshold: 0.2 }); // a fifth of the module on screen; works for the last module on the page too
    els.forEach((el) => io.observe(el));
  }
})();
