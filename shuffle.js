// Experiment: rearrange the modules in a random order on every page load.
// To remove it, delete this file and its <script> tag in index.html.
// Runs right after the page markup (not deferred) so the first paint is already shuffled.
(() => {
  const page = document.querySelector('.page');
  const coin = () => Math.random() < 0.5;

  /* Desktop + tablet: modules keep their shapes, but swap places.
     flipX  — viewer column on the left or right (desktop only)
     flipY  — selected projects above or below the bio/contact row
     swap   — bio and contact/showreel trade places */
  const flipX = coin();
  const flipY = coin();
  const swap = coin();

  const left = flipX ? 3 : 1;   // where the bio/contact/projects half starts
  const right = flipX ? 1 : 3;  // where the viewer starts
  const vars = {
    '--name-col': left,
    '--index-col': left + 1,
    '--index-mr': flipX ? 'calc(var(--pill-h) + var(--gap))' : '0px', // clear the theme toggle
    '--bio-col': left + (swap ? 1 : 0),
    '--media-col': left + (swap ? 0 : 1),
    '--bio-col-t': swap ? 2 : 1,
    '--media-col-t': swap ? 1 : 2,
    '--projects-col': `${left} / span 2`,
    '--viewer-col': `${right} / span 2`,
    '--small-row': flipY ? 3 : 2,
    '--projects-row': flipY ? 2 : 3,
    // each row keeps its module's height
    '--rows': flipY ? 'minmax(0, 435fr) minmax(0, 400fr)' : 'minmax(0, 400fr) minmax(0, 435fr)',
    '--rows-t': flipY ? '435px 400px' : '400px 435px',
  };
  Object.entries(vars).forEach(([k, v]) => page.style.setProperty(k, String(v)));

  /* Mobile: one column, so any order works. The name pill stays first, Index last. */
  const stack = ['.bio', '.viewer', '.projects', '.contact', '.showreel'].map((s) => page.querySelector(s));
  for (let i = stack.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [stack[i], stack[j]] = [stack[j], stack[i]];
  }
  stack.forEach((el, i) => el.style.setProperty('--m-order', i + 2));
})();
